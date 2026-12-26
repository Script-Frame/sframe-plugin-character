# SFrame Character Templates

Use SFrame manifest v2 (`manifest_version: 2`). Declare each item in `plugin.json` with a unique three-digit string `id`, a nonempty `name`, `kind` and `entry`. Set `preview.thumbnail` to `thumb.webp`. Only declare `preview.entry` if the character includes `preview/index.html`. The ZIP contains only `plugin.json`, `LICENSE` and `plugins/`.

Author one directory per actor under plugins/. Version 1.0.8 includes Kỳ.
Use sframe-pack-plugin to build sframe.characters-1.0.8.zip. Only plugin.json, LICENSE and plugins/ ship.
The module API and setup for Kỳ are in [the actor guide](plugins/ky/README.md).

## Authoring

For every new actor expose `createActor(model, index)` from character.js. Use the shared `createPackActor` factory once with an SDK CharacterRig. Keep its rig, prepare, actions and skins together. Every draw must sample actor.rig and use the resulting transforms for drawing and picking. Dispose the rig when the renderer is released. Add your own rendering, channels, validation and geometry. Use the public SFrame Character ESM URL in the actor's [character-importmap.json](plugins/ky/character-importmap.json) for every SDK import. Ship this pin with each actor. The host Comp must merge its imports and integrity entries before loading modules. Change the URL and digest together when upgrading. Never bundle a local SDK or use a fallback. First load requires network access.

From this repository root, run the tests against the actual CDN module. The Bun test preload verifies SHA-256 before evaluating it.

```sh
bun test tests
sframe characters pack . ../sframe.characters-1.0.8.zip --json
```

The SDK test checks every declared actor. It verifies that the factory is called and its handlers are actually used. Installation does not execute third-party code.
