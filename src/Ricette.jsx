import { useState, useEffect } from 'react'
import { db } from './firebase'
import { collection, addDoc, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore'

// ─── COLORI ───────────────────────────────────────────────────────
const C_SFONDO_INPUT  = '#fff1e6'
const C_BORDO         = 'rgba(209,136,72,0.25)'
const C_ACCENTO       = '#d18848'
const C_ACCENTO_SCURO = '#a8612a'
const C_TESTO         = '#5a3010'
const C_TESTO_LIGHT   = '#a07848'
// ─────────────────────────────────────────────────────────────────

const IconaPentola = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={C_ACCENTO} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" fill={C_ACCENTO} opacity="0.1" />
    <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
    <path d="M2 12h20" strokeWidth="1.5" />
    <path d="m4 8 16-4" />
    <path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8" />
  </svg>
)

const stileInput = {
  padding: '10px 12px', fontSize: 14, borderRadius: 10,
  border: `1px solid ${C_BORDO}`, fontFamily: 'Nunito',
  outline: 'none', width: '100%', background: '#fff',
  color: C_TESTO, boxSizing: 'border-box',
}

// ─── MODAL FORM ───────────────────────────────────────────────────
function ModalRicetta({ ricettaIniziale = null, onSalva, onChiudi }) {
  const [titolo, setTitolo]   = useState(ricettaIniziale?.titolo || '')
  const [link, setLink]       = useState(ricettaIniziale?.link || '')
  const [nota, setNota]       = useState(ricettaIniziale?.nota || '')

  const isValido = titolo.trim().length > 0

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(90,48,16,0.25)', backdropFilter: 'blur(2px)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    }}
      onClick={onChiudi}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 520,
          background: '#fff', borderRadius: '20px 20px 0 0',
          padding: '20px 18px 32px',
          boxShadow: '0 -8px 32px rgba(0,0,0,0.12)',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}
      >
        {/* Handle */}
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C_BORDO, margin: '0 auto 8px' }} />

        <div style={{ fontSize: 16, fontWeight: 800, color: C_TESTO, marginBottom: 4 }}>
          {ricettaIniziale ? 'Modifica ricetta' : 'Nuova idea 🍽️'}
        </div>

        <input
          autoFocus
          placeholder="Titolo ricetta *"
          value={titolo}
          onChange={e => setTitolo(e.target.value)}
          style={stileInput}
        />
        <input
          placeholder="Link (opzionale)"
          value={link}
          onChange={e => setLink(e.target.value)}
          style={stileInput}
        />
        <textarea
          placeholder="Note (opzionale)"
          value={nota}
          onChange={e => setNota(e.target.value)}
          style={{ ...stileInput, height: 72, resize: 'none' }}
        />

        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button
            onClick={() => isValido && onSalva({ titolo: titolo.trim(), link: link.trim(), nota: nota.trim() })}
            style={{
              flex: 2, padding: 12, borderRadius: 12, border: 'none',
              background: isValido ? C_ACCENTO : '#ddd',
              color: 'white', fontFamily: 'Nunito', fontWeight: 700,
              fontSize: 15, cursor: isValido ? 'pointer' : 'default',
              transition: 'background 0.2s',
            }}
          >
            {ricettaIniziale ? 'Salva modifiche' : 'Aggiungi'}
          </button>
          <button
            onClick={onChiudi}
            style={{
              flex: 1, padding: 12, borderRadius: 12,
              border: `1px solid ${C_BORDO}`, background: '#fff',
              color: C_ACCENTO_SCURO, fontFamily: 'Nunito', fontWeight: 700,
              fontSize: 15, cursor: 'pointer',
            }}
          >Annulla</button>
        </div>
      </div>
    </div>
  )
}

