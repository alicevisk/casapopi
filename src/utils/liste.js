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
