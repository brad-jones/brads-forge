# Recipe Plan: mbx

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                                                                        |
| ----------- | ---------------------------------------------------------------------------- |
| Name        | `mbx`                                                                        |
| Upstream    | `https://github.com/jdx/mr-boxington`                                        |
| Description | A shared build cache for Rust projects; reuses Cargo builds across worktrees |
| License     | `MIT`                                                                        |
| Homepage    | `https://mr-boxington.jdx.dev`                                               |

The upstream repo is named `mr-boxington` but the binary (and crates.io crate) is `mbx`, so the package is named `mbx`
and lives one level below the repo directory.

## Version Source

- **Method:** GitHub tags (`r.latestGithubTag`)
- **Tag format:** `v1.32.0`
- **Filter:** none needed (only `vX.Y.Z` release tags observed)
- **Owner/Repo:** `jdx` / `mr-boxington`

## Source Assets

- **Release page:** https://github.com/jdx/mr-boxington/releases
- **Asset naming pattern:** `mbx-{arch}-{os}.tar.gz` (`.zip` on Windows)
- **Archive format:** `.tar.gz` on Linux/macOS, `.zip` on Windows. Archives are flat (no top-level directory) and
  contain `mbx` (`mbx.exe`), `LICENSE` and `NOTICE`.
- **Checksum strategy:** single `SHA256SUMS` file per release (matches the default checksum file pattern, standard
  `<hash>  <filename>` format)
- Shell completion assets (`mbx.bash`, `mbx.fish`, ...) are published separately and are not packaged.

### OS Mapping

| Pixi OS | Asset string        |
| ------- | ------------------- |
| `linux` | `unknown-linux-gnu` |
| `osx`   | `apple-darwin`      |
| `win`   | `pc-windows-msvc`   |

### Arch Mapping

| Pixi Arch           | Asset string |
| ------------------- | ------------ |
| `64`                | `x86_64`     |
| `arm64` / `aarch64` | `aarch64`    |

### Supported Platforms

- [x] linux-64 (gnu, musl)
- [x] linux-aarch64 (gnu, musl)
- [ ] osx-64 (not published upstream)
- [x] osx-arm64
- [x] win-64
- [x] win-arm64

Linux is published as two build variants, `gnu` (requires `__glibc >=2.18`) and `musl` (down-prioritized so the solver
prefers `gnu` where both install). Because `githubReleaseAssets` does not support variants, sources are built manually
from the release's `SHA256SUMS`.

## Build Steps

1. The archive is auto-extracted flat into the work dir.
2. Move the `./mbx*` binary (`mbx` / `mbx.exe`; `LICENSE` and `NOTICE` do not match) to `$PREFIX/bin/` using
   `exe("mbx")`.
3. `chmod 755` on Unix.

## Runtime Dependencies

None. (It wraps `cargo`, but users bring their own Rust toolchain.)

## Test Strategy

- **Command:** `mbx --version` (invoked via `exe("mbx")`)
- **Expected output format:** contains the version, e.g. `mbx 1.32.0`
- **Validation:** `r.coerceSemVer(output)` equals `pkgVersion`

## Verification Steps

```bash
task generate RECIPE=forge/github.com/jdx/mr-boxington/mbx/recipe.ts
ls forge/github.com/jdx/mr-boxington/mbx/generated/
task dryrun RECIPE=forge/github.com/jdx/mr-boxington/mbx/recipe.ts
```

### Expected outcomes

- `task generate` completes and produces YAML files in `generated/` for the 5 supported platforms
- `task dryrun` builds and passes tests on the current platform

## Open Questions

None. Confirmed: package name `mbx`, with both `gnu` and `musl` Linux variants.
