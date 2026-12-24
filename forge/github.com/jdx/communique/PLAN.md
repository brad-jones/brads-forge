# Build Plan: communique

> This plan is self-contained. For general reference on the recipe DSL and available library helpers, see
> `xcaf/skills/forge-recipe/forge-recipe.xcaf` (compiled from `.claude/skills/forge-recipe/SKILL.md`).

## 1. Package Summary

- **Name:** `communique`
- **Upstream:** https://github.com/jdx/communique
- **What it does:** Generates editorialized release notes from git history using an LLM. Rust CLI by the maintainer of
  `mise`.
- **Homepage:** https://communique.jdx.dev
- **License:** MIT (SPDX: `MIT`)
- **Runtime dependencies:** none (calls out to LLM APIs over the network; `git` is expected on the user's machine but is
  not bundled).

## 2. Version Source

`r.latestGithubTag({ owner: "jdx", repo: "communique" })`. Tags are plain `vX.Y.Z` (latest at time of writing:
`v1.11.0`), so no `tagFilter` is needed.

## 3. Source Assets

Rust target-triple naming, e.g. for `v1.11.0`:

```
communique-aarch64-apple-darwin.tar.gz
communique-aarch64-pc-windows-msvc.zip
communique-aarch64-unknown-linux-gnu.tar.gz
communique-aarch64-unknown-linux-musl.tar.gz
communique-x86_64-pc-windows-msvc.zip
communique-x86_64-unknown-linux-gnu.tar.gz
communique-x86_64-unknown-linux-musl.tar.gz
```

There is **no `x86_64-apple-darwin`** asset. Shell completions (`communique.bash|fish|zsh|powershell`), a usage spec and
a sigstore bundle are also attached; they are ignored.

```typescript
osMap: { "osx": "apple-darwin", "win": "pc-windows-msvc", "linux": "unknown-linux-gnu" },
archMap: { "64": "x86_64" },
```

Linux is published as two build variants: `gnu` (requires `__glibc >=2.17`) and `musl` (`downPrioritize: 1`, so the
solver prefers gnu where glibc exists). The musl binaries are statically linked (verified with `file`), so they run on
the glibc build host and keep the native test. Each variant's assets are resolved with a separate `githubReleaseAssets`
call using a different `linux` osMap value. macOS and Windows are built once, without a variant.

**Checksums:** none published as files, but the GitHub release API supplies a sha256 `digest` per asset which
`r.githubReleaseAssets` uses automatically.

## 4. Build Steps

Archives are flat (verified on the linux-64 tarball: a single `communique` file at the root).

```typescript
func: async ({ prefixDir, exe, unix }) => {
  const dst = r.path.join(prefixDir, "bin", exe("communique"));
  await r.moveGlob("./communique*/communique*", dst);
  if (unix) await Deno.chmod(dst, 0o755);
},
```

`dynamic_linking: { binary_relocation: false, overlinking_behavior: "ignore" }`.

## 5. Test Strategy

Run `communique --version` and compare `r.coerceSemVer(output)` to `pkgVersion`.

## 6. Supported Platforms

`linux-64, linux-aarch64, osx-arm64, win-64, win-arm64`

## 7. Verification Steps

```bash
task generate RECIPE=forge/github.com/jdx/communique/recipe.ts
task dryrun RECIPE=forge/github.com/jdx/communique/recipe.ts
```
