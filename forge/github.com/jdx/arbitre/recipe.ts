import * as r from "lib/mod.ts";

const owner = "jdx";
const repo = "arbitre";

export default new r.Recipe({
  name: "arbitre",
  version: r.latestGithubTag({ owner, repo }),
  sources: r.githubReleaseAssets({
    owner,
    repo,
    osMap: { "osx": "darwin", "win": "windows", "linux": "linux" },
    archMap: { "64": "amd64", "arm64": "arm64", "aarch64": "arm64" },
  }),
  about: {
    homepage: "https://arbitre.jdx.dev",
    summary: "Lint, fix and run GitHub Actions workflows before you push",
    repository: `https://github.com/${owner}/${repo}`,
    // The README shows GitHub Actions `${{ }}` expressions, which rattler-build would render as Jinja.
    description: (await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`,
      { retry: { limit: 5, backoffLimit: 10_000 } },
    ).text()).replaceAll("${{", () => `\${{ "\${{" }}`),
    license: "MIT",
  },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("arbitre"));
      await r.moveGlob(`./arbitre*/${exe("arbitre")}`, dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      const out = await r.$`${exe("arbitre")} --version`.text();
      if (r.coerceSemVer(out) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
