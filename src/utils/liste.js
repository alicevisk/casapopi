const confrontaTesto = (a = '', b = '') =>
  a.localeCompare(b, 'it', { sensitivity: 'base' })

const valoreData = (elemento) => {
  const data = elemento.aggiornatoIl ?? elemento.creatoIl
  if (typeof data === 'number') return data
  if (data && typeof data.toMillis === 'function') return data.toMillis()
  if (data instanceof Date) return data.getTime()
  return 0
}

export function ordinaPerTitolo(elementi, campo = 'testo') {
  return [...elementi].sort((a, b) => confrontaTesto(a[campo], b[campo]))
}

export function dividiChecklist(elementi) {
  return {
    attivi: ordinaPerTitolo(elementi.filter(elemento => !elemento.fatto)),
    completati: ordinaPerTitolo(elementi.filter(elemento => elemento.fatto)),
  }
}

export function ordinaChecklist(elementi) {
  const { attivi, completati } = dividiChecklist(elementi)
  return [...attivi, ...completati]
}

export function ordinaPerCreazioneDesc(elementi) {
  return [...elementi].sort((a, b) => valoreData(b) - valoreData(a))
}

export function coloreCategoria(categorie, id, palette) {
  const indice = categorie.findIndex(categoria => categoria.id === id)
  if (indice < 0 || palette.length === 0) return undefined
  return categorie[indice].colore || palette[indice % palette.length]
}
