export function navigazioneDaCronologia(stato) {
  if (!stato?.sezione) return { sezione: null, dettaglio: null }

  return {
    sezione: stato.sezione,
    dettaglio: stato.dettaglio || null,
  }
}
