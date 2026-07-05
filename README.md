# Agente AI Email/Calendario

Bot che legge email/calendario e propone azioni (rispondere, schedulare), con approvazione umana prima di eseguire ogni azione. Progetto solo-autore per dimostrare uso agentic/tool-use di un LLM, non un semplice wrapper su chat.

## Stack
- Backend: Node.js + Express
- AI: Claude API, tool use (function calling)
- Integrazione: Gmail API / Google Calendar API
- Frontend: pagina server-rendered in `server.js` (niente React — skipped, aggiungere se serve una UI più ricca)

## Uso
1. `npm run dev` — avvia il server, collega l'account Google (`/auth/google`).
2. `npm run agent "istruzione"` — fa girare il loop agentico, scrive proposte in `proposals.json`.
3. Apri `http://localhost:3000/proposals` — approva o rifiuta ogni proposta.

## Milestones
- [x] Setup OAuth Gmail/Calendar + lettura dati base
- [x] Definire i tool (function calling) che l'agente può proporre: rispondi, schedula, ignora
- [x] UI di approvazione: l'agente propone, l'utente conferma prima che l'azione parta
- [ ] Loop agentic end-to-end funzionante su casi reali (serve scope di scrittura + credenziali Google reali)
- [ ] Deploy pubblico + link nel portfolio
