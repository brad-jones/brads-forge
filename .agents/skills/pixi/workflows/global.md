# Manage global CLI tools

Use global environments for tools that should be available outside a workspace. Keep dependencies required by project
code in its workspace manifest.

## Inspect and install

```bash
pixi global list
pixi global install ripgrep
pixi global install ruff
```

Global install normally isolates packages in separate environments and exposes their CLI entry points. Use
`--environment` when tools must share an environment, `--with` for supporting dependencies whose executables should stay
unexposed, and `--expose` to select or rename entry points.

```bash
pixi global install ipython --with numpy --with matplotlib
pixi global install --environment python-tools --expose python-tools=python 'python=3.12'
pixi global add --environment python-tools numpy
```

The mapping syntax is `exposed_name=executable_name`. Confirm the exposed command is on PATH; global tools do not select
a workspace environment.

## Update or remove the intended scope

```bash
# Update a named global environment
pixi global update python-tools

# Remove a dependency from a global environment
pixi global remove --environment python-tools numpy

# Remove the entire global environment and its exposed entry points
pixi global uninstall python-tools
```

In 0.71.1, global update takes **environment names**; omitting them updates all global environments. Global remove
removes dependencies; global uninstall removes environments. Inspect global list before choosing either scope.

After editing the global manifest directly, use `pixi global sync` when you need to reconcile its declared state. Read
exposure help when changing command mappings.

## References

- CLI options: `pixi global install --help`, `pixi global add --help`, `pixi global update --help`
- CLI options: `pixi global remove --help`, `pixi global uninstall --help`, `pixi global expose add --help`
- [Global tools concepts](../references/official/global-tools.md)
