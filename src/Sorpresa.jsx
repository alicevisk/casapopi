import { useState, useEffect } from 'react';
import { db, auth } from './firebase';
import { collection, onSnapshot, doc, getDoc, setDoc } from 'firebase/firestore';

// ─── COLORI SEZIONE ──────────────────────────────────────────────
const C_SFONDO      = '#fad2e1'
const C_ACCENTO     = '#e07aaa'
const C_ACCENTO_SCU = '#b84e80'
const C_TESTO       = '#5a1a38'
// ─────────────────────────────────────────────────────────────────

const oggiStr = () => {
  const d = new Date()
  return d.toLocaleDateString('sv-SE') // 'sv-SE' restituisce formato YYYY-MM-DD in ora locale
}

function Sorpresa({ onTornaHome }) {
  const [lista, setLista] = useState([]);
  const [estratto, setEstratto] = useState(null);
  const [isGiffing, setIsGiffing] = useState(false);
  const [giàUsato, setGiàUsato] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'sorpresa'), (snap) => {
      setLista(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
  // Aspetta che Firebase ripristini la sessione prima di controllare
  const unsubAuth = auth.onAuthStateChanged(async (utente) => {
    if (!utente) return
    const snap = await getDoc(doc(db, 'sorpresa_log', utente.uid))
    if (snap.exists() && snap.data().ultimaData === oggiStr()) {
      setGiàUsato(true)
    }
  })
  return () => unsubAuth()
}, [])

 const handleSorpresa = async () => {
  if (lista.length === 0 || giàUsato) return
  const utente = auth.currentUser
  if (!utente) return  // <-- blocca se non loggata, non va avanti silenziosamente
  await setDoc(doc(db, 'sorpresa_log', utente.uid), { ultimaData: oggiStr() })
  setGiàUsato(true)
  setIsGiffing(true)
  setEstratto(null)
  setTimeout(() => {
    setEstratto(lista[Math.floor(Math.random() * lista.length)])
    setIsGiffing(false)
  }, 800)
}

  return (
    <div style={{ padding: '30px 20px', fontFamily: 'Nunito', textAlign: 'center', background: '#fff', minHeight: '100vh' }}>

      {/* Titolo */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>🎀</div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: C_TESTO, margin: 0 }}>Popi Roulette</h1>
        <p style={{ fontSize: 14, color: C_ACCENTO, marginTop: 6, fontWeight: 600 }}>Per te oggi c'è...</p>
      </div>

      {/* Area risultato */}
      <div style={{
        minHeight: 240,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 32,
      }}>
        {/* Animazione mentre pesca */}
        {isGiffing && (
          <div style={{ fontSize: 56, animation: 'spin 0.5s linear infinite' }}>❤️</div>
        )}

        {/* Risultato estratto */}
        {!isGiffing && estratto && (
          <div style={{ width: '100%', animation: 'fadeIn 0.4s' }}>

            {/* Etichetta tipo */}
            <p style={{ fontSize: 13, fontWeight: 700, color: C_ACCENTO, marginBottom: 12, letterSpacing: 0.5 }}>
              {estratto.tipo === 'foto' ? '📸 Una potina' : '💌 Un messaggino'}
            </p>

            {estratto.tipo === 'foto' ? (
              <img
                src={estratto.contenuto}
                alt="sorpresa"
                style={{ width: '100%', maxWidth: 300, borderRadius: 20, boxShadow: '0 8px 24px rgba(224,122,170,0.25)' }}
              />
            ) : (
              <div style={{ background: C_SFONDO, padding: '28px 24px', borderRadius: 20, border: `2px dashed ${C_ACCENTO}` }}>
                <p style={{ color: C_ACCENTO_SCU, fontSize: 18, fontWeight: 800, margin: 0, lineHeight: 1.4 }}>
                  {estratto.contenuto}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Messaggio "già usato oggi" */}
        {!isGiffing && !estratto && giàUsato && (
          <div style={{ background: C_SFONDO, padding: '28px 24px', borderRadius: 20, border: `2px dashed ${C_ACCENTO}` }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>🌙</div>
            <p style={{ color: C_ACCENTO_SCU, fontSize: 16, fontWeight: 800, margin: 0, lineHeight: 1.4 }}>
              Hai già pescato oggi!
            </p>
            <p style={{ color: C_ACCENTO, fontSize: 16, fontWeight: 600, marginTop: 8 }}>
              💔
            </p>
          </div>
        )}

        {/* Stato iniziale */}
        {!isGiffing && !estratto && !giàUsato && (
          <div style={{ color: C_ACCENTO, fontSize: 14, fontWeight: 600, opacity: 0.6 }}>
            Premi il bottone ✨
          </div>
        )}
      </div>

      {/* Bottone principale */}
      <button
        onClick={giàUsato? onTornaHome : handleSorpresa}
        disabled={isGiffing}
        style={{
          padding: '14px 44px',
          fontSize: 17,
          borderRadius: 50,
          border: 'none',
          background: (isGiffing || giàUsato)
            ? '#f0c0d8'
            : `linear-gradient(to right, ${C_ACCENTO}, #f09cc0)`,
          color: 'white',
          fontWeight: 800,
          fontFamily: 'Nunito',
          cursor: (isGiffing || giàUsato) ? 'default' : 'pointer',
          boxShadow: (isGiffing || giàUsato) ? 'none' : '0 6px 18px rgba(224,122,170,0.35)',
          transition: 'all 0.2s',
        }}
      >
        {isGiffing ? 'Pesco...' : giàUsato ? 'Ritorna domani! ✨' : 'SORPRENDIMI! 🎀'}
      </button>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default Sorpresa;