import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from './firebase'
import ConfermaCancella from './ConfermaCancella'
import { contenutoDaNota, creaContenuto, testoDaContenuto } from './utils/contenuti'
import { ordinaPerCreazioneDesc, ordinaPerTitolo } from './utils/liste'

const tema = {
  '--section-soft': '#dfe7fd',
  '--section-pale': '#f5f6ff',
  '--section-border': '#dde2f6',
  '--section-accent': '#8898e8',
  '--section-ink': '#2a3a7a',
  '--section-muted': '#7a83aa',
}

const PALETTE = [
  { bg: '#fde2e4', color: '#7a3045' },
  { bg: '#bee1e6', color: '#1a5a6a' },
  { bg: '#dfe7fd', color: '#2a3a7a' },
  { bg: '#fff1e6', color: '#7a4a20' },
  { bg: '#fad2e1', color: '#7a2a55' },
  { bg: '#e2ece9', color: '#2a5a48' },
]

function IconaNota() {
  return (
    <svg width="30" height="30" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="10" y="6" width="26" height="34" rx="5" fill="#8898e8" />
      <rect x="14" y="13" width="16" height="3" rx="1.5" fill="white" opacity=".9" />
      <rect x="14" y="20" width="12" height="3" rx="1.5" fill="white" opacity=".65" />
      <rect x="14" y="27" width="14" height="3" rx="1.5" fill="white" opacity=".65" />
    </svg>
  )
}

const dataNota = (nota) => nota.aggiornatoIl ?? nota.creatoIl

const formattaData = (nota) => {
  const valore = dataNota(nota)
  const millisecondi = typeof valore === 'number' ? valore : valore?.toMillis?.()
  if (!millisecondi) return ''
  return new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short' }).format(new Date(millisecondi))
}

function AnteprimaContenuto({ nota, onToggleRiga }) {
  const contenuto = contenutoDaNota(nota)
  const righe = contenuto.righe.filter(riga => riga.testo.trim()).slice(0, 3)

  if (contenuto.formato === 'testo') {
    const anteprima = testoDaContenuto(contenuto).trim()
    return anteprima ? <p style={{ margin: '4px 0 0', color: '#68729d', fontSize: 12, lineHeight: 1.4 }}>{anteprima.length > 145 ? `${anteprima.slice(0, 145)}…` : anteprima}</p> : null
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 7 }}>
      {righe.map((riga, indice) => (
        <div key={`${riga.testo}-${indice}`} style={{ display: 'flex', alignItems: 'center', gap: 7, color: riga.fatto ? '#9aa0ba' : '#59638e', fontSize: 12, textDecoration: riga.fatto ? 'line-through' : 'none' }}>
          {contenuto.formato === 'checklist' ? (
            <button className={`section-check${riga.fatto ? ' is-checked' : ''}`} style={{ width: 17, height: 17, borderRadius: 5, fontSize: 10 }} onClick={evento => { evento.stopPropagation(); onToggleRiga(indice) }} aria-label={`${riga.fatto ? 'Deseleziona' : 'Seleziona'} ${riga.testo}`}>{riga.fatto ? '✓' : ''}</button>
          ) : <span style={{ width: 17, textAlign: 'center', fontWeight: 900 }}>•</span>}
          <span>{riga.testo}</span>
        </div>
      ))}
    </div>
  )
}

