---
name: kotlin-data-tables
description: smoke-test, inspect, or convert Kotlin data tables for the io.github.nielsfalk.datatable Gradle plugin. Use for data tables, @Data tables, ǀ-separated rows, parameterized or table-driven Kotlin tests, Spock-style tests, or KMP commonTest. Installs the plugin if not already installed.
---

# Kotlin Data Tables

Spock-style data tables for Kotlin tests, provided by the Gradle plugin `io.github.nielsfalk.datatable`.
A table is a generated function plus a generated data class:

```kotlin
import de.nielsfalk.dataTables.Data
import io.kotest.core.spec.style.FreeSpec

class HelloSpockTest : FreeSpec({
    "length of Spock's and his friends' names" - {
        @Data("name", "expectedLength") Spock {
            "Spock"  ǀ 5
            "Kirk"   ǀ 4
            "Scotty" ǀ 6
        }.each {
            "$name's name has length $expectedLength" {
                assert(name.length == expectedLength)
            }
        }
    }
})
```

The separator is `ǀ` (U+01C0, "latin letter dental click"), never ASCII `|`. `ǀǀ` separates input from expected output.
`formatDataTables` aligns the columns.

## Activate

Use data tables whenever a test needs parameterization for the rest of this session. Prefer a table over copy-pasted test cases, data providers, or `@ParameterizedTest`. Do not force a table when the cases have side effects, depend on order, differ in their assertions, have only one row, or exceed 20 rows. Do not run install or edit build files unless asked.

## Versions

Never pin a version in a build file or snippet. Resolve it when the workflow runs, then show the result.

- **datatables**: `<latest>` from
  `https://plugins.gradle.org/m2/io/github/nielsfalk/datatable/io.github.nielsfalk.datatable.gradle.plugin/maven-metadata.xml`
- **Kotest**: `<release>` from `https://repo1.maven.org/maven2/io/kotest/kotest-runner-junit5/maven-metadata.xml`, stable only (skip `-RC`, `-M`, `-Beta`, `-Alpha`, `-eap`)
- **JUnit Platform**: highest stable from `https://repo1.maven.org/maven2/org/junit/platform/junit-platform-launcher/maven-metadata.xml`
- **power-assert**: the project Kotlin version
- **KSP** (KMP only): the `com.google.devtools.ksp:symbol-processing-gradle-plugin` version built for the project Kotlin version
- **Gradle** (wrapper updates): latest stable from `https://services.gradle.org/versions/current`

Resolve the Kotlin version once, from the root plugin, the catalog, or the module. If those disagree, stop and ask. Power-assert and KSP always use that one value.

Compatibility gate: verify each rule against the resolved versions and the Kotest/KSP metadata, then apply it.

- Kotlin < 2.0 → Kotest 5.9.x, not 6.x
- Kotlin 2.x → Kotest 6.x
- no KSP build for the Kotlin version → ask which side to relax

Read what the project already uses, then show one table and ask one question:

```text
artifact            current   latest
datatable           0.2.0     0.2.1
kotest-*            6.2.3     6.2.7
junit-platform     6.1.2     6.1.3
power-assert        2.1.20    2.1.20 (kotlin)
```

Offer: align everything to latest, choose per family, or cancel. A major bump (Kotest 5 → 6, JUnit 5 → 6) is its own question with the breaking-change warning; default to the installed major.

One version per family: all `io.kotest:*` artifacts share one version, all `org.junit.platform:*` share one version.

Catalog rules: append missing entries to `gradle/libs.versions.toml`; never rewrite the file; reuse an existing alias. Keep comments and ordering.

Registry check: before editing, confirm the plugin portal and Maven Central are reachable. If not, stop with nothing changed.

## Install

Follow these steps in order. Ask questions in one batch, with the stated defaults.

1. **Preflight.** Read the build dialect, wrapper, and registries with **Versions**. List the target modules (ignore nested builds). Check `git status --porcelain` for every file this run could edit; if any is dirty, name it and stop. Without git, warn and continue with byte snapshots. If configuration cache is active, add `--no-configuration-cache` to every Gradle call (the plugin uses `afterEvaluate`).
2. **Pick modules.** Parse `include(":...")` and ignore nested builds (directories with their own `settings.gradle.kts`). If more than one module, ask which modules should get the plugin. Default: all modules that already have Kotlin and tests.
3. **Find the latest version.** Resolve it with **Versions**. If the lookup fails, ask the user for the version instead of guessing.
4. **Handle an existing install.** If `io.github.nielsfalk.datatable` is already applied, compare it with latest in the **Versions** table. If older, offer an upgrade; if current, skip the plugin edits but continue.
5. **Tests only?** Ask; default **yes**. Yes means only test source sets are scanned.
6. **Source sets.** Read the module's real source sets. If there are only the default ones (`main`, `test`, or `commonMain`, `commonTest`), skip this question. Otherwise ask which source sets to scan. Defaults:
   - tests only: `commonTest`, `test`
   - everything: `commonMain`, `main`, `commonTest`, `test`
   Only offer source sets that exist in that module.
