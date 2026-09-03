import test from 'node:test'
import assert from 'node:assert/strict'

import {
  contenutoDaNota,
  creaContenuto,
  testoDaContenuto,
} from '../src/utils/contenuti.js'

test('converte una vecchia nota testuale nel nuovo contenuto senza perdere le righe', () => {
  assert.deepEqual(contenutoDaNota({ testo: 'Prima riga\nSeconda riga' }), {
    formato: 'testo',
    righe: [
      { testo: 'Prima riga', fatto: false },
      { testo: 'Seconda riga', fatto: false },
    ],
  })
})

test('trasforma lo stesso testo in elenco o checklist mantenendo le voci', () => {
  assert.deepEqual(creaContenuto('Passata Mutti\nDetersivo Winni’s', 'checklist'), {
    formato: 'checklist',
    righe: [
      { testo: 'Passata Mutti', fatto: false },
      { testo: 'Detersivo Winni’s', fatto: false },
    ],
  })
})

test('ricostruisce il testo modificabile da un contenuto strutturato', () => {
  const contenuto = {
    formato: 'elenco',
    righe: [
      { testo: 'Lampadine', fatto: false },
      { testo: 'Pile', fatto: true },
    ],
  }

  assert.equal(testoDaContenuto(contenuto), 'Lampadine\nPile')
})
