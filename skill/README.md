# Kotlin Data Tables for OpenCode

An OpenCode skill and `/datatable` command for the [Kotlin Datatable Plugin](../README.md). It installs the Gradle plugin, sets up Kotest, writes a smoke test, reports the current setup, and converts repetitive tests into data tables.

## Install

```sh
opencode plugin add github:nielsfalk/kotlin-datatable-plugin
```

This installs the plugin globally. Start OpenCode in a Kotlin project and run `/datatable status`.

Updates to the OpenCode plugin are pinned to the installed commit. To follow the branch instead:

```sh
opencode plugin add github:nielsfalk/kotlin-datatable-plugin#main
```

## Commands

| Command | What it does |
| --- | --- |
| `/datatable` | Activates the skill for the session: use data tables whenever a test needs parameterization |
| `/datatable add` | Creates one table in an existing test file: name, columns, rows, assertion |
| `/datatable check` | Read-only CI check: `generateDataTables` plus test compilation, non-zero on failure |
| `/datatable format` | Runs `generateDataTables formatDataTables` for the whole build, reports changed files |
| `/datatable install` | Adds `io.github.nielsfalk.datatable` to the selected modules, configures source sets, wires generation |
| `/datatable nice` | Full test setup: latest Kotest, power-assert, latest data tables, then a green smoke test |
| `/datatable update` | Detects updates for Kotlin, Gradle wrapper, datatable plugin, Kotest, and the skill; asks per update |
| `/datatable smoke` | Ensures the plugin, writes one `DataTableSmokeTest`, runs `generateDataTables formatDataTables` and the test |
| `/datatable status` | Reports versions and drift, scanner config, smoke test, power assert |
| `/datatable convert` | Rewrites 2+ structurally identical tests into a data table, after showing the diff |

`install` and `nice` ask for module, tests-only (default yes), and source sets before editing anything. They show the diff first.

Versions are never pinned. Every workflow fetches the latest stable release and shows a `current → latest` table before writing. If artifacts in one family disagree, it asks which version to use. A major upgrade (Kotest 5 → 6, JUnit 5 → 6) is a separate question. `update` asks once per available update and validates with `generateDataTables` plus `buildEnvironment`.

## Requirements

- Gradle with a Kotlin DSL build (`build.gradle.kts`)
- A test framework (Kotest or any JUnit-compatible framework) for `smoke`
- Network access to the Gradle Plugin Portal and Maven Central for version lookup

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
plugin/index.mjs                 registers the skill and the /datatable command
skill/SKILL.md                  the skill body and workflows
skill/references/troubleshooting.md
```
