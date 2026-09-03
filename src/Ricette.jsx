import { useEffect, useState } from 'react'
import { addDoc, collection, collectionGroup, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from './firebase'
import ConfermaCancella from './ConfermaCancella'
import { coloreCategoria as trovaColoreCategoria, ordinaPerTitolo } from './utils/liste'

const tema = {
  '--section-soft': '#fff1e6',
  '--section-pale': '#fff9f4',
  '--section-border': 'rgba(209,136,72,.28)',
  '--section-accent': '#d18848',
  '--section-ink': '#5a3010',
  '--section-muted': '#a07848',
}

const PALETTE = [
  { bg: '#fde2e4', color: '#7a3045' },
  { bg: '#bee1e6', color: '#1a5a6a' },
  { bg: '#dfe7fd', color: '#2a3a7a' },
  { bg: '#fff1e6', color: '#7a4a20' },
  { bg: '#fad2e1', color: '#7a2a55' },
  { bg: '#e2ece9', color: '#2a5a48' },
]

const categoriaEffettiva = (ricetta) => Object.hasOwn(ricetta, 'categoriaId')
  ? ricetta.categoriaId
  : ricetta.categoriaPercorsoId

const linkNavigabile = (link) => link?.startsWith('www.') ? `https://${link}` : link

function DettagliRicetta({ ricetta, onModifica, onElimina }) {
  return (
    <div className="section-recipe-details">
      {ricetta.nota ? <p>{ricetta.nota}</p> : null}
      <div className="section-inline-actions">
        {ricetta.link ? <a className="section-primary section-recipe-link" href={linkNavigabile(ricetta.link)} target="_blank" rel="noreferrer">Apri link</a> : null}
        <button className="section-secondary" onClick={() => onModifica(ricetta)}>Modifica</button>
        <button className="section-danger" onClick={() => onElimina(ricetta)}>Elimina</button>
      </div>
    </div>
  )
}

function ModalRicetta({ categorie, ricetta, onSalva, onChiudi }) {
  const [titolo, setTitolo] = useState(ricetta?.titolo || '')
  const [nota, setNota] = useState(ricetta?.nota || '')
  const [link, setLink] = useState(ricetta?.link || '')
  const [categoriaId, setCategoriaId] = useState(ricetta ? (categoriaEffettiva(ricetta) || '') : (categorie[0]?.id || ''))
  const [questaSettimana, setQuestaSettimana] = useState(Boolean(ricetta?.questaSettimana))

  const salva = () => {
    if (!titolo.trim()) return
    onSalva({
      titolo: titolo.trim(),
      nota: nota.trim(),
      link: link.trim(),
      categoriaId: categoriaId || null,
      questaSettimana,
    })
  }

  return (
    <>
      <div className="section-modal-backdrop" onClick={onChiudi} />
      <div className="section-modal" style={tema} role="dialog" aria-modal="true" aria-label={ricetta ? 'Modifica ricetta' : 'Nuova ricetta'}>
        <h3 className="section-title" style={{ marginBottom: 12 }}>{ricetta ? 'Modifica ricetta' : 'Nuova ricetta'}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <input className="section-field" autoFocus value={titolo} onChange={evento => setTitolo(evento.target.value)} placeholder="Titolo *" />
          <select className="section-field" value={categoriaId} onChange={evento => setCategoriaId(evento.target.value)} aria-label="Categoria">
            <option value="">Senza categoria</option>
            {categorie.map(categoria => <option key={categoria.id} value={categoria.id}>{categoria.nome}</option>)}
          </select>
          <input className="section-field" value={link} onChange={evento => setLink(evento.target.value)} placeholder="Link (facoltativo)" />
          <textarea className="section-field" rows="4" value={nota} onChange={evento => setNota(evento.target.value)} placeholder="Descrizione (facoltativa)" />
          <label style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '4px 2px', fontSize: 14, fontWeight: 800 }}>
            <input type="checkbox" checked={questaSettimana} onChange={evento => setQuestaSettimana(evento.target.checked)} />
            Da fare questa settimana
          </label>
          <div className="section-inline-actions">
            <button className="section-primary" onClick={salva} disabled={!titolo.trim()}>Salva</button>
            <button className="section-secondary" onClick={onChiudi}>Annulla</button>
          </div>
        </div>
      </div>
    </>
  )
}