// ─── SCHERMATA RICETTE ────────────────────────────────────────────
function SchermatRicette({ categoria, onIndietro }) {
  const [ricette, setRicette]           = useState([])
  const [idEspanso, setIdEspanso]       = useState(null)
  const [modalAperto, setModalAperto]   = useState(false)
  const [ricettaEdit, setRicettaEdit]   = useState(null) // null = nuova, obj = modifica

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'categorie-ricette', categoria.id, 'ricette'),
      snap => setRicette(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    )
    return () => unsub()
  }, [categoria.id])

  const apriNuova = () => { setRicettaEdit(null); setModalAperto(true) }
  const apriModifica = (r) => { setRicettaEdit(r); setModalAperto(true) }
  const chiudiModal = () => setModalAperto(false)

  const salvaRicetta = async ({ titolo, link, nota }) => {
    const isLink = link.startsWith('http') || link.startsWith('www')
    if (ricettaEdit) {
      await updateDoc(
        doc(db, 'categorie-ricette', categoria.id, 'ricette', ricettaEdit.id),
        { titolo, link, nota, isLink }
      )
    } else {
      await addDoc(collection(db, 'categorie-ricette', categoria.id, 'ricette'), {
        titolo, link, nota, isLink,
        creatoIl: new Date().toLocaleDateString('it-IT'),
      })
    }
    chiudiModal()
  }

  const eliminaRicetta = async (id) => {
    if (window.confirm('Eliminare questa ricetta?'))
      await deleteDoc(doc(db, 'categorie-ricette', categoria.id, 'ricette', id))
  }

  return (
    <div style={{ padding: '0 10px', background: '#fff', minHeight: '100vh', fontFamily: 'Nunito' }}>
      <div style={{ paddingTop: 10 }}>

        <button
          onClick={onIndietro}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, padding: '0 0 14px 0', color: C_TESTO_LIGHT, fontFamily: 'Nunito', fontWeight: 600 }}
        >← Tutte le categorie</button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: C_TESTO }}>{categoria.nome}</div>
          <button
            onClick={apriNuova}
            style={{
              background: C_ACCENTO, border: 'none', color: 'white',
              width: 36, height: 36, borderRadius: 10, fontSize: 22,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(209,136,72,0.35)',
            }}
          >+</button>
        </div>

        {/* Lista ricette */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ricette.map(r => (
            <div
              key={r.id}
              style={{
                background: '#fff', borderRadius: 12,
                border: `1px solid ${C_BORDO}`,
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
              }}
            >
              {/* Header riga */}
              <div
                onClick={() => setIdEspanso(idEspanso === r.id ? null : r.id)}
                style={{
                  padding: '13px 14px', display: 'flex',
                  justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                }}
              >
                <span style={{ fontWeight: 700, color: C_TESTO, fontSize: 15 }}>{r.titolo}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {r.isLink && (
                    <span style={{ fontSize: 14 }} title="Ha un link">🔗</span>
                  )}
                  <span style={{ fontSize: 11, color: '#ccc' }}>{idEspanso === r.id ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* Dettaglio espanso */}
              {idEspanso === r.id && (
                <div style={{ padding: '0 14px 14px', borderTop: `1px solid ${C_SFONDO_INPUT}` }}>
                  {r.nota ? (
                    <p style={{ margin: '10px 0 8px', color: '#666', fontSize: 13, whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                      {r.nota}
                    </p>
                  ) : (
                    <p style={{ margin: '10px 0 8px', color: '#ccc', fontSize: 13, fontStyle: 'italic' }}>Nessuna nota</p>
                  )}

                  {r.link && (
                    <p style={{ margin: '0 0 10px', color: C_TESTO_LIGHT, fontSize: 11, wordBreak: 'break-all' }}>
                      📍 {r.link}
                    </p>
                  )}

                  <div style={{ display: 'flex', gap: 8 }}>
                    {r.isLink && (
                      <a
                        href={r.link} target="_blank" rel="noreferrer"
                        style={{
                          flex: 1, textAlign: 'center', padding: '8px 0',
                          background: C_SFONDO_INPUT, borderRadius: 8,
                          color: C_ACCENTO_SCURO, textDecoration: 'none',
                          fontFamily: 'Nunito', fontWeight: 700, fontSize: 12,
                        }}
                      >Apri link</a>
                    )}
                    <button
                      onClick={() => apriModifica(r)}
                      style={{
                        flex: 1, padding: '8px 0', background: 'none',
                        border: `1px solid ${C_BORDO}`, borderRadius: 8,
                        color: C_ACCENTO, fontFamily: 'Nunito', fontSize: 12,
                        cursor: 'pointer', fontWeight: 700,
                      }}
                    >Modifica</button>
                    <button
                      onClick={() => eliminaRicetta(r.id)}
                      style={{
                        padding: '8px 12px', background: 'none',
                        border: '1px solid #ffcece', borderRadius: 8,
                        color: '#e08080', fontFamily: 'Nunito', fontSize: 12, cursor: 'pointer',
                      }}
                    >Elimina</button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {ricette.length === 0 && (
            <p style={{ textAlign: 'center', color: C_TESTO_LIGHT, marginTop: 40 }}>
              Nessuna ricetta ancora 🍜<br />
              <span style={{ fontSize: 13 }}>Premi + per aggiungere la prima idea!</span>
            </p>
          )}
        </div>
      </div>

      {modalAperto && (
        <ModalRicetta
          ricettaIniziale={ricettaEdit}
          onSalva={salvaRicetta}
          onChiudi={chiudiModal}
        />
      )}
    </div>
  )
}

// ─── SCHERMATA CATEGORIE (root) ───────────────────────────────────
function Ricette() {
  const [categorie, setCategorie]         = useState([])
  const [categoriaAperta, setCategoriaAperta] = useState(null)
  const [nomeCategoria, setNomeCategoria] = useState('')

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'categorie-ricette'), snap => {
      setCategorie(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [])

  const aggiungiCategoria = async () => {
    if (!nomeCategoria.trim()) return
    await addDoc(collection(db, 'categorie-ricette'), {
      nome: nomeCategoria.trim(),
      creatoIl: new Date().toLocaleDateString('it-IT'),
    })
    setNomeCategoria('')
  }

  const eliminaCategoria = async (id, nome) => {
    if (window.confirm(`Eliminare "${nome}" e tutte le sue ricette?`))
      await deleteDoc(doc(db, 'categorie-ricette', id))
  }

  if (categoriaAperta) {
    return (
      <SchermatRicette
        categoria={categoriaAperta}
        onIndietro={() => setCategoriaAperta(null)}
      />
    )
  }

  return (
    <div style={{ padding: '0 10px', background: '#fff', minHeight: '100vh', fontFamily: 'Nunito' }}>
      <div style={{ paddingTop: 10 }}>

        {/* Input nuova categoria */}
        <div style={{
          display: 'flex', gap: 8, marginBottom: 16,
          background: C_SFONDO_INPUT, padding: '6px 10px',
          borderRadius: 15, boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        }}>
          <input
            value={nomeCategoria}
            onChange={e => setNomeCategoria(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && aggiungiCategoria()}
            placeholder="Nuova categoria... 🍽️"
            style={{
              flex: 1, border: 'none', outline: 'none', fontSize: 15,
              fontFamily: 'Nunito', background: 'transparent', color: C_TESTO,
            }}
          />
          <button
            onClick={aggiungiCategoria}
            style={{
              background: C_ACCENTO, border: 'none', color: 'white',
              width: 32, height: 32, borderRadius: 8, fontSize: 20,
              cursor: 'pointer', flexShrink: 0,
            }}
          >+</button>
        </div>

        {/* Lista categorie */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {categorie.map(c => (
            <div
              key={c.id}
              onClick={() => setCategoriaAperta(c)}
              style={{
                display: 'flex', alignItems: 'center', padding: '14px 16px',
                background: '#fff', borderRadius: 16, border: `1px solid ${C_BORDO}`,
                cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 12, background: C_SFONDO_INPUT,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginRight: 14, flexShrink: 0,
              }}>
                <IconaPentola />
              </div>
              <div style={{ flex: 1, fontWeight: 800, fontSize: 15, color: C_TESTO }}>{c.nome}</div>
              <button
                onClick={e => { e.stopPropagation(); eliminaCategoria(c.id, c.nome) }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.35, fontSize: 18 }}
              >🗑️</button>
            </div>
          ))}
        </div>

        {categorie.length === 0 && (
          <p style={{ textAlign: 'center', color: C_TESTO_LIGHT, marginTop: 40 }}>
            Nessuna categoria salvata 🍜
          </p>
        )}
      </div>
    </div>
  )
}

export default Ricette