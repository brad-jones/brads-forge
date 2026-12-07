import * as r from "lib/mod.ts";

const owner = "nextest-rs";
const repo = "nextest";

export default new r.Recipe({
  name: "cargo-nextest",
  // The repo also carries tags for its libraries (eg: nextest-runner-*)
  version: r.latestGithubTag({ owner, repo, tagFilter: /^cargo-nextest-\d+\.\d+\.\d+$/ }),
  sources: async (tag, semver) => {
    const baseUrl = `https://github.com/${owner}/${repo}/releases/download/${tag}`;

    const buildSource = async (triple: string) => {
      const stem = `cargo-nextest-${semver}-${triple}`;
      const asset = `${stem}.${triple.includes("windows") ? "zip" : "tar.gz"}`;
      const checksums = await r.http.get(`${baseUrl}/${stem}.sha256`).text();
      return [{
        target_directory: asset,
        url: `${baseUrl}/${asset}`,
        sha256: r.digestFromChecksumTXT("SHA-256", asset, checksums).digestPair[1],
      }];
    };

    const buildLinuxSources = async (arch: string) => ({
      gnu: await buildSource(`${arch}-unknown-linux-gnu`),
      musl: await buildSource(`${arch}-unknown-linux-musl`),
    });

    const universalMacOs = await buildSource("universal-apple-darwin");

    return {
      "linux-64": await buildLinuxSources("x86_64"),
      "linux-aarch64": await buildLinuxSources("aarch64"),
      "osx-64": universalMacOs,
      "osx-arm64": universalMacOs,
      "win-64": await buildSource("x86_64-pc-windows-msvc"),
      "win-arm64": await buildSource("aarch64-pc-windows-msvc"),
    };
  },
  // The musl build also runs on glibc systems, so it is down-prioritized for the solver to
  // pick gnu there, leaving musl for the systems that gnu's __glibc requirement rules out.
  variants: {
    gnu: {},
    musl: { downPrioritize: 1 },
  },
  requirements: ({ variant }) => variant === "gnu" ? { run: ["__glibc >=2.27"] } : {},
  about: {
    homepage: "https://nexte.st",
    summary: "A next-generation test runner for Rust",
    repository: `https://github.com/${owner}/${repo}`,
    documentation: "https://nexte.st",
    description: await r.http.get(`https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`)
      .text(),
    license: "Apache-2.0 OR MIT",
  },
  build: {
    number: 0,
    dynamic_linking: {
      binary_relocation: false,
      overlinking_behavior: "ignore",
    },
    func: async ({ prefixDir, exe, unix }) => {
      const dst = r.path.join(prefixDir, "bin", exe("cargo-nextest"));
      await r.moveGlob("./cargo-nextest-*/cargo-nextest*", dst);
      if (unix) await Deno.chmod(dst, 0o755);
    },
  },
  tests: {
    func: async ({ pkgVersion, exe }) => {
      for (const args of [["--version"], ["nextest", "--version"]]) {
        const firstLine = (await r.$`${exe("cargo-nextest")} ${args}`.text()).split("\n")[0];
        if (r.coerceSemVer(firstLine.replace(/^cargo-nextest\s+/, "").split(" ")[0]) !== pkgVersion) {
          throw new Error(`unexpected version returned from cargo-nextest ${args.join(" ")}`);
        }
      }
    },
  },
});
