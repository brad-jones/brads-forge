import * as r from "lib/mod.ts";

const owner = "superradcompany";
const repo = "microsandbox";

export default new r.Recipe({
  name: "microsandbox",
  version: r.latestGithubTag({ owner, repo }),
  sources: r.githubReleaseAssets({
    owner,
    repo,
    osMap: { "osx": "darwin", "win": "windows", "linux": "linux" },
    archMap: { "64": "x86_64", "aarch64": "aarch64", "arm64": "aarch64" },
    // The release also has bare msb-*, agentd-*, libkrunfw-* & SDK assets, only the bundles are wanted.
    fileName: (_version, os, arch) => `microsandbox-${os}-${arch}.tar.gz`,
  }),
  about: {
    homepage: "https://microsandbox.dev",
    summary: "Local and cloud microVM sandboxes for AI agents",
    repository: `https://github.com/${owner}/${repo}`,
    description: await r.http.get(
      `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/main/README.md`,
    ).text(),
    license: "Apache-2.0",
  },
  build: {
    number: 0,
    dynamic_linking: {
      binary_relocation: false,
      overlinking_behavior: "ignore",
    },
    func: async ({ prefixDir, exe, unix }) => {
      const msb = r.path.join(prefixDir, "bin", exe("msb"));
      await r.moveGlob(`./microsandbox-*/${exe("msb")}`, msb);

      // msb loads libkrunfw from $ORIGIN/../lib on Unix & from next to the executable on Windows.
      const krunfw = await r.expandGlobFirst("./microsandbox-*/libkrunfw*");
      if (!krunfw) throw new Error(`libkrunfw not found in the release bundle`);
      const krunfwName = r.path.basename(krunfw);
      const libDir = r.path.join(prefixDir, unix ? "lib" : "bin");
      await r.move(krunfw, r.path.join(libDir, krunfwName));

      if (unix) {
        await Deno.chmod(msb, 0o755);

        // Recreate the symlinks upstream's installer adds alongside the versioned library.
        const so = krunfwName.match(/^libkrunfw\.so\.(\d+)\./);
        if (so) {
          await Deno.symlink(krunfwName, r.path.join(libDir, `libkrunfw.so.${so[1]}`));
          await Deno.symlink(`libkrunfw.so.${so[1]}`, r.path.join(libDir, "libkrunfw.so"));
        } else {
          await Deno.symlink(krunfwName, r.path.join(libDir, "libkrunfw.dylib"));
        }

        await r.activation.addLink(msb, r.path.join(prefixDir, "bin", "microsandbox"));
      }
    },
  },
  tests: {
    func: async ({ pkgVersion, exe, unix }) => {
      if (r.coerceSemVer(await r.$`${exe("msb")} --version`.text()) !== pkgVersion) {
        throw new Error(`unexpected version returned from binary`);
      }

      if (unix && r.coerceSemVer(await r.$`microsandbox --version`.text()) !== pkgVersion) {
        throw new Error(`microsandbox alias not working`);
      }
    },
  },
});
