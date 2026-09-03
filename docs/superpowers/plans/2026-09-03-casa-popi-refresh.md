# Casa Popi Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementare nelle cinque sezioni di Casa Popi i flussi approvati nei mockup, preservando dati esistenti, semplicità e proporzioni mobile.

**Architecture:** Le trasformazioni e gli ordinamenti riutilizzabili vivono in moduli puri sotto `src/utils` e sono coperti da test Node. I componenti React continuano a dialogare direttamente con Firestore, ma usano viste derivate durante il render e classi condivise in un nuovo foglio CSS per mantenere misure coerenti. Le ricette esistenti restano nelle sottocollezioni attuali e vengono aggregate con `collectionGroup`, così non serve una migrazione distruttiva.

**Tech Stack:** React 19, Vite 8, Firebase Firestore 12, Node test runner, Capacitor 8, CSS.

**Spec:** `docs/superpowers/specs/2026-09-03-casa-popi-refresh.md`

## Global Constraints

- Nessuna modifica a Sorpresa.
- Nessuna migrazione distruttiva e nessuna cancellazione automatica di contenuti esistenti.
- Le righe operative usano altezza minima 42–45 px e testo 15 px, in linea con l’attuale dettaglio Valigia.
- Nessuna dicitura esplicativa proveniente dai mockup nell’interfaccia finale.
- Non creare commit automatici perché il worktree contiene già modifiche non consolidate dell’utente e delle fasi precedenti.

---

### Task 1: Modelli di ordinamento e contenuto

**Files:**
- Modify: `src/utils/liste.js`
- Create: `src/utils/contenuti.js`
- Modify: `test/liste.test.js`
- Create: `test/contenuti.test.js`

**Interfaces:**
- Produces: `dividiChecklist(elementi) -> { attivi, completati }`, `ordinaPerTitolo(elementi, campo)`, `ordinaPerCreazioneDesc(elementi)`, `contenutoDaNota(nota)`, `testoDaContenuto(contenuto)`, `creaContenuto(testo, formato)`.

- [ ] Scrivere test con valori letterali per separazione A–Z, date Firestore/numeriche e conversione delle vecchie note testuali.
- [ ] Eseguire `npm test` e verificare che i nuovi test falliscano per funzioni mancanti.
- [ ] Implementare le funzioni pure senza mutare gli array ricevuti.
- [ ] Eseguire `npm test` e verificare tutti i test verdi.

### Task 2: Stile condiviso e intestazione sezione

**Files:**
- Create: `src/Sezioni.css`
- Modify: `src/App.jsx`
- Modify: `src/App.css`
- Modify: `src/index.css`

**Interfaces:**
- Produces: classi `section-screen`, `section-inputbar`, `section-row`, `section-check`, `section-pill`, `section-archive`, `section-modal` e pulsante `section-menu-button` condivise dai componenti.

- [ ] Definire misure mobile coerenti con il dettaglio Montagna e stati focus accessibili.
- [ ] Rinominare la voce home `Note` in `Bacheca` e mantenere invariati routing e colore della sezione.
- [ ] Forzare il tema chiaro dell’app ed eliminare conflitti tipografici globali non usati.
- [ ] Eseguire `npm run build` per verificare import e CSS.

### Task 3: Spesa e Valigia

**Files:**
- Modify: `src/Spesa.jsx`
- Modify: `src/Valigia.jsx`

**Interfaces:**
- Consumes: `dividiChecklist`, `ordinaPerCreazioneDesc` e classi condivise.
- Produces: archivio Spesa chiuso; viaggi recenti prima; comando copia nella testata del viaggio.

- [ ] Adeguare Spesa dividendo attivi e acquistati e rendendo “Acquistati” richiudibile, chiuso al mount.
- [ ] Salvare `creatoIl: Date.now()` sui nuovi viaggi e ordinare la panoramica per creazione discendente, con fallback stabile per i viaggi storici.
- [ ] Spostare “Copia da…” accanto al nome viaggio, prima dell’avanzamento, e rimuovere qualsiasi didascalia esplicativa.
- [ ] Eseguire `npm test` e `npm run build`.

