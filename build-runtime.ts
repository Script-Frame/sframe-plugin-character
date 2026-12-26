import { dirname, join } from "node:path"

// Embed only the character APIs used by the editable offline pack.
const root = import.meta.dir
const result = await Bun.build({
  entrypoints: [join(root, "src/runtime.ts")],
  target: "browser",
  minify: true,
  format: "esm",
})
if (!result.success || result.outputs.length !== 1) throw new AggregateError(result.logs, "Character runtime build failed")
const { items } = await Bun.file(join(root, "plugin.json")).json()
for (const actor of items) {
  if (actor.kind !== "character" || !/^plugins\/[a-z0-9-]+\/character\.json$/.test(actor.entry)) {
    throw Error("Invalid character entry " + actor.entry)
  }
  const definition = join(root, actor.entry)
  if (!await Bun.file(definition).exists()) throw Error("Missing actor " + actor.id)
  await Bun.write(join(dirname(definition), "runtime.js"), result.outputs[0])
}
