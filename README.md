# Agente AI Email/Calendario

Bot che legge email/calendario e propone azioni (rispondere, schedulare), con approvazione umana prima di eseguire ogni azione. Progetto solo-autore per dimostrare uso agentic/tool-use di un LLM, non un semplice wrapper su chat.

## Stack
- Backend: Node.js + Express
- AI: Claude API, tool use (function calling)
- Integrazione: Gmail API / Google Calendar API
- Frontend: React (dashboard di approvazione azioni)

## Milestones
- [ ] Setup OAuth Gmail/Calendar + lettura dati base
- [ ] Definire i tool (function calling) che l'agente può proporre: rispondi, schedula, ignora
- [ ] UI di approvazione: l'agente propone, l'utente conferma prima che l'azione parta
- [ ] Loop agentic end-to-end funzionante su casi reali
- [ ] Deploy pubblico + link nel portfolio
