import * as r from "lib/mod.ts";

const owner = "Fission-AI";
const repo = "OpenSpec";

export default new r.Recipe({
  name: "openspec",
  version: r.latestGithubTag({ owner, repo }),
  sources: async (tag) => {
    const assets = (suffix: string) =>
      r.githubReleaseAssets({
        owner,
        repo,
        osMap: { osx: "darwin", win: "windows" },
        archMap: { "64": "x64", "aarch64": "arm64", "arm64": "arm64" },
        fileName: (_, os, arch) => `openspec-${os}-${arch}${suffix}.${os === "windows" ? "zip" : "tar.gz"}`,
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
    homepage: "https://openspec.dev/",
    summary: "Spec-driven development (SDD) for AI coding assistants",
    repository: `https://github.com/${owner}/${repo}`,
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`,
    ).text(),
    license: "MIT",
  },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false, overlinking_behavior: "ignore" },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("openspec"));
      await r.moveGlob(`./openspec-*/${exe("openspec")}`, dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      if (r.coerceSemVer(await r.$`${exe("openspec")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
