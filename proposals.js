import fs from "fs";

const PROPOSALS_PATH = "./proposals.json";

function readAll(path = PROPOSALS_PATH) {
    if (!fs.existsSync(path)) return [];
    return JSON.parse(fs.readFileSync(path, "utf-8"));
}

// ponytail: flat JSON file, one process at a time. Swap for a real store if concurrent writers show up.
export function addProposal(type, payload, path = PROPOSALS_PATH) {
    const all = readAll(path);
    const proposal = {
        id: all.length + 1,
        type,
        payload,
        status: "pending_approval",
        created_at: new Date().toISOString(),
    };
    all.push(proposal);
    fs.writeFileSync(path, JSON.stringify(all, null, 2));
    return proposal;
}

export function listProposals(path = PROPOSALS_PATH) {
    return readAll(path);
}

export function updateStatus(id, status, path = PROPOSALS_PATH) {
    const all = readAll(path);
    const proposal = all.find((p) => p.id === Number(id));
    if (!proposal) return null;
    proposal.status = status;
    proposal.decided_at = new Date().toISOString();
    fs.writeFileSync(path, JSON.stringify(all, null, 2));
    return proposal;
}
