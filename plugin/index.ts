import { Plugin, Skill } from "@opencode/plugin"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const skillPath = fileURLToPath(new URL("../skill/SKILL.md", import.meta.url))

const workflows: Record<string, string> = {
  add: "Add",
  check: "Check",
  format: "Format",
  install: "Install",
  nice: "Nice",
  update: "Update",
  smoke: "Smoke",
  status: "Status",
  convert: "Convert",
}

function promptFor(args: string) {
  const trimmed = args.trim()
  const [name] = trimmed.split(/\s+/)
  const workflow = workflows[name]
  const load = "Call the skill tool with id `datatable`, then follow its"

  if (workflow) {
    const rest = trimmed.slice(name.length).trim()
    return `${load} **${workflow}** workflow.${rest ? `\n\nAdditional arguments: ${rest}` : ""}`
  }
  if (name) {
    return `${load} **Status** workflow and report that \`${name}\` is not a subcommand. Available: add, check, format, install, nice, update, smoke, status, convert.`
  }
  return `${load} **Activate** workflow. Use data tables for parameterized tests for the rest of this session whenever parameterization fits.`
}

export default Plugin.define({
  id: "nielsfalk.datatable",
  async setup(ctx) {
    try {
      const raw = readFileSync(skillPath, "utf8")
      const content = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")

      await ctx.skill.transform((editor) => {
        editor.add({
          id: Skill.ID.make("datatable"),
          name: Skill.Name.make("Kotlin Data Tables"),
          description:
            "Install, smoke-test, inspect, or convert Kotlin data tables for the io.github.nielsfalk.datatable Gradle plugin. Use for data tables, parameterized tests, table-driven tests, or Spock-style tests.",
          path: Skill.Info.fields.path.make(skillPath),
          content,
        })
      })

      await ctx.command.transform((editor) => {
        editor.add({
          name: "datatable",
          description: "Kotlin data tables: add | check | format | install | nice | update | smoke | status | convert",
          execute: async ({ sessionID, prompt, delivery }) => {
            await ctx.session.prompt({
              ...prompt,
              sessionID,
              text: promptFor(prompt.text ?? ""),
              delivery,
            })
          },
        })
      })
    } catch (error) {
      console.error("datatable: failed to register skill or command", error)
    }
  },
})
