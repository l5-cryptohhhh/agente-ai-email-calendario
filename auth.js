import { google } from "googleapis";
import fs from "fs";

const TOKEN_PATH = "./token.json";

// ponytail: read-only scopes for now, write/action scopes come with the approval-UI milestone
const SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/calendar.readonly",
];

export function createOAuthClient() {
    return new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI
    );
}

export function getAuthUrl(client) {
    return client.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: SCOPES,
    });
}

export async function exchangeCode(client, code) {
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
    return tokens;
}

export function loadSavedTokens(client) {
    if (!fs.existsSync(TOKEN_PATH)) return false;
    client.setCredentials(JSON.parse(fs.readFileSync(TOKEN_PATH, "utf-8")));
    return true;
}
