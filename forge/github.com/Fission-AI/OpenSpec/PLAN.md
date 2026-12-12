# Recipe Plan: openspec

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                                                  |
| ----------- | ------------------------------------------------------ |
| Name        | `openspec`                                             |
| Upstream    | `https://github.com/Fission-AI/OpenSpec`               |
| Description | Spec-driven development (SDD) for AI coding assistants |
| License     | `MIT`                                                  |
| Homepage    | `https://openspec.dev/`                                |

## Version Source

- **Method:** GitHub tags (`r.latestGithubTag`)
- **Tag format:** `v2.4.0`
- **Filter:** none needed. Pre-release tags such as `v1.6.0-beta.1` contain a `-` and are excluded by default
- **Owner/Repo:** `Fission-AI` / `OpenSpec`

## Source Assets

- **Release page:** https://github.com/Fission-AI/OpenSpec/releases
- **Asset naming pattern:** `openspec-{os}-{arch}[-musl].{ext}`
- **Archive format:** `.tar.gz` (linux, macOS), `.zip` (windows). Archives are flat, containing `openspec[.exe]` and
  `LICENSE` with no top-level directory. The binary is a single self-contained native executable (~95 MB)
- **Checksum strategy:** a combined `SHA256SUMS` file is published with every release; `r.githubReleaseAssets` picks it
  up automatically (its name matches the default `/checksum|sha256/i` pattern and the `.sha256` per-asset extension does
  not apply)

Because the archives are flat, `rattler-build` places them at `$SRC_DIR/<asset-name>/openspec[.exe]`, so the build glob
is `./openspec-*/openspec*`.

### OS Mapping

| Pixi OS | Asset string |
| ------- | ------------ |
| `linux` | `linux`      |
| `osx`   | `darwin`     |
| `win`   | `windows`    |

### Arch Mapping

| Pixi Arch | Asset string |
| --------- | ------------ |
| `64`      | `x64`        |
| `arm64`   | `arm64`      |

### Supported Platforms

- [x] linux-64 (variants: `gnu`, `musl`)
- [x] linux-aarch64 (variants: `gnu`, `musl`)
- [x] osx-64
- [x] osx-arm64
- [x] win-64
- [x] win-arm64

### Build Variants (linux)

Upstream ships both glibc and musl linux builds, so the recipe follows the `wasm-tools` pattern:

- `gnu`: asset `openspec-linux-{arch}.tar.gz`. Needs glibc >= 2.17 (checked with `readelf -V` on the x64 binary), so
  `requirements.run` is `__glibc >=2.17`.
- `musl`: asset `openspec-linux-{arch}-musl.tar.gz`. It is **dynamically** linked against musl (interpreter
  `/lib/ld-musl-x86_64.so.1`, verified with `file`), so it can not run on the glibc build host: `test: "skip"` and
  `downPrioritize: 1`.

The asset name is matched exactly via `fileName`, which is what keeps the `-musl` assets from colliding with the gnu
ones.

## Build Steps

1. Extract archive (automatic). The binary is at `./openspec-*/openspec[.exe]`
2. Move it to `$PREFIX/bin/openspec[.exe]` with `r.moveGlob`
3. `chmod 755` on unix

## Runtime Dependencies

None. The binary is self-contained (`__glibc >=2.17` for the `gnu` variant only).

## Test Strategy

- **Command:** `openspec --version`
- **Expected output format:** bare version, eg: `2.4.0` (verified on the linux-x64 asset)
- **Validation:** compare `r.coerceSemVer(output)` against `pkgVersion`
- **Invocation:** via `exe("openspec")` so Windows resolves `openspec.exe`

## Verification Steps

```bash
task generate RECIPE=forge/github.com/Fission-AI/OpenSpec/recipe.ts
ls forge/github.com/Fission-AI/OpenSpec/generated/
task dryrun RECIPE=forge/github.com/Fission-AI/OpenSpec/recipe.ts
```

### Expected outcomes

- `task generate` completes without errors and produces YAML files in `generated/` (including `gnu`/`musl` variants for
  linux)
- `task dryrun` builds and passes tests on the current platform (linux-64 `gnu`)

## Open Questions

- Should the musl variants be published, or only the glibc builds (simpler, matches most other recipes)?
