import { expect, spyOn, test } from "bun:test"
import { dirname, join } from "node:path"

const root = join(import.meta.dir, "..")
const { items } = await Bun.file(join(root, "plugin.json")).json()
for (const entry of items) {
  test(entry.id + " delegates actions, gestures and skins to the Character SDK", async () => {
    const dir = dirname(join(root, entry.entry))
    const runtime = await import(join(dir, "runtime.js"))
    const factory = spyOn(runtime, "createPackActor")
    try {
      const { createActor } = await import(join(dir, "character.js"))
      const actor = createActor(await Bun.file(join(dir, "character.json")).json(),
        await Bun.file(join(dir, "skin/index.json")).json())
      expect(actor.id).toBe(entry.id)
      expect(factory).toHaveBeenCalledTimes(1)
      const shared = factory.mock.results[0].value
      expect(actor.prepare).toBe(shared.prepare)
      expect(actor.actions).toBe(shared.actions)
      expect(actor.skins).toBe(shared.skins)
      expect(actor.rig).toBe(shared.rig)
      const sampler = spyOn(shared.rig, "sample")
      const priorPath = globalThis.Path2D
      globalThis.Path2D = class {} as typeof Path2D
      try {
        const ctx = new Proxy({}, { get: () => () => {} })
        const cue = actor.prepare({ start: 0, end: 2, x: 0, y: 0, scale: 1 })
        actor.draw(ctx, 1, cue, undefined, () => {})
        expect(sampler).toHaveBeenCalled()
      } finally {
        sampler.mockRestore()
        shared.rig.dispose()
        if (priorPath === undefined) Reflect.deleteProperty(globalThis, "Path2D")
        else globalThis.Path2D = priorPath
      }
    } finally {
      factory.mockRestore()
    }
  })
}
