// Self-check: no real Google credentials needed — generateAuthUrl builds the URL
// locally, it doesn't call Google. Run: node test_auth.js
import assert from "assert";
import { createOAuthClient, getAuthUrl } from "./auth.js";

process.env.GOOGLE_CLIENT_ID ||= "dummy-client-id";
process.env.GOOGLE_CLIENT_SECRET ||= "dummy-secret";
process.env.GOOGLE_REDIRECT_URI ||= "http://localhost:3000/auth/google/callback";

const client = createOAuthClient();
const url = getAuthUrl(client);

assert.ok(url.startsWith("https://accounts.google.com"), "auth URL should point to Google");
assert.ok(url.includes("gmail.readonly"), "auth URL should request gmail.readonly scope");
assert.ok(url.includes("calendar.readonly"), "auth URL should request calendar.readonly scope");

console.log("OK:", url);