### Task 4: Casa con archivio e gestione categorie

**Files:**
- Modify: `src/Casa.jsx`

**Interfaces:**
- Consumes: `dividiChecklist`, classi condivise e `ConfermaCancella`.
- Produces: attività attive A–Z, archivio “Completate”, riattivazione con categoria conservata, eliminazione confermata e modalità gestione categorie.

- [ ] Sostituire l’ordinamento per categoria/data con la divisione attive/completate A–Z.
- [ ] Aggiungere tre puntini e stato gestione categorie; mostrare × solo quando la gestione è attiva.
- [ ] Rendere “Completate” richiudibile e aggiungere azioni di riattivazione ed eliminazione definitiva.
- [ ] Verificare che la cancellazione categoria aggiorni le attività collegate a `categoria: null`.
- [ ] Eseguire `npm test` e `npm run build`.

### Task 5: Ricette in elenco unico

**Files:**
- Modify: `src/Ricette.jsx`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: `ordinaPerTitolo`, classi condivise e `ConfermaCancella`.
- Produces: listener `collectionGroup('ricette')`, filtro/ricerca, selezione settimanale, editor con categoria e gestione categorie non distruttiva.

- [ ] Aggregare le sottocollezioni ricette esistenti e derivare la categoria dal campo `categoriaId` o dal percorso legacy.
- [ ] Costruire zona “Questa settimana”, ricerca, filtri e schede A–Z con spunta settimanale.
- [ ] Adeguare creazione/modifica per scrivere titolo, nota, link, `categoriaId`, `questaSettimana` e data numerica senza perdere i record legacy.
- [ ] Implementare gestione categorie dai tre puntini; prima di eliminare una categoria impostare `categoriaId: null` sulle ricette collegate.
- [ ] Rimuovere dall’App la navigazione interna per categorie non più usata.
- [ ] Eseguire `npm test` e `npm run build`.

### Task 6: Bacheca e note strutturate

**Files:**
- Modify: `src/Note.jsx`
- Consumes: `contenutoDaNota`, `testoDaContenuto`, `creaContenuto`, `ordinaPerCreazioneDesc`, classi condivise e `ConfermaCancella`.
- Produces: Bacheca recente-prima, editor unico testo/elenco/checklist, toggle checklist persistente e menu contestuali.

- [ ] Mostrare schede recenti con anteprima, data, categoria e icona taccuino unica.
- [ ] Costruire editor con i soli tre controlli di formato e conversione delle righe; salvare anche `aggiornatoIl` per l’ordine recente.
- [ ] Rendere spuntabili le righe checklist salvate aggiornando il contenuto Firestore.
- [ ] Gestire categorie dai tre puntini della Bacheca e le azioni nota dai tre puntini dell’editor.
- [ ] Garantire compatibilità visiva e di modifica con le note legacy che hanno soltanto `testo`.
- [ ] Eseguire `npm test` e `npm run build`.

### Task 7: Verifica completa responsive e Capacitor

**Files:**
- Verify only: working tree and rendered app

**Interfaces:**
- Consumes: tutte le sezioni implementate.
- Produces: evidenze fresche di test, lint, build e flussi renderizzati.

- [ ] Eseguire `npm test`, `npm run lint` e `npm run build` leggendo gli output completi.
- [ ] Aprire l’app con il Browser plugin su `http://127.0.0.1:5173/` e verificare identità, DOM non vuoto, assenza overlay e console pulita.
- [ ] Provare a viewport mobile Spesa/Acquistati, Valigia/dettaglio/Copia da, Casa/Completate/gestione categorie, Ricette/filtri/settimana e Bacheca/editor/formati senza lasciare modifiche involontarie nei dati.
- [ ] Ripetere un controllo desktop, cercando clipping, overflow, testi da mockup e incoerenze di dimensione.
- [ ] Eseguire `npx cap sync android` dopo il build e verificare che gli asset web aggiornati siano copiati nel progetto Android.

