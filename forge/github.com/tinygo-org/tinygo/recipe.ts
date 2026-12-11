import * as r from "lib/mod.ts";

const owner = "tinygo-org";
const repo = "tinygo";

export default new r.Recipe({
  name: "tinygo",
  version: r.latestGithubTag({ owner, repo }),
  sources: r.githubReleaseAssets({
    owner,
    repo,
    osMap: { osx: "darwin", win: "windows" },
    archMap: { "64": "amd64", aarch64: "arm64", armv7l: "arm" },
    fileName: (tag, os, arch) => `tinygo${tag.replace(/^v/, "")}.${os}-${arch}.${os === "windows" ? "zip" : "tar.gz"}`,
  }),
  about: {
    homepage: "https://tinygo.org",
    summary:
      "Go compiler for small places. Microcontrollers, WebAssembly (WASM/WASI), and command-line tools. Based on LLVM.",
    repository: `https://github.com/${owner}/${repo}`,
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/dev/README.md`,
    ).text(),
    license: "BSD-3-Clause AND Apache-2.0 WITH LLVM-exception",
  },
  // Neither go nor wasm-tools is published for linux-armv7l, requiring them would make it uninstallable.
  requirements: ({ targetArch }) => targetArch === "armv7l" ? {} : { run: ["go >=1.26", "wasm-tools"] },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false, overlinking_behavior: "ignore" },
    func: async ({ prefixDir, exe, unix }) => {
      // TinyGo resolves its runtime sources, targets & bundled wasm-opt relative to its root,
      // so the archive's tree is kept intact & only the tinygo binary is exposed in bin.
      const bin = await r.expandGlobFirst(`./**/bin/${exe("tinygo")}`);
      if (!bin) throw new Error(`failed to locate the tinygo tree in the extracted archive`);

      const dst = r.path.join(prefixDir, "lib", "tinygo");
      await r.move(r.path.dirname(r.path.dirname(bin)), dst);

      if (unix) {
        for await (const entry of Deno.readDir(r.path.join(dst, "bin"))) {
          if (entry.isFile) await Deno.chmod(r.path.join(dst, "bin", entry.name), 0o755);
        }
        await r.ensureDir(r.path.join(prefixDir, "bin"));
        await Deno.symlink("../lib/tinygo/bin/tinygo", r.path.join(prefixDir, "bin", "tinygo"));
      } else {
        await r.activation.addLink(
          `$CONDA_PREFIX/lib/tinygo/bin/${exe("tinygo")}`,
          `$CONDA_PREFIX/bin/${exe("tinygo")}`,
        );
      }

      // Root detection from the executable path fails through a Windows hard link, and on macOS
      // os.Executable() may report the symlink rather than its target.
      await r.activation.addEnvVars({ TINYGOROOT: "$CONDA_PREFIX/lib/tinygo" });
    },
  },
  tests: {
    func: async ({ pkgVersion, prefixDir, exe, unix }) => {
      // tinygo shells out to go, whose telemetry forks a detached child that keeps writing to
      // $HOME/.config/go after exit. That races rattler-build's removal of the test dir & fails the run.
      await r.$`go telemetry off`;

      const version = (await r.$`${exe("tinygo")} version`.text()).trim().split(/\s+/)[2];
      if (r.coerceSemVer(version) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }

      const root = (await r.$`${exe("tinygo")} env TINYGOROOT`.text()).trim();
      const expectedRoot = r.path.join(prefixDir, "lib", "tinygo");
      if (await Deno.realPath(root) !== await Deno.realPath(expectedRoot)) {
        throw new Error(`unexpected TINYGOROOT ${root}, expected ${expectedRoot}`);
      }

      if (unix && await r.exists(r.path.join(prefixDir, "bin", "wasm-opt"))) {
        throw new Error(`the bundled wasm-opt must not be exposed in bin`);
      }
    },
  },
});
