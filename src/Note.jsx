import { useState, useEffect } from 'react'
import { db } from './firebase'
import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import ConfermaCancella from './ConfermaCancella'

// ─── COLORI SEZIONE ──────────────────────────────────────────────
const C_SFONDO_INPUT = '#dfe7fd'
const C_BORDO        = 'rgba(136,152,232,0.2)'
const C_ACCENTO      = '#8898e8'
const C_TESTO        = '#2a3a7a'
const C_TESTO_LIGHT  = '#7a8ac8'
// ─────────────────────────────────────────────────────────────────

const PALETTE_NOTE = [
  { bg: '#fde2e4', color: '#7a3045' },
  { bg: '#bee1e6', color: '#1a5a6a' },
  { bg: '#dfe7fd', color: '#2a3a7a' },
  { bg: '#fff1e6', color: '#7a4a20' },
  { bg: '#fad2e1', color: '#7a2a55' },
  { bg: '#e2ece9', color: '#2a5a48' },
]

const IconaNota = () => (
  <svg width="32" height="32" viewBox="0 0 48 48" fill="none">
    <rect x="10" y="6" width="26" height="34" rx="5" fill="#8898e8"/>
    <rect x="14" y="13" width="16" height="3" rx="1.5" fill="white" opacity="0.85"/>
    <rect x="14" y="20" width="12" height="3" rx="1.5" fill="white" opacity="0.6"/>
    <rect x="14" y="27" width="14" height="3" rx="1.5" fill="white" opacity="0.6"/>
  </svg>
)

