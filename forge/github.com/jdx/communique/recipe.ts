import * as r from "lib/mod.ts";

const owner = "jdx";
const repo = "communique";

export default new r.Recipe({
  name: "communique",
  version: r.latestGithubTag({ owner, repo }),
  sources: async (tag) => {
    const assets = (linux: string) =>
      r.githubReleaseAssets({
        owner,
        repo,
        osMap: { osx: "apple-darwin", win: "pc-windows-msvc", linux },
        archMap: { "64": "x86_64" },
      })(tag);
    const gnu = await assets("unknown-linux-gnu");
    const musl = await assets("unknown-linux-musl");
    return {
      "linux-64": { gnu: gnu["linux-64"]!, musl: musl["linux-64"]! },
      "linux-aarch64": { gnu: gnu["linux-aarch64"]!, musl: musl["linux-aarch64"]! },
      "osx-arm64": gnu["osx-arm64"]!,
      "win-64": gnu["win-64"]!,
      "win-arm64": gnu["win-arm64"]!,
    };
  },
  // The musl assets are statically linked, so they run on any linux and are tested natively.
  variants: {
    gnu: {},
    musl: { downPrioritize: 1 },
  },
  requirements: ({ variant }) => variant === "gnu" ? { run: ["__glibc >=2.17"] } : {},
  about: {
    homepage: "https://communique.jdx.dev",
    summary: "Editorialized release notes powered by AI",
    repository: `https://github.com/${owner}/${repo}`,
    // The README contains GitHub Actions `${{ }}` expressions that rattler-build would otherwise render as Jinja.
    description: (await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`,
    ).text()).replaceAll("${{", () => `\${{ "\${{" }}`),
    license: "MIT",
  },
  build: {
    number: 0,
    dynamic_linking: { binary_relocation: false, overlinking_behavior: "ignore" },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("communique"));
      await r.moveGlob("./communique*/communique*", dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      if (r.coerceSemVer(await r.$`${exe("communique")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
