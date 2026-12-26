import * as r from "lib/mod.ts";

const owner = "anomalyco";
const repo = "opencode";

export default new r.Recipe({
  name: "opencode",
  // Tags are pushed before the release & its assets are published, so follow the latest release instead.
  version: async () => {
    const token = Deno.env.get("GITHUB_TOKEN") ?? Deno.env.get("GH_TOKEN");
    const release = await r.http.get(`https://api.github.com/repos/${owner}/${repo}/releases/latest`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).json<{ tag_name: string }>();
    return { raw: release.tag_name, semver: r.coerceSemVer(release.tag_name) };
  },
  sources: async (tag) => {
    const assets = (suffix: string) =>
      r.githubReleaseAssets({
        owner,
        repo,
        osMap: { osx: "darwin", win: "windows" },
        archMap: { "64": "x64", "aarch64": "arm64" },
        fileName: (_, os, arch) => `opencode-${os}-${arch}${suffix}.${os === "linux" ? "tar.gz" : "zip"}`,
      })(tag);
    const gnu = await assets("");
    const musl = await assets("-musl");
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
  requirements: ({ variant }) => variant === "gnu" ? { run: ["__glibc >=2.17"] } : {},
  about: {
    homepage: "https://opencode.ai",
    summary: "The open source coding agent",
    repository: `https://github.com/${owner}/${repo}`,
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/dev/README.md`,
      { retry: { limit: 6, backoffLimit: 30_000 } },
    ).text(),
    license: "MIT",
  },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false, overlinking_behavior: "ignore" },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("opencode"));
      await r.moveGlob(`./opencode*/${exe("opencode")}`, dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      if (r.coerceSemVer(await r.$`${exe("opencode")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
