# Recipe Plan: microsandbox

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                                             |
| ----------- | ------------------------------------------------- |
| Name        | `microsandbox`                                    |
| Upstream    | `https://github.com/superradcompany/microsandbox` |
| Description | Local and cloud microVM sandboxes for AI agents   |
| License     | `Apache-2.0`                                      |
| Homepage    | `https://microsandbox.dev`                        |

The CLI binary is `msb` (also invoked as `microsandbox`). It needs its companion `libkrunfw` shared library (the libkrun
guest kernel bundle) to boot microVMs.

## Version Source

- **Method:** GitHub tags via `r.latestGithubTag`
- **Tag format:** `v0.8.7`
- **Filter:** none needed. The default filter already drops pre-release tags containing `-` (eg: `v0.9.0-rc.2`).
- **Owner/Repo:** `superradcompany` / `microsandbox`

## Source Assets

- **Release page:** https://github.com/superradcompany/microsandbox/releases
- **Asset naming pattern:** `microsandbox-{os}-{arch}.tar.gz`
- **Archive format:** `.tar.gz` (Windows additionally ships a `.zip`; we use the `.tar.gz` for consistency)
- **Checksum strategy:** GitHub's per-asset `digest` field (the release also has a combined `checksums.sha256`, which
  `githubReleaseAssets` falls back to)

The release contains many other assets (`msb-*` bare binaries, `agentd-*`, `libkrunfw-*`, Go FFI libs, ...). Only the
`microsandbox-{os}-{arch}.tar.gz` bundles are wanted, so `fileName` is used to pin the exact name.

### OS Mapping

| Pixi OS | Asset string |
| ------- | ------------ |
| `linux` | `linux`      |
| `osx`   | `darwin`     |
| `win`   | `windows`    |

### Arch Mapping

| Pixi Arch           | Asset string |
| ------------------- | ------------ |
| `64`                | `x86_64`     |
| `arm64` / `aarch64` | `aarch64`    |

### Supported Platforms

- [x] linux-64
- [x] linux-aarch64
- [ ] osx-64 (no upstream build)
- [x] osx-arm64
- [x] win-64
- [x] win-arm64

## Build Steps

Archive contents (extracted under `./microsandbox-{os}-{arch}.tar.gz/`):

| Platform | Files                                     |
| -------- | ----------------------------------------- |
| linux    | `msb`, `libkrunfw.so.<major>.<min>.<pat>` |
| osx      | `msb`, `libkrunfw.<major>.dylib`          |
| win      | `msb.exe`, `libkrunfw.dll`                |

1. Move the `msb` binary to `$PREFIX/bin/msb` (`.exe` on Windows); `chmod 755` on Unix.
2. Unix: the `msb` binary has `RUNPATH=$ORIGIN/../lib:$ORIGIN`, so move the versioned `libkrunfw` library to
   `$PREFIX/lib/` and recreate the symlinks the upstream installer creates (`libkrunfw.so.<major>` and `libkrunfw.so` on
   Linux, `libkrunfw.dylib` on macOS).
3. Windows: move `libkrunfw.dll` next to `msb.exe` in `$PREFIX/bin`.
4. Unix: add a `microsandbox` -> `msb` alias with `r.activation.addLink` (upstream's installer does the same).

## Runtime Dependencies

None in conda. Note that running sandboxes needs hardware virtualisation (KVM on Linux, Hypervisor.framework on macOS,
Windows Hypervisor Platform on Windows), which is a host capability and can't be packaged.

## Test Strategy

- **Command:** `msb --version`
- **Expected output format:** `msb 0.8.7`
- **Validation:** Compare `r.coerceSemVer(output)` against `pkgVersion`
- **Alias check (Unix):** `microsandbox --version` returns the same version. The output is not distinguishable from
  `msb`, so this only proves the link resolves and runs.

`--version` does not touch KVM, so the test is safe on CI runners without virtualisation.

## Verification Steps

```bash
task generate RECIPE=forge/github.com/superradcompany/microsandbox/recipe.ts
ls forge/github.com/superradcompany/microsandbox/generated/
task dryrun RECIPE=forge/github.com/superradcompany/microsandbox/recipe.ts
```

### Expected outcomes

- `task generate` produces YAML for linux-64, linux-aarch64, osx-arm64, win-64 and win-arm64 only
- `task dryrun` builds and passes the test on the current platform

## Open Questions

- Build `number: 0`, stable releases only (no `0.9.0-rc.*`). OK?
- Should the `microsandbox` alias be shipped on Unix (mirrors the upstream installer), or only `msb`?
