# Recipe Plan: zlint

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                             |
| ----------- | --------------------------------- |
| Name        | `zlint`                           |
| Upstream    | https://github.com/DonIsaac/zlint |
| Description | A linter for the Zig language     |
| License     | `MIT`                             |
| Homepage    | https://donisaac.github.io/zlint  |

## Version Source

- **Method:** GitHub tags via `r.latestGithubTag`
- **Tag format:** `v` prefixed semver, e.g. `v0.10.0`
- **Filter:** none needed (default excludes tags containing `-`)
- **Owner/Repo:** `DonIsaac/zlint`

## Source Assets

- **Release page:** https://github.com/DonIsaac/zlint/releases
- **Asset naming pattern:** `zlint-{os}-{arch}` (plus `.exe` on Windows), e.g. `zlint-linux-x86_64`
- **Archive format:** none — each asset is a single raw executable
- **Checksum strategy:** the GitHub API `digest` field on each asset (no checksum files are published)

### OS Mapping

| Pixi OS | Asset string |
| ------- | ------------ |
| `linux` | `linux`      |
| `osx`   | `macos`      |
| `win`   | `windows`    |

### Arch Mapping

| Pixi Arch           | Asset string |
| ------------------- | ------------ |
| `64`                | `x86_64`     |
| `arm64` / `aarch64` | `aarch64`    |

### Supported Platforms

- [x] linux-64
- [x] linux-aarch64
- [x] osx-64
- [x] osx-arm64
- [x] win-64
- [x] win-arm64

(Upstream also ships `linux-loongarch64` and `linux-riscv64`; these are not pixi platforms and are ignored.)

## Build Steps

1. The raw asset is copied by rattler-build into `$SRC_DIR/<target dir>/` unchanged (nothing to extract).
2. Move it to `$PREFIX/bin/zlint` (`zlint.exe` on Windows) with `r.moveGlob("./zlint-*/zlint-*", dst)`.
3. `chmod 755` on Unix.

## Runtime Dependencies

None.

## Test Strategy

- **Command:** `zlint --version`
- **Expected output format:** `v0.10.0`
- **Validation:** `r.coerceSemVer(output)` must equal `pkgVersion`

## Verification Steps

```bash
task generate RECIPE=forge/github.com/DonIsaac/zlint/recipe.ts
ls forge/github.com/DonIsaac/zlint/generated/
task dryrun RECIPE=forge/github.com/DonIsaac/zlint/recipe.ts
```

- `task generate` completes and produces a YAML file per platform in `generated/`
- `task dryrun` builds and passes the test on the current platform

## Open Questions

None.
