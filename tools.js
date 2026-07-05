import { listRecentEmails } from "./gmail.js";
import { listUpcomingEvents } from "./calendar.js";
import { addProposal } from "./proposals.js";

export const TOOL_DEFINITIONS = [
    {
        name: "list_recent_emails",
        description: "Legge le email recenti dalla inbox (sola lettura). Usa questo per capire cosa serve gestire.",
        input_schema: {
            type: "object",
            properties: {
                max_results: { type: "integer", description: "Numero massimo di email da leggere (default 10)" },
            },
        },
    },
    {
        name: "list_upcoming_events",
        description: "Legge gli eventi futuri dal calendario (sola lettura).",
        input_schema: {
            type: "object",
            properties: {
                max_results: { type: "integer", description: "Numero massimo di eventi da leggere (default 10)" },
            },
        },
    },
    {
        name: "propose_reply",
        description:
            "Propone una bozza di risposta a una email. NON invia nulla — l'azione resta in attesa di approvazione umana.",
        input_schema: {
            type: "object",
            properties: {
                email_id: { type: "string", description: "ID della email a cui rispondere" },
                draft_text: { type: "string", description: "Testo della bozza di risposta proposta" },
            },
            required: ["email_id", "draft_text"],
        },
    },
    {
        name: "propose_schedule",
        description:
            "Propone la creazione di un evento in calendario. NON crea nulla — l'azione resta in attesa di approvazione umana.",
        input_schema: {
            type: "object",
            properties: {
                summary: { type: "string", description: "Titolo dell'evento" },
                start: { type: "string", description: "Data/ora inizio, ISO 8601" },
                end: { type: "string", description: "Data/ora fine, ISO 8601" },
                attendees: { type: "array", items: { type: "string" }, description: "Email dei partecipanti" },
            },
            required: ["summary", "start", "end"],
        },
    },
    {
        name: "ignore",
        description: "Segnala che per l'elemento analizzato non serve nessuna azione.",
        input_schema: {
            type: "object",
            properties: {
                reason: { type: "string", description: "Perché non serve azione" },
            },
            required: ["reason"],
        },
    },
];

export async function executeTool(name, input, { auth }) {
    switch (name) {
        case "list_recent_emails":
            return await listRecentEmails(auth, input.max_results || 10);
        case "list_upcoming_events":
            return await listUpcomingEvents(auth, input.max_results || 10);
        case "propose_reply":
            return addProposal("reply", input);
        case "propose_schedule":
            return addProposal("schedule", input);
        case "ignore":
            return addProposal("ignore", input);
        default:
            throw new Error(`Tool sconosciuto: ${name}`);
    }
}
