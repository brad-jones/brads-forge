import * as r from "lib/mod.ts";

const owner = "cli";
const repo = "cli";

/**
 * Upstream `gh` only discovers extensions inside its own data dir, so extensions installed by a
 * package manager (eg: our `gh-aw` package) are invisible to it, see https://github.com/cli/cli/issues/7209.
 * Hence we compile from source with `extensions-on-path.patch`, which adds git style discovery of
 * `gh-*` executables on `$PATH`. See `PLAN.md` for the full rationale.
 */
const goOsMap: Partial<Record<r.PlatformOs, string>> = {
  linux: "linux",
  osx: "darwin",
  win: "windows",
};

const goArchMap: Partial<Record<r.PlatformArch, string>> = {
  "64": "amd64",
  "arm64": "arm64",
  "aarch64": "arm64",
};

export default new r.Recipe({
  name: "gh",
  version: r.latestGithubTag({ owner, repo, tagFilter: /^v\d+\.\d+\.\d+$/ }),
  sources: async (tag) => {
    const url = `https://github.com/${owner}/${repo}/archive/refs/tags/${tag}.tar.gz`;
    return {
      url,
      sha256: await r.digestFromUrl(url),
      // Absolute because the rattler recipe.yaml is generated into a nested `generated/` dir.
      patches: [r.path.join(import.meta.dirname!, "extensions-on-path.patch").replaceAll("\\", "/")],
    };
  },
  platforms: ["linux-64", "linux-aarch64", "osx-64", "osx-arm64", "win-64", "win-arm64"],
  about: {
    homepage: "https://cli.github.com",
    repository: `https://github.com/${owner}/${repo}`,
    documentation: "https://cli.github.com/manual",
    summary: "GitHub's official command line tool",
    description: [
      "> This build of `gh` is compiled from source with a patch that also discovers extensions as",
      "> `gh-*` executables on `$PATH` (like git subcommands), so extensions installed by pixi/conda",
      "> (eg: `gh-aw`) work without `gh extension install`. See",
      "> [cli/cli#7209](https://github.com/cli/cli/issues/7209).",
      "",
      "---",
      "",
      await r.http.get(`https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/trunk/README.md`).text(),
    ].join("\n"),
    license: "MIT",
  },
  requirements: {
    // Our own `go` package (see `forge/go.dev/go`) wins over conda-forge's due to strict channel priority.
    build: ["go >=1.27"],
  },
  build: {
    number: 0,
    dynamic_linking: {
      binary_relocation: false,
    },
    func: async ({ prefixDir, srcDir, exe, unix, targetOs, targetArch, pkgVersionRaw }) => {
      const goos = goOsMap[targetOs];
      const goarch = goArchMap[targetArch];
      if (!goos || !goarch) throw new Error(`unsupported target platform: ${targetOs}-${targetArch}`);

      const goMod = await r.expandGlobFirst(r.path.join(srcDir, "go.mod")) ??
        await r.expandGlobFirst(r.path.join(srcDir, "*", "go.mod"));
      if (!goMod) throw new Error(`failed to locate go.mod under ${srcDir}`);
      const moduleDir = r.path.dirname(goMod);

      const dst = r.path.join(prefixDir, "bin", exe("gh"));
      await r.ensureDir(r.path.dirname(dst));

      // Mirrors the ldflags set by upstream's script/build.go.
      const buildPkg = "github.com/cli/cli/v2/internal/build";
      const date = new Date().toISOString().slice(0, 10);
      const ldflags = `-s -w -X ${buildPkg}.Version=${pkgVersionRaw} -X ${buildPkg}.Date=${date}`;

      const goPath = r.path.join(srcDir, ".gopath");

      await r.$`go build -trimpath -ldflags ${ldflags} -o ${dst} ./cmd/gh`
        .cwd(moduleDir)
        .env({
          GOOS: goos,
          GOARCH: goarch,
          CGO_ENABLED: "0",
          GOTOOLCHAIN: "local",
          GOPATH: goPath,
          GOMODCACHE: r.path.join(goPath, "pkg", "mod"),
          GOCACHE: r.path.join(srcDir, ".gocache"),
          GOBIN: "",
        });

      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      if (r.coerceSemVer(await r.$`${exe("gh")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }

      // A copy of gh itself named `gh-forgetest` on PATH must be dispatched as the `forgetest`
      // extension, otherwise the PATH discovery patch is not in effect.
      const ghPath = await r.$.which(exe("gh"));
      if (!ghPath) throw new Error(`failed to locate ${exe("gh")} on PATH`);
      const tmp = await Deno.makeTempDir();
      try {
        const extDir = r.path.join(tmp, "bin");
        await r.ensureDir(extDir);
        await Deno.copyFile(ghPath, r.path.join(extDir, exe("gh-forgetest")));
        const out = await r.$`${exe("gh")} forgetest --version`.env({
          PATH: `${extDir}${r.path.DELIMITER}${Deno.env.get("PATH") ?? ""}`,
          GH_CONFIG_DIR: r.path.join(tmp, "config"),
          XDG_DATA_HOME: r.path.join(tmp, "data"),
          XDG_STATE_HOME: r.path.join(tmp, "state"),
        }).text();
        if (r.coerceSemVer(out) !== pkgVersion) {
          throw new Error(`gh did not dispatch to the gh-forgetest extension on PATH: ${out}`);
        }
      } finally {
        await Deno.remove(tmp, { recursive: true });
      }
    },
  },
});
