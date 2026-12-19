# Inspect and troubleshoot a workspace

## Start with the failing environment

Read the manifest, the failing command, and its error. Check the environment selector and package source before changing
dependencies.

```bash
pixi --version
pixi info
pixi workspace environment list
pixi task list --environment analysis
pixi list --environment analysis --locked
pixi tree --environment analysis --locked
pixi tree --environment analysis --invert numpy --locked
```

Use the actual environment and package names. `list` and `tree` can normally refresh a stale lock; `--locked` requires
manifest/lock agreement instead. If the lock is stale and the goal is to inspect its existing contents, use `--frozen`
or read pixi.lock directly. `info --extended` adds environment/cache sizes and is useful for storage questions rather
than every diagnosis.

## Search for an available conda package

```bash
pixi search numpy --channel conda-forge
pixi search bioconductor-dnabarcodes --channel conda-forge --channel bioconda
```

Search is for conda packages. For PyPI dependency questions, read the mixed-source reference and the selected feature's
PyPI requirements.

## Fix the cause before rebuilding

| Symptom                             | Next focused check or action                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| Module missing                      | Confirm the package is declared in a feature included by the selected environment    |
| Wrong interpreter or binary         | Use `pixi run -e <env> --executable <command>`; check that command's path/version    |
| Unsatisfiable versions              | Inspect constraints, channels, platforms, and shared solve groups                    |
| Stale lock rejected by locked       | Review the manifest change, then regenerate with `pixi lock` if updating is intended |
| Broken installed package            | Reinstall that package in the affected environment                                   |
| Disk usage from temporary execution | Inspect cache sizes, then remove exec cache if that is the intended scope            |

```bash
# Targeted reinstall from an existing matching lock
pixi reinstall --environment analysis --locked numpy

# Reinstall the affected environment, not every environment
pixi reinstall --environment analysis --locked

# Remove only the affected environment when a clean rebuild is needed
pixi clean --environment analysis
pixi install --environment analysis --locked

# Remove the shared cache used by temporary exec environments
pixi clean cache --exec
```

Distinguish solver conflicts, installation failures, and application exceptions. A traceback that reaches the script and
raises its own ValueError calls for application diagnosis, not an automatic environment rebuild. If chained add commands
fail, inspect the manifest/lock diff before retrying: an earlier add may already have succeeded, and `&&` does not roll
it back.

Reinstall may update a stale lock without locked/frozen. Clean removes installed environment data; cache cleaning
affects shared caches and future downloads. Do not delete the lock file or clear all caches as a routine first repair.
Stop on a failed command and use its error to choose the next check.

## References

- CLI options: `pixi info --help`, `pixi list --help`, `pixi tree --help`, `pixi search --help`
- CLI options: `pixi reinstall --help`, `pixi clean --help`, `pixi clean cache --help`
- [Environment structure](../references/official/environment.md)
- [Lock policy](../references/official/lock-file.md)
- [Pixi configuration](../references/official/configuration.md)
