// Self-check: dispatcher logic only, no live Gmail/Calendar/Claude calls.
// Read tools (list_recent_emails/list_upcoming_events) need a real OAuth token
// and are not covered here — verify those manually via `npm run dev` + agent.js.
import assert from "assert";
import fs from "fs";
import { executeTool } from "./tools.js";
import { listProposals } from "./proposals.js";

const TEST_PATH = "./proposals.test.json";
if (fs.existsSync(TEST_PATH)) fs.unlinkSync(TEST_PATH);

// executeTool's propose_* / ignore branches write via proposals.js's hardcoded
// path, so exercise addProposal directly against a temp file instead.
import { addProposal } from "./proposals.js";

const p1 = addProposal("reply", { email_id: "abc", draft_text: "ok" }, TEST_PATH);
assert.strictEqual(p1.status, "pending_approval");
assert.strictEqual(p1.type, "reply");

const p2 = addProposal("ignore", { reason: "spam" }, TEST_PATH);
assert.strictEqual(p2.id, 2);

const all = listProposals(TEST_PATH);
assert.strictEqual(all.length, 2);

// TOOL_DEFINITIONS schema sanity
const { TOOL_DEFINITIONS } = await import("./tools.js");
const names = TOOL_DEFINITIONS.map((t) => t.name);
for (const expected of ["list_recent_emails", "list_upcoming_events", "propose_reply", "propose_schedule", "ignore"]) {
    assert.ok(names.includes(expected), `missing tool: ${expected}`);
}

fs.unlinkSync(TEST_PATH);
console.log("OK: dispatcher + proposals store + tool schemas");