7. **Write the config.** Use exactly one of `testSourcesOnly` or `sourceSets`; the plugin ignores `testSourcesOnly` when `sourceSets` is not empty. Write `sourceSets` only for non-default choices. In 0.2.x, if the scanned sets contain none of `main`, `commonMain`, `test`, `commonTest`, scan exactly one source set per module: the fallback writes `DataAnnotation.kt` into every scanned set.
8. **Validate.** Run `./gradlew generateDataTables`, then `./gradlew buildEnvironment`. Compare the resolved Kotlin and Kotest with the targets. Do not run tests.
9. **Validate.** Run `./gradlew generateDataTables`, then compile the scanned sets: JVM `testClasses`, Android unit tests `compileDebugUnitTestKotlin`, KMP `compileTestKotlin<CapitalizedTarget>` for each target behind the scanned test source sets. Fix failures using `references/troubleshooting.md`. A duplicate `Data` class fails here, not in the test run.

Single module, inline version:

```kotlin
plugins {
    id("io.github.nielsfalk.datatable") version "<latest>"
}

tasks.named("compileKotlin") {
    dependsOn("generateDataTables")
}
```

Multimodule: version once in the root, applied without version in modules. In the root `build.gradle.kts`:

```kotlin
plugins {
    id("io.github.nielsfalk.datatable") version "<latest>" apply false
}
```

In each selected module:

```kotlin
plugins {
    id("io.github.nielsfalk.datatable")
}
```

With a version catalog (`gradle/libs.versions.toml`):

```toml
[versions]
datatable = "<latest>"

[plugins]
datatable = { id = "io.github.nielsfalk.datatable", version.ref = "datatable" }
```

Root: `alias(libs.plugins.datatable) apply false`. Modules: `alias(libs.plugins.datatable)`.

Scanner config (top level, outside `kotlin { }`):

```kotlin
dataTableScanner {
    sourceSets = listOf("commonTest", "jsTest")
}
```

or, for the default test-only selection:

```kotlin
dataTableScanner {
    testSourcesOnly.set(true)
}
```

**Compile wiring:** every Kotlin compile task that consumes a scanned source set must depend on generation. This rule covers covers JVM, KMP and Android unit tests:
```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach { dependsOn("generateDataTables") }
```

## Nice

Complete test setup for one module: Kotest, power-assert, data tables, and a green smoke test. Reuse **Install** for preflight, module choice, source sets, and the version table.

1. Resolve versions with **Versions** and confirm the table.
2. Add `kotlin("plugin.power-assert")` with the project Kotlin version. In a multimodule build, declare it once in the root with `apply false`.
3. Add the Kotest stack for the resolved major and the module type:
   - **Kotest 6, JVM**: `kotest-runner-junit5`, `kotest-assertions-core`, `junit-platform-launcher`, and `tasks.withType<Test>().configureEach { useJUnitPlatform() }`
   - **Kotest 6, KMP**: the `io.kotest` Gradle plugin plus Google KSP (KSP first in the plugins block), `kotest-framework-engine` and `kotest-assertions-core` in the selected common test source set, `runner-junit5` plus `junit-platform-launcher` in JVM test source sets
   - **Kotest 5.9.x**: the same runner, assertions, and engine artifacts without the 6.x Gradle plugin and KSP setup
   All `io.kotest:*` dependencies use the same version.
4. Add the datatables plugin, scanner config, and compile wiring from **Install**.
5. Preview the diff, then write.
6. Run **Smoke** for the same module and source set. It carries the configuration cache preflight.
7. Report the resolved versions, changed files, the smoke test file, and the rerun command.

## Update

Find and apply updates for Kotlin, the Gradle wrapper, the datatable plugin, Kotest, and the skill itself.

