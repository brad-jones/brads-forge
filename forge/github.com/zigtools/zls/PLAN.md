# Recipe Plan: zls

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                                                           |
| ----------- | --------------------------------------------------------------- |
| Name        | `zls`                                                           |
| Upstream    | https://github.com/zigtools/zls                                 |
| Description | A language server for Zig (autocomplete, goto definition, etc.) |
| License     | `MIT`                                                           |
| Homepage    | https://zigtools.org/zls/install/                               |

## Version Source

- **Method:** GitHub tags via `r.latestGithubTag`
- **Tag format:** bare semver, e.g. `0.17.0` (no `v` prefix)
- **Filter:** none needed (default excludes tags containing `-`)
- **Owner/Repo:** `zigtools/zls`

## Source Assets

- **Release page:** https://github.com/zigtools/zls/releases
- **Asset naming pattern:** `zls-{arch}-{os}.{ext}` (arch comes _before_ os), e.g. `zls-x86_64-linux.tar.xz`
- **Archive format:** `.tar.xz` on linux/macos, `.zip` on windows
- **Checksum strategy:** None published besides `.minisig` signatures. The GitHub API `digest` field on each asset is
  used automatically by `r.githubReleaseAssets`.
- **Archive layout:** flat (no top-level directory). Contains `zls` (or `zls.exe` + `zls.pdb` on windows), `LICENSE`,
  `README.md`. rattler-build extracts each asset into `$SRC_DIR/<asset-name>/`.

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
| `aarch64` | `aarch64`    |
| `arm64`   | `aarch64`    |

### Supported Platforms

- [x] linux-64
- [x] linux-aarch64
- [x] osx-64
- [x] osx-arm64
- [x] win-64
- [x] win-arm64 (`zls-aarch64-windows.zip`)

Other upstream targets (x86/arm/riscv/etc. linux, x86 windows, wasi) are ignored.

## Build Steps

1. Use an explicit `fileName` builder: `zls-${arch}-${os}.${os === "windows" ? "zip" : "tar.xz"}`.
2. Move `./zls-*/<exe("zls")>` to `$PREFIX/bin/<exe("zls")>` (the explicit name avoids matching `zls.pdb` on windows).
3. `chmod 755` on unix.

## Runtime Dependencies

None. ZLS locates a `zig` binary from `PATH` when present, but works without one, and this forge has no `zig` package.

## Test Strategy

- **Command:** `zls --version` (prints just the version, e.g. `0.17.0`)
- **Validation:** `r.coerceSemVer(output)` equals `pkgVersion`
- Invoked via ``r.$\``${exe("zls")} --version\``.

## Verification Steps

```bash
task generate RECIPE=forge/github.com/zigtools/zls/recipe.ts
ls forge/github.com/zigtools/zls/generated/
task dryrun RECIPE=forge/github.com/zigtools/zls/recipe.ts
```

### Expected outcomes

- `task generate` produces YAML for the six platforms in `generated/`
- `task dryrun` builds and passes the version test on the current platform

## Open Questions

- Should a `zig` runtime dependency be added later? (No `zig` package exists in the forge today.)
