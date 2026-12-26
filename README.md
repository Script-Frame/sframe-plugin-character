# SFrame Character Templates

Use SFrame manifest v2 (`manifest_version: 2`). Declare each item in `plugin.json` with `id`, `kind` and `entry`. Set `preview.thumbnail` to `thumb.webp`. Only declare `preview.entry` if the character includes `preview/index.html`. The ZIP contains only `plugin.json`, `LICENSE` and `plugins/`.

Author one directory per actor under plugins/. Version 1.0.5 includes Kỳ.
Use sframe-pack-plugin to build sframe.characters-1.0.5.zip. Only plugin.json, LICENSE and plugins/ ship.
The module API and setup for Kỳ are in [the actor guide](plugins/ky/README.md).

## Authoring

For every new actor expose `createActor(model, index)` from character.js. Use the shared `createPackActor` factory once with an SDK CharacterRig. Keep its rig, prepare, actions and skins together. Every draw must sample actor.rig and use the resulting transforms for drawing and picking. Dispose the rig when the renderer is released. Add your own rendering, channels, validation and geometry. Keep the SDK runtime inside each actor so copying a single folder works offline. Edit the SDK or src/runtime.ts, never the generated runtime.js.

From the SFrame workspace root, rebuild and test this trusted source before packaging.

```sh
bun plugins/sframe-plugin-character-templates/build-runtime.ts
bun test plugins/sframe-plugin-character-templates/tests
sframe characters pack plugins/sframe-plugin-character-templates sframe.characters-1.0.5.zip --json
```

The SDK test checks every declared actor. It verifies that the factory is called and its handlers are actually used. Installation does not execute third-party code.
