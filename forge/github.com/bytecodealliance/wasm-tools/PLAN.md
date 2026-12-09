# Recipe Plan: wasm-tools

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                                                                    |
| ----------- | ------------------------------------------------------------------------ |
| Name        | `wasm-tools`                                                             |
| Upstream    | `https://github.com/bytecodealliance/wasm-tools`                         |
| Description | CLI and Rust libraries for low-level manipulation of WebAssembly modules |
| License     | `Apache-2.0 WITH LLVM-exception OR Apache-2.0 OR MIT`                    |
| Homepage    | `https://github.com/bytecodealliance/wasm-tools`                         |

## Version Source

- **Method:** GitHub tags (`r.latestGithubTag`)
- **Tag format:** `v1.264.0` (the asset names carry the version _without_ the `v`)
- **Filter:** none needed, all tags are `vX.Y.Z` releases
- **Owner/Repo:** `bytecodealliance` / `wasm-tools`

## Source Assets

- **Release page:** https://github.com/bytecodealliance/wasm-tools/releases
- **Asset naming pattern:** `wasm-tools-{version}-{arch}-{os}.{ext}` where `{os}` is one of `linux`, `musl`, `macos`,
  `windows`
- **Archive format:** `.tar.gz` (linux, macos), `.zip` (windows). Each extracts to a top-level
  `wasm-tools-{version}-{arch}-{os}/` directory containing `wasm-tools[.exe]`, `README.md` and the licence files
- **Checksum strategy:** none published; use the `digest` field the GitHub API returns for every asset (already handled
  by `r.githubReleaseAssets`)

### OS Mapping

| Pixi OS | Asset string |
| ------- | ------------ |
| `linux` | `linux`      |
| `osx`   | `macos`      |
| `win`   | `windows`    |

### Arch Mapping

| Pixi Arch | Asset string |
| --------- | ------------ |
| `64`      | `x86_64`     |
| `arm64`   | `aarch64`    |

### Supported Platforms

- [x] linux-64 (variants: `gnu`, `musl`)
- [x] linux-aarch64 (variants: `gnu`, `musl`)
- [x] osx-64
- [x] osx-arm64
- [x] win-64
- [x] win-arm64

Not packaged: `riscv64-linux` (no pixi platform) and `wasm32-wasip1` (not a native binary).

## Build Steps

1. Sources: call `r.githubReleaseAssets` twice (`osMap.linux` of `linux`, then `musl`) with an exact `fileName` (tag
   with the `v` stripped) and merge, keying `linux-64` / `linux-aarch64` by variant.
2. `variants: { gnu: {}, musl: { downPrioritize: 1, test: "skip" } }`. The musl assets are dynamically linked against
   `/lib/ld-musl-*.so.1` (Alpine builds), so they can not run on the glibc build host and their test is skipped.
3. `requirements` function: the gnu variant adds `run: ["__glibc >=2.28"]` (highest symbol version required by the
   x86_64 binary is `GLIBC_2.28`).
4. Build: `r.moveGlob("./wasm-tools-*/<exe>", $PREFIX/bin/exe("wasm-tools"))`, then `chmod 755` on unix.
5. `dynamic_linking: { binary_relocation: false, overlinking_behavior: "ignore" }`.

## Runtime Dependencies

None (beyond the `__glibc` virtual package on the gnu variant).

## Test Strategy

- **Command:** `wasm-tools --version`
- **Expected output format:** `wasm-tools 1.264.0 (9929c14cf 2026-12-02)`
- **Validation:** take the second whitespace-separated token and compare `r.coerceSemVer(...)` against `pkgVersion`
- **Platform-specific tests:** the musl variant's test is skipped (not runnable on a glibc host)

## Verification Steps

```bash
task generate RECIPE=forge/github.com/bytecodealliance/wasm-tools/recipe.ts
ls forge/github.com/bytecodealliance/wasm-tools/generated/
task dryrun RECIPE=forge/github.com/bytecodealliance/wasm-tools/recipe.ts
```

### Expected outcomes

- `task generate` produces YAML under `generated/` for every platform (two variants each for linux)
- `task dryrun` builds and passes the version test on the current platform
