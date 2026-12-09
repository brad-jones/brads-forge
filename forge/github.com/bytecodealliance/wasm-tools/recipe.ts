import * as r from "lib/mod.ts";

const owner = "bytecodealliance";
const repo = "wasm-tools";

export default new r.Recipe({
  name: "wasm-tools",
  version: r.latestGithubTag({ owner, repo }),
  sources: async (tag) => {
    const assets = (linux: string) =>
      r.githubReleaseAssets({
        owner,
        repo,
        osMap: { osx: "macos", win: "windows", linux },
        archMap: { "64": "x86_64", "arm64": "aarch64" },
        fileName: (tag, os, arch) =>
          `wasm-tools-${tag.replace(/^v/, "")}-${arch}-${os}.${os === "windows" ? "zip" : "tar.gz"}`,
      })(tag);
    const gnu = await assets("linux");
    const musl = await assets("musl");
    return {
      "linux-64": { gnu: gnu["linux-64"]!, musl: musl["linux-64"]! },
      "linux-aarch64": { gnu: gnu["linux-aarch64"]!, musl: musl["linux-aarch64"]! },
      "osx-64": gnu["osx-64"]!,
      "osx-arm64": gnu["osx-arm64"]!,
      "win-64": gnu["win-64"]!,
      "win-arm64": gnu["win-arm64"]!,
    };
  },
  // The musl assets are dynamically linked against musl libc, so they can not run on the glibc
  // build host. They are down-prioritized so the solver picks gnu wherever __glibc is available.
  variants: {
    gnu: {},
    musl: { downPrioritize: 1, test: "skip" },
  },
  requirements: ({ variant }) => variant === "gnu" ? { run: ["__glibc >=2.28"] } : {},
  about: {
    homepage: `https://github.com/${owner}/${repo}`,
    summary: "CLI and Rust libraries for low-level manipulation of WebAssembly modules",
    repository: `https://github.com/${owner}/${repo}`,
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`,
    ).text(),
    license: "Apache-2.0 WITH LLVM-exception OR Apache-2.0 OR MIT",
  },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false, overlinking_behavior: "ignore" },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("wasm-tools"));
      await r.moveGlob(`./wasm-tools-*/${exe("wasm-tools")}`, dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      const version = (await r.$`${exe("wasm-tools")} --version`.text()).trim().split(/\s+/)[1];
      if (r.coerceSemVer(version) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
