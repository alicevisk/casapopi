import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from './firebase'
import { dividiChecklist } from './utils/liste'

const tema = {
  '--section-soft': '#fde2e4',
  '--section-pale': '#fff5f7',
  '--section-border': '#fde2e4',
  '--section-accent': '#f4a0b0',
  '--section-ink': '#6b3a52',
  '--section-muted': '#b08898',
}

const normalizza = (testo) => testo.toLocaleLowerCase('it').trim()

function RigaSpesa({ elemento, evidenziato, onToggle, onElimina }) {
  return (
    <div className={`section-row${elemento.fatto ? ' is-done' : ''}${evidenziato ? ' is-flash' : ''}`}>
      <button
        className={`section-check${elemento.fatto ? ' is-checked' : ''}`}
        onClick={() => onToggle(elemento)}
        aria-label={elemento.fatto ? `Rimetti ${elemento.testo} da comprare` : `Segna ${elemento.testo} come acquistato`}
      >
        {elemento.fatto ? '✓' : ''}
      </button>
      <span
        className={`section-row-text is-soft${elemento.fatto ? ' is-done' : ''}`}
        onClick={() => onToggle(elemento)}
      >
        {elemento.testo}
        {evidenziato ? <small style={{ marginLeft: 8, color: '#d76f87' }}>già in lista!</small> : null}
      </span>
      <button className="section-icon-button" onClick={() => onElimina(elemento.id)} aria-label={`Elimina ${elemento.testo}`}>🗑️</button>
    </div>
  )
}

function Spesa() {
  const [elementi, setElementi] = useState([])
  const [nuovoElemento, setNuovoElemento] = useState('')
  const [flashId, setFlashId] = useState(null)
  const [acquistatiAperti, setAcquistatiAperti] = useState(false)

  useEffect(() => onSnapshot(collection(db, 'lista'), snapshot => {
    setElementi(snapshot.docs.map(documento => ({ id: documento.id, ...documento.data() })))
  }), [])

  const aggiungi = async () => {
    const testo = nuovoElemento.trim()
    if (!testo) return
    const esistente = elementi.find(elemento => normalizza(elemento.testo) === normalizza(testo))

    if (esistente) {
      if (esistente.fatto) await updateDoc(doc(db, 'lista', esistente.id), { fatto: false })
      setFlashId(esistente.id)
      window.setTimeout(() => setFlashId(null), 1200)
    } else {
      await addDoc(collection(db, 'lista'), { testo, fatto: false })
    }
    setNuovoElemento('')
  }

  const toggle = (elemento) => updateDoc(doc(db, 'lista', elemento.id), { fatto: !elemento.fatto })
  const elimina = (id) => deleteDoc(doc(db, 'lista', id))
  const { attivi, completati } = dividiChecklist(elementi)

  return (
    <div className="section-screen" style={tema}>
      <div className="section-inputbar">
        <input
          value={nuovoElemento}
          onChange={evento => setNuovoElemento(evento.target.value)}
          onKeyDown={evento => evento.key === 'Enter' && aggiungi()}
          placeholder="Cosa manca? 🍎"
          aria-label="Nuovo articolo"
        />
        <button className="section-plus" onClick={aggiungi} aria-label="Aggiungi articolo">+</button>
      </div>

      <div className="section-list">
        {attivi.map(elemento => (
          <RigaSpesa key={elemento.id} elemento={elemento} evidenziato={elemento.id === flashId} onToggle={toggle} onElimina={elimina} />
        ))}
      </div>

      {completati.length > 0 ? (
        <section className="section-archive">
          <button
            className="section-archive-toggle"
            onClick={() => setAcquistatiAperti(aperti => !aperti)}
            aria-expanded={acquistatiAperti}
          >
            <span className={`section-chevron${acquistatiAperti ? ' is-open' : ''}`}>›</span>
            <strong>Acquistati</strong>
          </button>
          {acquistatiAperti ? (
            <div className="section-archive-content section-list">
              {completati.map(elemento => (
                <RigaSpesa key={elemento.id} elemento={elemento} evidenziato={elemento.id === flashId} onToggle={toggle} onElimina={elimina} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {elementi.length === 0 ? <p className="section-empty">La lista è vuota 🌸</p> : null}
    </div>
  )
}

export default Spesa
