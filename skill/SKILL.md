---
name: Kotlin Data Tables
description: Install, smoke-test, inspect, or convert Kotlin data tables for the io.github.nielsfalk.datatable Gradle plugin. Use for data tables, parameterized tests, table-driven tests, or Spock-style tests.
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

Use data tables whenever a test needs parameterization for the rest of this session. Prefer a table over copy-pasted test cases, data providers, or `@ParameterizedTest`. Do not run install or edit build files unless asked.

## Install

Follow these steps in order. Ask questions in one batch, with the stated defaults.

1. **Preflight.** Read `settings.gradle.kts` or `settings.gradle`; stop if only Groovy DSL (`.gradle`) is used. Check `./gradlew` exists. Detect the Kotlin version (catalog `[versions]` or `kotlin("...") version`). Warn if it is newer than the plugin's Kotlin line (2.1) or if `org.gradle.configuration-cache=true` in `gradle.properties` (this plugin still uses `afterEvaluate`).
2. **Pick modules.** Parse `include(":...")` and ignore nested builds (directories with their own `settings.gradle.kts`). If more than one module, ask which modules should get the plugin. Default: all modules that already have Kotlin and tests.
3. **Find the latest version.** Read `<latest>` from
   `https://plugins.gradle.org/m2/io/github/nielsfalk/datatable/io.github.nielsfalk.datatable.gradle.plugin/maven-metadata.xml`.
   If the lookup fails, ask the user for the version instead of guessing.
4. **Handle an existing install.** If `io.github.nielsfalk.datatable` is already applied, read its version. If older than latest, offer an upgrade; if current, skip the plugin edits but continue.
5. **Tests only?** Ask; default **yes**. Yes means only test source sets are scanned.
6. **Source sets.** Read the module's real source sets. If there are only the default ones (`main`, `test`, or `commonMain`, `commonTest`), skip this question. Otherwise ask which source sets to scan. Defaults:
   - tests only: `commonTest`, `test`
   - everything: `commonMain`, `main`, `commonTest`, `test`
   Only offer source sets that exist in that module.
7. **Write the config.** Use exactly one of `testSourcesOnly` or `sourceSets`; the plugin ignores `testSourcesOnly` when `sourceSets` is not empty. Write `sourceSets` only for non-default choices.
8. **Preview and confirm.** Show the exact diff before writing.
9. **Validate.** Run `./gradlew generateDataTables` and fix failures using `references/troubleshooting.md`.

Single module, inline version:

```kotlin
plugins {
    id("io.github.nielsfalk.datatable") version "0.2.1"
}

tasks.named("compileKotlin") {
    dependsOn("generateDataTables")
}
```

Multimodule: version once in the root, applied without version in modules. In the root `build.gradle.kts`:

```kotlin
plugins {
    id("io.github.nielsfalk.datatable") version "0.2.1" apply false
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
datatable = "0.2.1"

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

Compile wiring: JVM `compileKotlin`; KMP the main compile task of the chosen target, e.g. `compileKotlinJvm`; Android unit tests use the `test` source set and `testDebugUnitTest`.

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

8. Run `./gradlew generateDataTables formatDataTables`. Fix failures using `references/troubleshooting.md`.
9. Run the narrowest test task: `test` (JVM), `jvmTest` or `jsBrowserTest` (KMP), `testDebugUnitTest` (Android).
10. Report the generated file (`build/generated/dataTable-<sourceSet>/___*.kt`), the test file, the test name, and the command to rerun it.

## Status

Read-only. For each module report:

- plugin version and whether it is outdated
- scanner config: `testSourcesOnly`, `sourceSets`, `eachFunctions`
- smoke test present or missing
- power-assert on or off
- configuration cache warning, if active

Example:

```text
:app
  plugin     0.2.1 (latest 0.2.1)
  scanner    testSourcesOnly=true, sourceSets=[], each=[each]
  smoke      src/test/kotlin/.../DataTableSmokeTest.kt
  powerassert on (kotlin 2.1.20)
```

## Convert

Only when explicitly asked. Do not convert during Activate or Install.

Convert 3 or more structurally identical test cases (same body, different literals) into one table. Skip tests with side effects, shared mutable state, or ordering dependencies. Cap at 20 rows. Show the before/after diff, apply one test class per run, run the tests before and after, and revert the file if they fail.

## Authoring rules

- Use `ǀ` U+01C0. Replace any ASCII `|` in a table row.
- One row per line, one type per column. Types are inferred from all rows; mixed types break generation.
- `ǀǀ` between input and expected output is recommended.
- Import `de.nielsfalk.dataTables.Data`; the annotation is generated, not shipped in the plugin artifact.
- Iterate with `.each { }`. Respect a custom `eachFunctions` config if present.
- Run `./gradlew formatDataTables` after editing tables.

## Troubleshooting

Read `references/troubleshooting.md` when a Gradle command fails.