function EditorNota({ nota, categorie, onSalva, onChiudi, onElimina }) {
  const iniziale = contenutoDaNota(nota || {})
  const [titolo, setTitolo] = useState(nota?.titolo || '')
  const [testo, setTesto] = useState(testoDaContenuto(iniziale))
  const [formato, setFormato] = useState(iniziale.formato)
  const [etichetta, setEtichetta] = useState(nota?.etichetta || '')
  const [menuAperto, setMenuAperto] = useState(false)

  const salva = () => {
    if (!titolo.trim() && !testo.trim()) return
    const contenuto = creaContenuto(testo, formato)
    if (formato === 'checklist') {
      contenuto.righe = contenuto.righe.map((riga, indice) => ({
        ...riga,
        fatto: iniziale.righe[indice]?.testo === riga.testo ? iniziale.righe[indice].fatto : false,
      }))
    }
    onSalva({ titolo: titolo.trim() || null, testo, contenuto, etichetta: etichetta || null })
  }

  return (
    <>
      <div className="section-modal-backdrop" onClick={onChiudi} />
      <div className="section-modal" style={tema} role="dialog" aria-modal="true" aria-label={nota ? 'Modifica nota' : 'Nuova nota'}>
        <div className="section-toolbar">
          <h3 className="section-title">{nota ? 'Modifica nota' : 'Nuova nota'}</h3>
          {nota ? <button className="section-menu-button" onClick={() => setMenuAperto(aperto => !aperto)} aria-label="Azioni nota">•••</button> : null}
        </div>
        {menuAperto ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '-5px 0 9px' }}>
            <button className="section-danger" onClick={() => onElimina(nota)}>Elimina nota</button>
          </div>
        ) : null}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <input className="section-field" autoFocus value={titolo} onChange={evento => setTitolo(evento.target.value)} placeholder="Titolo" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }} aria-label="Formato della nota">
            {[
              ['testo', 'Testo'],
              ['elenco', '• Elenco'],
              ['checklist', '☑ Checklist'],
            ].map(([valore, etichettaFormato]) => (
              <button key={valore} className={formato === valore ? 'section-primary' : 'section-secondary'} onClick={() => setFormato(valore)}>{etichettaFormato}</button>
            ))}
          </div>
          <textarea className="section-field" rows="8" value={testo} onChange={evento => setTesto(evento.target.value)} placeholder={formato === 'testo' ? 'Scrivi la nota…' : 'Una voce per riga…'} />
          <select className="section-field" value={etichetta} onChange={evento => setEtichetta(evento.target.value)} aria-label="Categoria">
            <option value="">Senza categoria</option>
            {categorie.map(categoria => <option key={categoria.id} value={categoria.nome}>{categoria.nome}</option>)}
          </select>
          <div className="section-inline-actions">
            <button className="section-primary" onClick={salva}>Salva nota</button>
            <button className="section-secondary" onClick={onChiudi}>Annulla</button>
          </div>
        </div>
      </div>
    </>
  )
}

