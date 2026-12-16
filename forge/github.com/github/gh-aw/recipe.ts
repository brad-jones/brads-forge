import * as r from "lib/mod.ts";

const owner = "github";
const repo = "gh-aw";

export default new r.Recipe({
  name: "gh-aw",
  version: r.latestGithubTag({ owner, repo }),
  sources: r.githubReleaseAssets({
    owner,
    repo,
    osMap: { osx: "darwin", win: "windows" },
    archMap: { "64": "amd64", "aarch64": "arm64" },
    fileName: (_, os, arch) => `${os}-${arch}${os === "windows" ? ".exe" : ""}`,
  }),
  about: {
    homepage: "https://gh.io/gh-aw",
    repository: `https://github.com/${owner}/${repo}`,
    summary: "GitHub Agentic Workflows CLI",
    description: await r.http.get(`https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`)
      .text(),
    license: "MIT",
  },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("gh-aw"));
      await r.moveGlob("./*/*", dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      if (r.coerceSemVer(await r.$`${exe("gh-aw")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
