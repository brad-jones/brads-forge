# Recipe Plan: jactionlint

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                                                      |
| ----------- | ---------------------------------------------------------- |
| Name        | `jactionlint`                                              |
| Upstream    | `https://github.com/jdx/jactionlint`                       |
| Description | Lint, fix and run GitHub Actions workflows before you push |
| License     | `MIT`                                                      |
| Homepage    | `https://jactionlint.jdx.dev`                              |

## Version Source

- **Method:** GitHub tags (`r.latestGithubTag`)
- **Tag format:** `v2.7.2`
- **Filter:** none needed
- **Owner/Repo:** `jdx` / `jactionlint`

## Source Assets

- **Release page:** https://github.com/jdx/jactionlint/releases
- **Asset naming pattern:** `jactionlint_{version}_{os}_{arch}.tar.gz` (`.zip` on Windows), where `{version}` has no `v`
  prefix
- **Archive format:** flat (no top-level directory). Contains `jactionlint` (`jactionlint.exe`), `LICENSE.txt`,
  `README.md`, `NOTICE.md`, `CONTRIBUTING.md`, `docs/` and `man/`.
- **Checksum strategy:** single `jactionlint_{version}_checksums.txt` file per release (matches the default checksum
  file pattern, standard `<hash>  <filename>` format)

### OS Mapping

| Pixi OS | Asset string |
| ------- | ------------ |
| `linux` | `linux`      |
| `osx`   | `darwin`     |
| `win`   | `windows`    |

### Arch Mapping

| Pixi Arch           | Asset string |
| ------------------- | ------------ |
| `64`                | `amd64`      |
| `arm64` / `aarch64` | `arm64`      |

### Supported Platforms

- [x] linux-64
- [x] linux-aarch64
- [x] osx-64
- [x] osx-arm64
- [x] win-64
- [x] win-arm64

## Build Steps

1. The archive is auto-extracted flat into the work dir.
2. Move `./jactionlint*` to `$PREFIX/bin/` using `exe("jactionlint")`. Only the binary matches at the top level (`docs/`
   and `man/` are directories, which the glob must not pick up).
3. `chmod 755` on Unix.

## Runtime Dependencies

None. shellcheck and pyflakes are optional upstream integrations and are intentionally not required.

## Test Strategy

- **Command:** `jactionlint --version` (invoked via `exe("jactionlint")`)
- **Expected output format:** `2.7.2` followed by build info lines
- **Validation:** `r.coerceSemVer(output)` equals `pkgVersion`

## Verification Steps

```bash
task generate RECIPE=forge/github.com/jdx/jactionlint/recipe.ts
ls forge/github.com/jdx/jactionlint/generated/
task dryrun RECIPE=forge/github.com/jdx/jactionlint/recipe.ts
```

### Expected outcomes

- `task generate` produces YAML files in `generated/` for the 6 supported platforms
- `task dryrun` builds and passes tests on the current platform

## Open Questions

None. Confirmed: no runtime dependencies.
