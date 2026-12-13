# Kotlin Data Tables for OpenCode

An OpenCode skill and `/datatable` command for the [Kotlin Datatable Plugin](../README.md). It installs the Gradle plugin, writes a smoke test, reports the current setup, and converts repetitive tests into data tables.

## Install

```sh
opencode plugin add github:nielsfalk/kotlin-datatable-plugin
```

This installs the plugin globally. Start OpenCode in a Kotlin project and run `/datatable status`.

Updates are pinned to the installed commit. To follow the branch instead:

```sh
opencode plugin add github:nielsfalk/kotlin-datatable-plugin#main
```

## Commands

| Command | What it does |
| --- | --- |
| `/datatable` | Activates the skill for the session: use data tables whenever a test needs parameterization |
| `/datatable install` | Adds `io.github.nielsfalk.datatable` to the selected modules, configures source sets, wires generation |
| `/datatable smoke` | Ensures the plugin, writes one `DataTableSmokeTest`, runs `generateDataTables formatDataTables` and the test |
| `/datatable status` | Reports plugin version, scanner config, smoke test, power assert |
| `/datatable convert` | Rewrites 3+ structurally identical tests into a data table, after showing the diff |

`install` asks for module, tests-only (default yes), and source sets before editing anything. It shows the diff first.

## Requirements

- Gradle with a Kotlin DSL build (`build.gradle.kts`)
- A test framework (Kotest or any JUnit-compatible framework) for `smoke`
- Network access to the Gradle Plugin Portal for version lookup

## Uninstall

1. Remove `id("io.github.nielsfalk.datatable")` from the module `plugins` blocks and the version line from the root.
2. Remove the `dataTableScanner { }` block.
3. Remove `dependsOn("generateDataTables")` if you added it only for this plugin.
4. Delete `DataTableSmokeTest.kt` and the generated `build/generated/dataTable-*` directories.
5. `opencode plugin remove opencode-datatable-skill`

## Without the plugin

Copy `SKILL.md` to `.opencode/skills/datatable/SKILL.md` in your project. The skill works, but the `/datatable` commands are not registered without the plugin.

## Layout

```text
plugin/index.ts                 registers the skill and the /datatable command
skill/SKILL.md                  the skill body and workflows
skill/references/troubleshooting.md
```
