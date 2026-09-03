import { useState, useEffect } from 'react'
import { auth } from './firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import './App.css' 
import './Sezioni.css'
import { Icona } from './Icone';
import Login from './Login'
import Spesa from './Spesa'
import Ricette from './Ricette'
import Valigia from './Valigia'
import Casa from './Casa'
import Note from './Note'
import Sorpresa from './Sorpresa'
import { App as CapApp } from '@capacitor/app'
import { navigazioneDaCronologia } from './utils/navigazione'

const SEZIONI = [
  { id: 'liste',    label: 'Spesa',    class: 'c-liste'},
  { id: 'casa',     label: 'Casa',     class: 'c-casa'},
  { id: 'valigia',  label: 'Valigia',  class: 'c-valigia'},
  { id: 'ricette',  label: 'Ricette',  class: 'c-ricette' },
  { id: 'note',     label: 'Bacheca',  class: 'c-note'},
  { id: 'sorpresa', label: 'Sorpresa', class: 'c-sorpresa'},
]

const COLORI_HERO = {
  liste: '#fde2e4',
  ricette: '#fff1e6',
  valigia: '#bee1e6',
  casa: '#e2ece9',
  note: '#dfe7fd',
  sorpresa: '#fad2e1'
}

function App() {
  const [utente, setUtente] = useState(null)
  const [caricamento, setCaricamento] = useState(true)
  const [navigazione, setNavigazione] = useState(() => {
    if (window.history.state?.sezione) {
      return navigazioneDaCronologia(window.history.state)
    }
    if (window.location.pathname === '/ricevi') {
      return { sezione: 'ricette', dettaglio: null }
    }
    return navigazioneDaCronologia(null)
  })
  const [heroBg, setHeroBg] = useState('#fde2e4')
  const sezioneAttiva = navigazione.sezione

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUtente(u)
      setCaricamento(false)
    })
    return () => unsub()
  }, [])

  // Apre una sezione e aggiunge un passo alla cronologia del browser
  const apriSezione = (id) => {
    const nuovoStato = { sezione: id, dettaglio: null }
    setNavigazione(nuovoStato)
    setHeroBg(COLORI_HERO[id])
    window.history.pushState(nuovoStato, '')
  }

  const apriDettaglio = (tipo, id) => {
    const nuovoStato = { sezione: sezioneAttiva, dettaglio: { tipo, id } }
    setNavigazione(nuovoStato)
    window.history.pushState(nuovoStato, '')
  }

  // Torna indietro di un livello: dettaglio → sezione → home
  const tornaIndietro = () => {
    if (window.history.state?.sezione) {
      window.history.back()
    } else {
      setNavigazione(navigazioneDaCronologia(null))
    }
  }

  // Intercetta il tasto "indietro" del telefono
  useEffect(() => {
  // Tasto indietro fisico su Android (Capacitor)
  const handler = CapApp.addListener('backButton', () => {
    if (sezioneAttiva) {
      tornaIndietro()
    } else {
      CapApp.exitApp()
    }
  })

  // Tasto indietro browser (per quando si usa da PWA o desktop)
  const handlePopState = (evento) => {
    const nuovoStato = navigazioneDaCronologia(evento.state)
    setNavigazione(nuovoStato)
    if (nuovoStato.sezione) setHeroBg(COLORI_HERO[nuovoStato.sezione])
  }
  window.addEventListener('popstate', handlePopState)

  return () => {
    handler.then(h => h.remove())
    window.removeEventListener('popstate', handlePopState)
  }
}, [sezioneAttiva])

  if (caricamento) return <div className="cp-wrap"><p style={{ padding: 20 }}>Caricamento...</p></div>

  if (!utente) return <Login />

  // --- SCHERMATA HOME ---
  if (!sezioneAttiva) return (
    <div className="cp-wrap">
      <div className="cp-topbar">
        <button className="cp-exit" onClick={() => signOut(auth)}>Esci</button>
      </div>
      
      <div className="cp-hero">
        <div className="cp-house" style={{ background: heroBg }}>
          <span style={{ fontSize: 32 }}>🏠</span>
        </div>
        <h1 className="cp-title">Casa Popi</h1>
        <p className="cp-sub">Cosa vuoi fare oggi?</p>
      </div>

      <div className="cp-grid">
        {SEZIONI.map(s => (
          <button
            key={s.id}
            className={`cp-card ${s.class}`}
            onClick={() => apriSezione(s.id)}
          >
            <Icona id={s.id} />
            <span className="cp-label">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  )

  // --- SCHERMATA SEZIONE ATTIVA ---
  const sezioneInfo = SEZIONI.find(s => s.id === sezioneAttiva)

  return (
    <div className="cp-wrap" style={{ background: '#fff' }}>
      <div className="cp-section-header">
        {/* tornaHome() sincronizza il bottone ← col tasto fisico del telefono */}
        <button
          onClick={tornaIndietro}
          className="cp-back"
          aria-label="Indietro"
        >
          ←
        </button>
        <h2 className="cp-section-title">
          {sezioneInfo?.emoji} {sezioneInfo?.label}
        </h2>
        <span className="cp-header-spacer" aria-hidden="true" />
      </div>

      <div style={{ padding: '0px' }}>
        {sezioneAttiva === 'liste' && <Spesa />}
        {sezioneAttiva === 'ricette' && <Ricette />}
        {sezioneAttiva === 'valigia' && (
          <Valigia
            viaggioApertoId={navigazione.dettaglio?.tipo === 'viaggio' ? navigazione.dettaglio.id : null}
            onApriViaggio={(id) => apriDettaglio('viaggio', id)}
            onIndietro={tornaIndietro}
          />
        )}
        {sezioneAttiva === 'casa' && <Casa />}
        {sezioneAttiva === 'note' && <Note />}
        {sezioneAttiva === 'sorpresa' && <Sorpresa onTornaHome={tornaIndietro}/>}
      </div>
    </div>
  )
}

export default App
