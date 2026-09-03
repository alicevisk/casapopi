import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from './firebase'
import ConfermaCancella from './ConfermaCancella'
import { dividiChecklist } from './utils/liste'

const tema = {
  '--section-soft': '#e2ece9',
  '--section-pale': '#f3f8f6',
  '--section-border': '#d7e8e2',
  '--section-accent': '#70b898',
  '--section-ink': '#2a5a48',
  '--section-muted': '#86a397',
}

const PALETTE = [
  { bg: '#fde2e4', color: '#7a3045' },
  { bg: '#bee1e6', color: '#1a5a6a' },
  { bg: '#dfe7fd', color: '#2a3a7a' },
  { bg: '#fff1e6', color: '#7a4a20' },
  { bg: '#fad2e1', color: '#7a2a55' },
  { bg: '#e2ece9', color: '#2a5a48' },
]

const normalizza = (testo) => testo.toLocaleLowerCase('it').trim()

function EtichettaCategoria({ nome, colore }) {
  if (!nome) return null
  return <span style={{ flexShrink: 0, padding: '3px 8px', borderRadius: 999, color: colore.color, background: colore.bg, fontSize: 10, fontWeight: 800 }}>{nome}</span>
}

function Casa() {
  const [lavori, setLavori] = useState([])
  const [categorie, setCategorie] = useState([])
  const [filtro, setFiltro] = useState(null)
  const [nuovoTesto, setNuovoTesto] = useState('')
  const [testoInAttesa, setTestoInAttesa] = useState(null)
  const [categoriaSel, setCategoriaSel] = useState('')
  const [nuovaCatNome, setNuovaCatNome] = useState('')
  const [flashId, setFlashId] = useState(null)
  const [gestioneCategorie, setGestioneCategorie] = useState(false)
  const [completateAperte, setCompletateAperte] = useState(false)
  const [categoriaDaEliminare, setCategoriaDaEliminare] = useState(null)
  const [lavoroDaEliminare, setLavoroDaEliminare] = useState(null)

  useEffect(() => onSnapshot(collection(db, 'casa'), snapshot => {
    setLavori(snapshot.docs.map(documento => ({ id: documento.id, ...documento.data() })))
  }), [])

  useEffect(() => onSnapshot(collection(db, 'casa_categorie'), snapshot => {
    setCategorie(snapshot.docs.map(documento => ({ id: documento.id, ...documento.data() })).sort((a, b) => a.nome.localeCompare(b.nome, 'it', { sensitivity: 'base' })))
  }), [])

  const coloreCategoria = (nome) => categorie.find(categoria => categoria.nome === nome)?.colore || PALETTE[0]

  const aggiungiNuovaCategoria = async () => {
    const nome = nuovaCatNome.trim()
    if (!nome) return
    const esistente = categorie.find(categoria => normalizza(categoria.nome) === normalizza(nome))
    if (esistente) setCategoriaSel(esistente.nome)
    else {
      await addDoc(collection(db, 'casa_categorie'), { nome, colore: PALETTE[categorie.length % PALETTE.length] })
      setCategoriaSel(nome)
    }
    setNuovaCatNome('')
  }

  const avviaNuovoLavoro = async () => {
    const testo = nuovoTesto.trim()
    if (!testo) return
    const esistente = lavori.find(lavoro => normalizza(lavoro.testo) === normalizza(testo))
    if (esistente) {
      if (esistente.fatto) await updateDoc(doc(db, 'casa', esistente.id), { fatto: false })
      setFlashId(esistente.id)
      window.setTimeout(() => setFlashId(null), 1200)
      setNuovoTesto('')
      return
    }
    setTestoInAttesa(testo)
    setNuovoTesto('')
  }

  const confermaLavoro = async () => {
    if (!testoInAttesa) return
    await addDoc(collection(db, 'casa'), {
      testo: testoInAttesa,
      fatto: false,
      categoria: categoriaSel || null,
      creatoIl: Date.now(),
    })
    setTestoInAttesa(null)
    setCategoriaSel('')
    setNuovaCatNome('')
  }

  const confermaEliminaCategoria = async () => {
    if (!categoriaDaEliminare) return
    await Promise.all(lavori
      .filter(lavoro => lavoro.categoria === categoriaDaEliminare.nome)
      .map(lavoro => updateDoc(doc(db, 'casa', lavoro.id), { categoria: null })))
    await deleteDoc(doc(db, 'casa_categorie', categoriaDaEliminare.id))
    if (filtro === categoriaDaEliminare.nome) setFiltro(null)
    setCategoriaDaEliminare(null)
  }

  const confermaEliminaLavoro = async () => {
    if (!lavoroDaEliminare) return
    await deleteDoc(doc(db, 'casa', lavoroDaEliminare.id))
    setLavoroDaEliminare(null)
  }

  const filtrati = filtro ? lavori.filter(lavoro => lavoro.categoria === filtro) : lavori
  const { attivi, completati } = dividiChecklist(filtrati)

  const rigaAttiva = (lavoro) => (
    <div key={lavoro.id} className={`section-row${lavoro.id === flashId ? ' is-flash' : ''}`} style={{ gridTemplateColumns: '22px minmax(0,1fr) auto auto' }}>
      <button className="section-check" onClick={() => updateDoc(doc(db, 'casa', lavoro.id), { fatto: true })} aria-label={`Completa ${lavoro.testo}`} />
      <span className="section-row-text" onClick={() => updateDoc(doc(db, 'casa', lavoro.id), { fatto: true })}>{lavoro.testo}{lavoro.id === flashId ? <small style={{ marginLeft: 8, color: '#4d9878' }}>già in lista!</small> : null}</span>
      <EtichettaCategoria nome={lavoro.categoria} colore={coloreCategoria(lavoro.categoria)} />
      <button className="section-icon-button" onClick={() => deleteDoc(doc(db, 'casa', lavoro.id))} aria-label={`Elimina ${lavoro.testo}`}>🗑️</button>
    </div>
  )

  return (
    <div className="section-screen" style={tema}>
      <div className="section-toolbar">
        <div className="section-inputbar" style={{ flex: 1, marginBottom: 0 }}>
          <input value={nuovoTesto} onChange={evento => setNuovoTesto(evento.target.value)} onKeyDown={evento => evento.key === 'Enter' && avviaNuovoLavoro()} placeholder="Cosa devi fare? 🏡" aria-label="Nuova attività" />
          <button className="section-plus" onClick={avviaNuovoLavoro} aria-label="Aggiungi attività">+</button>
        </div>
      </div>

      <div className="section-pills">
        <button className={`section-pill${filtro === null ? ' is-active' : ''}`} onClick={() => setFiltro(null)}>Tutti</button>
        {categorie.map(categoria => {
          const attiva = filtro === categoria.nome
          const colore = coloreCategoria(categoria.nome)
          return <button key={categoria.id} className="section-pill" style={attiva ? { color: colore.color, background: colore.bg } : undefined} onClick={() => setFiltro(attiva ? null : categoria.nome)}>{categoria.nome}</button>
        })}
        <button className="section-menu-button section-category-menu" onClick={() => setGestioneCategorie(true)} aria-label="Gestisci categorie">•••</button>
      </div>

      {testoInAttesa ? (
        <div style={{ marginBottom: 14, padding: 13, border: '1px solid #70b898', borderRadius: 15, background: '#f8fcfa' }}>
          <strong style={{ display: 'block', marginBottom: 10 }}>{testoInAttesa}</strong>
          <div className="section-pills" style={{ flexWrap: 'wrap', overflow: 'visible', marginBottom: 8 }}>
            <button className={`section-pill${categoriaSel === '' ? ' is-active' : ''}`} onClick={() => setCategoriaSel('')}>Senza categoria</button>
            {categorie.map(categoria => <button key={categoria.id} className={`section-pill${categoriaSel === categoria.nome ? ' is-active' : ''}`} onClick={() => setCategoriaSel(categoria.nome)}>{categoria.nome}</button>)}
          </div>
          <div className="section-inline-actions" style={{ marginBottom: 10 }}>
            <input className="section-field" value={nuovaCatNome} onChange={evento => setNuovaCatNome(evento.target.value)} onKeyDown={evento => evento.key === 'Enter' && aggiungiNuovaCategoria()} placeholder="Nuova categoria…" />
            <button className="section-primary" style={{ flex: '0 0 42px' }} onClick={aggiungiNuovaCategoria}>+</button>
          </div>
          <div className="section-inline-actions">
            <button className="section-primary" onClick={confermaLavoro}>Aggiungi</button>
            <button className="section-secondary" onClick={() => { setTestoInAttesa(null); setCategoriaSel('') }}>Annulla</button>
          </div>
        </div>
      ) : null}

      <div className="section-list">{attivi.map(rigaAttiva)}</div>

      {completati.length > 0 ? (
        <section className="section-archive">
          <button className="section-archive-toggle" onClick={() => setCompletateAperte(aperto => !aperto)} aria-expanded={completateAperte}>
            <span className={`section-chevron${completateAperte ? ' is-open' : ''}`}>›</span>
            <strong>Completate</strong>
          </button>
          {completateAperte ? (
            <div className="section-archive-content section-list">
              {completati.map(lavoro => (
                <div key={lavoro.id} className="section-row is-done" style={{ gridTemplateColumns: 'minmax(0,1fr) auto auto auto' }}>
                  <span className="section-row-text is-done">{lavoro.testo}</span>
                  <EtichettaCategoria nome={lavoro.categoria} colore={coloreCategoria(lavoro.categoria)} />
                  <button className="section-icon-button" style={{ opacity: .75, color: '#4d9878', fontSize: 19 }} onClick={() => updateDoc(doc(db, 'casa', lavoro.id), { fatto: false })} aria-label={`Riattiva ${lavoro.testo}`}>↺</button>
                  <button className="section-icon-button" onClick={() => setLavoroDaEliminare(lavoro)} aria-label={`Elimina definitivamente ${lavoro.testo}`}>🗑️</button>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {lavori.length === 0 ? <p className="section-empty">Nessuna attività in lista 🌿</p> : null}

      {gestioneCategorie ? (
        <>
          <div className="section-modal-backdrop" onClick={() => setGestioneCategorie(false)} />
          <div className="section-modal" style={tema} role="dialog" aria-modal="true" aria-label="Gestisci categorie Casa">
            <h3 className="section-title" style={{ marginBottom: 12 }}>Categorie</h3>
            <div className="section-inline-actions" style={{ marginBottom: 12 }}>
              <input className="section-field" value={nuovaCatNome} onChange={evento => setNuovaCatNome(evento.target.value)} onKeyDown={evento => evento.key === 'Enter' && aggiungiNuovaCategoria()} placeholder="Nuova categoria…" />
              <button className="section-primary" style={{ flex: '0 0 42px' }} onClick={aggiungiNuovaCategoria}>+</button>
            </div>
            <div className="section-list">
              {categorie.map(categoria => (
                <div key={categoria.id} className="section-row" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}>
                  <span className="section-row-text">{categoria.nome}</span>
                  <button className="section-icon-button" onClick={() => { setGestioneCategorie(false); setCategoriaDaEliminare(categoria) }} aria-label={`Elimina categoria ${categoria.nome}`}>🗑️</button>
                </div>
              ))}
            </div>
            <button className="section-secondary" style={{ width: '100%', marginTop: 12 }} onClick={() => setGestioneCategorie(false)}>Chiudi</button>
          </div>
        </>
      ) : null}

      {categoriaDaEliminare ? <ConfermaCancella messaggio={`Eliminare "${categoriaDaEliminare.nome}"? Le attività collegate resteranno senza categoria.`} onConferma={confermaEliminaCategoria} onAnnulla={() => setCategoriaDaEliminare(null)} /> : null}
      {lavoroDaEliminare ? <ConfermaCancella messaggio={`Eliminare definitivamente "${lavoroDaEliminare.testo}"?`} onConferma={confermaEliminaLavoro} onAnnulla={() => setLavoroDaEliminare(null)} /> : null}
    </div>
  )
}

export default Casa
