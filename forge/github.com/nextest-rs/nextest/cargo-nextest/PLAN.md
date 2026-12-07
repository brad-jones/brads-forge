# Recipe Plan: cargo-nextest

> **Skill reference:** [.apm/skills/forge-recipe/SKILL.md](../../../../../.apm/skills/forge-recipe/SKILL.md)\
> **DSL reference:**
> [.apm/skills/forge-recipe/references/recipe-dsl-reference.md](../../../../../.apm/skills/forge-recipe/references/recipe-dsl-reference.md)\
> **Examples:**
> [.apm/skills/forge-recipe/references/recipe-examples.md](../../../../../.apm/skills/forge-recipe/references/recipe-examples.md)

## Package Summary

| Field       | Value                                  |
| ----------- | -------------------------------------- |
| Name        | `cargo-nextest`                        |
| Upstream    | https://github.com/nextest-rs/nextest  |
| Description | A next-generation test runner for Rust |
| License     | `Apache-2.0 OR MIT`                    |
| Homepage    | https://nexte.st                       |

The package name differs from the repo name, so the recipe lives at
`forge/github.com/nextest-rs/nextest/cargo-nextest/recipe.ts`.

## Version Source

- **Method:** GitHub tags via `r.latestGithubTag`
- **Tag format:** `cargo-nextest-0.9.152` (the repo also carries `nextest-runner-*`, `nextest-metadata-*` etc. tags)
- **Filter:** `/^cargo-nextest-\d+\.\d+\.\d+$/` (also excludes pre-releases such as `cargo-nextest-0.9.152-b.1`)
- **Owner/Repo:** `nextest-rs/nextest`

## Source Assets

- **Release page:** https://github.com/nextest-rs/nextest/releases
- **Asset naming pattern:** `cargo-nextest-{version}-{rust-target-triple}.{tar.gz|zip}`
- **Archive format:** `.tar.gz` on Linux/macOS, `.zip` on Windows. Each archive holds a single flat binary
  (`cargo-nextest` / `cargo-nextest.exe`) with no top-level directory.
- **Checksum strategy:** per-asset `.sha256` files (`<hash>  <asset-name>`), resolved by hand in a custom `sources`
  function (the `r.githubReleaseAssets` helper can not key sources by build variant).

### Platform → asset mapping

| Pixi platform   | Asset triple                                                            |
| --------------- | ----------------------------------------------------------------------- |
| `linux-64`      | `x86_64-unknown-linux-gnu` (variant `gnu`), `...-musl` (variant `musl`) |
| `linux-aarch64` | `aarch64-unknown-linux-gnu` (`gnu`), `...-musl` (`musl`)                |
| `osx-64`        | `universal-apple-darwin`                                                |
| `osx-arm64`     | `universal-apple-darwin`                                                |
| `win-64`        | `x86_64-pc-windows-msvc` (`.zip`)                                       |
| `win-arm64`     | `aarch64-pc-windows-msvc` (`.zip`)                                      |

### Supported Platforms

- [x] linux-64
- [x] linux-aarch64
- [x] osx-64
- [x] osx-arm64
- [x] win-64
- [x] win-arm64

Upstream also ships i686 Windows, riscv64, FreeBSD and illumos builds; these have no matching pixi platform and are
skipped.

## Build Variants

`variants: { gnu: {}, musl: { downPrioritize: 1 } }`, same approach as `forge/github.com/rust-lang/rustup/recipe.ts`.
The gnu binary needs glibc ≥ 2.27, so `requirements` adds `__glibc >=2.27` to the `gnu` variant only. The musl build is
down-prioritized so the solver prefers gnu wherever it is installable.

## Build Steps

1. The archive is extracted into `$SRC_DIR/<asset-name>/` (the helper-style `target_directory`).
2. Move `./cargo-nextest-*/cargo-nextest*` to `$PREFIX/bin/cargo-nextest[.exe]`.
3. `chmod 755` on Unix.

`cargo nextest ...` works as a cargo subcommand automatically because `cargo-nextest` is on `PATH`.

## Runtime Dependencies

None beyond the `__glibc` virtual package on the gnu variant. The user is expected to provide `cargo`/Rust (eg: via the
forge's `rustup` package).

## Test Strategy

- **Command:** `cargo-nextest --version` (invoked via `exe("cargo-nextest")`)
- **Expected output:** `cargo-nextest 0.9.152 (26ebeda79 2026-11-13) ...`
- **Validation:** `r.coerceSemVer(output.split("\n")[0])` must equal `pkgVersion` (only the first line is used to avoid
  matching the commit date or hash).
- Additionally run `cargo-nextest nextest --version` to confirm the subcommand-style entrypoint works.

## Verification Steps

```bash
task generate RECIPE=forge/github.com/nextest-rs/nextest/cargo-nextest/recipe.ts
ls forge/github.com/nextest-rs/nextest/cargo-nextest/generated/
task dryrun RECIPE=forge/github.com/nextest-rs/nextest/cargo-nextest/recipe.ts
```

### Expected outcomes

- `task generate` succeeds and writes YAML files (including per-variant ones for Linux) to `generated/`.
- `task dryrun` builds and passes tests on the current platform.

## Open Questions

None.
