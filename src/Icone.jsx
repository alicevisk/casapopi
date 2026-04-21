// Icone.jsx
export function Icona({ id }) {
  switch (id) {
    case 'liste':
      return (
        <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
        <rect x="8" y="6" width="32" height="36" rx="6" fill="#f4a0b0"/>
        <rect x="14" y="14" width="14" height="3" rx="1.5" fill="#7a3045"/>
        <rect x="14" y="21" width="18" height="3" rx="1.5" fill="#7a3045"/>
        <rect x="14" y="28" width="11" height="3" rx="1.5" fill="#7a3045"/>
        <circle cx="11" cy="15.5" r="2" fill="#7a3045" opacity="0.5"/>
        <circle cx="11" cy="22.5" r="2" fill="#7a3045" opacity="0.5"/>
        <circle cx="11" cy="29.5" r="2" fill="#7a3045" opacity="0.5"/>
      </svg>
      );
    case 'sorpresa':
      return (
        <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
        <rect x="8" y="22" width="32" height="20" rx="5" fill="#e880a8"/>
        <rect x="6" y="16" width="36" height="10" rx="4" fill="#f0a0c0"/>
        <path d="M24 16 C24 16 16 10 20 6 C24 2 24 10 24 16Z" fill="#d06090"/>
        <path d="M24 16 C24 16 32 10 28 6 C24 2 24 10 24 16Z" fill="#d06090"/>
        <line x1="24" y1="16" x2="24" y2="42" stroke="#c05080" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      </svg>
      );
        case 'casa':
      return (
       <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
        <path d="M8 24L24 10L40 24V42H30V30H18V42H8V24Z" fill="#70b898"/>
        <rect x="19" y="30" width="10" height="12" rx="2" fill="#a8d8c0"/>
        <path d="M5 26L24 8L43 26" stroke="#50987a" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.5"/>
        <rect x="27" y="19" width="6" height="6" rx="1" fill="#a8d8c0"/>
      </svg>
      );
       case 'note':
      return (
       <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
        <rect x="10" y="6" width="26" height="34" rx="5" fill="#8898e8"/>
        <rect x="14" y="13" width="16" height="3" rx="1.5" fill="white" opacity="0.85"/>
        <rect x="14" y="20" width="12" height="3" rx="1.5" fill="white" opacity="0.6"/>
        <rect x="14" y="27" width="14" height="3" rx="1.5" fill="white" opacity="0.6"/>
        <circle cx="34" cy="36" r="7" fill="#5a6ad8"/>
        <rect x="33" y="31" width="2" height="6" rx="1" fill="white"/>
        <rect x="31" y="34" width="6" height="2" rx="1" fill="white"/>
      </svg>
      );
        case 'valigia':
      return (
        <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
          <path d="M12 18a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V18z" 
            fill="#6ab8c8"/>
          <path d="M19 12V9a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v3" stroke="#3a8898" strokeWidth="3" strokeLinecap="round"/>
          <path  d="M18 28h12a3 3 0 0 1 3 3v7a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2v-7a3 3 0 0 1 3-3z" 
            fill="#4a9aaa" opacity="0.8" />
          <line x1="18" y1="28" x2="30" y2="28" stroke="#eef8fa" strokeWidth="2" strokeLinecap="round"/>
          <rect x="12" y="22" width="3" height="10" rx="1.5" fill="#3a8898" />
          <rect x="33" y="22" width="3" height="10" rx="1.5" fill="#3a8898" />
        </svg>
      );
        case 'ricette':
      return (
      <svg width="40" height="44" viewBox="0 0 24 24" fill="#d18848">
      <path d="M19 19.002v1.998a1 1 0 0 1 -.883 .993l-.117 .007h-12a1 1 0 0 1 -1 -1v-1.994a1 1 0 0 1 1 -1l12 -.004a1 1 0 0 1 1 1" />
      <path 
        d="M12 2a5 5 0 0 1 4.533 2.888l.06 .137l.136 -.009a5 5 0 0 1 4.99 3.477l.063 .213a5 5 0 0 1 -2.696 5.831l-.087 .037v1.428a1 1 0 0 1 -1 1l-12 .004a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.433l-.123 -.055a5 5 0 0 1 -2.6 -3.001l-.064 -.223a5 5 0 0 1 5.193 -6.27l.066 -.142a5 5 0 0 1 4.302 -2.877z" 
        opacity="0.85" 
      />
    </svg>
      );
    default:
      return <span>❓</span>;
  }
}