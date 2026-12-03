import * as r from "lib/mod.ts";

const owner = "jdx";
const repo = "mr-boxington";

export default new r.Recipe({
  name: "mbx",
  version: r.latestGithubTag({ owner, repo }),
  sources: async (tag) => {
    const base = `https://github.com/${owner}/${repo}/releases/download/${tag}`;
    const checksums = await r.http.get(`${base}/SHA256SUMS`).text();

    const source = (target: string, ext = "tar.gz") => {
      const fileName = `mbx-${target}.${ext}`;
      return [{
        url: `${base}/${fileName}`,
        sha256: r.digestFromChecksumTXT("SHA-256", fileName, checksums).hashString,
      }];
    };

    return {
      "linux-64": {
        gnu: source("x86_64-unknown-linux-gnu"),
        musl: source("x86_64-unknown-linux-musl"),
      },
      "linux-aarch64": {
        gnu: source("aarch64-unknown-linux-gnu"),
        musl: source("aarch64-unknown-linux-musl"),
      },
      "osx-arm64": source("aarch64-apple-darwin"),
      "win-64": source("x86_64-pc-windows-msvc", "zip"),
      "win-arm64": source("aarch64-pc-windows-msvc", "zip"),
    };
  },
  // The musl build also runs on glibc systems, so it is down-prioritized for the solver to
  // pick gnu there, leaving musl for the systems that gnu's __glibc requirement rules out.
  variants: {
    gnu: {},
    musl: { downPrioritize: 1 },
  },
  requirements: ({ variant }) => variant === "gnu" ? { run: ["__glibc >=2.18"] } : {},
  about: {
    homepage: "https://mr-boxington.jdx.dev",
    summary: "A shared build cache for Rust projects. Reuses Cargo builds across worktrees.",
    documentation: "https://mr-boxington.jdx.dev/guide",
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
      const dst = r.path.join(prefixDir, "bin", exe("mbx"));
      await r.moveGlob(`./${exe("mbx")}`, dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      if (r.coerceSemVer(await r.$`${exe("mbx")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }
    },
  },
});