function Note() {
  const [note, setNote] = useState([])
  const [etichetteSalvate, setEtichetteSalvate] = useState([])
  const [filtro, setFiltro] = useState(null)
  const [ricerca, setRicerca] = useState('')
  const [formaAperto, setFormaAperto] = useState(false)
  const [notaAttiva, setNotaAttiva] = useState(null)
  const [titolo, setTitolo] = useState('')
  const [testo, setTesto] = useState('')
  const [etichetta, setEtichetta] = useState('')
  const [nuovaEtichettaNome, setNuovaEtichettaNome] = useState('')
  const [daEliminare, setDaEliminare] = useState(null)       // etichetta in attesa di conferma
  const [notaDaEliminare, setNotaDaEliminare] = useState(null) // nota in attesa di conferma

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'note'), (snapshot) => {
      const dati = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      dati.sort((a, b) => (b.creatoIl || 0) - (a.creatoIl || 0))
      setNote(dati)
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'etichette'), (snapshot) => {
      setEtichetteSalvate(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [])

  const coloreEtichetta = (nome) => etichetteSalvate.find(e => e.nome === nome)?.colore || PALETTE_NOTE[0]

  // Elimina etichetta e rimuove il riferimento dalle note collegate
  const confermaEliminaEtichetta = async () => {
    if (!daEliminare) return
    await deleteDoc(doc(db, 'etichette', daEliminare.id))
    for (const n of note.filter(n => n.etichetta === daEliminare.nome)) {
      await updateDoc(doc(db, 'note', n.id), { etichetta: null })
    }
    if (filtro === daEliminare.nome) setFiltro(null)
    setDaEliminare(null)
  }

  // Elimina nota
  const confermaEliminaNota = async () => {
    if (!notaDaEliminare) return
    await deleteDoc(doc(db, 'note', notaDaEliminare.id))
    setNotaDaEliminare(null)
    chiudiTutto()
  }

  const creaCategoria = async () => {
    if (!nuovaEtichettaNome.trim()) return
    const esiste = etichetteSalvate.find(e => e.nome.toLowerCase() === nuovaEtichettaNome.toLowerCase())
    if (esiste) {
      setEtichetta(esiste.nome)
    } else {
      const nuovoColore = PALETTE_NOTE[etichetteSalvate.length % PALETTE_NOTE.length]
      await addDoc(collection(db, 'etichette'), { nome: nuovaEtichettaNome.trim(), colore: nuovoColore })
      setEtichetta(nuovaEtichettaNome.trim())
    }
    setNuovaEtichettaNome('')
  }

  const salva = async () => {
    if (!testo.trim() && !titolo.trim()) return
    const dati = {
      titolo: titolo.trim() || null,
      testo,
      etichetta: etichetta || null,
      creatoIl: notaAttiva ? notaAttiva.creatoIl : Date.now(),
    }
    if (notaAttiva) await updateDoc(doc(db, 'note', notaAttiva.id), dati)
    else await addDoc(collection(db, 'note'), dati)
    chiudiTutto()
  }

  const chiudiTutto = () => {
    setNotaAttiva(null); setTitolo(''); setTesto(''); setEtichetta('')
    setFormaAperto(false); setNuovaEtichettaNome('')
  }

  const apriNota = (n) => {
    setNotaAttiva(n); setTitolo(n.titolo || ''); setTesto(n.testo); setEtichetta(n.etichetta || '')
    setFormaAperto(false)
  }

  const noteFiltrate = note.filter(n =>
    (filtro ? n.etichetta === filtro : true) &&
    (ricerca.trim() ? (n.testo + (n.titolo || '')).toLowerCase().includes(ricerca.toLowerCase()) : true)
  )

  return (
    <div style={{ padding: '0 10px', background: '#fff', minHeight: '100vh', fontFamily: 'Nunito' }}>
      <div style={{ paddingTop: 10 }}>

        {/* ── Barra ricerca + bottone nuovo ── */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, background: C_SFONDO_INPUT, padding: '6px 10px', borderRadius: 15, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', alignItems: 'center' }}>
          <input
            placeholder="Cerca nota... 🔍"
            value={ricerca}
            onChange={e => setRicerca(e.target.value)}
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, fontFamily: 'Nunito', background: 'transparent' }}
          />
          <button
            onClick={() => { setNotaAttiva(null); setFormaAperto(!formaAperto) }}
            style={{ background: C_ACCENTO, border: 'none', color: 'white', width: 32, height: 32, borderRadius: 8, fontSize: 20, cursor: 'pointer' }}
          >{formaAperto ? '×' : '+'}</button>
        </div>

        {/* ── Form nuova nota ── */}
        {formaAperto && (
          <div style={{ background: C_SFONDO_INPUT, padding: 14, borderRadius: 15, marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 8, border: `1px solid ${C_BORDO}` }}>
            <input placeholder="Titolo" value={titolo} onChange={e => setTitolo(e.target.value)} style={stileInput} />
            <textarea placeholder="Testo nota..." value={testo} onChange={e => setTesto(e.target.value)} style={{ ...stileInput, height: 100, resize: 'none' }} />
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', margin: '4px 0' }}>
              {etichetteSalvate.map(e => (
                <button key={e.id} onClick={() => setEtichetta(etichetta === e.nome ? '' : e.nome)} style={{ ...stilePill, fontSize: 10, background: etichetta === e.nome ? e.colore.bg : '#fff', color: etichetta === e.nome ? e.colore.color : '#888' }}>{e.nome}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input placeholder="Nuova categoria..." value={nuovaEtichettaNome} onChange={e => setNuovaEtichettaNome(e.target.value)} onKeyDown={e => e.key === 'Enter' && creaCategoria()} style={{ ...stileInput, fontSize: 12, padding: '6px 10px' }} />
              <button onClick={creaCategoria} style={{ background: C_ACCENTO, color: 'white', border: 'none', borderRadius: 8, width: 34, cursor: 'pointer', fontWeight: 'bold' }}>+</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button onClick={salva} style={{ flex: 2, padding: 10, borderRadius: 10, border: 'none', background: C_ACCENTO, color: 'white', fontWeight: 700, cursor: 'pointer' }}>Salva Nota</button>
              <button onClick={chiudiTutto} style={{ flex: 1, padding: 10, borderRadius: 10, border: `1px solid ${C_BORDO}`, background: '#fff', color: C_ACCENTO, fontWeight: 700, cursor: 'pointer' }}>Annulla</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Filtri etichette ── */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginBottom: 14, paddingBottom: 4 }}>
        <button onClick={() => setFiltro(null)} style={{ ...stilePill, background: filtro === null ? C_ACCENTO : '#f0f0f0', color: filtro === null ? 'white' : '#888' }}>Tutte</button>
        {etichetteSalvate.map(e => {
          const col = coloreEtichetta(e.nome)
          const attivo = filtro === e.nome
          return (
            <div key={e.id} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button onClick={() => setFiltro(attivo ? null : e.nome)} style={{ ...stilePill, background: attivo ? col.bg : '#f0f0f0', color: attivo ? col.color : '#888', paddingRight: attivo ? 28 : 12 }}>{e.nome}</button>
              {/* X per eliminare etichetta — apre modale */}
              {attivo && (
                <span
                  onClick={(ev) => { ev.stopPropagation(); setDaEliminare(e) }}
                  style={{ position: 'absolute', right: 8, fontSize: 14, cursor: 'pointer', opacity: 0.6, fontWeight: 800 }}
                >×</span>
              )}
            </div>
          )
        })}
      </div>

      {/* ── Lista note ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 40 }}>
        {noteFiltrate.map(n => {
          const c = n.etichetta ? coloreEtichetta(n.etichetta) : null
          return (
            <div key={n.id} onClick={() => apriNota(n)} style={{ display: 'flex', alignItems: 'center', background: '#fff', borderRadius: 16, padding: '9px 14px', border: `1px solid ${C_BORDO}`, cursor: 'pointer', minHeight: 42, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
              <div style={{ width: 30, height: 30, borderRadius: 10, background: C_SFONDO_INPUT, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 12, flexShrink: 0 }}><IconaNota /></div>
              <div style={{ flex: 1, fontWeight: 700, fontSize: 15, color: C_TESTO, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'left' }}>{n.titolo || (n.testo.substring(0, 30) + '...')}</div>
              {n.etichetta && <div style={{ fontSize: 10, background: c.bg, color: c.color, padding: '3px 9px', borderRadius: 20, fontWeight: 700, marginLeft: 10, flexShrink: 0 }}>{n.etichetta}</div>}
            </div>
          )
        })}
      </div>

      {/* ── Modal modifica nota ── */}
      {notaAttiva && (
        <>
          <div onClick={chiudiTutto} style={{ position: 'fixed', inset: 0, background: 'rgba(42,58,122,0.15)', zIndex: 10, backdropFilter: 'blur(2px)' }} />
          <div style={{ position: 'fixed', left: 10, right: 10, bottom: 20, background: C_SFONDO_INPUT, borderRadius: 25, padding: 20, zIndex: 11, border: `1px solid ${C_BORDO}`, display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 -4px 20px rgba(0,0,0,0.1)' }}>
            <input placeholder="Titolo" value={titolo} onChange={e => setTitolo(e.target.value)} style={stileInput} />
            <textarea placeholder="Scrivi..." value={testo} onChange={e => setTesto(e.target.value)} style={{ ...stileInput, height: 180, resize: 'none' }} />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {etichetteSalvate.map(e => (
                <button key={e.id} onClick={() => setEtichetta(etichetta === e.nome ? '' : e.nome)} style={{ ...stilePill, background: etichetta === e.nome ? e.colore.bg : '#fff', color: etichetta === e.nome ? e.colore.color : '#888' }}>{e.nome}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input placeholder="Nuova categoria..." value={nuovaEtichettaNome} onChange={e => setNuovaEtichettaNome(e.target.value)} onKeyDown={e => e.key === 'Enter' && creaCategoria()} style={{ ...stileInput, fontSize: 12, padding: '6px 10px' }} />
              <button onClick={creaCategoria} style={{ background: C_ACCENTO, color: 'white', border: 'none', borderRadius: 8, width: 34, cursor: 'pointer', fontWeight: 'bold' }}>+</button>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button onClick={salva} style={{ flex: 2, background: C_ACCENTO, color: 'white', border: 'none', padding: 12, borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>Salva Modifiche</button>
              {/* Elimina nota — apre modale invece di window.confirm */}
              <button onClick={() => setNotaDaEliminare(notaAttiva)} style={{ flex: 1, background: '#fff', border: `1px solid ${C_BORDO}`, color: '#e08080', padding: 12, borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>🗑️</button>
            </div>
          </div>
        </>
      )}

      {/* ── Modale conferma eliminazione etichetta ── */}
      {daEliminare && (
        <ConfermaCancella
          messaggio={`Eliminare l'etichetta "${daEliminare.nome}"? Le note rimarranno ma senza etichetta`}
          onConferma={confermaEliminaEtichetta}
          onAnnulla={() => setDaEliminare(null)}
        />
      )}

      {/* ── Modale conferma eliminazione nota ── */}
      {notaDaEliminare && (
        <ConfermaCancella
          messaggio={`Eliminare la nota "${notaDaEliminare.titolo || notaDaEliminare.testo.substring(0, 20) + '...'}"?`}
          onConferma={confermaEliminaNota}
          onAnnulla={() => setNotaDaEliminare(null)}
        />
      )}
    </div>
  )
}

const stilePill = { padding: '5px 12px', borderRadius: 20, border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'Nunito', display: 'flex', alignItems: 'center' }
const stileInput = { padding: '12px 14px', borderRadius: 12, border: `1px solid ${C_BORDO}`, width: '100%', boxSizing: 'border-box', fontFamily: 'Nunito', outline: 'none', background: '#fff', color: C_TESTO }

export default Note