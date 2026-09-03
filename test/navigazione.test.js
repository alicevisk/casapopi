import test from 'node:test'
import assert from 'node:assert/strict'

import { navigazioneDaCronologia } from '../src/utils/navigazione.js'

test('tornando da un dettaglio mantiene aperta la sezione', () => {
  assert.deepEqual(
    navigazioneDaCronologia({ sezione: 'ricette' }),
    { sezione: 'ricette', dettaglio: null },
  )
})

test('tornando dalla sezione riporta alla home', () => {
  assert.deepEqual(
    navigazioneDaCronologia(null),
    { sezione: null, dettaglio: null },
  )
})

test('mantiene il dettaglio quando si naviga nuovamente in avanti', () => {
  const dettaglio = { tipo: 'viaggio', id: 'roma' }

  assert.deepEqual(
    navigazioneDaCronologia({ sezione: 'valigia', dettaglio }),
    { sezione: 'valigia', dettaglio },
  )
})