1. **Preflight.** Read the build dialect, wrapper, and registries with **Versions**. List the target modules (ignore nested builds). Check `git status --porcelain` for every file this run could edit; if any is dirty, name it and stop. Without git, warn and continue with byte snapshots. If configuration cache is active, add `--no-configuration-cache` to every Gradle call (the plugin uses `afterEvaluate`).
2. **Current versions per module.** Kotlin (root plugin, catalog, module), datatable plugin, every `io.kotest:*` artifact, power-assert, KSP, wrapper. Show one `module → current` view and flag modules that disagree.
3. **Latest versions.** Use **Versions** for Kotlin, Kotest, JUnit Platform, Gradle, and the datatable plugin. For the skill, run `opencode plugin check`; fall back to `package.json` on the installed ref.
4. **Table and questions.** Show `artifact | current | target` with the bump kind (patch, minor, major). If nothing is outdated, print the table and stop. Otherwise ask one yes/no per available update with the recommendation set to true. A major bump is a separate question with the breaking-change warning.
5. **Consistency gate.** Kotest must run on a Kotlin at or above its compiled `kotlin-stdlib` (read `kotest-framework-engine-<version>.module`). Power-assert always equals Kotlin. KSP must exist for the Kotlin version when KMP is involved. If the selection is inconsistent, ask one combined question: add the missing pieces or revise the selection. Never write an inconsistent set.
6. **Apply in order.** Gradle wrapper → datatable plugin → Kotest (Gradle plugin, engine, runner, assertions, KSP) → Kotlin and power-assert → skill last. Append missing catalog entries, reuse aliases, keep comments and ordering.
7. **Invariant check.** After writing, confirm exactly one version per family, that Kotlin matches power-assert and KSP, and that no stale version remains. Fail before running Gradle.
8. **Validate.** Run `./gradlew generateDataTables`, then `./gradlew buildEnvironment`, then compile the affected modules with the compile tasks from **Install** step 9 (no tests). Compare the resolved Kotlin and Kotest with the targets. Do not run tests. Do not run `formatDataTables`.
9. **On failure.** Restore only the files this run touched from their byte snapshots, leaving unrelated changes alone. Report the failing pair and the first error. Do not downgrade automatically.
10. **Report, then self-update.** Print before/after versions, changed files, and skipped updates. Finally run `opencode plugin update` (all configured plugins), or `opencode plugin update <configured-target>` (for this skill: `github:nielsfalk/kotlin-datatable-plugin`) to update only it. If the package is not found, print the exact re-add command. Say that the new skill applies after the plugin reloads.

## Smoke

1. Run **Install** first if the plugin is missing.
2. Propose `kotlin("plugin.power-assert")` (same version as Kotlin) if absent. On non-JVM-only KMP targets, skip it and use plain asserts.
3. If the project is multimodule, ask which module gets the smoke test.
4. Detect the test framework in that module, resolving catalog aliases (`libs.kotest.*`): Kotest, another framework (JUnit, `kotlin.test`), or none. If none, stop and ask before adding dependencies.
5. Choose the package from an existing test file in the scanned source set. Otherwise derive `<group>.<module>`.
6. Write `DataTableSmokeTest.kt` into the scanned source set (`src/commonTest/kotlin/...` for KMP, `src/test/kotlin/...` for JVM). Overwrite an existing file with that name; never add a second smoke test.
7. Match the existing Kotest style. Kotest `FreeSpec`:

```kotlin
import de.nielsfalk.dataTables.Data
import io.kotest.core.spec.style.FreeSpec

class DataTableSmokeTest : FreeSpec({
    "length of Spock's and his friends' names" - {
        @Data("name", "expectedLength") SmokeRow {
            "Spock"  ǀ 5
            "Kirk"   ǀ 4
            "Scotty" ǀ 6
        }.each {
            "$name's name has length $expectedLength" {
                assert(name.length == expectedLength)
            }
        }
    }
})
```

Any other framework: a normal test method containing the table, no Kotest string nesting.

```kotlin
import de.nielsfalk.dataTables.Data
import kotlin.test.Test

class DataTableSmokeTest {
    @Test
    fun namesHaveExpectedLength() {
        @Data("name", "expectedLength") SmokeRow {
            "Spock"  ǀ 5
            "Kirk"   ǀ 4
            "Scotty" ǀ 6
        }.each {
            assert(name.length == expectedLength)
        }
    }
}
```

8. Run `./gradlew generateDataTables formatDataTables` with `--no-configuration-cache` if configuration cache is active. Fix failures using `references/troubleshooting.md`.
9. Run the narrowest test task: `test` (JVM), `jvmTest` or `jsBrowserTest` (KMP), `testDebugUnitTest` (Android).
10. Report the generated file (`build/generated/dataTable-<sourceSet>/___*.kt`), the test file, the test name, and the command to rerun it.

## Add

Create one data table in an existing test file. Interactive, one prompt batch.

