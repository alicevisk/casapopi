const FORMATI = new Set(['testo', 'elenco', 'checklist'])

export function creaContenuto(testo = '', formato = 'testo') {
  const formatoValido = FORMATI.has(formato) ? formato : 'testo'
  const righe = String(testo)
    .split('\n')
    .map(riga => ({ testo: riga, fatto: false }))

  return { formato: formatoValido, righe }
}

export function contenutoDaNota(nota = {}) {
  const contenuto = nota.contenuto
  if (contenuto && FORMATI.has(contenuto.formato) && Array.isArray(contenuto.righe)) {
    return {
      formato: contenuto.formato,
      righe: contenuto.righe.map(riga => ({
        testo: String(riga?.testo ?? ''),
        fatto: Boolean(riga?.fatto),
      })),
    }
  }

  return creaContenuto(nota.testo || '', 'testo')
}

export function testoDaContenuto(contenuto) {
  return (contenuto?.righe || []).map(riga => riga.testo).join('\n')
}

export function testoNotaSemplice(nota = {}) {
  return testoDaContenuto(contenutoDaNota(nota))
}

export function primaRigaNota(nota = {}) {
  return testoNotaSemplice(nota)
    .split('\n')
    .map(riga => riga.trim())
    .find(Boolean) || ''
}
