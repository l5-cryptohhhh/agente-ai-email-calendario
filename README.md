# Agente AI Email/Calendario

Bot che legge email/calendario e propone azioni (rispondere, schedulare), con approvazione umana prima di eseguire ogni azione. Progetto solo-autore per dimostrare uso agentic/tool-use di un LLM, non un semplice wrapper su chat.

## Come funziona (architettura)

```
Google (Gmail/Calendar, sola lettura)
        |
        v
  gmail.js / calendar.js  --(letture)-->  agent.js  <--(Claude API, tool use)-->  Claude
        |                                    |
        |                                    v
        |                          propose_reply / propose_schedule / ignore
        |                                    |
        |                                    v
        |                            proposals.js (proposals.json)
        v                                    |
   (nessuna scrittura reale)         server.js -> /proposals (UI approva/rifiuta)
```

- `auth.js` — OAuth2 con Google, scope solo lettura (`gmail.readonly`, `calendar.readonly`). Token persistiti in `token.json`.
- `gmail.js` / `calendar.js` — wrapper di lettura sulle API Google.
- `tools.js` — definisce i 5 tool che Claude può chiamare (function calling): 2 di lettura (eseguono davvero) e 3 di proposta (`propose_reply`, `propose_schedule`, `ignore` — non eseguono nulla, scrivono solo una proposta in coda).
- `agent.js` — loop agentico manuale: chiama Claude (`claude-opus-4-8`), esegue i tool richiesti, rimanda i risultati, ripete finché Claude non ha più bisogno di tool. Loop manuale (non il tool-runner dell'SDK) apposta, per poter intercettare ogni tool call prima che diventi un'azione reale.
- `proposals.js` — store append-only delle proposte, in un file JSON (`proposals.json`).
- `server.js` — pagina `/proposals`: elenco proposte in attesa, bottoni approva/rifiuta.

Punto chiave: **nessuna azione tocca davvero email o calendario finché non c'è scope di scrittura + un passo in più non ancora costruito** (l'agente propone, l'approvazione umana è il gate, l'esecuzione reale è la milestone successiva).

## Uso in locale

1. `npm install`
2. Copia `.env.example` in `.env`, inserisci `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (da Google Cloud Console — Gmail API + Calendar API abilitate, OAuth client "Web application", redirect URI `http://localhost:3000/auth/google/callback`).
3. `npm run dev` — avvia il server, poi vai su `http://localhost:3000/auth/google` per collegare l'account Google.
4. `npm run agent "istruzione"` — fa girare il loop agentico, scrive proposte in `proposals.json`.
5. Apri `http://localhost:3000/proposals` — approva o rifiuta ogni proposta.

`npm test` gira i self-check (nessuna chiamata di rete reale: verifica dispatcher dei tool, store delle proposte, URL OAuth).

## Deploy

Pensato per una piattaforma Node.js standard (Render, Railway, Fly.io...). Passi generali:

1. Push del repo su GitHub.
2. Sulla piattaforma: nuovo servizio web, collega il repo, build command `npm install`, start command `npm start`.
3. Imposta le env var: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` (con il dominio pubblico, es. `https://tuo-app.onrender.com/auth/google/callback`), `ANTHROPIC_API_KEY`.
4. Aggiungi il nuovo redirect URI anche nella OAuth consent screen di Google Cloud Console.
5. `token.json` e `proposals.json` sono file locali — su un deploy reale servirebbe uno storage persistente (volume o DB); per una demo pubblica va bene anche l'effimero del container.

Non ho eseguito il deploy in prima persona: serve un tuo account sulla piattaforma scelta. La app è pronta (rispetta `process.env.PORT`, ha `npm start`, `.env.example` come riferimento).

## Stack
- Backend: Node.js + Express
- AI: Claude API, tool use (function calling)
- Integrazione: Gmail API / Google Calendar API
- Frontend: pagina server-rendered in `server.js` (niente React — skipped, aggiungere se serve una UI più ricca)

## Milestones
- [x] Setup OAuth Gmail/Calendar + lettura dati base
- [x] Definire i tool (function calling) che l'agente può proporre: rispondi, schedula, ignora
- [x] UI di approvazione: l'agente propone, l'utente conferma prima che l'azione parta
- [ ] Loop agentic end-to-end funzionante su casi reali (serve scope di scrittura + credenziali Google reali)
- [x] README con spiegazione del prompt/architettura, deploy pubblico documentato
