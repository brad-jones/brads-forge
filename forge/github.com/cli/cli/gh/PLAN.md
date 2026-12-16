# Recipe Plan: gh

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../../.apm/skills/forge-recipe/references/recipe-examples.md)\
> **Closest existing recipe (Go, compiled from source):** [gosh](../../../mvdan/sh/gosh/recipe.ts)

## Package Summary

| Field       | Value                                                     |
| ----------- | --------------------------------------------------------- |
| Name        | `gh`                                                      |
| Upstream    | `https://github.com/cli/cli`                              |
| Description | GitHub's official command line tool                       |
| License     | `MIT`                                                     |
| Homepage    | `https://cli.github.com`                                  |
| Recipe dir  | `forge/github.com/cli/cli/gh/` (package name ≠ repo name) |

### Why a custom build (not the pre-built release binaries)

Upstream `gh` only discovers extensions inside `${XDG_DATA_HOME:-~/.local/share}/gh/extensions/gh-*` (`Manager.list()`
in `pkg/cmd/extension/manager.go`). It never looks at `$PATH`. Extensions that a package manager installs (eg: our
`gh-aw` package at `$CONDA_PREFIX/bin/gh-aw`) are therefore invisible. Worse, `aw`, `stack` and `webhook` are on a hard
coded "official extension" list (`pkg/extensions/official.go`). When no installed extension provides one of those names,
`gh` registers a hidden stub command that prompts to `gh extension install` it. The stub also blocks `gh alias set aw
...`.

