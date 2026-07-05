import { google } from "googleapis";

export async function listRecentEmails(auth, maxResults = 10) {
    const gmail = google.gmail({ version: "v1", auth });
    const { data } = await gmail.users.messages.list({ userId: "me", maxResults });
    const messages = data.messages || [];

    const details = await Promise.all(
        messages.map(async ({ id }) => {
            const { data: msg } = await gmail.users.messages.get({
                userId: "me",
                id,
                format: "metadata",
                metadataHeaders: ["From", "Subject"],
            });
            const headers = Object.fromEntries(
                msg.payload.headers.map((h) => [h.name, h.value])
            );
            return {
                id,
                from: headers.From || "",
                subject: headers.Subject || "",
                snippet: msg.snippet || "",
            };
        })
    );
    return details;
}
