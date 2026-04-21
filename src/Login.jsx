import { useState } from 'react'
import { auth } from './firebase'
import { signInWithEmailAndPassword } from 'firebase/auth'

// ─── COLORI LOGIN (Mix delle sezioni) ────────────────────────────
const C_SFONDO_INPUT = '#f0f4f8'   // grigio/azzurro chiarissimo
const C_ACCENTO      = '#8898e8'   // l'indaco delle note per il tasto
const C_TESTO        = '#2a3a7a'   // blu scuro profondo
const C_ERRORE       = '#e08080'   // rosso pastello
// ─────────────────────────────────────────────────────────────────

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errore, setErrore] = useState('')

  const accedi = async () => {
    try {
      setErrore('')
      await signInWithEmailAndPassword(auth, email, password)
    } catch (e) {
      setErrore('Email o password errati 🙈')
    }
  }

  return (
    <div style={{ 
      padding: '0 20px', 
      background: '#fff', 
      minHeight: '100vh', 
      fontFamily: 'Nunito',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{ 
        width: '100%', 
        maxWidth: 320, 
        textAlign: 'center',
        background: '#fff',
        padding: '40px 20px',
        borderRadius: 30,
        boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
        border: '1px solid #f0f0f0'
      }}>
        
        <div style={{ fontSize: 40, marginBottom: 10 }}>🏡</div>
        <h1 style={{ color: C_TESTO, margin: '0 0 5px 0', fontSize: 26, fontWeight: 800 }}>Casa Popi</h1>
        <p style={{ color: '#7a8ac8', marginBottom: 30, fontWeight: 600 }}>Solo per noi due 💕</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="email"
            placeholder="La tua email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && accedi()}
            style={stileInput}
          />
          <input
            type="password"
            placeholder="La nostra password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && accedi()}
            style={stileInput}
          />
          
          {errore && (
            <p style={{ 
              color: C_ERRORE, 
              fontSize: 13, 
              fontWeight: 700, 
              margin: '5px 0',
              background: '#fff0f0',
              padding: '8px',
              borderRadius: 10
            }}>
              {errore}
            </p>
          )}

          <button 
            onClick={accedi} 
            style={{ 
              marginTop: 10,
              padding: '14px', 
              fontSize: 16, 
              fontWeight: 800,
              background: C_ACCENTO, 
              color: 'white', 
              border: 'none', 
              borderRadius: 15,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(136,152,232,0.3)',
              transition: 'transform 0.2s'
            }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            Entra 💕
          </button>
        </div>
      </div>
      
      <p style={{ marginTop: 30, fontSize: 12, color: '#ccc', fontWeight: 600 }}>
        VERSIONE 2.0 • 2026
      </p>
    </div>
  )
}

const stileInput = { 
  padding: '14px 16px', 
  fontSize: 15, 
  borderRadius: 15, 
  border: 'none',
  background: C_SFONDO_INPUT,
  fontFamily: 'Nunito',
  color: C_TESTO,
  outline: 'none',
  boxSizing: 'border-box'
}

export default Login