Upstream tracks this as [cli/cli#7209](https://github.com/cli/cli/issues/7209), which is open with no implementation.

This package compiles `gh` from the tagged source tarball with [`extensions-on-path.patch`](./extensions-on-path.patch)
applied, adding git style `$PATH` discovery:

- After scanning the install dir, `Manager.list()` also scans each **absolute** `$PATH` entry for `gh-*` regular files
  that are executable (on Windows: `gh-*.exe` only, because other `PATHEXT` types would need a shell).
- Precedence: install dir extensions first, then the first match in `$PATH` order. Duplicate names are dropped.
- These are `LocalKind` extensions flagged `onPath`, so `gh extension upgrade` refuses them ("local extension") and `gh
  extension remove` only ever touches the install dir. Pixi's binaries can never be deleted by `gh`.
- On Windows `Dispatch` executes `onPath` extensions directly instead of through `sh` (Git Bash).
- A missing install dir is no longer treated as an error, so `$PATH` extensions work on a fresh machine.

Because `list()` feeds both command registration (`pkg/cmd/root/root.go`) and `Dispatch`, `gh aw ...` then resolves to
the real `gh-aw` on `$PATH`. The official extension stub is skipped because the command name is already taken.

The patch was developed against `v2.107.0` and rebased onto `v2.108.0`, and verified on both:

- `go test ./pkg/cmd/extension/ ./pkg/cmd/root/` passes, including new unit tests for PATH discovery. The tests are not
  shipped in the patch to keep it small and less likely to conflict on version bumps.
- Run against the real `gh-aw` 1.4.14 with empty config and data dirs: `gh aw version` dispatches to `gh-aw`, `gh
  extension list` shows `gh aw`, `gh --help` lists it under EXTENSION COMMANDS, `gh extension remove aw` refuses, and
  without `gh-aw` on `$PATH` the official stub prompt still appears.

## Version Source

- **Method:** GitHub tags via `r.latestGithubTag`
- **Tag format:** `v2.107.0`
- **Filter:** `/^v\d+\.\d+\.\d+$/` (excludes any `-rc`/pre-release tags)
- **Owner/Repo:** `cli` / `cli`

## Source Assets

- **Source:** `https://github.com/cli/cli/archive/refs/tags/${tag}.tar.gz` (single platform independent source)
- **Checksum strategy:** `await r.digestFromUrl(url)` (must be awaited for non platform-keyed sources)
- **Patches:** `patches: [<abs path to extensions-on-path.patch>]` on the source, resolved from the recipe's directory
  (`import.meta.dirname`) because the rattler `recipe.yaml` is generated into `generated/<platform>/<version>-<build>/`.
  rattler-build applies patches with `-p1` semantics after extracting the source.
- No upstream release assets are used, so no OS/arch asset mapping is needed.

### GOOS / GOARCH Mapping

| Pixi OS | GOOS      |
| ------- | --------- |
| `linux` | `linux`   |
| `osx`   | `darwin`  |
| `win`   | `windows` |

| Pixi Arch           | GOARCH  |
| ------------------- | ------- |
| `64`                | `amd64` |
| `arm64` / `aarch64` | `arm64` |

### Supported Platforms

- [x] linux-64
- [x] linux-aarch64
- [x] osx-64
- [x] osx-arm64
- [x] win-64
- [x] win-arm64

## Build Steps

1. Requirements: `build: ["go >=1.27"]`, because `go.mod` at v2.108.0 declares `go 1.27.3` / `toolchain go1.27.5`. This
   forge publishes `go 1.27.5` (`forge/go.dev/go`), which wins over conda-forge under strict channel priority.
2. Locate the module root by globbing `go.mod`, then `*/go.mod`, as `gosh` does.
3. Run `go build -trimpath -ldflags "-s -w -X github.com/cli/cli/v2/internal/build.Version=${tag} -X
   github.com/cli/cli/v2/internal/build.Date=${YYYY-MM-DD}" -o $PREFIX/bin/gh(.exe) ./cmd/gh` with `GOOS`/`GOARCH`
   mapped from the target, `CGO_ENABLED=0`, `GOTOOLCHAIN=local`, and `GOPATH`/`GOMODCACHE`/`GOCACHE` under `srcDir`.
   This mirrors upstream `script/build.go`, which sets the same two `-X` flags. The OAuth client ID/secret used by `gh
   auth login` already default to upstream's public values in `internal/authflow/flow.go`, so no extra flags are needed.
4. Run `chmod 755` on Unix.
5. `dynamic_linking.binary_relocation: false` (static Go binary).
6. `build.number: 0`.

## Runtime Dependencies

- None. `git` is optional at runtime, the same as upstream and the conda-forge `gh` package.

## Test Strategy

1. **Version:** ``r.coerceSemVer(await r.$\``${exe("gh")} --version\`.text()) === pkgVersion``(output starts with``gh
   version 2.108.0 (...)`).
2. **PATH extension discovery (proves the patch is applied):** copy the built `gh` binary into a temp dir as
   `gh-forgetest` (`.exe` on Windows), then run `gh forgetest --version` with that dir prepended to `PATH` and
   `XDG_DATA_HOME`/`GH_CONFIG_DIR` pointed at empty temp dirs. Without the patch this is `unknown command "forgetest"`.
   With it, `gh` dispatches to the copy, which prints `gh version ...`. Assert the version again. Because the copy is a
   real executable this works on every OS, including Windows `.exe` dispatch.

## Effect On Consumers

- This repo's [pixi.toml](../../../../../pixi.toml) lists `https://repo.prefix.dev/brads-forge` before `conda-forge`
  (strict priority), so once this is published `gh` resolves from brads-forge. After publishing, run `pixi update gh` to
  refresh `pixi.lock`.
- No change is needed to the `gh-aw` recipe: it already installs `$PREFIX/bin/gh-aw`.

## Known Caveat (gh-aw, not gh)

`gh aw upgrade` self-upgrades the extension when the installed `gh-aw` is older than the latest release. It refuses
(with an error) for anything other than a `gh extension install github/gh-aw` managed install, so this will fail
whenever the pixi pinned `gh-aw` lags upstream. Work around it with the hidden `gh aw upgrade --skip-extension-upgrade`
flag, or keep `gh-aw` current. The daily "new version available" notice is informational only.

## Verification Steps

```bash
task generate RECIPE=forge/github.com/cli/cli/gh/recipe.ts
ls forge/github.com/cli/cli/gh/generated/
task dryrun RECIPE=forge/github.com/cli/cli/gh/recipe.ts
```

### Expected outcomes

- `task generate` writes `recipe.yaml` for all six platforms, each with the patch listed under the source.
- `task dryrun` applies the patch, compiles, and both tests pass on linux-64.
- If the patch fails to apply on a future version bump, regenerate it against the new tag (the changes are confined to
  `pkg/cmd/extension/manager.go` and `pkg/cmd/extension/extension.go`).
