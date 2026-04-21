// Modale di conferma riutilizzabile — sostituisce window.confirm
// Uso:
//   <ConfermaCancella
//     messaggio="Eliminare questa categoria?"
//     onConferma={() => ...}
//     onAnnulla={() => setModaleAperto(false)}
//   />

function ConfermaCancella({ messaggio, onConferma, onAnnulla }) {
  return (
    <>
      {/* Overlay scuro */}
      <div
        onClick={onAnnulla}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.25)',
          zIndex: 100,
          backdropFilter: 'blur(2px)',
        }}
      />

      {/* Box modale */}
      <div style={{
        position: 'fixed',
        left: '50%', top: '50%',
        transform: 'translate(-50%, -50%)',
        background: '#fff',
        borderRadius: 20,
        padding: '28px 24px',
        zIndex: 101,
        width: '80%',
        maxWidth: 320,
        textAlign: 'center',
        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        fontFamily: 'Nunito',
      }}>
        <div style={{ fontSize: 18, marginBottom: 12 }}>🗑️</div>
        <p style={{ fontSize: 15, fontWeight: 700, color: '#333', margin: '0 0 24px' }}>
          {messaggio}
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={onAnnulla}
            style={{
              flex: 1, padding: '11px 0', borderRadius: 12,
              border: '1px solid #eee', background: '#f5f5f5',
              fontFamily: 'Nunito', fontWeight: 700, fontSize: 14,
              color: '#888', cursor: 'pointer',
            }}
          >Annulla</button>
          <button
            onClick={onConferma}
            style={{
              flex: 1, padding: '11px 0', borderRadius: 12,
              border: 'none', background: '#ff6b6b',
              fontFamily: 'Nunito', fontWeight: 700, fontSize: 14,
              color: 'white', cursor: 'pointer',
            }}
          >Elimina</button>
        </div>
      </div>
    </>
  )
}

export default ConfermaCancella