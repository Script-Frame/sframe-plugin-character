// Bun tests load the exact HTTPS module pinned by the actor, just like the Comp.
import { plugin } from "bun"
import { createHash } from "node:crypto"
import { dirname, join } from "node:path"

const root = join(import.meta.dir, "..")
const { items } = await Bun.file(join(root, "plugin.json")).json()
const pins = new Map<string, string>()
for (const item of items) {
  const file = join(root, dirname(item.entry), "character-importmap.json")
  const { imports, integrity } = await Bun.file(file).json()
  const url = imports["sframe-character-sdk"]
  if (!/^https:\/\/cdn\.jsdelivr\.net\/gh\/Script-Frame\/sframe-character-sdk@v[\d.]+(?:-[\w.]+)?\/dist\/sframe-character-sdk\.min\.js$/.test(url)
    || !integrity[url] || (pins.has(url) && pins.get(url) !== integrity[url])) {
    throw Error("Invalid Character SDK pin in " + file)
  }
  pins.set(url, integrity[url])
}

plugin({
  name: "character-sdk-cdn",
  setup(build) {
    build.onLoad({ namespace: "https", filter: /.*/ }, async ({ path }) => {
      const url = "https:" + path
      const digest = pins.get(url)
      if (!digest) throw Error("Undeclared import " + url)
      const response = await fetch(url, { redirect: "error" })
      if (!response.ok) throw Error(url + " returned " + response.status)
      const contents = await response.bytes()
      if ("sha256-" + createHash("sha256").update(contents).digest("base64") !== digest) {
        throw Error("Integrity mismatch for " + url)
      }
      return { contents, loader: "js" }
    })
  },
})
