import * as r from "lib/mod.ts";

const owner = "bytecodealliance";
const repo = "wit-bindgen";

export default new r.Recipe({
  name: "wit-bindgen",
  version: r.latestGithubTag({ owner, repo, tagFilter: /^v\d+\.\d+\.\d+$/ }),
  sources: r.githubReleaseAssets({
    owner,
    repo,
    osMap: { osx: "macos", win: "windows", linux: "linux" },
    archMap: { "64": "x86_64", "arm64": "aarch64" },
    fileName: (tag, os, arch) =>
      `wit-bindgen-${tag.replace(/^v/, "")}-${arch}-${os}.${os === "windows" ? "zip" : "tar.gz"}`,
  }),
  requirements: ({ targetOs }) => ({ run: targetOs === "linux" ? ["__glibc >=2.28"] : [] }),
  about: {
    homepage: `https://github.com/${owner}/${repo}`,
    summary: "A language binding generator for WebAssembly interface types",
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
      const dst = r.path.join(prefixDir, "bin", exe("wit-bindgen"));
      await r.moveGlob(`./wit-bindgen-*/${exe("wit-bindgen")}`, dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      const version = (await r.$`${exe("wit-bindgen")} --version`.text()).trim().split(/\s+/)[1];
      if (r.coerceSemVer(version) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
