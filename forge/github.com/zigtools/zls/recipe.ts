import * as r from "lib/mod.ts";

const owner = "zigtools";
const repo = "zls";

export default new r.Recipe({
  name: "zls",
  version: r.latestGithubTag({ owner, repo }),
  sources: r.githubReleaseAssets({
    owner,
    repo,
    osMap: { "osx": "macos", "win": "windows" },
    archMap: { "64": "x86_64", "aarch64": "aarch64", "arm64": "aarch64" },
    fileName: (_, os, arch) => `zls-${arch}-${os}.${os === "windows" ? "zip" : "tar.xz"}`,
  }),
  about: {
    homepage: "https://zigtools.org/zls/install/",
    summary: "A language server for Zig supporting developers with features like autocomplete and goto definition",
    repository: `https://github.com/${owner}/${repo}`,
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/master/README.md`,
    ).text(),
    license: "MIT",
  },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("zls"));
      await r.moveGlob(`./zls-*/${exe("zls")}`, dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      if (r.coerceSemVer(await r.$`${exe("zls")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
