import * as r from "lib/mod.ts";

const owner = "gotestyourself";
const repo = "gotestsum";

export default new r.Recipe({
  name: "gotestsum",
  version: r.latestGithubTag({ owner, repo }),
  sources: r.githubReleaseAssets({
    owner,
    repo,
    osMap: { "osx": "darwin", "win": "windows" },
    archMap: { "64": "amd64", "arm64": "arm64", "aarch64": "arm64" },
    // Windows assets are also .tar.gz and the tag's `v` prefix is dropped from the asset name.
    fileName: (tag, os, arch) => `gotestsum_${r.coerceSemVer(tag)}_${os}_${arch}.tar.gz`,
  }),
  platforms: ["linux-64", "linux-aarch64", "osx-64", "osx-arm64", "win-64", "win-arm64"],
  about: {
    homepage: `https://github.com/${owner}/${repo}`,
    repository: `https://github.com/${owner}/${repo}`,
    summary: "'go test' runner with output optimized for humans, JUnit XML for CI integration, and a results summary",
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`,
      // raw.githubusercontent.com intermittently returns 503; ride out longer outages than ky's default.
      { retry: { limit: 6, backoffLimit: 30_000 } },
    ).text(),
    license: "Apache-2.0",
  },
  build: {
    number: 0,
    dynamic_linking: {
      binary_relocation: false,
    },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("gotestsum"));
      await r.moveGlob("./gotestsum*/gotestsum*", dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      if (r.coerceSemVer(await r.$`${exe("gotestsum")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
