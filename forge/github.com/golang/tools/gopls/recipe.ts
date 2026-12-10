import * as r from "lib/mod.ts";

const owner = "golang";
const repo = "tools";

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
  name: "gopls",
  version: r.latestGithubTag({ owner, repo, tagFilter: /^gopls\/v\d+\.\d+\.\d+$/ }),
  // Upstream publishes no binaries, so compile from the platform independent source tarball.
  sources: async (tag) => {
    const url = `https://github.com/${owner}/${repo}/archive/refs/tags/${tag}.tar.gz`;
    return { url, sha256: await r.digestFromUrl(url) };
  },
  platforms: ["linux-64", "linux-aarch64", "osx-64", "osx-arm64", "win-64", "win-arm64"],
  about: {
    homepage: "https://go.dev/gopls",
    repository: `https://github.com/${owner}/${repo}`,
    documentation: "https://pkg.go.dev/golang.org/x/tools/gopls",
    summary: "The official Go language server (LSP) developed by the Go team",
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/master/gopls/README.md`,
    ).text(),
    license: "BSD-3-Clause",
  },
  requirements: {
    // `gopls/go.mod` declares `go 1.27.0`.
    build: ["go >=1.27"],
  },
  build: {
    number: 0,
    dynamic_linking: {
      binary_relocation: false,
    },
    func: async ({ prefixDir, srcDir, exe, unix, targetOs, targetArch, pkgVersion }) => {
      const goos = goOsMap[targetOs];
      const goarch = goArchMap[targetArch];
      if (!goos || !goarch) throw new Error(`unsupported target platform: ${targetOs}-${targetArch}`);

      const goMod = await r.expandGlobFirst(r.path.join(srcDir, "gopls", "go.mod")) ??
        await r.expandGlobFirst(r.path.join(srcDir, "*", "gopls", "go.mod"));
      if (!goMod) throw new Error(`failed to locate gopls/go.mod under ${srcDir}`);
      const moduleDir = r.path.dirname(goMod);

      const dst = r.path.join(prefixDir, "bin", exe("gopls"));
      await r.ensureDir(r.path.dirname(dst));

      // Keep every Go cache inside the work dir so nothing leaks into the packaged prefix.
      const goPath = r.path.join(srcDir, ".gopath");

      // A tarball build has no module version in its build info, so `gopls version` would report `(devel)`.
      // `main.version` must be used as `main` unconditionally copies it over `internal/version.VersionOverride`.
      const ldflags = `-s -w -X main.version=v${pkgVersion}`;

      await r.$`go build -trimpath -ldflags ${ldflags} -o ${dst} .`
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
      const firstLine = (await r.$`${exe("gopls")} version`.text()).split(/\r?\n/)[0];
      if (r.coerceSemVer(firstLine) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary: ${firstLine}`);
      }
    },
  },
});
