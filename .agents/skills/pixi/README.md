# Pixi skill

Start at [SKILL.md](SKILL.md). It routes each task to a focused workflow and lists the command help most worth
consulting. Its common usage guide contains six few-shot examples with clearly marked fictional package and environment
names.

## Layout

- [SKILL.md](SKILL.md): trigger description, workflow routing, shared rules, help-command routing.
- Six workflows: initialization, dependencies, environments, execution, inspection, and global tools, linked from the
  entry point.
- [Official reference map](references/official-docs.md): local official documents and upstream links.
- [Official llms.txt](references/official/llms.txt): unmodified website documentation index.

The skill is self-contained: copy the whole directory to a skill location supported by your agent. If a skill named pixi
already exists there, compare it before intentionally replacing it.

## Source baseline

Documentation retrieved on **2026-10-07**; examples checked with **Pixi 0.71.1**. The official llms.txt is from the
website's latest documentation; bundled topic documents are from the matching `v0.71.1` release. Upstream code snippets
are expanded and relative document links are made absolute for portable reading. See the
[reference map](references/official-docs.md) for sources and attribution.

## Updating the references

1. Check `pixi --version` and run the affected command's `--help`.
2. Compare the corresponding official documentation version and update only the workflow instructions and examples whose
   behavior changed.
3. Refresh the official llms.txt when additional topics are needed. Keep the retrieval date, documentation ref, and CLI
   version in the reference map current.
4. Check local links and examples without updating a user's actual environment merely to validate the documentation.
