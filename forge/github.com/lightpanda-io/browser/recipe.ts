import * as r from "lib/mod.ts";

const owner = "lightpanda-io";
const repo = "browser";

export default new r.Recipe({
  name: "lightpanda",
  version: r.latestGithubTag({ owner, repo }),
  sources: async (tag) => {
    const assets = (suffix: string) =>
      r.githubReleaseAssets({
        owner,
        repo,
        osMap: { osx: "macos" },
        archMap: { "64": "x86_64", "arm64": "aarch64" },
        fileName: (_, os, arch) => `lightpanda-${arch}-${os}${suffix}`,
      })(tag);
    const gnu = await assets("");
    const musl = await assets("-musl");
    return {
      "linux-64": { gnu: gnu["linux-64"]!, musl: musl["linux-64"]! },
      "linux-aarch64": { gnu: gnu["linux-aarch64"]!, musl: musl["linux-aarch64"]! },
      "osx-64": gnu["osx-64"]!,
      "osx-arm64": gnu["osx-arm64"]!,
    };
  },
  // The musl assets are statically linked, so they run on any linux and are tested natively.
  variants: {
    gnu: {},
    musl: { downPrioritize: 1 },
  },
  // Upstream links the gnu assets against a different glibc on each architecture.
  requirements: ({ variant, targetArch }) =>
    variant === "gnu" ? { run: [`__glibc >=${targetArch === "aarch64" ? "2.38" : "2.35"}`] } : {},
  about: {
    homepage: "https://lightpanda.io",
    summary: "Lightpanda: the headless browser designed for AI and automation",
    repository: `https://github.com/${owner}/${repo}`,
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`,
    ).text(),
    license: "AGPL-3.0-or-later",
  },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false, overlinking_behavior: "ignore" },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("lightpanda"));
      await r.moveGlob("./lightpanda-*/lightpanda-*", dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion }) => {
      if (r.coerceSemVer(await r.$`lightpanda version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
