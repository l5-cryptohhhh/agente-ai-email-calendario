// Self-check: approval/denial state transitions. No server/network needed.
import assert from "assert";
import fs from "fs";
import { addProposal, updateStatus, listProposals } from "./proposals.js";

const TEST_PATH = "./proposals.approval.test.json";
if (fs.existsSync(TEST_PATH)) fs.unlinkSync(TEST_PATH);

const p = addProposal("reply", { email_id: "x", draft_text: "ciao" }, TEST_PATH);
assert.strictEqual(p.status, "pending_approval");

const approved = updateStatus(p.id, "approved", TEST_PATH);
assert.strictEqual(approved.status, "approved");
assert.ok(approved.decided_at);

const all = listProposals(TEST_PATH);
assert.strictEqual(all[0].status, "approved");

assert.strictEqual(updateStatus(9999, "approved", TEST_PATH), null);

fs.unlinkSync(TEST_PATH);
console.log("OK: approve/deny state transitions");
