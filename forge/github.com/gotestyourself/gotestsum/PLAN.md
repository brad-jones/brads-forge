# Build Plan: gotestsum

General reference for the recipe DSL and library helpers: the `forge-recipe` skill
(`.agents/skills/forge-recipe/SKILL.md`, source `xcaf/skills/forge-recipe/forge-recipe.xcaf`). The closest existing
example is `forge/github.com/go-task/task/recipe.ts` (Go binary release with `fileName`).

## 1. Package Summary

| Field       | Value                                                                                    |
| ----------- | ---------------------------------------------------------------------------------------- |
| Name        | `gotestsum`                                                                              |
| Upstream    | https://github.com/gotestyourself/gotestsum                                              |
| Recipe path | `forge/github.com/gotestyourself/gotestsum/recipe.ts`                                    |
| Homepage    | https://github.com/gotestyourself/gotestsum (upstream sets none)                         |
| Summary     | `go test` runner with output optimized for humans, JUnit XML for CI, and a results table |
| License     | `Apache-2.0`                                                                             |
| Description | `https://raw.githubusercontent.com/gotestyourself/gotestsum/refs/heads/main/README.md`   |

## 2. Version Source

- `r.latestGithubTag({ owner: "gotestyourself", repo: "gotestsum" })`.
- Tags are `vX.Y.Z` (latest `v1.13.0`); the default filter (no `-`) is sufficient.

## 3. Source Assets

Release assets for tag `v1.13.0` (note the `v` is dropped in asset names):

```
gotestsum_1.13.0_<os>_<arch>.tar.gz
gotestsum-1.13.0-checksums.txt
```

- OS: `linux`, `darwin`, `windows` (also `freebsd`, `illumos`, which are ignored). Windows is also a `.tar.gz`.
- Arch: `amd64`, `arm64` (also `armv6`, `ppc64le`, `s390x`, which are not packaged).
- `osMap: { osx: "darwin", win: "windows" }`, `archMap: { "64": "amd64", "arm64": "arm64", "aarch64": "arm64" }`.
- `fileName: (tag, os, arch) => gotestsum_${coerceSemVer(tag)}_${os}_${arch}.tar.gz`.
- Checksums: the GitHub API `digest` field is used; the `-checksums.txt` file is the fallback.

## 4. Build Steps

- Archives contain `gotestsum`, `LICENSE` and `README.md`; rattler-build extracts into `$SRC_DIR/<asset name>/`.
- `r.moveGlob("./gotestsum*/gotestsum*", ${prefixDir}/bin/${exe("gotestsum")})`, then `chmod 0o755` on unix.
- `build.number: 0`, `dynamic_linking.binary_relocation: false`.
- No `requirements.run`: it shells out to `go test`, but users manage their own Go toolchain.

## 5. Test Strategy

Run ``r.$\``${exe("gotestsum")} --version\`` and assert ``r.coerceSemVer(output) === pkgVersion``.

## 6. Supported Platforms

```
platforms: ["linux-64", "linux-aarch64", "osx-64", "osx-arm64", "win-64", "win-arm64"]
```

Declared explicitly so the `ppc64le`/`s390x` assets are not built.

## 7. Verification Steps

```bash
task generate RECIPE=forge/github.com/gotestyourself/gotestsum/recipe.ts
task dryrun RECIPE=forge/github.com/gotestyourself/gotestsum/recipe.ts
```

Inspect `forge/github.com/gotestyourself/gotestsum/generated/` after `generate`.