function Note() {
  const [note, setNote] = useState([])
  const [categorie, setCategorie] = useState([])
  const [filtro, setFiltro] = useState(null)
  const [ricerca, setRicerca] = useState('')
  const [editor, setEditor] = useState(undefined)
  const [gestioneCategorie, setGestioneCategorie] = useState(false)
  const [nuovaCategoria, setNuovaCategoria] = useState('')
  const [categoriaDaEliminare, setCategoriaDaEliminare] = useState(null)
  const [notaDaEliminare, setNotaDaEliminare] = useState(null)

  useEffect(() => onSnapshot(collection(db, 'note'), snapshot => {
    setNote(ordinaPerCreazioneDesc(snapshot.docs.map(documento => ({ id: documento.id, ...documento.data() }))))
  }), [])

  useEffect(() => onSnapshot(collection(db, 'etichette'), snapshot => {
    setCategorie(ordinaPerTitolo(snapshot.docs.map(documento => ({ id: documento.id, ...documento.data() })), 'nome'))
  }), [])

  const coloreCategoria = (nome) => categorie.find(categoria => categoria.nome === nome)?.colore || PALETTE[0]

  const salvaNota = async (dati) => {
    const payload = { ...dati, aggiornatoIl: Date.now() }
    if (editor) await updateDoc(doc(db, 'note', editor.id), payload)
    else await addDoc(collection(db, 'note'), { ...payload, creatoIl: Date.now() })
    setEditor(undefined)
  }

  const toggleRiga = async (nota, indiceVisibile) => {
    const contenuto = contenutoDaNota(nota)
    const indiciNonVuoti = contenuto.righe.map((riga, indice) => riga.testo.trim() ? indice : -1).filter(indice => indice >= 0)
    const indice = indiciNonVuoti[indiceVisibile]
    if (indice === undefined) return
    contenuto.righe[indice] = { ...contenuto.righe[indice], fatto: !contenuto.righe[indice].fatto }
    await updateDoc(doc(db, 'note', nota.id), { contenuto })
  }

  const aggiungiCategoria = async () => {
    const nome = nuovaCategoria.trim()
    if (!nome) return
    const esiste = categorie.some(categoria => categoria.nome.localeCompare(nome, 'it', { sensitivity: 'base' }) === 0)
    if (!esiste) await addDoc(collection(db, 'etichette'), { nome, colore: PALETTE[categorie.length % PALETTE.length] })
    setNuovaCategoria('')
  }

  const confermaEliminaCategoria = async () => {
    if (!categoriaDaEliminare) return
    await Promise.all(note.filter(nota => nota.etichetta === categoriaDaEliminare.nome).map(nota => updateDoc(doc(db, 'note', nota.id), { etichetta: null })))
    await deleteDoc(doc(db, 'etichette', categoriaDaEliminare.id))
    if (filtro === categoriaDaEliminare.nome) setFiltro(null)
    setCategoriaDaEliminare(null)
  }

  const confermaEliminaNota = async () => {
    if (!notaDaEliminare) return
    await deleteDoc(doc(db, 'note', notaDaEliminare.id))
    setNotaDaEliminare(null)
    setEditor(undefined)
  }

  const cerca = ricerca.trim().toLocaleLowerCase('it')
  const noteFiltrate = note.filter(nota => {
    const contenuto = `${nota.titolo || ''} ${testoDaContenuto(contenutoDaNota(nota))}`.toLocaleLowerCase('it')
    return (filtro ? nota.etichetta === filtro : true) && (!cerca || contenuto.includes(cerca))
  })

  return (
    <div className="section-screen" style={tema}>
      <div className="section-toolbar">
        <label className="section-search"><span aria-hidden="true">⌕</span><input value={ricerca} onChange={evento => setRicerca(evento.target.value)} placeholder="Cerca nella bacheca…" /></label>
        <button className="section-plus" onClick={() => setEditor(null)} aria-label="Aggiungi nota">+</button>
        <button className="section-menu-button" onClick={() => setGestioneCategorie(true)} aria-label="Gestisci categorie">•••</button>
      </div>

      <div className="section-pills">
        <button className={`section-pill${filtro === null ? ' is-active' : ''}`} onClick={() => setFiltro(null)}>Tutte</button>
        {categorie.map(categoria => <button key={categoria.id} className={`section-pill${filtro === categoria.nome ? ' is-active' : ''}`} onClick={() => setFiltro(filtro === categoria.nome ? null : categoria.nome)}>{categoria.nome}</button>)}
      </div>

      <div className="section-list" style={{ gap: 9 }}>
        {noteFiltrate.map(nota => {
          const colore = coloreCategoria(nota.etichetta)
          return (
            <article key={nota.id} onClick={() => setEditor(nota)} style={{ padding: '11px 12px', border: '1px solid #dde2f6', borderRadius: 15, background: '#fff', boxShadow: '0 2px 8px rgba(42,58,122,.04)', cursor: 'pointer' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '34px minmax(0,1fr)', gap: 10 }}>
                <span style={{ display: 'grid', placeItems: 'center', width: 34, height: 34, borderRadius: 10, background: '#dfe7fd' }}><IconaNota /></span>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ display: 'block', color: '#2a3a7a', fontSize: 15 }}>{nota.titolo || 'Senza titolo'}</strong>
                  <AnteprimaContenuto nota={nota} onToggleRiga={indice => toggleRiga(nota, indice)} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 9, paddingLeft: 44 }}>
                {nota.etichetta ? <span style={{ padding: '3px 8px', borderRadius: 999, color: colore.color, background: colore.bg, fontSize: 10, fontWeight: 800 }}>{nota.etichetta}</span> : <span />}
                <span style={{ color: '#8d94b3', fontSize: 10 }}>{formattaData(nota)}</span>
              </div>
            </article>
          )
        })}
      </div>
      {noteFiltrate.length === 0 ? <p className="section-empty">Nessuna nota trovata</p> : null}

      {editor !== undefined ? <EditorNota nota={editor} categorie={categorie} onSalva={salvaNota} onChiudi={() => setEditor(undefined)} onElimina={nota => setNotaDaEliminare(nota)} /> : null}

      {gestioneCategorie ? (
        <>
          <div className="section-modal-backdrop" onClick={() => setGestioneCategorie(false)} />
          <div className="section-modal" style={tema} role="dialog" aria-modal="true" aria-label="Gestisci categorie Bacheca">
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

      {categoriaDaEliminare ? <ConfermaCancella messaggio={`Eliminare "${categoriaDaEliminare.nome}"? Le note resteranno senza categoria.`} onConferma={confermaEliminaCategoria} onAnnulla={() => setCategoriaDaEliminare(null)} /> : null}
      {notaDaEliminare ? <ConfermaCancella messaggio={`Eliminare la nota "${notaDaEliminare.titolo || 'Senza titolo'}"?`} onConferma={confermaEliminaNota} onAnnulla={() => setNotaDaEliminare(null)} /> : null}
    </div>
  )
}

export default Note
