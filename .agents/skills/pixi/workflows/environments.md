# Compose features and environments

## Read the composition first

- A **feature** declares dependencies, tasks, activation, and other configuration.
- An **environment** combines features into an installable/runnable environment.
- Top-level dependencies and tasks belong to the **default feature**. It is included in each environment unless
  `no-default-feature = true` is set.
- A **solve group** solves related environments together so their shared packages have consistent versions. Use it when
  those environments should agree; keep incompatible Python-version environments in separate solve groups.

For pyproject.toml, Pixi configuration tables have the tool.pixi prefix, and native optional dependencies/dependency
groups can also supply named features.

## Add a feature and compose an environment

```bash
pixi add --feature analysis scanpy
pixi workspace environment add analysis --feature analysis
pixi run -e analysis python -c 'import scanpy; print(scanpy.__version__)'
```

Equivalent composition in pixi.toml:

```toml
[feature.analysis.dependencies]
scanpy = "*"

[environments]
analysis = { features = ["analysis"] }
```

The analysis environment also includes the default feature. Changing a shared feature changes every environment that
includes it. A feature with no environment using it does not by itself provide an environment for `pixi run -e`.

## Isolate a small tool environment

```bash
pixi add --feature lint ruff
pixi workspace environment add lint --feature lint --no-default-feature
pixi run -e lint ruff check .
```

```toml
[feature.lint.dependencies]
ruff = "*"

[environments]
lint = { features = ["lint"], no-default-feature = true }
```

This avoids inheriting a large default dependency set. Use this only when the tool environment does not need those
default dependencies/tasks.

## Keep runtime and test versions aligned

```toml
[dependencies]
python = "3.12.*"

[feature.test.dependencies]
pytest = "*"

[environments]
prod = { features = [], solve-group = "runtime" }
test = { features = ["test"], solve-group = "runtime" }
```

## Select and install explicitly

```bash
pixi workspace feature list
pixi workspace environment list
pixi install -e analysis
pixi install --all
pixi run -e analysis python script.py
```

Install with no selector installs the default environment; `--all` is explicit. For an ordinary command, use run
directly: it synchronizes the selected environment. An ambiguous task can prompt for an environment; specify `-e` in
automation.

## References

- CLI options: `pixi workspace environment add --help`
- [Multi-environment concepts and examples](../references/official/multi-environment.md)
- [Manifest features and environments](../references/official/manifest.md)
