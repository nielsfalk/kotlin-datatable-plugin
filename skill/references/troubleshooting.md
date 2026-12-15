# Troubleshooting

Map the first real error to a cause. Fix one cause, rerun `./gradlew generateDataTables`, then the test.

| Error | Cause | Fix |
| --- | --- | --- |
| `Unresolved reference: Data` | Scanned source set does not include the file, or generation did not run | Check `sourceSets` names against `status`; run `generateDataTables`; make sure the annotation source set is reachable |
| `Unresolved reference: <GeneratedName>` | Generated sources not compiled yet | Wire `dependsOn("generateDataTables")` on the compile task for that source set |
| Mixed `io.kotest:*` versions | One artifact was added with a different version | Show the versions, ask, then align all Kotest artifacts to one version |
| No KSP build for the Kotlin version | Latest Kotest 6 KMP setup has no matching KSP | Ask whether to relax the Kotlin version or the Kotest version |
| Plugin portal or Maven Central unreachable | Network or proxy down | Stop before editing; do not write a guessed version |
| `no sourceSets with names [...] found in [...]` | Typo or a source set that does not exist in that module | Use names from the warning list or `status` output |
| `formatDataTables` changes nothing | File is outside the scanned source sets, or rows use `\|` | Fix `sourceSets`; replace `\|` with `ǀ` |
| `Plugin [id: 'io.github.nielsfalk.datatable'] was not found` | No `gradlePluginPortal()` in `pluginManagement`, or a module has a version while the root does not | Add the repository; declare the version once in the root with `apply false` |
| `compileKotlin` task not found | KMP or Android module | Use `compileKotlinJvm` or the target's compile task |
| Configuration-cache error mentioning `afterEvaluate` | Plugin is not configuration-cache safe | Rerun with `--no-configuration-cache` and warn the user |
| Duplicate `Data` class or duplicate generated class | Annotation generated in two source sets, or stale output | `./gradlew clean generateDataTables`; keep one scanned hierarchy |
| Type mismatch in a table row | Mixed types in one column | Make all values in the column the same type |
| `assert` prints no expression values | Power assert not applied | Add `kotlin("plugin.power-assert")` with the Kotlin version |
| Kotest test class not collected | Kotest not on the test runtime, or framework mismatch | Check the module's test dependencies, resolving `libs.*` aliases |
| `ǀ` renders but parsing fails | File encoding or an ASCII `\|` slipped in | Save as UTF-8 and replace `\|` with `ǀ` |
| `generatedDataTables` does not regenerate after a source edit (UP-TO-DATE)|0.2.x task has no `@InputFiles`|`./gradlew :<module>:generatedDataTables` \n `--rerun-tasks` or `:clean generateDataTables`|
| Format added `null` / `"colN"` / `Any` cells |Row had fewer columns than the header|Delete the added cells, complete the row, rerun|
|Table is ignored (no generated class)|Import line is not exactly `import de.nielsfalk.dataTables.Data`|Fir the import; no alias, no trailing comment|
| `conflicting data table parameter names`|Same call-site name in one package with different columns| Rename the call site or align the columns|
|`Unresolved reference: each`|`eachFunctions` was customized|Use the configured function name or restore `eachFunctions = listOf("each")|
|Generated block is truncated after a string containing `{` or `}`|Brace counting is character-based|Remove braces from cell strings (known limit, fell free to open an issue :)|

If the same error survives two fixes, stop and show the error plus the relevant build file excerpt instead of retrying.
Also feel free to open Issues.
