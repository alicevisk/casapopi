import { useState, useEffect } from 'react'
import { db } from './firebase'
import { collection, addDoc, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import ConfermaCancella from './ConfermaCancella'

// ─── COLORI SEZIONE ──────────────────────────────────────────────
const C_SFONDO_INPUT = '#e2ece9'
const C_BORDO        = '#e2ece9'
const C_ACCENTO      = '#70b898'
const C_TESTO        = '#2a5a48'
// ─────────────────────────────────────────────────────────────────

const PALETTE = [
  { bg: '#fde2e4', color: '#7a3045' },
  { bg: '#bee1e6', color: '#1a5a6a' },
  { bg: '#dfe7fd', color: '#2a3a7a' },
  { bg: '#fff1e6', color: '#7a4a20' },
  { bg: '#fad2e1', color: '#7a2a55' },
  { bg: '#e2ece9', color: '#2a5a48' },
]

const normalizza = (str) => str.toLowerCase().trim()

function Casa() {
  const [lavori, setLavori] = useState([])
  const [categorie, setCategorie] = useState([])
  const [filtro, setFiltro] = useState(null)
  const [nuovoTesto, setNuovoTesto] = useState('')
  const [testoInAttesa, setTestoInAttesa] = useState(null)
  const [categoriaSel, setCategoriaSel] = useState('')
  const [flashId, setFlashId] = useState(null)
  const [nuovaCatNome, setNuovaCatNome] = useState('')
  const [daEliminare, setDaEliminare] = useState(null) // categoria in attesa di conferma eliminazione

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'casa'), (snapshot) => {
      const dati = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      dati.sort((a, b) => {
        if (a.fatto !== b.fatto) return a.fatto ? 1 : -1
        const catA = (a.categoria || '').toLowerCase()
        const catB = (b.categoria || '').toLowerCase()
        if (catA !== catB) {
          if (catA === '') return 1
          if (catB === '') return -1
          return catA.localeCompare(catB)
        }
        return (b.creatoIl || 0) - (a.creatoIl || 0)
      })
      setLavori(dati)
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'casa_categorie'), (snapshot) => {
      const dati = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      dati.sort((a, b) => a.nome.localeCompare(b.nome))
      setCategorie(dati)
    })
    return () => unsub()
  }, [])

  const coloreCategoria = (nome) => categorie.find(c => c.nome === nome)?.colore || PALETTE[0]

  // Elimina categoria e rimuove etichetta dai lavori collegati
  const confermaEliminaCategoria = async () => {
    if (!daEliminare) return
    await deleteDoc(doc(db, 'casa_categorie', daEliminare.id))
    for (const lav of lavori.filter(l => l.categoria === daEliminare.nome)) {
      await updateDoc(doc(db, 'casa', lav.id), { categoria: null })
    }
    if (filtro === daEliminare.nome) setFiltro(null)
    setDaEliminare(null)
  }

  const aggiungiNuovaCategoria = async () => {
    if (!nuovaCatNome.trim()) return
    const esiste = categorie.find(c => normalizza(c.nome) === normalizza(nuovaCatNome))
    if (esiste) {
      setCategoriaSel(esiste.nome)
    } else {
      const nuovoColore = PALETTE[categorie.length % PALETTE.length]
      await addDoc(collection(db, 'casa_categorie'), { nome: nuovaCatNome.trim(), colore: nuovoColore })
      setCategoriaSel(nuovaCatNome.trim())
    }
    setNuovaCatNome('')
  }

  const avviaNuovoLavoro = () => {
    if (!nuovoTesto.trim()) return
    const esistente = lavori.find(l => normalizza(l.testo) === normalizza(nuovoTesto))
    if (esistente) {
      if (esistente.fatto) updateDoc(doc(db, 'casa', esistente.id), { fatto: false })
      setFlashId(esistente.id)
      setTimeout(() => setFlashId(null), 1200)
      setNuovoTesto('')
    } else {
      setTestoInAttesa(nuovoTesto)
      setNuovoTesto('')
    }
  }

  const confermaLavoro = async () => {
    if (!categoriaSel || !testoInAttesa) return
    await addDoc(collection(db, 'casa'), {
      testo: testoInAttesa, fatto: false, categoria: categoriaSel, creatoIl: Date.now(),
    })
    setTestoInAttesa(null); setCategoriaSel(''); setNuovaCatNome('')
  }

  const lavFiltrati = filtro ? lavori.filter(l => l.categoria === filtro) : lavori

  return (
    <div style={{ padding: '0 10px', background: '#fff', minHeight: '100vh', fontFamily: 'Nunito' }}>
      <div style={{ paddingTop: 10 }}>

        {/* ── Barra input ── */}
        {!testoInAttesa && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 14, background: C_SFONDO_INPUT, padding: '6px 10px', borderRadius: 15, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            <input
              value={nuovoTesto}
              onChange={e => setNuovoTesto(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && avviaNuovoLavoro()}
              placeholder="Cosa devi fare? 🏡"
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, fontFamily: 'Nunito', background: 'transparent' }}
            />
            <button onClick={avviaNuovoLavoro} style={{ background: C_ACCENTO, border: 'none', color: 'white', width: 32, height: 32, borderRadius: 8, fontSize: 20, cursor: 'pointer' }}>+</button>
          </div>
        )}

        {/* ── Pannello scelta categoria ── */}
        {testoInAttesa && (
          <div style={{ background: '#fff', borderRadius: 16, padding: 14, marginBottom: 14, border: `1px solid ${C_ACCENTO}` }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: C_TESTO }}>📌 {testoInAttesa}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {categorie.map(c => {
                const col = coloreCategoria(c.nome)
                return (
                  <button key={c.id} onClick={() => setCategoriaSel(c.nome)} style={{ padding: '6px 14px', borderRadius: 20, border: 'none', background: categoriaSel === c.nome ? col.bg : '#f0f0f0', color: categoriaSel === c.nome ? col.color : '#888', fontFamily: 'Nunito', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>{c.nome}</button>
                )
              })}
            </div>
            {/* Input nuova categoria al volo */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              <input
                placeholder="Nuova categoria..."
                value={nuovaCatNome}
                onChange={e => setNuovaCatNome(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && aggiungiNuovaCategoria()}
                style={{ flex: 1, padding: '6px 12px', borderRadius: 10, border: `1px solid ${C_BORDO}`, fontSize: 13, fontFamily: 'Nunito', outline: 'none' }}
              />
              <button onClick={aggiungiNuovaCategoria} style={{ background: C_ACCENTO, color: 'white', border: 'none', borderRadius: 8, padding: '0 12px', cursor: 'pointer', fontWeight: 'bold' }}>+</button>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={confermaLavoro} style={{ flex: 1, background: C_ACCENTO, color: 'white', border: 'none', padding: 9, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Aggiungi</button>
              <button onClick={() => setTestoInAttesa(null)} style={{ flex: 1, background: '#fff', border: `1px solid ${C_BORDO}`, color: C_ACCENTO, padding: 9, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Annulla</button>
            </div>
          </div>
        )}

        {/* ── Filtri categoria ── */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginBottom: 14, paddingBottom: 4 }}>
          <button onClick={() => setFiltro(null)} style={{ ...stilePill, background: filtro === null ? C_ACCENTO : '#f0f0f0', color: filtro === null ? 'white' : '#888' }}>Tutti</button>
          {categorie.map(c => {
            const col = coloreCategoria(c.nome)
            const attivo = filtro === c.nome
            return (
              <div key={c.id} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <button onClick={() => setFiltro(attivo ? null : c.nome)} style={{ ...stilePill, background: attivo ? col.bg : '#f0f0f0', color: attivo ? col.color : '#888', paddingRight: attivo ? 28 : 12 }}>{c.nome}</button>
                {/* X per eliminare — apre il modale invece di window.confirm */}
                {attivo && <span onClick={(e) => { e.stopPropagation(); setDaEliminare(c) }} style={{ position: 'absolute', right: 8, fontSize: 14, cursor: 'pointer', opacity: 0.6, fontWeight: 800 }}>×</span>}
              </div>
            )
          })}
        </div>

        {/* ── Lista lavori ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {lavFiltrati.map(lav => {
            const col = lav.categoria ? coloreCategoria(lav.categoria) : null
            const isFlash = lav.id === flashId
            return (
              <div key={lav.id} style={{ display: 'flex', alignItems: 'center', background: isFlash ? '#eaf7f0' : (lav.fatto ? '#f9f9f9' : '#fff'), padding: '9px 12px', borderRadius: 12, transition: 'background 0.4s', border: isFlash ? `1.5px solid ${C_ACCENTO}` : (lav.fatto ? '1px solid #eee' : `1px solid ${C_BORDO}`), boxShadow: lav.fatto ? 'none' : '0 2px 8px rgba(0,0,0,0.03)', minHeight: 42 }}>
                <div onClick={() => updateDoc(doc(db, 'casa', lav.id), { fatto: !lav.fatto })} style={{ width: 20, height: 20, borderRadius: 5, border: `2px solid ${C_ACCENTO}`, background: lav.fatto ? C_ACCENTO : 'transparent', marginRight: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                  {lav.fatto && <span style={{ color: 'white', fontSize: 13 }}>✓</span>}
                </div>
                <div style={{ flex: 1, fontSize: 15, fontWeight: 600, color: isFlash ? C_ACCENTO : (lav.fatto ? '#aaa' : C_TESTO), textDecoration: lav.fatto ? 'line-through' : 'none', textAlign: 'left' }}>
                  {lav.testo}
                  {isFlash && <span style={{ fontSize: 12, marginLeft: 8, color: C_ACCENTO, fontWeight: 700 }}>già in lista!</span>}
                </div>
                {lav.categoria && !lav.fatto && (
                  <div style={{ fontSize: 10, background: col.bg, color: col.color, padding: '3px 9px', borderRadius: 20, fontWeight: 700, marginLeft: 10, flexShrink: 0 }}>{lav.categoria}</div>
                )}
                <button onClick={() => deleteDoc(doc(db, 'casa', lav.id))} style={{ background: 'none', border: 'none', opacity: 0.3, marginLeft: 8, cursor: 'pointer' }}>🗑️</button>
              </div>
            )
          })}
        </div>

        {lavori.length === 0 && <p style={{ textAlign: 'center', color: '#b0c4bb', marginTop: 40, fontFamily: 'Nunito' }}>Nessun lavoro in lista 🌿</p>}
      </div>

      {/* ── Modale conferma eliminazione categoria ── */}
      {daEliminare && (
        <ConfermaCancella
          messaggio={`Eliminare "${daEliminare.nome}"? I lavori associati rimarranno senza etichetta`}
          onConferma={confermaEliminaCategoria}
          onAnnulla={() => setDaEliminare(null)}
        />
      )}
    </div>
  )
}

const stilePill = { padding: '5px 12px', borderRadius: 20, border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'Nunito', display: 'flex', alignItems: 'center' }

export default Casa