import "dotenv/config";
import express from "express";
import { createOAuthClient, getAuthUrl, exchangeCode, loadSavedTokens } from "./auth.js";
import { listProposals, updateStatus } from "./proposals.js";

const app = express();
app.use(express.urlencoded({ extended: false }));
const oauthClient = createOAuthClient();
const hasToken = loadSavedTokens(oauthClient);

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
}

app.get("/", (req, res) => {
    res.send(hasToken || loadSavedTokens(oauthClient)
        ? `Connesso a Google. Token salvato in token.json. <a href="/proposals">Vedi proposte</a>`
        : `Non connesso. <a href="/auth/google">Collega account Google</a>`);
});

app.get("/proposals", (req, res) => {
    const proposals = listProposals();
    const rows = proposals.map((p) => `
        <tr>
            <td>${p.id}</td>
            <td>${escapeHtml(p.type)}</td>
            <td><pre>${escapeHtml(JSON.stringify(p.payload, null, 2))}</pre></td>
            <td>${escapeHtml(p.status)}</td>
            <td>
                ${p.status === "pending_approval" ? `
                    <form method="POST" action="/proposals/${p.id}/approve" style="display:inline"><button>Approva</button></form>
                    <form method="POST" action="/proposals/${p.id}/deny" style="display:inline"><button>Rifiuta</button></form>
                ` : ""}
            </td>
        </tr>`).join("");
    res.send(`
        <h1>Proposte agente</h1>
        <table border="1" cellpadding="6">
            <tr><th>ID</th><th>Tipo</th><th>Dettaglio</th><th>Stato</th><th>Azione</th></tr>
            ${rows || "<tr><td colspan=5>Nessuna proposta ancora.</td></tr>"}
        </table>`);
});

app.post("/proposals/:id/approve", (req, res) => {
    updateStatus(req.params.id, "approved");
    res.redirect("/proposals");
});

app.post("/proposals/:id/deny", (req, res) => {
    updateStatus(req.params.id, "denied");
    res.redirect("/proposals");
});

app.get("/auth/google", (req, res) => {
    res.redirect(getAuthUrl(oauthClient));
});

app.get("/auth/google/callback", async (req, res) => {
    const { code, error } = req.query;
    if (error) return res.status(400).send(`Autorizzazione negata: ${error}`);
    try {
        await exchangeCode(oauthClient, code);
        res.send("Autenticato. Token salvato in token.json. Puoi chiudere questa pagina.");
    } catch (err) {
        res.status(500).send(`Errore scambio token: ${err.message}`);
    }
});

const port = process.env.PORT || 3000;
if (process.env.NODE_ENV !== "test") {
    app.listen(port, () => console.log(`Server su http://localhost:${port}`));
}

export default app;
