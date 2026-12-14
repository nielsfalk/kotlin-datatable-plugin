# Kotlin Datatable Plugin

brings back the iconic flavor of [Spock's](https://spockframework.org/) datatables.

```kotlin
import de.nielsfalk.dataTables.Data
import io.kotest.core.spec.style.FreeSpec

class HelloSpockTest : FreeSpec({
    "length of Spock's and his friends' names" - {
        @Data("name"   , "expectedLength") Spock {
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

The report will look like this:

![HelloSpockTestResults.png](HelloSpockTestResults.png)

## How it works

By writing and executing:
```kotlin
@Data("yourVal1", "yourVal2") YourGeneratedDataClass {
}
```
...the `fun <...> YourGeneratedDataClass(...)` is generated and will return a `List<YourGeneratedDataClass>`. The YourGeneratedDataClass with its two named attributes is also generated. Now you can begin declaring your data in the curly braces.

```kotlin
"Spock"  ǀ 5
"Kirk"   ǀ 4
```
> ⚠️ Since it is not possible to overwrite the pipe operator in Kotlin `ǀ` is used because it almost looks like `|`

The separator is `ǀ` (U+01C0, "latin letter dental click"): `ǀ` `ǀǀ`

- Copy-paste is always fine (keep a snippet around)
- macOS: ⌃⌘Space (Character Viewer), search "dental click"
- Windows: no Alt code; use Character Map (`charmap`), or type `01C0` in Word/RichEdit, then Alt+X
- Linux (GTK/IBus): Ctrl+Shift+U, `1c0`, Enter
- IntelliJ: a live template (e.g. `dt`) keeps it one keystroke away

For parameterized tests it is recommended to separate in- and output parameters with `ǀǀ`.

The list can be iterated in the context of the data-row with the `each` function.

```kotlin
.each {
    println("yourVal1 = ${yourVal1}")
}
```
> Types are inferred!

## Why `DataTables` instead of Kotest `withData` or JUnit `@ParameterizedTest`?

Use this plugin `when` (you want) {
 - typed rows as real Kotlin expressions -> the generated data class carries named properties, and the column types are inferred from the literals across all rows (no `row[0] as String`)
 - to separate input from expected output visually -> with `ǀǀ`
 - the alignment kept for you -> `./gradlew formatDataTables`
 - the same data tables in `commonTest` of a KMP-project -> see the [kmp sample](/samples/data-table-sample-kmp) and the [wiring section below](#use-it-in-your-project)
 - you use Kotest -> `each` is a plain map over the rows, so inside a spec each row becomes its own named test in the report(!)\
}

## Kotlin Proposal

> **@JetBrains** Please implement the possibility to overwrite the pipe operator and if you want to make this plugin obsolete and bring Spock-Syntax as an official compiler plugin with its automatic formatting as you did it back then with the real Spock framework and the IntelliJ-Groovy-Plugin. I'd appreciate it :)

## Use it in your project

### JVM

In your build.gradle.kts you need to add the plugin
```kotlin
plugins {
    id("io.github.nielsfalk.datatable") version "0.2.1"
}

tasks.named("compileKotlin") {
    dependsOn("generateDataTables")
}
```

### KMP

A KMP project has no `compileKotlin` task. Wire the generation in front of each compile task that should see the generated sources, like the [kmp sample](samples/data-table-sample-kmp/) does for `compileKotlinJvm`:

```kotlin
plugins {
    id("io.github.nielsfalk.datatable") version "0.2.1"
}

tasks.named("compileKotlinJvm") {
    dependsOn("generateDataTables")
}

dataTableScanner {
    // by default only main, commonMain, test and commonTest
    // are scanned. Add every source set whose @Data blocks 
    // you want generated.
    sourceSets = listOf("commonTest", "jsTest")
}
```
And now you can start writing and executing

```kotlin
@Data("val1", "val2") YourGeneratedDataClass {
      "one" ǀ "two"
}
```

For nice reformatting execute

`./gradlew formatDataTables`

## Samples

 - [jvm sample](samples/data-table-sample-jvm/)
 - [kmp sample](samples/data-table-sample-kmp/)

![kodee-electrified.png](kodee-electrified.png)

## Agent skill for OpenCode

Let your agent install and use data tables for you. One-time setup:

```sh
opencode plugin add github:nielsfalk/kotlin-datatable-plugin
```

Then use `/datatable add`, `/datatable check`, `/datatable format`, `/datatable install`, `/datatable nice`, `/datatable update`, `/datatable smoke`, `/datatable status`, or `/datatable convert` in OpenCode.
See [skill/README.md](skill/README.md).

## Suggested Snippet for AGENTS.md or GUIDELINES.md

With the following snippet your coding-agent should produce state-of-the-art tests
````markdown
# Guidelines

## Technical Guideline

### Testing

— Use **Kotest** `FreeSpec` style for all tests.
— **You MUST enable and use Kotlin power asserts.** Add the `org.jetbrains.kotlin.plugin.power-assert` plugin (same version as Kotlin) to the plugins block. Use `assert(condition)` for boolean assertions — the compiler renders intermediate expression values on failure, giving far better diagnostics than `shouldBe`. This is mandatory, not optional.
— Use the **Kotlin Datatable Plugin** (`io.github.nielsfalk.datatable`).
  — Always run `./gradlew formatDataTables` after touching data tables.
  — Use data tables whenever test cases have similarity or similar assertions would follow each other. Feel free to add descriptions to the case or container name.

### Test Structure

Tests must contain empty lines to separate **given** (optional), **when**, and **then** blocks. These blocks must **not** be named or commented.

```kotlin
"paper player always chooses paper" {
    val player = PaperPlayer()

    val choice = player.choose()

    assert(choice == Paper)
}
```
````
