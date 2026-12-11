# Recipe Plan: tinygo

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

Requested in [brad-jones/brads-forge#241](https://github.com/brad-jones/brads-forge/issues/241).

## Package Summary

| Field       | Value                                                                                                           |
| ----------- | --------------------------------------------------------------------------------------------------------------- |
| Name        | `tinygo`                                                                                                        |
| Upstream    | `https://github.com/tinygo-org/tinygo`                                                                          |
| Description | Go compiler for small places. Microcontrollers, WebAssembly (WASM/WASI), and command-line tools. Based on LLVM. |
| License     | `BSD-3-Clause AND Apache-2.0 WITH LLVM-exception`                                                               |
| Homepage    | `https://tinygo.org`                                                                                            |

GitHub reports the license as `NOASSERTION`. The upstream `LICENSE` is the Go style BSD-3-Clause text, and states that
TinyGo includes portions of LLVM (Apache-2.0 WITH LLVM-exception), which is statically linked into the binary.

README for `about.description`: `https://raw.githubusercontent.com/tinygo-org/tinygo/refs/heads/dev/README.md` (the
default branch is `dev`).

## Version Source

- **Method:** GitHub tags, `r.latestGithubTag({ owner, repo })`
- **Tag format:** `v0.45.0`
- **Filter:** none needed, the default filter already drops pre-release tags containing `-`
- **Owner/Repo:** `tinygo-org/tinygo`

## Source Assets

- **Release page:** https://github.com/tinygo-org/tinygo/releases
- **Asset naming pattern:** `tinygo{version}.{os}-{arch}.{ext}`, where `{version}` has no `v` prefix (eg:
  `tinygo0.45.0.linux-amd64.tar.gz`)
- **Archive format:** `.tar.gz` on linux & macOS, `.zip` on Windows. Each is around 160 to 180 MB compressed, about 1.3
  GB extracted
- **Checksum strategy:** GitHub API asset `digest` (handled automatically by `r.githubReleaseAssets`). No checksum files
  are published
- **Ignored assets:** `*.deb` packages

Use `r.githubReleaseAssets` with an explicit `fileName` so the `.deb` assets never match:

```typescript
fileName: (tag, os, arch) => `tinygo${tag.replace(/^v/, "")}.${os}-${arch}.${os === "windows" ? "zip" : "tar.gz"}`,
```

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
| `armv7l`            | `arm`        |

### Supported Platforms

- [x] linux-64
- [x] linux-aarch64
- [x] osx-64
- [x] osx-arm64
- [x] linux-armv7l (not in the CI build matrix in `.github/workflows/main.yaml`, so it is only published once that
      matrix includes it)
- [x] win-64
- [ ] win-arm64 (no upstream binary, the platform is simply absent from the sources)

## Build Steps

The archive is a self contained tree with a single top level `tinygo/` directory:

```
tinygo/bin/tinygo        # tinygo.exe on Windows
tinygo/bin/wasm-opt      # wasm-opt.exe on Windows
tinygo/lib/...           # musl, wasi-libc, picolibc, compiler-rt, etc.
tinygo/src/...           # TinyGo's runtime & stdlib overrides
tinygo/targets/...       # target JSON & linker scripts
```

TinyGo finds its root ("TINYGOROOT") in this order: the `$TINYGOROOT` env var, then `dirname(dirname(os.Executable()))`
if it contains `src/runtime`. It finds `wasm-opt` at `$TINYGOROOT/bin/wasm-opt` first, then on `PATH`. So the tree must
stay together and only `tinygo` itself should be exposed on `PATH`, keeping the bundled `wasm-opt` from clashing with
the `binaryen` package.

1. Locate the extracted tree root: the directory containing `bin/<exe("tinygo")>` (glob `./**/bin/tinygo*`, then take
   `dirname(dirname(match))`). Don't hard code whether rattler-build stripped the top level `tinygo/` directory.
2. Move the whole tree to `$PREFIX/lib/tinygo`.
3. On unix, `chmod 0o755` every file in `$PREFIX/lib/tinygo/bin`.
4. Expose the `tinygo` binary:
   - **unix:** relative symlink `$PREFIX/bin/tinygo -> ../lib/tinygo/bin/tinygo`. On linux `os.Executable()` resolves
     symlinks, so root detection works even without activation.
   - **Windows:** `r.activation.addLink("$CONDA_PREFIX/lib/tinygo/bin/tinygo.exe", "$CONDA_PREFIX/bin/tinygo.exe")`
     (hard link created by activation scripts, same as other recipes).
5. Set `TINYGOROOT=$CONDA_PREFIX/lib/tinygo` with `r.activation.addEnvVars`. This is required on Windows (a hard link
   defeats root detection) and on macOS, where `os.Executable()` may return the symlink path rather than its target.

Build config: `number: 0`, `dynamic_linking: { binary_relocation: false, overlinking_behavior: "ignore" }`. The tree
contains many prebuilt objects/archives, relocation must not touch them.

## Runtime Dependencies

- `go >=1.26`: TinyGo 0.45 shells out to a Go toolchain (`go list`, `go env`) and requires Go >= 1.26. Note that
  brads-forge publishes its own `go` package, so under strict channel priority this resolves from brads-forge.
- `wasm-tools`: used by `-target=wasip2` (`wasm-tools component new`). Already published by brads-forge.

Neither `go` nor `wasm-tools` is available for `linux-armv7l` on brads-forge or conda-forge, so `requirements` is a
function that omits both on that platform (otherwise the package would be uninstallable there).

## Test Strategy

- **Command:** `${exe("tinygo")} version`, needs `go` on `PATH` (provided by the `go` run dependency in the test env)
- **Expected output format:** `tinygo version 0.45.0 linux/amd64 (using go version go1.26.x and LLVM version 20.x)`
- **Validation:** take the 3rd whitespace separated token & compare `r.coerceSemVer(token)` against `pkgVersion`. Do not
  coerce the whole line, it contains several version numbers.
- **Root detection check:** `${exe("tinygo")} env TINYGOROOT` must resolve to `<prefix>/lib/tinygo` (proves the tree &
  the env var / symlink wiring survived packaging).
- **wasm-opt isolation check (unix):** assert `$PREFIX/bin/wasm-opt` does not exist.

## Verification Steps

```bash
task generate RECIPE=forge/github.com/tinygo-org/tinygo/recipe.ts
ls forge/github.com/tinygo-org/tinygo/generated/
task dryrun RECIPE=forge/github.com/tinygo-org/tinygo/recipe.ts
```

### Expected outcomes

- `task generate` produces recipe YAML for linux-64, linux-aarch64, linux-armv7l, osx-64, osx-arm64 & win-64 (no
  win-arm64)
- `task dryrun` builds & passes tests on linux-64. Expect a slow build, the package is ~1.3 GB uncompressed
- If either fails, diagnose the error and update the recipe accordingly

## Decisions

- `go >=1.26` & `wasm-tools` are `run` dependencies (except on `linux-armv7l`, see above).
- `linux-armv7l` is packaged from the `linux-arm` asset.
- No `__glibc` run requirement: `bin/tinygo` & `bin/wasm-opt` are statically linked (rattler-build reports no linked
  libraries for either).
- The test runs `go telemetry off` first. The go command's telemetry forks a detached child that keeps writing to
  `$HOME/.config/go` (the throwaway test dir) after exit, racing rattler-build's cleanup & failing the test with
  "Directory not empty". The `GOTELEMETRY` env var does not prevent this, `go telemetry off` does.