function Ricette() {
  const [categorie, setCategorie] = useState([])
  const [ricette, setRicette] = useState([])
  const [filtro, setFiltro] = useState(null)
  const [ricerca, setRicerca] = useState('')
  const [ricettaInModifica, setRicettaInModifica] = useState(undefined)
  const [ricettaEspansa, setRicettaEspansa] = useState(null)
  const [gestioneCategorie, setGestioneCategorie] = useState(false)
  const [nuovaCategoria, setNuovaCategoria] = useState('')
  const [categoriaDaEliminare, setCategoriaDaEliminare] = useState(null)
  const [ricettaDaEliminare, setRicettaDaEliminare] = useState(null)

  useEffect(() => onSnapshot(collection(db, 'categorie-ricette'), snapshot => {
    const dati = snapshot.docs.map(documento => ({ id: documento.id, ...documento.data() }))
    setCategorie(ordinaPerTitolo(dati, 'nome'))
  }), [])

  useEffect(() => onSnapshot(collectionGroup(db, 'ricette'), snapshot => {
    setRicette(snapshot.docs.map(documento => ({
      id: documento.id,
      ref: documento.ref,
      categoriaPercorsoId: documento.ref.parent.parent?.id || null,
      ...documento.data(),
    })))
  }), [])

  const nomeCategoria = (id) => categorie.find(categoria => categoria.id === id)?.nome || 'Senza categoria'
  const coloreCategoria = (id) => trovaColoreCategoria(categorie, id, PALETTE) || { bg: '#f1eee9', color: '#786e65' }

  const salvaRicetta = async (dati) => {
    const payload = {
      ...dati,
      isLink: Boolean(dati.link),
      aggiornatoIl: Date.now(),
    }
    if (ricettaInModifica) await updateDoc(ricettaInModifica.ref, payload)
    else {
      const contenitore = dati.categoriaId || 'senza-categoria'
      await addDoc(collection(db, 'categorie-ricette', contenitore, 'ricette'), { ...payload, creatoIl: Date.now() })
    }
    setRicettaInModifica(undefined)
  }

  const aggiungiCategoria = async () => {
    const nome = nuovaCategoria.trim()
    if (!nome) return
    const esiste = categorie.some(categoria => categoria.nome.localeCompare(nome, 'it', { sensitivity: 'base' }) === 0)
    if (!esiste) await addDoc(collection(db, 'categorie-ricette'), { nome, colore: PALETTE[categorie.length % PALETTE.length], creatoIl: Date.now() })
    setNuovaCategoria('')
  }

  const confermaEliminaCategoria = async () => {
    if (!categoriaDaEliminare) return
    const collegate = ricette.filter(ricetta => categoriaEffettiva(ricetta) === categoriaDaEliminare.id)
    await Promise.all(collegate.map(ricetta => updateDoc(ricetta.ref, { categoriaId: null })))
    await deleteDoc(doc(db, 'categorie-ricette', categoriaDaEliminare.id))
    if (filtro === categoriaDaEliminare.id) setFiltro(null)
    setCategoriaDaEliminare(null)
  }

  const confermaEliminaRicetta = async () => {
    if (!ricettaDaEliminare) return
    await deleteDoc(ricettaDaEliminare.ref)
    setRicettaDaEliminare(null)
    setRicettaEspansa(null)
  }

  const testoRicerca = ricerca.trim().toLocaleLowerCase('it')
  const ricetteFiltrate = ordinaPerTitolo(ricette.filter(ricetta => {
    const corrispondeCategoria = filtro === null || categoriaEffettiva(ricetta) === filtro || (filtro === 'senza-categoria' && !categoriaEffettiva(ricetta))
    const contenuto = `${ricetta.titolo || ''} ${ricetta.nota || ''}`.toLocaleLowerCase('it')
    return corrispondeCategoria && (!testoRicerca || contenuto.includes(testoRicerca))
  }), 'titolo')
  const settimanali = ordinaPerTitolo(ricette.filter(ricetta => ricetta.questaSettimana), 'titolo')

  return (
    <div className="section-screen" style={tema}>
      {settimanali.length > 0 ? (
        <section className="section-week-box">
          <div className="section-week-heading">
            <span>🍽️ Questa settimana</span>
            <span>{settimanali.length}</span>
          </div>
          <div className="section-week-list">
            {settimanali.map(ricetta => {
              const categoriaId = categoriaEffettiva(ricetta)
              const colore = coloreCategoria(categoriaId)
              const aperta = ricettaEspansa === `settimana:${ricetta.ref.path}`
              return (
                <article key={`${ricetta.ref.path}-settimana`} className="section-week-item">
                  <div className="section-week-row">
                    <button className="section-week-open" onClick={() => setRicettaEspansa(aperta ? null : `settimana:${ricetta.ref.path}`)} aria-expanded={aperta}>
                      <strong>{ricetta.titolo}</strong>
                      <span className="section-category-label" style={{ color: colore.color, background: colore.bg }}>{nomeCategoria(categoriaId)}</span>
                    </button>
                    <button className="section-week-remove" onClick={() => updateDoc(ricetta.ref, { questaSettimana: false })} aria-label={`Togli ${ricetta.titolo} da questa settimana`}>×</button>
                  </div>
                  {aperta ? <DettagliRicetta ricetta={ricetta} onModifica={setRicettaInModifica} onElimina={setRicettaDaEliminare} /> : null}
                </article>
              )
            })}
          </div>
        </section>
      ) : null}

      <div className="section-toolbar">
        <label className="section-search"><span aria-hidden="true">⌕</span><input value={ricerca} onChange={evento => setRicerca(evento.target.value)} placeholder="Cerca una ricetta…" /></label>
        <button className="section-plus" onClick={() => setRicettaInModifica(null)} aria-label="Aggiungi ricetta">+</button>
        <button className="section-menu-button" onClick={() => setGestioneCategorie(true)} aria-label="Gestisci categorie">•••</button>
      </div>

      <div className="section-pills">
        <button className={`section-pill${filtro === null ? ' is-active' : ''}`} onClick={() => setFiltro(null)}>Tutte</button>
        {categorie.map(categoria => {
          const colore = coloreCategoria(categoria.id)
          return <button key={categoria.id} className="section-pill" style={{ color: colore.color, background: colore.bg, boxShadow: filtro === categoria.id ? `inset 0 0 0 2px ${colore.color}` : 'none' }} onClick={() => setFiltro(filtro === categoria.id ? null : categoria.id)}>{categoria.nome}</button>
        })}
        {ricette.some(ricetta => !categoriaEffettiva(ricetta)) ? <button className={`section-pill${filtro === 'senza-categoria' ? ' is-active' : ''}`} onClick={() => setFiltro(filtro === 'senza-categoria' ? null : 'senza-categoria')}>Senza categoria</button> : null}
      </div>

      <div className="section-list" style={{ gap: 8 }}>
        {ricetteFiltrate.map(ricetta => {
          const aperta = ricettaEspansa === ricetta.ref.path
          const categoriaId = categoriaEffettiva(ricetta)
          const colore = coloreCategoria(categoriaId)
          return (
            <article key={ricetta.ref.path} style={{ padding: '11px 12px', border: '1px solid rgba(209,136,72,.28)', borderRadius: 13, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.03)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 10, alignItems: 'start' }}>
                <button onClick={() => setRicettaEspansa(aperta ? null : ricetta.ref.path)} aria-expanded={aperta} style={{ minWidth: 0, padding: 0, border: 0, color: '#5a3010', background: 'transparent', textAlign: 'left', cursor: 'pointer' }}>
                  <strong style={{ display: 'block', fontSize: 15 }}>{ricetta.titolo}</strong>
                  <span className="section-category-label" style={{ marginTop: 7, color: colore.color, background: colore.bg }}>{nomeCategoria(categoriaId)}</span>
                </button>
                <label className="section-week-check">
                  <input type="checkbox" checked={Boolean(ricetta.questaSettimana)} onChange={evento => updateDoc(ricetta.ref, { questaSettimana: evento.target.checked })} aria-label={`${ricetta.questaSettimana ? 'Togli' : 'Aggiungi'} ${ricetta.titolo} ${ricetta.questaSettimana ? 'da' : 'a'} questa settimana`} />
                </label>
              </div>
              {aperta ? <DettagliRicetta ricetta={ricetta} onModifica={setRicettaInModifica} onElimina={setRicettaDaEliminare} /> : null}
            </article>
          )
        })}
      </div>
      {ricetteFiltrate.length === 0 ? <p className="section-empty">Nessuna ricetta trovata 🍜</p> : null}

      {ricettaInModifica !== undefined ? <ModalRicetta categorie={categorie} ricetta={ricettaInModifica} onSalva={salvaRicetta} onChiudi={() => setRicettaInModifica(undefined)} /> : null}

      {gestioneCategorie ? (
        <>
          <div className="section-modal-backdrop" onClick={() => setGestioneCategorie(false)} />
          <div className="section-modal" style={tema} role="dialog" aria-modal="true" aria-label="Gestisci categorie ricette">
            <h3 className="section-title" style={{ marginBottom: 12 }}>Categorie</h3>
            <div className="section-inline-actions" style={{ marginBottom: 12 }}>
              <input className="section-field" value={nuovaCategoria} onChange={evento => setNuovaCategoria(evento.target.value)} onKeyDown={evento => evento.key === 'Enter' && aggiungiCategoria()} placeholder="Nuova categoria…" />
              <button className="section-primary" style={{ flex: '0 0 42px' }} onClick={aggiungiCategoria}>+</button>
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

      {categoriaDaEliminare ? <ConfermaCancella messaggio={`Eliminare "${categoriaDaEliminare.nome}"? Le ricette resteranno come "Senza categoria".`} onConferma={confermaEliminaCategoria} onAnnulla={() => setCategoriaDaEliminare(null)} /> : null}
      {ricettaDaEliminare ? <ConfermaCancella messaggio={`Eliminare la ricetta "${ricettaDaEliminare.titolo}"?`} onConferma={confermaEliminaRicetta} onAnnulla={() => setRicettaDaEliminare(null)} /> : null}
    </div>
  )
}

export default Ricette
