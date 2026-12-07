import * as r from "lib/mod.ts";

const owner = "DonIsaac";
const repo = "zlint";

export default new r.Recipe({
  name: "zlint",
  version: r.latestGithubTag({ owner, repo }),
  sources: r.githubReleaseAssets({
    owner,
    repo,
    osMap: { "osx": "macos", "win": "windows" },
    archMap: { "64": "x86_64", "aarch64": "aarch64", "arm64": "aarch64" },
    fileName: (_, os, arch) => `zlint-${os}-${arch}${os === "windows" ? ".exe" : ""}`,
  }),
  about: {
    homepage: "https://donisaac.github.io/zlint",
    summary: "A linter for the Zig programming language",
    repository: `https://github.com/${owner}/${repo}`,
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`,
    ).text(),
    license: "MIT",
  },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("zlint"));
      await r.moveGlob("./zlint-*/zlint-*", dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      if (r.coerceSemVer(await r.$`${exe("zlint")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
