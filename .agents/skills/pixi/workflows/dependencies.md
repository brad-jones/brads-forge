# Add, remove, update, and lock dependencies

## Identify dependency ownership

Read the manifest's dependencies, PyPI dependencies, features, and environments. Determine whether the requested package
is shared or belongs to a named feature. A feature can affect multiple environments; environment names need not match
feature names.

Use conda packages for the project's conda-managed stack and PyPI for packages or sources that need it. Pixi solves
conda first and then PyPI using that base. For mixed Python environments, make sure Python is available in the composed
conda dependencies. Keep package source choices consistent with the project.

## Add or remove a package

```bash
# Shared conda dependencies; quote constraints containing shell operators
pixi add 'python>=3.11,<3.13' numpy

# Dependencies belonging to a feature
pixi add --feature analysis scanpy
pixi add --feature dev pytest

# PyPI dependencies
pixi add --pypi requests
pixi add --feature dev --pypi pytest-cov

# Editable local Python package
pixi add --pypi --editable 'example-local-package @ ./packages/example-local-package'

# Remove from the same source and feature where declared
pixi remove --feature analysis scanpy
pixi remove --feature dev --pypi pytest-cov
```

In Pixi 0.71.1, add/remove have `--feature`, not `--environment`. To target a named environment, first identify its
owning feature. If needed, compose it using the [environments workflow](environments.md).

`--platform` restricts a dependency to an already-declared workspace platform. In pyproject.toml, Pixi also recognizes
native Python dependency declarations; inspect the actual edited section rather than assuming all PyPI dependencies are
in tool.pixi.pypi-dependencies.

## Choose update or upgrade

```bash
# Preview an update within existing manifest constraints
pixi update numpy --environment analysis --dry-run
pixi update numpy --environment analysis

# Preview a change to manifest version requirements
pixi upgrade numpy --feature analysis --dry-run
pixi upgrade numpy --feature analysis
```

Use these examples only when `analysis` is the relevant environment/feature. `update` preserves manifest requirements;
`upgrade` relaxes requirements and writes new ones. Unscoped update considers all environments and platforms; unscoped
upgrade considers all features. Prefer the requested packages and scope. A shared solve group may cause related lock
entries to change.

## Lock and installation policy

| Goal                                                         | Command                                         | Effect                         |
| ------------------------------------------------------------ | ----------------------------------------------- | ------------------------------ |
| Solve the workspace without installing its environments      | `pixi lock`                                     | Generate/update pixi.lock      |
| Preview lock generation without writing it                   | `pixi lock --dry-run`                           | Compute a candidate lock       |
| Install one environment with manifest/lock agreement         | `pixi install -e analysis --locked`             | Fail on a stale/missing lock   |
| Reproduce an existing lock without checking the manifest     | `pixi install -e analysis --frozen`             | Use locked versions            |
| Run using an already-installed environment and existing lock | `pixi run -e analysis --as-is python script.py` | No install and no lock refresh |

`pixi lock` solves the workspace; it has no `--environment` option in 0.71.1. `--no-install` is command-specific:
add/remove/upgrade can write manifest and lock changes without installing the target environment; update's help also
calls out environments used for PyPI solving. Use `--dry-run` where supported when the goal is to preview without
writing. Do not substitute frozen for locked when agreement with the manifest matters.

After a change, review the manifest/lock diff and run a small relevant check in the selected environment. Separate add
commands are not a transaction: if a chained change fails, an earlier add may already have succeeded. Inspect the diff
before retrying the chain. Report the changed package, feature, and environment; avoid unrelated dependency updates.

## References

- CLI options: `pixi add --help`, `pixi remove --help`, `pixi update --help`, `pixi upgrade --help`, `pixi lock --help`
- [Conda and PyPI resolution](../references/official/conda-pypi.md)
- [Lock file behavior](../references/official/lock-file.md)
- [Pyproject dependency declarations](../references/official/pyproject.md)
