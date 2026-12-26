// Worker supplies the declared text. The web player reads the same package URL.
async function readJson(root, context, path) {
  const node = Array.from(root.querySelectorAll('[data-film-resource]'))
    .find(element => element.getAttribute('data-clip-asset') === path)
  if (!node) throw Error('Undeclared Film resource ' + path)
  context.signal.throwIfAborted()
  const text = node.getAttribute('data-film-text')
  if (text !== null) return JSON.parse(text)
  const response = await fetch(context.assets.url(path), {signal:context.signal, redirect:'error'})
  if (!response.ok) throw Error('Cannot load ' + path)
  return response.json()
}

export function loadDefinition(root, context) {
  return Promise.all(['character.json','skin/index.json'].map(file =>
    readJson(root,context,'./characters/ky/'+file)))
}
