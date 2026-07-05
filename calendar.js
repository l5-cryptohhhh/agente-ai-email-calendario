import { google } from "googleapis";

export async function listUpcomingEvents(auth, maxResults = 10) {
    const calendar = google.calendar({ version: "v3", auth });
    const { data } = await calendar.events.list({
        calendarId: "primary",
        timeMin: new Date().toISOString(),
        maxResults,
        singleEvents: true,
        orderBy: "startTime",
    });
    return (data.items || []).map((e) => ({
        id: e.id,
        summary: e.summary || "(senza titolo)",
        start: e.start?.dateTime || e.start?.date,
        end: e.end?.dateTime || e.end?.date,
    }));
}
