import { useState, useEffect } from 'react'
import { db, auth } from './firebase'
import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore'

// ─── COLORI SEZIONE ──────────────────────────────────────────────
const C_SFONDO_INPUT = '#fde2e4'
const C_BORDO        = '#fde2e4'
const C_ACCENTO      = '#f4a0b0'
const C_TESTO        = '#6b3a52'
// ─────────────────────────────────────────────────────────────────

// Mappa email → nome personalizzato
const NOMI = {
  'alice@casapopi.it': 'Pop',
  'cori@casapopi.it':  'Popi',
}

const nomeUtente = (email) => NOMI[email] || email

// Salva su Firestore chi ha modificato la spesa e quando
const salvaModifica = async () => {
  const utente = auth.currentUser
  if (!utente) return
  await setDoc(doc(db, 'spesa_meta', 'ultima_modifica'), {
    email: utente.email,
    nome: nomeUtente(utente.email),
    timestamp: Date.now(),
  })
}

function Spesa() {
  const [elementi, setElementi] = useState([])
  const [nuovoElemento, setNuovoElemento] = useState('')
  const [flashId, setFlashId] = useState(null)

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'lista'), (snapshot) => {
      const dati = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      setElementi(dati)
    })
    return () => unsub()
  }, [])

  const aggiungi = async () => {
    const testo = nuovoElemento.trim()
    if (!testo) return

    const normalizza = (str) => str.toLowerCase().trim()
    const esistente = elementi.find(el => normalizza(el.testo) === normalizza(testo))

    if (esistente) {
      if (esistente.fatto) {
        await updateDoc(doc(db, 'lista', esistente.id), { fatto: false })
        await salvaModifica()
      }
      setFlashId(esistente.id)
      setTimeout(() => setFlashId(null), 1200)
    } else {
      await addDoc(collection(db, 'lista'), { testo, fatto: false })
      await salvaModifica()
    }

    setNuovoElemento('')
  }

  const toggleFatto = async (id, fattoAttuale) => {
    await updateDoc(doc(db, 'lista', id), { fatto: !fattoAttuale })
    await salvaModifica()
  }

  const elimina = async (id) => {
    await deleteDoc(doc(db, 'lista', id))
    await salvaModifica()
  }

  const ordinati = [
    ...elementi.filter(el => !el.fatto),
    ...elementi.filter(el => el.fatto),
  ]

  return (
    <div style={{ padding: '0 10px', background: '#fff', minHeight: '100vh', fontFamily: 'Nunito' }}>
      <div style={{ paddingTop: 10 }}>
        <div style={{
          display: 'flex', gap: 8, marginBottom: 14, background: C_SFONDO_INPUT,
          padding: '6px 10px', borderRadius: 15, boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        }}>
          <input
            value={nuovoElemento}
            onChange={e => setNuovoElemento(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && aggiungi()}
            placeholder="Cosa manca? 🍎"
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, fontFamily: 'Nunito', background: 'transparent' }}
          />
          <button onClick={aggiungi} style={{ background: C_ACCENTO, border: 'none', color: 'white', width: 32, height: 32, borderRadius: 8, fontSize: 20, cursor: 'pointer' }}>+</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {ordinati.map(el => {
          const isFlash = el.id === flashId
          return (
            <div key={el.id} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: isFlash ? '#ffeef2' : (el.fatto ? '#f9f9f9' : '#fff'),
              padding: '8px 12px', borderRadius: 12, transition: 'background 0.4s',
              border: isFlash ? `1.5px solid ${C_ACCENTO}` : (el.fatto ? '1px solid #eee' : `1px solid ${C_BORDO}`),
              boxShadow: el.fatto ? 'none' : '0 2px 8px rgba(0,0,0,0.03)', minHeight: 40,
            }}>
              <div onClick={() => toggleFatto(el.id, el.fatto)} style={{
                width: 20, height: 20, borderRadius: 5, border: `2px solid ${C_ACCENTO}`,
                background: el.fatto ? C_ACCENTO : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
              }}>
                {el.fatto && <span style={{ color: 'white', fontSize: 14 }}>✓</span>}
              </div>
              <span onClick={() => toggleFatto(el.id, el.fatto)} style={{
                flex: 1, fontSize: 15, fontFamily: 'Nunito', fontWeight: 600,
                color: isFlash ? '#c0607a' : (el.fatto ? '#bbb' : C_TESTO),
                textDecoration: el.fatto ? 'line-through' : 'none', cursor: 'pointer',
              }}>
                {el.testo}
                {isFlash && <span style={{ fontSize: 12, marginLeft: 8, color: C_ACCENTO, fontWeight: 700 }}>già in lista!</span>}
              </span>
              <button onClick={() => elimina(el.id)} style={{ background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', opacity: 0.4 }}>🗑️</button>
            </div>
          )
        })}
      </div>

      {elementi.length === 0 && (
        <p style={{ textAlign: 'center', color: '#b08898', marginTop: 40, fontFamily: 'Nunito' }}>La lista è vuota 🌸</p>
      )}
    </div>
  )
}

export default Spesa