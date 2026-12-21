# Recipe Plan: opencode

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                                 |
| ----------- | ------------------------------------- |
| Name        | `opencode`                            |
| Upstream    | https://github.com/anomalyco/opencode |
| Description | The open source coding agent.         |
| License     | `MIT`                                 |
| Homepage    | https://opencode.ai                   |

## Version Source

- **Method:** custom function reading the GitHub `releases/latest` API (tags are pushed before release assets exist)
- **Tag format:** `v2.6.6`
- **Filter:** none needed
- **Owner/Repo:** `anomalyco` / `opencode`

## Source Assets

Pattern: `opencode-<os>-<arch>.<ext>` (`.tar.gz` on linux, `.zip` on macOS/Windows). A single `SHA256SUMS` file lists
every asset (matched by the default checksum file pattern).

| Platform      | Asset                         |
| ------------- | ----------------------------- |
| linux-64      | `opencode-linux-x64.tar.gz`   |
| linux-aarch64 | `opencode-linux-arm64.tar.gz` |
| osx-64        | `opencode-darwin-x64.zip`     |
| osx-arm64     | `opencode-darwin-arm64.zip`   |
| win-64        | `opencode-windows-x64.zip`    |
| win-arm64     | `opencode-windows-arm64.zip`  |

`osMap: { osx: "darwin", win: "windows" }`, `archMap: { "64": "x64", "aarch64": "arm64" }`, `fileName` builds the name
with the matching extension. Linux is published as `gnu` and `musl` build variants (musl is dynamically linked, so its
test is skipped). Excluded: `-baseline` and desktop installers.

## Build Steps

Archives contain a single flat file (`opencode` / `opencode.exe`). Move it to `$PREFIX/bin/` and `chmod 755` on unix.
`binary_relocation: false`.

## Test Strategy

`opencode --version` must equal the package version.

## Verification Steps

```bash
task generate RECIPE=forge/github.com/anomalyco/opencode/recipe.ts
task dryrun RECIPE=forge/github.com/anomalyco/opencode/recipe.ts
```
