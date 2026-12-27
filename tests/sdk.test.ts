import { expect, test } from "bun:test"
import { dirname, join } from "node:path"

const root = join(import.meta.dir, "..")
const { items } = await Bun.file(join(root, "plugin.json")).json()
for (const entry of items) {
  test(entry.id + " delegates actions, gestures and skins to the Character SDK", async () => {
    const dir = dirname(join(root, entry.entry))
    expect(await Bun.file(join(dir, "runtime.js")).exists()).toBe(false)
    const pin = await Bun.file(join(dir, "character-importmap.json")).json()
    const runtime = await import(pin.imports["sframe-character-sdk"])
    const { createActor } = await import(join(dir, "character.js"))
    const model = await Bun.file(join(dir, "character.json")).json()
    const index = await Bun.file(join(dir, "skin/index.json")).json()
    const actor = createActor(model, index)
    expect(model.item_id).toBe(entry.id)
    expect(entry.id).toMatch(/^[0-9]{3}$/)
    expect(actor.id).toBe(model.id)
    expect(actor).toBeInstanceOf(runtime.PackCharacter)
    const player = new runtime.CharacterPlayer(actor)
    const priorPath = globalThis.Path2D
    globalThis.Path2D = class {} as typeof Path2D
    try {
      const ctx = new Proxy({}, { get: () => () => {} })
      expect(player.getFrame().pose.writers.size).toBe(0)
      for (const action of Object.keys(model.actions)) {
        player.play([{ action }])
        player.seek(Math.floor(player.durationTicks / 2))
        for (const skin of Object.keys(index.skins)) {
          player.useSkin(skin)
          const frame = player.getFrame()
          expect(frame.pose.cue.skin).toBe(skin)
          expect(frame.pose.cue.action).toBe(action)
          const hits = []
          frame.draw(ctx, undefined, hits)
          expect(hits.length).toBeGreaterThan(0)
          for (const joint of actor.previewJoints) expect(frame.pose.matrices.has(joint.id)).toBe(true)
        }
      }
    } finally {
      player.dispose()
      if (priorPath === undefined) Reflect.deleteProperty(globalThis, "Path2D")
      else globalThis.Path2D = priorPath
    }
  })
}