1. Run **Install** first if the plugin is missing.
2. Pick the module and the scanned test source set (defaults from **Install**).
3. Ask for: the existing test file or class, the table call-site name, columns as `name type`, 1–3 seed rows, and the assertion line. If one column is the expected value, default the assertion to `<actual> == <expected>`.
4. Refuse a call-site name that already exists in that file or package.
5. Match the file's style: inside a Kotest spec, use the spec's DSL; in a plain test, insert into the test method. Insert:

```kotlin
@Data("input", "expected") <Name> {
    "one" ǀ 1
}.each {
    assert(<assertion>)
}
```

6. Use `ǀ`, and put `ǀǀ` before the expected column when there is one.
7. Show the diff, then write.
8. Run `./gradlew generateDataTables formatDataTables`. Add `--no-configuration-cache` if configuration cache is active.
9. Run the narrow test for that class (`test --tests`, `jvmTest --tests`, `jsBrowserTest --tests`). Fix failures with `references/troubleshooting.md`.
10. Report the test file, the generated file, the test name, and the rerun command.

## Check

Read-only CI check. Never formats and never writes.

1. Select every module that applies the datatable plugin. If none, report it and exit 0.
2. Run `./gradlew generateDataTables --rerun-tasks`, with `--no-configuration-cache` if configuration cache is active. `--rerun-tasks` is required: the 0.2.x task has no `@InputFiles` and an UP-TO-DATE run would hide a stale output. Any failure fails the check.
3. Compile test sources only:
   - JVM: `testClasses`
   - Android unit tests: `compileDebugUnitTestKotlin`
   - KMP: `compileTestKotlin<CapitalizedTarget>` for each target behind the scanned test source sets
4. Do not run tests. Do not run `formatDataTables`.
5. Print the failing module and task, the first error, and the matching `references/troubleshooting.md` row. Exit non-zero.

## Format

Only invokes the Gradle task. No tests, no preview, no questions.

1. Confirm `formatDataTables` exists: `./gradlew help --task formatDataTables` (+ ` --no-configuration-cache` if configuration cache is active). If it is missing, report it and suggest **Install**; stop.
2. From the build root run `./gradlew generateDataTables formatDataTables` for the whole build.
3. On failure, report the first error and the matching `references/troubleshooting.md` row. No retry, no rollback.
4. Report `git diff --stat` for changed `.kt` files. If the diff is empty, say "already formatted".

## Status

Read-only. For each module report:

- the **Versions** table: datatables, Kotest, JUnit Platform, power-assert, each with current and latest
- scanner config: `testSourcesOnly`, `sourceSets`, `eachFunctions`
- smoke test present or missing
- datatable plugin version, with a warning if it is outside 0.2.x (the range this skill was written for)
- configuration cache warning, if active

Call out drift: outdated datatables, mixed `io.kotest:*` versions, a KSP version that does not match Kotlin, power-assert that does not match Kotlin.

Example:

```text
:app
  plugin     0.2.0 (latest 0.2.1)
  kotest     6.2.3 (latest 6.2.7)
  junit      1.13.4 (latest 6.1.3)
  scanner    testSourcesOnly=true, sourceSets=[], each=[each]
  smoke      src/test/kotlin/.../DataTableSmokeTest.kt
  powerassert on (kotlin 2.1.20)
```

## Convert

Only when explicitly asked. Do not convert during Activate or Install.

Convert 2 or more structurally identical test cases (same body, different literals) into one table. Skip tests with side effects, shared mutable state, or ordering dependencies. Cap at 20 rows. Show the before/after diff, apply one test class per run, run the tests before and after, and revert the file if they fail.

## Report

End every workflow with the same short block: resolved versions, files changed, tasks run, and the rerun command.

## Authoring rules

- Use `ǀ` U+01C0. Replace any ASCII `|` in a table row.
- One row per line, one type per column. Types are inferred from all rows; mixed types break generation.
- `ǀǀ` between input and expected output is recommended.
- Import `de.nielsfalk.dataTables.Data`; the annotation is generated, not shipped in the plugin artifact.
- Iterate with `.each { }`. Respect a custom `eachFunctions` config if present.
- Run `./gradlew formatDataTables` after editing tables.
- Use at least 2 columns. A one-column `@Data`-block will not generate a row API.
- Every row has the same number of columns as the header. `formatDataTables` pads short rows with `null` (rows), `"colN"` (header), `Any` (types) and can change the inferred types.
- Keep the import exactly `import de.nielsfalk.dataTables.Data` on its own line; the scanner matches that line literally.
- No commas in column names or cell values; no `{` or `}` in cell strings.

## Troubleshooting

Read `references/troubleshooting.md` when a Gradle command fails.
