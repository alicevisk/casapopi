import test from 'node:test'
import assert from 'node:assert/strict'

import {
  coloreCategoria,
  dividiChecklist,
  ordinaChecklist,
  ordinaPerCreazioneDesc,
  ordinaPerTitolo,
} from '../src/utils/liste.js'

test('ordina prima gli elementi da fare A-Z e poi quelli fatti A-Z', () => {
  const elementi = [
    { id: '1', testo: 'Zucchero', fatto: true },
    { id: '2', testo: 'Banane', fatto: false },
    { id: '3', testo: 'Acqua', fatto: true },
    { id: '4', testo: 'Arance', fatto: false },
  ]

  assert.deepEqual(
    ordinaChecklist(elementi).map(elemento => elemento.testo),
    ['Arance', 'Banane', 'Acqua', 'Zucchero'],
  )
})

test('l’ordinamento non modifica l’array ricevuto da Firebase', () => {
  const elementi = [
    { id: '1', testo: 'Zucchero', fatto: false },
    { id: '2', testo: 'Acqua', fatto: false },
  ]

  ordinaChecklist(elementi)

  assert.deepEqual(elementi.map(elemento => elemento.testo), ['Zucchero', 'Acqua'])
})

test('separa le checklist mantenendo entrambi i gruppi in ordine A-Z', () => {
  const elementi = [
    { id: '1', testo: 'Zucchero', fatto: true },
    { id: '2', testo: 'Banane', fatto: false },
    { id: '3', testo: 'Acqua', fatto: true },
    { id: '4', testo: 'Arance', fatto: false },
  ]

  const risultato = dividiChecklist(elementi)

  assert.deepEqual(risultato.attivi.map(elemento => elemento.testo), ['Arance', 'Banane'])
  assert.deepEqual(risultato.completati.map(elemento => elemento.testo), ['Acqua', 'Zucchero'])
})

test('ordina elementi per un campo testuale ignorando maiuscole e accenti', () => {
  const elementi = [
    { titolo: 'Zuppa' },
    { titolo: 'éclair' },
    { titolo: 'Albicocche' },
  ]

  assert.deepEqual(
    ordinaPerTitolo(elementi, 'titolo').map(elemento => elemento.titolo),
    ['Albicocche', 'éclair', 'Zuppa'],
  )
})

test('ordina dal più recente supportando numeri e Timestamp Firestore', () => {
  const elementi = [
    { id: 'vecchio', creatoIl: 100 },
    { id: 'nuovo', creatoIl: { toMillis: () => 300 } },
    { id: 'medio', aggiornatoIl: 200, creatoIl: 50 },
    { id: 'senza-data' },
  ]

  assert.deepEqual(
    ordinaPerCreazioneDesc(elementi).map(elemento => elemento.id),
    ['nuovo', 'medio', 'vecchio', 'senza-data'],
  )
})

test('usa il colore salvato della categoria e assegna un fallback stabile alle precedenti', () => {
  const palette = [
    { bg: '#rosa', color: '#rosso' },
    { bg: '#azzurro', color: '#blu' },
  ]
  const categorie = [
    { id: 'dolci', nome: 'Dolci', colore: { bg: '#crema', color: '#marrone' } },
    { id: 'primi', nome: 'Primi' },
  ]

  assert.deepEqual(coloreCategoria(categorie, 'dolci', palette), { bg: '#crema', color: '#marrone' })
  assert.deepEqual(coloreCategoria(categorie, 'primi', palette), { bg: '#azzurro', color: '#blu' })
})
