import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from './firebase'
import { ordinaChecklist, ordinaPerCreazioneDesc } from './utils/liste'

const tema = {
  '--section-soft': '#bee1e6',
  '--section-pale': '#f3fbfc',
  '--section-border': '#cce7eb',
  '--section-accent': '#6ab8c8',
  '--section-ink': '#1a5a6a',
  '--section-muted': '#7899a1',
}

const normalizza = (testo) => testo.toLocaleLowerCase('it').trim()

function IconaValigia() {
  return (
    <svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M12 18a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V18z" fill="#6ab8c8" />
      <path d="M19 12V9a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v3" stroke="#1a5a6a" strokeWidth="3" strokeLinecap="round" />
      <path d="M18 28h12a3 3 0 0 1 3 3v7a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2v-7a3 3 0 0 1 3-3z" fill="#4a9aaa" opacity=".8" />
    </svg>
  )
}

function Valigia({ viaggioApertoId, onApriViaggio, onIndietro }) {
  const [viaggi, setViaggi] = useState([])
  const [nomeViaggio, setNomeViaggio] = useState('')
  const [nuovoElemento, setNuovoElemento] = useState('')
  const [elementi, setElementi] = useState([])
  const [flashId, setFlashId] = useState(null)
  const [pannelloCopia, setPannelloCopia] = useState(false)
  const [viaggioSorgente, setViaggioSorgente] = useState('')
  const [elementiSorgente, setElementiSorgente] = useState([])
  const [selezionati, setSelezionati] = useState([])
  const [feedbackCopia, setFeedbackCopia] = useState('')

  const viaggiOrdinati = ordinaPerCreazioneDesc(viaggi)
  const viaggioAperto = viaggi.find(viaggio => viaggio.id === viaggioApertoId) || null
  const altriViaggi = viaggiOrdinati.filter(viaggio => viaggio.id !== viaggioApertoId)

  useEffect(() => onSnapshot(collection(db, 'viaggi'), snapshot => {
    setViaggi(snapshot.docs.map((documento, posizione) => ({
      id: documento.id,
      ordineLegacy: posizione,
      ...documento.data(),
    })))
  }), [])

  useEffect(() => {
    if (!viaggioApertoId) return undefined
    return onSnapshot(collection(db, 'viaggi', viaggioApertoId, 'elementi'), snapshot => {
      setElementi(snapshot.docs.map(documento => ({ id: documento.id, ...documento.data() })))
    })
  }, [viaggioApertoId])

  useEffect(() => {
    if (!viaggioSorgente) return undefined
    return onSnapshot(collection(db, 'viaggi', viaggioSorgente, 'elementi'), snapshot => {
      setElementiSorgente(ordinaChecklist(snapshot.docs.map(documento => ({ id: documento.id, ...documento.data() }))))
      setSelezionati([])
    })
  }, [viaggioSorgente])

  const chiudiPannello = () => {
    setPannelloCopia(false)
    setViaggioSorgente('')
    setElementiSorgente([])
    setSelezionati([])
  }

  const aggiungiViaggio = async () => {
    const nome = nomeViaggio.trim()
    if (!nome) return
    await addDoc(collection(db, 'viaggi'), { nome, creatoIl: Date.now() })
    setNomeViaggio('')
  }

  const aggiungiElemento = async () => {
    const testo = nuovoElemento.trim()
    if (!testo || !viaggioAperto) return
    const esistente = elementi.find(elemento => normalizza(elemento.testo) === normalizza(testo))
    if (esistente) {
      if (esistente.fatto) await updateDoc(doc(db, 'viaggi', viaggioAperto.id, 'elementi', esistente.id), { fatto: false })
      setFlashId(esistente.id)
      window.setTimeout(() => setFlashId(null), 1200)
    } else {
      await addDoc(collection(db, 'viaggi', viaggioAperto.id, 'elementi'), { testo, fatto: false })
    }
    setNuovoElemento('')
  }

  const toggleElemento = (elemento) => updateDoc(doc(db, 'viaggi', viaggioAperto.id, 'elementi', elemento.id), { fatto: !elemento.fatto })
  const eliminaElemento = (id) => deleteDoc(doc(db, 'viaggi', viaggioAperto.id, 'elementi', id))
  const toggleSelezionato = (id) => setSelezionati(attuali => attuali.includes(id) ? attuali.filter(valore => valore !== id) : [...attuali, id])

  const selezionaTutti = () => {
    const disponibili = elementiSorgente.filter(elemento => !elementi.some(presente => normalizza(presente.testo) === normalizza(elemento.testo)))
    setSelezionati(attuali => attuali.length === disponibili.length ? [] : disponibili.map(elemento => elemento.id))
  }

  const importaElementi = async () => {
    if (!viaggioAperto || selezionati.length === 0) return
    const daCopiare = elementiSorgente.filter(elemento => selezionati.includes(elemento.id))
    for (const elemento of daCopiare) {
      if (!elementi.some(presente => normalizza(presente.testo) === normalizza(elemento.testo))) {
        await addDoc(collection(db, 'viaggi', viaggioAperto.id, 'elementi'), { testo: elemento.testo, fatto: false })
      }
    }
    setFeedbackCopia(`${daCopiare.length} ${daCopiare.length === 1 ? 'elemento aggiunto' : 'elementi aggiunti'} ✓`)
    window.setTimeout(() => setFeedbackCopia(''), 2500)
    chiudiPannello()
  }

  if (viaggioAperto) {
    const ordinati = ordinaChecklist(elementi)
    const preparati = elementi.filter(elemento => elemento.fatto).length
    const percentuale = elementi.length ? Math.round((preparati / elementi.length) * 100) : 0

    return (
      <div className="section-screen" style={tema}>
        <button className="section-icon-button" style={{ width: 'auto', paddingInline: 0, opacity: 1, fontWeight: 800 }} onClick={() => { setElementi([]); chiudiPannello(); onIndietro() }}>← Tutti i viaggi</button>

        <div className="section-toolbar" style={{ marginTop: 4, marginBottom: 2 }}>
          <h3 className="section-title">{viaggioAperto.nome}</h3>
          {altriViaggi.length > 0 ? (
            <button className="section-secondary" style={{ minHeight: 32, padding: '6px 10px', borderStyle: 'dashed', fontSize: 12 }} onClick={() => setPannelloCopia(true)}>⧉ Copia da…</button>
          ) : null}
        </div>

        {elementi.length > 0 ? (
          <>
            <div style={{ color: '#7899a1', fontSize: 12 }}>{preparati}/{elementi.length} preparati — {percentuale}%</div>
            <div style={{ height: 6, margin: '9px 0 14px', overflow: 'hidden', borderRadius: 10, background: '#bee1e6' }}>
              <div style={{ width: `${percentuale}%`, height: '100%', borderRadius: 10, background: '#6ab8c8', transition: 'width .3s' }} />
            </div>
          </>
        ) : <div style={{ height: 10 }} />}

        <div className="section-inputbar">
          <input value={nuovoElemento} onChange={evento => setNuovoElemento(evento.target.value)} onKeyDown={evento => evento.key === 'Enter' && aggiungiElemento()} placeholder="Cosa porti?" aria-label="Nuovo elemento valigia" />
          <button className="section-plus" onClick={aggiungiElemento} aria-label="Aggiungi elemento">+</button>
        </div>

        {feedbackCopia ? <div style={{ marginBottom: 10, padding: '8px 12px', borderRadius: 10, background: '#e8f7fa', fontSize: 13, fontWeight: 700 }}>{feedbackCopia}</div> : null}

        <div className="section-list">
          {ordinati.map(elemento => (
            <div key={elemento.id} className={`section-row${elemento.fatto ? ' is-done' : ''}${elemento.id === flashId ? ' is-flash' : ''}`}>
              <button className={`section-check${elemento.fatto ? ' is-checked' : ''}`} onClick={() => toggleElemento(elemento)} aria-label={`${elemento.fatto ? 'Deseleziona' : 'Seleziona'} ${elemento.testo}`}>{elemento.fatto ? '✓' : ''}</button>
              <span className={`section-row-text is-soft${elemento.fatto ? ' is-done' : ''}`} onClick={() => toggleElemento(elemento)}>{elemento.testo}{elemento.id === flashId ? <small style={{ marginLeft: 8, color: '#4e9aaa' }}>già in lista!</small> : null}</span>
              <button className="section-icon-button" onClick={() => eliminaElemento(elemento.id)} aria-label={`Elimina ${elemento.testo}`}>🗑️</button>
            </div>
          ))}
        </div>
        {elementi.length === 0 ? <p className="section-empty">Niente in lista 🧦</p> : null}

        {pannelloCopia ? (
          <>
            <div className="section-modal-backdrop" onClick={chiudiPannello} />
            <div className="section-modal" style={tema} role="dialog" aria-modal="true" aria-label="Copia elementi da un altro viaggio">
              <h3 className="section-title" style={{ marginBottom: 12 }}>Copia da…</h3>
              <select className="section-field" value={viaggioSorgente} onChange={evento => setViaggioSorgente(evento.target.value)}>
                <option value="">Scegli un viaggio</option>
                {altriViaggi.map(viaggio => <option key={viaggio.id} value={viaggio.id}>{viaggio.nome}</option>)}
              </select>
              {elementiSorgente.length > 0 ? (
                <>
                  <button className="section-icon-button" style={{ width: 'auto', marginTop: 8, opacity: 1, color: '#4e9aaa', fontWeight: 800 }} onClick={selezionaTutti}>Seleziona tutti</button>
                  <div className="section-list" style={{ margin: '6px 0 12px' }}>
                    {elementiSorgente.map(elemento => {
                      const presente = elementi.some(attuale => normalizza(attuale.testo) === normalizza(elemento.testo))
                      const selezionato = selezionati.includes(elemento.id)
                      return (
                        <div key={elemento.id} className={`section-row${presente ? ' is-done' : ''}`} onClick={() => !presente && toggleSelezionato(elemento.id)} style={{ cursor: presente ? 'default' : 'pointer', opacity: presente ? .55 : 1 }}>
                          <span className={`section-check${selezionato ? ' is-checked' : ''}`}>{selezionato ? '✓' : ''}</span>
                          <span className="section-row-text is-soft">{elemento.testo}</span>
                          {presente ? <small>già presente</small> : <span />}
                        </div>
                      )
                    })}
                  </div>
                </>
              ) : null}
              <div className="section-inline-actions" style={{ marginTop: 12 }}>
                <button className="section-primary" disabled={selezionati.length === 0} onClick={importaElementi}>Aggiungi{selezionati.length ? ` (${selezionati.length})` : ''}</button>
                <button className="section-secondary" onClick={chiudiPannello}>Annulla</button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    )
  }

  return (
    <div className="section-screen" style={tema}>
      <div className="section-inputbar">
        <input value={nomeViaggio} onChange={evento => setNomeViaggio(evento.target.value)} onKeyDown={evento => evento.key === 'Enter' && aggiungiViaggio()} placeholder="Dove vai? ✈️" aria-label="Nuovo viaggio" />
        <button className="section-plus" onClick={aggiungiViaggio} aria-label="Aggiungi viaggio">+</button>
      </div>
      <div className="section-list" style={{ gap: 9 }}>
        {viaggiOrdinati.map(viaggio => (
          <div key={viaggio.id} className="section-row" style={{ gridTemplateColumns: '42px minmax(0,1fr) auto', minHeight: 62, padding: '9px 12px', cursor: 'pointer' }} onClick={() => { setElementi([]); chiudiPannello(); onApriViaggio(viaggio.id) }}>
            <span style={{ display: 'grid', placeItems: 'center', width: 42, height: 42, borderRadius: 12, background: '#bee1e6' }}><IconaValigia /></span>
            <span className="section-row-text">{viaggio.nome}</span>
            <button className="section-icon-button" onClick={evento => { evento.stopPropagation(); deleteDoc(doc(db, 'viaggi', viaggio.id)) }} aria-label={`Elimina ${viaggio.nome}`}>🗑️</button>
          </div>
        ))}
      </div>
      {viaggi.length === 0 ? <p className="section-empty">Nessun viaggio pianificato 🎒</p> : null}
    </div>
  )
}

export default Valigia
