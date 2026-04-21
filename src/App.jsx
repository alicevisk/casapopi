import { useState, useEffect } from 'react'
import { auth } from './firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import './App.css' 
import { Icona } from './Icone';
import Login from './Login'
import Spesa from './Spesa'
import Ricette from './Ricette'
import Valigia from './Valigia'
import Casa from './Casa'
import Note from './Note'
import Sorpresa from './Sorpresa'
import { App as CapApp } from '@capacitor/app'

const SEZIONI = [
  { id: 'liste',    label: 'Spesa',    class: 'c-liste'},
  { id: 'casa',     label: 'Casa',     class: 'c-casa'},
  { id: 'valigia',  label: 'Valigia',  class: 'c-valigia'},
  { id: 'ricette',  label: 'Ricette',  class: 'c-ricette' },
  { id: 'note',     label: 'Note',     class: 'c-note'},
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
  const [sezioneAttiva, setSezioneAttiva] = useState(null)
  const [heroBg, setHeroBg] = useState('#fde2e4')

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUtente(u)
      setCaricamento(false)
    })
    return () => unsub()
  }, [])

  // Apre una sezione e aggiunge un passo alla cronologia del browser
  const apriSezione = (id) => {
    setSezioneAttiva(id)
    setHeroBg(COLORI_HERO[id])
    window.history.pushState({ sezione: id }, '')
  }

  // Torna alla home sia dal bottone ← che dal tasto fisico del telefono
  const tornaHome = () => {
    setSezioneAttiva(null)
    if (window.history.state?.sezione) {
      window.history.back()
    }
  }

  // Intercetta il tasto "indietro" del telefono
  useEffect(() => {
  // Tasto indietro fisico su Android (Capacitor)
  const handler = CapApp.addListener('backButton', () => {
    if (sezioneAttiva) {
      setSezioneAttiva(null)
    } else {
      CapApp.exitApp()
    }
  })

  // Tasto indietro browser (per quando si usa da PWA o desktop)
  const handlePopState = () => setSezioneAttiva(null)
  window.addEventListener('popstate', handlePopState)

  return () => {
    handler.then(h => h.remove())
    window.removeEventListener('popstate', handlePopState)
  }
}, [sezioneAttiva]) // <-- dipende da sezioneAttiva

  useEffect(() => {
    if (window.location.pathname === '/ricevi') {
      apriSezione('ricette')
    }
  }, [])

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
      <div style={{ 
        padding: '20px', 
        display: 'flex', 
        alignItems: 'center', 
        gap: 15, 
        borderBottom: '1px solid #f0f0f0',
        background: '#fdf6f9' 
      }}>
        {/* tornaHome() sincronizza il bottone ← col tasto fisico del telefono */}
        <button
          onClick={tornaHome}
          style={{ background: 'white', border: 'none', borderRadius: '50%', width: 35, height: 35, cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}
        >
          ←
        </button>
        <h2 className="cp-title" style={{ fontSize: 20, margin: 0 }}>
          {sezioneInfo?.emoji} {sezioneInfo?.label}
        </h2>
      </div>

      <div style={{ padding: '0px' }}>
        {sezioneAttiva === 'liste' && <Spesa />}
        {sezioneAttiva === 'ricette' && <Ricette />}
        {sezioneAttiva === 'valigia' && <Valigia />}
        {sezioneAttiva === 'casa' && <Casa />}
        {sezioneAttiva === 'note' && <Note />}
        {sezioneAttiva === 'sorpresa' && <Sorpresa onTornaHome={tornaHome}/>}
      </div>
    </div>
  )
}

export default App
