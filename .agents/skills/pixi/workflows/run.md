# Run commands and manage tasks

## Execute in the workspace

Read the manifest's tasks and environment composition. Select an existing suitable environment and prefer a defined task
when it matches the requested work.

```bash
pixi task list
pixi task list --environment analysis
pixi run -e analysis python script.py
pixi run -e analysis test
```

These examples assume the environment and task exist. Use `--manifest-path` when running from a directory where manifest
discovery could be ambiguous:

```bash
pixi run --manifest-path /path/to/pixi.toml -e analysis python script.py
```

Run activates and synchronizes the environment as needed. Add `--locked` when execution must require a matching lock.
For an already-installed environment, `--as-is` means `--no-install --frozen`; it will not repair a missing
installation.

If a task shadows an executable, use `--executable`:

```bash
pixi run -e analysis --executable python -c 'print("hello")'
```

## Define repeatable tasks

```bash
pixi task add test 'pytest tests/' --feature test --default-environment test
pixi task add lint 'ruff check .' --feature lint --default-environment lint
pixi task add analyze 'python analyze.py' --cwd scripts
pixi task add report 'python report.py' --depends-on analyze --cwd scripts
```

Task commands execute from the workspace root by default. A task's `cwd` is relative to that root. Check that referenced
tasks, features, environments, executables, and directories exist.

For direct manifest edits:

```toml
[tasks]
analyze = { cmd = "python analyze.py", cwd = "scripts" }
report = { cmd = "python report.py", depends-on = ["analyze"], cwd = "scripts" }

[feature.test.tasks]
test = { cmd = "pytest tests/", default-environment = "test" }
```

Pixi uses a cross-platform task shell, not all of Bash. For shell-specific syntax, invoke the required shell explicitly.
Read the task reference when using argument templates, input/output caching, or dependencies with their own environment
selectors. `--skip-deps` skips declared task dependencies; use it only when that is intended. `pixi run --dry-run`
previews commands, but should not be treated as a guarantee that environment preparation cannot happen.

## Choose run, exec, or shell

| Need                                               | Use               |
| -------------------------------------------------- | ----------------- |
| Workspace packages, scripts, or tasks              | `pixi run`        |
| A one-off tool in a separate temporary environment | `pixi exec`       |
| A persistent interactive terminal for a human      | `pixi shell`      |
| Activation code for shell integration              | `pixi shell-hook` |

```bash
# Temporary tool; does not use the workspace's dependencies or lock
pixi exec --spec ruff -- ruff check .

# Temporary multi-package setup: repeat --spec for each package
pixi exec --spec 'python=3.12' --spec numpy -- python -c 'import numpy; print(numpy.__version__)'
```

For agent automation, use run rather than keeping an interactive shell open. Exec has no project `--environment`
selector in 0.71.1.

## References

- CLI options: `pixi run --help`, `pixi exec --help`, `pixi task add --help`, `pixi task list --help`
- [Task behavior and examples](../references/official/tasks.md)
- [Activation and environment structure](../references/official/environment.md)
