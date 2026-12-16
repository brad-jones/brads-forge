# Recipe Plan: gh-aw

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                             |
| ----------- | --------------------------------- |
| Name        | `gh-aw`                           |
| Upstream    | `https://github.com/github/gh-aw` |
| Description | GitHub Agentic Workflows CLI      |
| License     | `MIT`                             |
| Homepage    | `https://gh.io/gh-aw`             |

## Version Source

- **Method:** GitHub tags via `r.latestGithubTag`
- **Tag format:** `v1.4.8`
- **Filter:** none (default excludes tags containing `-`). Upstream flags nearly every release as a GitHub pre-release,
  so the newest tag is tracked rather than GitHub's stable "latest".
- **Owner/Repo:** `github` / `gh-aw`

## Source Assets

- **Release page:** https://github.com/github/gh-aw/releases
- **Asset naming pattern:** `{os}-{arch}` (`.exe` suffix on Windows), eg: `linux-amd64`, `windows-arm64.exe`
- **Archive format:** none, each asset is a bare binary. Lands at `$SRC_DIR/<asset-name>/<asset-name>`
- **Checksum strategy:** GitHub asset digest (falls back to `checksums.txt`)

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

Upstream also ships `linux-386`, `linux-arm`, `freebsd-*` and `android-arm64`, which are intentionally not packaged. The
`gh-aw-wasm-*.tar.gz` asset is ignored.

## Build Steps

1. Move the single file out of the asset directory (`./*/*`) to `$PREFIX/bin/gh-aw[.exe]`
2. `chmod 755` on Unix

## Runtime Dependencies

None. (The binary is normally installed as a `gh` extension, but also runs standalone as `gh-aw`.)

## Test Strategy

- **Command:** `gh-aw --version`
- **Expected output format:** `gh aw version v1.4.8`
- **Validation:** `r.coerceSemVer(output)` equals `pkgVersion`

## Verification Steps

```bash
task generate RECIPE=forge/github.com/github/gh-aw/recipe.ts
ls forge/github.com/github/gh-aw/generated/
task dryrun RECIPE=forge/github.com/github/gh-aw/recipe.ts
```
