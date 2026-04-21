import { useState, useEffect } from 'react'
import { db } from './firebase'
import { collection, addDoc, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore'

// ─── COLORI SEZIONE ──────────────────────────────────────────────
const C_SFONDO_INPUT = '#bee1e6'   // sfondo barra input
const C_BORDO        = '#bee1e6'   // bordo elementi lista
const C_ACCENTO      = '#6ab8c8'   // checkbox, bottone +, bordi attivi
const C_TESTO        = '#1a5a6a'   // testo elementi
// ─────────────────────────────────────────────────────────────────

function Valigia() {
  const [viaggi, setViaggi] = useState([])
  const [nomeViaggio, setNomeViaggio] = useState('')
  const [viaggioAperto, setViaggioAperto] = useState(null)
  const [nuovoElemento, setNuovoElemento] = useState('')
  const [elementi, setElementi] = useState([])
  const [flashId, setFlashId] = useState(null)

  // Stato pannello "Copia da..."
  const [pannelloCopia, setPannelloCopia] = useState(false)
  const [viaggioSorgente, setViaggioSorgente] = useState('')
  const [elementiSorgente, setElementiSorgente] = useState([])
  const [selezionati, setSelezionati] = useState([])
  const [feedbackCopia, setFeedbackCopia] = useState('')

  // Ascolta in tempo reale tutti i viaggi
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'viaggi'), (snapshot) => {
      setViaggi(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [])

  // Ascolta gli elementi del viaggio aperto
  useEffect(() => {
    if (!viaggioAperto) { setElementi([]); return }
    const unsub = onSnapshot(
      collection(db, 'viaggi', viaggioAperto.id, 'elementi'),
      (snapshot) => setElementi(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
    )
    return () => unsub()
  }, [viaggioAperto])

  // Quando si sceglie un viaggio sorgente, carica i suoi elementi
  useEffect(() => {
    if (!viaggioSorgente) { setElementiSorgente([]); setSelezionati([]); return }
    const unsub = onSnapshot(
      collection(db, 'viaggi', viaggioSorgente, 'elementi'),
      (snapshot) => { setElementiSorgente(snapshot.docs.map(d => ({ id: d.id, ...d.data() }))); setSelezionati([]) }
    )
    return () => unsub()
  }, [viaggioSorgente])

  const aggiungiViaggio = async () => {
    if (!nomeViaggio.trim()) return
    await addDoc(collection(db, 'viaggi'), { nome: nomeViaggio })
    setNomeViaggio('')
  }

  const eliminaViaggio = async (id) => {
    await deleteDoc(doc(db, 'viaggi', id))
    if (viaggioAperto?.id === id) setViaggioAperto(null)
  }

  const normalizza = (str) => str.toLowerCase().trim()

  const aggiungiElemento = async () => {
    const testo = nuovoElemento.trim()
    if (!testo || !viaggioAperto) return
    const esistente = elementi.find(el => normalizza(el.testo) === normalizza(testo))
    if (esistente) {
      // Elemento già presente: ripescalo se era fatto
      if (esistente.fatto) {
        await updateDoc(doc(db, 'viaggi', viaggioAperto.id, 'elementi', esistente.id), { fatto: false })
      }
      setFlashId(esistente.id)
      setTimeout(() => setFlashId(null), 1200)
    } else {
      await addDoc(collection(db, 'viaggi', viaggioAperto.id, 'elementi'), { testo, fatto: false })
    }
    setNuovoElemento('')
  }

  const toggleFatto = async (elementoId, fattoAttuale) => {
    await updateDoc(doc(db, 'viaggi', viaggioAperto.id, 'elementi', elementoId), { fatto: !fattoAttuale })
  }

  const eliminaElemento = async (elementoId) => {
    await deleteDoc(doc(db, 'viaggi', viaggioAperto.id, 'elementi', elementoId))
  }

  const toggleSelezionato = (id) => {
    setSelezionati(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const selezionaTutti = () => {
    setSelezionati(selezionati.length === elementiSorgente.length ? [] : elementiSorgente.map(e => e.id))
  }

  const importaElementi = async () => {
    if (!viaggioSorgente || selezionati.length === 0) return
    let copiati = 0, saltati = 0
    for (const id of selezionati) {
      const el = elementiSorgente.find(e => e.id === id)
      if (!el) continue
      if (elementi.some(e => normalizza(e.testo) === normalizza(el.testo))) { saltati++; continue }
      await addDoc(collection(db, 'viaggi', viaggioAperto.id, 'elementi'), { testo: el.testo, fatto: false })
      copiati++
    }
    const nomeS = viaggi.find(v => v.id === viaggioSorgente)?.nome || ''
    setFeedbackCopia(
      copiati === 0 ? 'Tutti già presenti in questa lista'
      : saltati > 0 ? `${copiati} aggiunti da "${nomeS}" (${saltati} già presenti, saltati)`
      : `${copiati} element${copiati === 1 ? 'o aggiunto' : 'i aggiunti'} da "${nomeS}" ✓`
    )
    setTimeout(() => setFeedbackCopia(''), 3000)
    chiudiPannello()
  }

  const chiudiPannello = () => {
    setPannelloCopia(false); setViaggioSorgente(''); setElementiSorgente([]); setSelezionati([])
  }

  const altriViaggi = viaggi.filter(v => v.id !== viaggioAperto?.id)

  // ─── SCHERMATA CHECKLIST VIAGGIO ──────────────────────────────────────────────
  if (viaggioAperto) {
    const fatti = elementi.filter(e => e.fatto).length
    const totale = elementi.length
    const percentuale = totale > 0 ? Math.round((fatti / totale) * 100) : 0
    const ordinati = [...elementi.filter(el => !el.fatto), ...elementi.filter(el => el.fatto)]

    return (
      <div style={{ padding: '0 10px' }}>

        {/* Torna alla lista viaggi */}
        <button
          onClick={() => { setViaggioAperto(null); chiudiPannello() }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, padding: '0 0 14px 0', color: C_TESTO, fontFamily: 'Nunito', fontWeight: 600 }}
        >← Tutti i viaggi</button>

        {/* Intestazione viaggio + contatore */}
        <div style={{ marginBottom: 4 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: C_TESTO, fontFamily: 'Nunito' }}>
            {viaggioAperto.nome}
          </div>
          {totale > 0 && (
            <div style={{ fontSize: 13, color: '#888', marginTop: 2, fontFamily: 'Nunito' }}>
              {fatti}/{totale} preparati — {percentuale}%
            </div>
          )}
        </div>

        {/* Barra progresso */}
        {totale > 0 && (
          <div style={{ height: 6, background: C_SFONDO_INPUT, borderRadius: 10, margin: '10px 0 16px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${percentuale}%`, background: C_ACCENTO, borderRadius: 10, transition: 'width 0.4s' }} />
          </div>
        )}

        {/* ── Barra di input ── */}
        <div style={{
          display: 'flex', gap: 8, marginBottom: 14,
          background: C_SFONDO_INPUT, padding: '6px 10px',
          borderRadius: 15, boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        }}>
          <input
            value={nuovoElemento}
            onChange={e => setNuovoElemento(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && aggiungiElemento()}
            placeholder="Cosa porti?"
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, fontFamily: 'Nunito', background: 'transparent' }}
          />
          <button
            onClick={aggiungiElemento}
            style={{ background: C_ACCENTO, border: 'none', color: 'white', width: 32, height: 32, borderRadius: 8, fontSize: 20, cursor: 'pointer' }}
          >+</button>
        </div>

        {/* Feedback copia */}
        {feedbackCopia && (
          <div style={{ background: C_SFONDO_INPUT, borderRadius: 10, padding: '8px 14px', fontSize: 13, fontFamily: 'Nunito', fontWeight: 600, color: C_TESTO, marginBottom: 12 }}>
            {feedbackCopia}
          </div>
        )}

        {elementi.length === 0 && !pannelloCopia && (
          <p style={{ textAlign: 'center', color: '#888', marginTop: 30, marginBottom: 30, fontFamily: 'Nunito' }}>
            Niente in lista 🧦
          </p>
        )}

        {/* ── Lista elementi ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {ordinati.map(el => {
            const isFlash = el.id === flashId
            return (
              <div
                key={el.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  // flash (elemento ripescato) → azzurro chiaro | fatto → grigio | normale → bianco
                  background: isFlash ? '#e8f7fa' : (el.fatto ? '#f9f9f9' : '#fff'),
                  padding: '8px 12px', borderRadius: 12,
                  transition: 'background 0.3s',
                  border: isFlash ? `1.5px solid ${C_ACCENTO}` : (el.fatto ? '1px solid #eee' : `1px solid ${C_BORDO}`),
                  minHeight: 40,
                }}
              >
                {/* Checkbox */}
                <div
                  onClick={() => toggleFatto(el.id, el.fatto)}
                  style={{
                    width: 20, height: 20, borderRadius: 5,
                    border: `2px solid ${C_ACCENTO}`,
                    background: el.fatto ? C_ACCENTO : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', flexShrink: 0,
                  }}
                >
                  {el.fatto && <span style={{ color: 'white', fontSize: 13 }}>✓</span>}
                </div>

                {/* Testo */}
                <span
                  onClick={() => toggleFatto(el.id, el.fatto)}
                  style={{
                    flex: 1, fontSize: 15, fontFamily: 'Nunito', fontWeight: 600,
                    color: el.fatto ? '#bbb' : C_TESTO,
                    textDecoration: el.fatto ? 'line-through' : 'none',
                    cursor: 'pointer',
                  }}
                >
                  {el.testo}
                  {isFlash && (
                    <span style={{ fontSize: 12, marginLeft: 8, color: C_ACCENTO, fontWeight: 700 }}>già in lista!</span>
                  )}
                </span>

                {/* Elimina */}
                <button
                  onClick={() => eliminaElemento(el.id)}
                  style={{ background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', opacity: 0.4 }}
                >🗑️</button>
              </div>
            )
          })}
        </div>

        {/* ── Pannello "Copia da altro viaggio" ── */}
        {altriViaggi.length > 0 && (
          <div style={{ marginTop: 24 }}>
            {!pannelloCopia ? (
              <button
                onClick={() => setPannelloCopia(true)}
                style={{
                  width: '100%', background: 'none', border: `1.5px dashed ${C_BORDO}`,
                  borderRadius: 14, padding: '12px 0', fontSize: 14,
                  fontFamily: 'Nunito', fontWeight: 700, color: C_ACCENTO, cursor: 'pointer',
                }}
              >+ Copia elementi da un altro viaggio</button>
            ) : (
              <div style={{ background: C_SFONDO_INPUT, borderRadius: 16, padding: 16 }}>
                <div style={{ fontSize: 14, fontFamily: 'Nunito', fontWeight: 800, color: C_TESTO, marginBottom: 12 }}>
                  Copia elementi da...
                </div>

                {/* Selezione viaggio sorgente */}
                <select
                  value={viaggioSorgente}
                  onChange={e => setViaggioSorgente(e.target.value)}
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: 10,
                    border: `1px solid ${C_BORDO}`, fontSize: 14, fontFamily: 'Nunito',
                    marginBottom: 12, background: '#fff', color: C_TESTO,
                  }}
                >
                  <option value="">Scegli un viaggio...</option>
                  {altriViaggi.map(v => <option key={v.id} value={v.id}>{v.nome}</option>)}
                </select>

                {/* Lista elementi selezionabili del viaggio sorgente */}
                {elementiSorgente.length > 0 && (
                  <>
                    <button
                      onClick={selezionaTutti}
                      style={{ background: 'none', border: 'none', fontSize: 13, fontFamily: 'Nunito', fontWeight: 700, color: C_ACCENTO, cursor: 'pointer', padding: '0 0 8px 0' }}
                    >
                      {selezionati.length === elementiSorgente.length ? 'Deseleziona tutti' : 'Seleziona tutti'}
                    </button>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                      {elementiSorgente.map(el => {
                        const isSelected = selezionati.includes(el.id)
                        const giàPresente = elementi.some(e => normalizza(e.testo) === normalizza(el.testo))
                        return (
                          <div
                            key={el.id}
                            onClick={() => !giàPresente && toggleSelezionato(el.id)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 8,
                              background: giàPresente ? '#f0f0f0' : (isSelected ? '#d8f0f5' : '#fff'),
                              padding: '8px 12px', borderRadius: 10,
                              border: isSelected ? `1.5px solid ${C_ACCENTO}` : `1px solid ${C_BORDO}`,
                              cursor: giàPresente ? 'default' : 'pointer',
                              opacity: giàPresente ? 0.5 : 1,
                            }}
                          >
                            {/* Mini-checkbox selezione */}
                            <div style={{
                              width: 18, height: 18, borderRadius: 4,
                              border: `2px solid ${C_ACCENTO}`,
                              background: isSelected ? C_ACCENTO : 'transparent',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                            }}>
                              {isSelected && <span style={{ color: 'white', fontSize: 11 }}>✓</span>}
                            </div>
                            <span style={{ flex: 1, fontSize: 14, fontFamily: 'Nunito', fontWeight: 600, color: C_TESTO }}>
                              {el.testo}
                            </span>
                            {giàPresente && <span style={{ fontSize: 11, color: '#aaa', fontFamily: 'Nunito' }}>già presente</span>}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}

                {viaggioSorgente && elementiSorgente.length === 0 && (
                  <p style={{ fontSize: 13, color: '#888', fontFamily: 'Nunito', textAlign: 'center', marginBottom: 12 }}>
                    Questo viaggio non ha elementi
                  </p>
                )}

                {/* Bottoni azione */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={importaElementi}
                    disabled={selezionati.length === 0}
                    style={{
                      flex: 1, border: 'none', borderRadius: 10, padding: '9px 0',
                      fontSize: 14, fontFamily: 'Nunito', fontWeight: 700, color: 'white',
                      background: selezionati.length > 0 ? C_ACCENTO : '#ccc',
                      cursor: selezionati.length > 0 ? 'pointer' : 'default',
                    }}
                  >
                    Aggiungi {selezionati.length > 0 ? `(${selezionati.length})` : ''}
                  </button>
                  <button
                    onClick={chiudiPannello}
                    style={{
                      background: 'none', border: `1px solid ${C_BORDO}`, borderRadius: 10,
                      padding: '9px 16px', fontSize: 14, fontFamily: 'Nunito',
                      fontWeight: 700, color: C_TESTO, cursor: 'pointer',
                    }}
                  >Annulla</button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    )
  }

  // ─── SCHERMATA LISTA VIAGGI ────────────────────────────────────────────────────
  return (
    <div style={{ padding: '0 10px', background: '#fff', minHeight: '100vh', fontFamily: 'Nunito' }}>
      <div style={{ paddingTop: 10 }}>

      {/* ── Barra di input ── */}
      <div style={{
        display: 'flex', gap: 8, marginBottom: 14,
        background: C_SFONDO_INPUT, padding: '6px 10px',
        borderRadius: 15, boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
      }}>
        <input
          value={nomeViaggio}
          onChange={e => setNomeViaggio(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && aggiungiViaggio()}
          placeholder="Dove vai? ✈️"
          style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, fontFamily: 'Nunito', background: 'transparent' }}
        />
        <button
          onClick={aggiungiViaggio}
          style={{ background: C_ACCENTO, border: 'none', color: 'white', width: 32, height: 32, borderRadius: 8, fontSize: 20, cursor: 'pointer' }}
        >+</button>
      </div>

      {viaggi.length === 0 && (
        <p style={{ textAlign: 'center', color: '#888', marginTop: 40, fontFamily: 'Nunito' }}>
          Nessun viaggio pianificato 🎒
        </p>
      )}

      {/* ── Lista viaggi ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {viaggi.map(v => (
          <div
            key={v.id}
            onClick={() => setViaggioAperto(v)}
            style={{
              display: 'flex', alignItems: 'center', padding: '14px 16px',
              background: '#fff', borderRadius: 16,
              border: `1px solid ${C_BORDO}`,
              cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            }}
          >
            {/* Icona valigia */}
            <div style={{ width: 42, height: 42, borderRadius: 12, background: C_SFONDO_INPUT, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 14, flexShrink: 0 }}>
              <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
                <path d="M12 18a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V18z" fill={C_ACCENTO} />
                <path d="M19 12V9a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v3" stroke={C_TESTO} strokeWidth="3" strokeLinecap="round" />
                <path d="M18 28h12a3 3 0 0 1 3 3v7a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2v-7a3 3 0 0 1 3-3z" fill="#4a9aaa" opacity="0.8" />
                <line x1="18" y1="28" x2="30" y2="28" stroke="#eef8fa" strokeWidth="2" strokeLinecap="round" />
                <rect x="12" y="22" width="3" height="10" rx="1.5" fill={C_TESTO} />
                <rect x="33" y="22" width="3" height="10" rx="1.5" fill={C_TESTO} />
              </svg>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 15, color: C_TESTO, fontFamily: 'Nunito' }}>{v.nome}</div>
            </div>

            {/* Elimina */}
            <button
              onClick={e => { e.stopPropagation(); eliminaViaggio(v.id) }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.35, fontSize: 18 }}
            >🗑️</button>
          </div>
        ))}
      </div>
    </div>
    </div>
  )
}

export default Valigia