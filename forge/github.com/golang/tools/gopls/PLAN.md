# Build Plan: gopls

General reference for the recipe DSL and library helpers: the `forge-recipe` skill
(`.agents/skills/forge-recipe/SKILL.md`, source `xcaf/skills/forge-recipe/forge-recipe.xcaf`). The closest existing
example is `forge/github.com/mvdan/sh/gosh/recipe.ts` (Go source build), which this recipe should mirror.

## 1. Package Summary

| Field       | Value                                                                              |
| ----------- | ---------------------------------------------------------------------------------- |
| Name        | `gopls`                                                                            |
| Upstream    | https://github.com/golang/tools/tree/master/gopls                                  |
| Recipe path | `forge/github.com/golang/tools/gopls/recipe.ts`                                    |
| Homepage    | https://go.dev/gopls                                                               |
| Docs        | https://pkg.go.dev/golang.org/x/tools/gopls                                        |
| Summary     | The official Go language server (LSP) developed by the Go team                     |
| License     | `BSD-3-Clause` (`LICENSE` at the repo root; `gopls/` has no own license)           |
| Description | `https://raw.githubusercontent.com/golang/tools/refs/heads/master/gopls/README.md` |

`golang/tools` is a multi-module repo; `gopls` is its own Go module (`golang.org/x/tools/gopls`) living in the `gopls/`
sub-directory. The package name differs from the repo name, hence the extra `gopls/` directory level.

## 2. Version Source

- Use `r.latestGithubTag({ owner: "golang", repo: "tools", tagFilter: /^gopls\/v\d+\.\d+\.\d+$/ })`.
- The repo also carries `v0.x.y` tags for the `golang.org/x/tools` module itself, plus `gopls/vX.Y.Z-pre.N`
  pre-releases. The filter keeps only stable `gopls/` tags.
- Example: raw tag `gopls/v0.24.0` → `r.coerceSemVer` yields `0.24.0` (currently the latest stable; `v0.25.0-pre.2` is
  excluded).

## 3. Source Assets

Upstream publishes **no binaries**. Compile from the GitHub source tarball of the tag:

```
https://github.com/golang/tools/archive/refs/tags/${tag}.tar.gz
# e.g. https://github.com/golang/tools/archive/refs/tags/gopls/v0.24.0.tar.gz
```

- The `/` in the tag works as-is in the archive URL (GitHub 302s to codeload).
- Single, platform-independent source: `sources: async (tag) => ({ url, sha256: await r.digestFromUrl(url) })`.
- Because the source is not platform-keyed, `platforms` MUST be declared explicitly (see §6).
- The tarball extracts to a top-level dir like `tools-gopls-v0.24.0/`; the module root is `<that>/gopls/` (contains
  `go.mod`). Locate it by globbing `${srcDir}/gopls/go.mod`, falling back to `${srcDir}/*/gopls/go.mod`.

## 4. Build Steps

- `requirements.build: ["go >=1.27"]` — `gopls/go.mod` at `gopls/v0.24.0` declares `go 1.27.0`. Must be `go` (the
  brads-forge `forge/go.dev/go` package, which wins under strict channel priority), NOT `go-nocgo`/`go-cgo`. brads-forge
  currently publishes go up to `1.27.5`.
- `gopls/go.mod` has no `replace` directive; it pulls `golang.org/x/tools` and other deps from the Go module proxy, so
  the build needs network access (available).
- Map target platform to `GOOS`/`GOARCH` (same maps as gosh):
  - OS: `linux→linux`, `osx→darwin`, `win→windows`
  - Arch: `64→amd64`, `arm64→arm64`, `aarch64→arm64`
- Run from the module dir:

  ```
  go build -trimpath \
    -ldflags "-s -w -X main.version=v${pkgVersion}" \
    -o ${prefixDir}/bin/${exe("gopls")} .
  ```

  The `-X` flag is required: when built from a tarball (no VCS, not via `go install …@version`) the main module version
  in build info is `(devel)`, so `gopls version` would not report the real version. Upstream's `gopls/main.go`
  unconditionally copies its linker-set `main.version` into `internal/version.VersionOverride`, so `main.version` is the
  variable to set (setting `VersionOverride` directly gets overwritten with `""`).
- Env: `GOOS`, `GOARCH`, `CGO_ENABLED=0`, `GOTOOLCHAIN=local`, and redirect `GOPATH`, `GOMODCACHE`, `GOCACHE` under
  `srcDir` so no caches leak into `$PREFIX`; `GOBIN=""`.
- `ensureDir` the `bin/` dir first; `chmod 0o755` on unix.
- `build.number: 0`, `dynamic_linking.binary_relocation: false`.
- No runtime `requirements.run`: gopls needs a `go` toolchain on PATH to be useful, but it is not a hard dependency and
  users typically manage Go themselves. (Open question — see below.)

## 5. Test Strategy

`gopls version` prints, as its first line:

```
golang.org/x/tools/gopls v0.24.0
```

Test via ``r.$\``${exe("gopls")} version\`.text()``, take the first line, and assert ``r.coerceSemVer(line) ===
pkgVersion``. This also verifies the ``-X VersionOverride``ldflag took effect (otherwise it would print``(devel)`).

## 6. Supported Platforms

```
platforms: ["linux-64", "linux-aarch64", "osx-64", "osx-arm64", "win-64", "win-arm64"]
```

Pure Go with `CGO_ENABLED=0`, so all six cross-compile from the CI build hosts.

## 7. Verification Steps

```bash
task generate RECIPE=forge/github.com/golang/tools/gopls/recipe.ts
task dryrun RECIPE=forge/github.com/golang/tools/gopls/recipe.ts
```

Inspect `forge/github.com/golang/tools/gopls/generated/` after `generate`.

## Open Questions

1. Should `go` be added as a `requirements.run` dependency? (Default in this plan: no.)
