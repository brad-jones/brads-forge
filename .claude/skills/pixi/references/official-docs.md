# Official Pixi reference map

Load the document relevant to the current task. The official [llms.txt](official/llms.txt) is an index, not the full
manual. This map gives its most useful topics descriptive names and local copies.

## Version and provenance

- Retrieved: **2026-10-07**.
- Example verification version: **Pixi 0.71.1**.
- [Original llms.txt](official/llms.txt): unmodified snapshot from
  [the official latest documentation](https://pixi.prefix.dev/latest/llms.txt). Its wider topic links may track newer
  releases.
- Topic documents: official Markdown at release **v0.71.1**, with included examples expanded from that release, relative
  links made absolute, and source attribution added. The [source manifest](official/sources.json) records the upstream
  files and snippet sources.
- Website links below point to the live documentation; release source links identify the exact snapshot. Prefer
  installed command help for flag availability.

## Choose a document

| Need                                                       | Local document                                        | Official website                                                            | Release source                                                                                  |
| ---------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Create a workspace                                         | [first-workspace.md](official/first-workspace.md)     | [Read online](https://pixi.prefix.dev/latest/first_workspace/)              | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/first_workspace.md)              |
| Manifest schema, dependency specs, features, environments  | [manifest.md](official/manifest.md)                   | [Read online](https://pixi.prefix.dev/latest/reference/pixi_manifest/)      | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/reference/pixi_manifest.md)      |
| Activation, environment layout, installation               | [environment.md](official/environment.md)             | [Read online](https://pixi.prefix.dev/latest/workspace/environment/)        | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/workspace/environment.md)        |
| Feature composition, isolation, solve groups               | [multi-environment.md](official/multi-environment.md) | [Read online](https://pixi.prefix.dev/latest/workspace/multi_environment/)  | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/workspace/multi_environment.md)  |
| Lock behavior and reproducibility                          | [lock-file.md](official/lock-file.md)                 | [Read online](https://pixi.prefix.dev/latest/workspace/lock_file/)          | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/workspace/lock_file.md)          |
| Task dependencies, working directories, arguments, caching | [tasks.md](official/tasks.md)                         | [Read online](https://pixi.prefix.dev/latest/workspace/advanced_tasks/)     | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/workspace/advanced_tasks.md)     |
| Conda-first resolution and Python package mapping          | [conda-pypi.md](official/conda-pypi.md)               | [Read online](https://pixi.prefix.dev/latest/concepts/conda_pypi/)          | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/concepts/conda_pypi.md)          |
| Native Python dependency declarations and Pixi tables      | [pyproject.md](official/pyproject.md)                 | [Read online](https://pixi.prefix.dev/latest/python/pyproject_toml/)        | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/python/pyproject_toml.md)        |
| User/workspace configuration, caches, channels             | [configuration.md](official/configuration.md)         | [Read online](https://pixi.prefix.dev/latest/reference/pixi_configuration/) | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/reference/pixi_configuration.md) |
| Global tool isolation and exposed executables              | [global-tools.md](official/global-tools.md)           | [Read online](https://pixi.prefix.dev/latest/global_tools/introduction/)    | [v0.71.1](https://github.com/prefix-dev/pixi/blob/v0.71.1/docs/global_tools/introduction.md)    |

## Topics outside the bundled snapshots

Use the official llms.txt to find the specific page for package building/publishing, CUDA/PyTorch,
authentication/private registries, editor/Jupyter integration, CI, containers, platform virtual packages, or migration
from another manager. Read those pages when the task needs them rather than preloading all documentation.

## Attribution

Bundled official documentation and expanded examples are from
[prefix-dev/pixi](https://github.com/prefix-dev/pixi/tree/v0.71.1). Upstream copyright and BSD-3-Clause terms are
retained in [LICENSE](official/LICENSE). Authored workflow instructions and CLI selection notes are separate from those
official snapshots.
