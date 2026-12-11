# Recipe Plan: wit-bindgen

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                                                                                    |
| ----------- | ---------------------------------------------------------------------------------------- |
| Name        | `wit-bindgen`                                                                            |
| Upstream    | `https://github.com/bytecodealliance/wit-bindgen`                                        |
| Description | A language binding generator for WebAssembly interface types (the `wit-bindgen-cli` CLI) |
| License     | `Apache-2.0 WITH LLVM-exception OR Apache-2.0 OR MIT`                                    |
| Homepage    | `https://github.com/bytecodealliance/wit-bindgen`                                        |

The prebuilt CLI already includes every generator, including `moonbit` (`wit-bindgen moonbit ...`), `rust`, `c`, `cpp`,
`go`, `csharp`, `d` and `markdown`. Closes brad-jones/brads-forge#159.

## Version Source

- **Method:** GitHub tags (`r.latestGithubTag`)
- **Tag format:** `v0.64.0` (asset names carry the version _without_ the `v`)
- **Filter:** `/^v\d+\.\d+\.\d+$/`. The repo also has legacy tags such as `wit-bindgen-teavm-java-0.18.0` which would
  otherwise coerce to a (wrong) semver
- **Owner/Repo:** `bytecodealliance` / `wit-bindgen`

## Source Assets

- **Release page:** https://github.com/bytecodealliance/wit-bindgen/releases
- **Asset naming pattern:** `wit-bindgen-{version}-{arch}-{os}.{ext}` where `{os}` is `linux`, `macos` or `windows`
- **Archive format:** `.tar.gz` (linux, macos), `.zip` (windows). Each extracts to a top-level
  `wit-bindgen-{version}-{arch}-{os}/` directory containing `wit-bindgen[.exe]`, `README.md` and licence files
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

- [x] linux-64
- [x] linux-aarch64
- [x] osx-64
- [x] osx-arm64
- [x] win-64
- [x] win-arm64

Not packaged: `riscv64gc-linux` (no pixi platform).

## Build Steps

1. Archive is auto-extracted; the binary is at `./wit-bindgen-*/wit-bindgen[.exe]`
2. Move it to `$PREFIX/bin/wit-bindgen[.exe]` with `r.moveGlob`
3. `chmod 755` on Unix

## Runtime Dependencies

- `__glibc >=2.28` on linux (the Linux binary is dynamically linked against glibc, max symbol version `GLIBC_2.28`).
  Only glibc builds are published, so there is no musl variant.

## Test Strategy

- **Command:** `wit-bindgen --version`
- **Expected output format:** `wit-bindgen-cli 0.64.0` (version is the second whitespace separated token)
- **Validation:** Compare `r.coerceSemVer(version)` against `pkgVersion`

## Verification Steps

```bash
task generate RECIPE=forge/github.com/bytecodealliance/wit-bindgen/recipe.ts
ls forge/github.com/bytecodealliance/wit-bindgen/generated/
task dryrun RECIPE=forge/github.com/bytecodealliance/wit-bindgen/recipe.ts
```

## Open Questions

- None. The recipe mirrors the sibling `wasm-tools` recipe, minus the musl variants.
