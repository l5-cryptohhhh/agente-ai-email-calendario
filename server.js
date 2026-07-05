import "dotenv/config";
import express from "express";
import { createOAuthClient, getAuthUrl, exchangeCode, loadSavedTokens } from "./auth.js";

const app = express();
const oauthClient = createOAuthClient();
const hasToken = loadSavedTokens(oauthClient);

app.get("/", (req, res) => {
    res.send(hasToken || loadSavedTokens(oauthClient)
        ? "Connesso a Google. Token salvato in token.json."
        : `Non connesso. <a href="/auth/google">Collega account Google</a>`);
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
