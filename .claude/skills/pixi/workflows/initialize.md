# Initialize or import a workspace

## Choose the manifest

1. Check whether the directory already has a Pixi manifest. For an existing workspace, read it and continue with the
   relevant workflow.
2. For a new multi-language workspace, use `pixi.toml`. For a Python package already using `pyproject.toml`, keep that
   file and add Pixi configuration there.
3. Choose the platforms the project actually supports and retain required channels.

`pixi init` can update an existing pyproject.toml and create helper files such as .gitignore and .gitattributes. Inspect
its resulting diff.

```bash
# New workspace with the standard manifest
pixi init my-project --channel conda-forge

# New Python workspace using pyproject.toml
pixi init my-python-project --format pyproject

# Integrate an existing pyproject.toml from its directory
pixi init --format pyproject
```

Pass repeated `--platform` flags when specific supported platforms are needed. Do not initialize a second manifest to
work around an existing one.

## Import an existing environment

```bash
# Bootstrap a new workspace from an environment.yml
pixi init imported-project --import environment.yml

# Add an imported environment to an existing workspace
pixi import environment.yml --environment imported
```

Run `pixi import --help` before choosing a format or combining `--environment` with `--feature`.

## Add dependencies and a first task

From the workspace directory:

```bash
pixi add python numpy
pixi task add check 'python -c "import numpy; print(numpy.__version__)"'
pixi run check
```

The last command synchronizes the environment and runs the task. There is no need to install separately before it.
Review the manifest and generated pixi.lock; keep .pixi environment directories out of version control.

## References

- CLI options: `pixi init --help`
- [Making a workspace](../references/official/first-workspace.md)
- [Using pyproject.toml](../references/official/pyproject.md)
- [Manifest schema and discovery](../references/official/manifest.md)
