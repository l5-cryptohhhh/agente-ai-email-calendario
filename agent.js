import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { createOAuthClient, loadSavedTokens } from "./auth.js";
import { TOOL_DEFINITIONS, executeTool } from "./tools.js";
import { listProposals } from "./proposals.js";

const oauthClient = createOAuthClient();
if (!loadSavedTokens(oauthClient)) {
    console.error("Non autenticato con Google. Avvia `npm run dev` e collega l'account prima.");
    process.exit(1);
}

const client = new Anthropic();
const instruction = process.argv.slice(2).join(" ") || "Controlla le mie email e il calendario di oggi e proponi cosa fare.";

const messages = [{ role: "user", content: instruction }];

while (true) {
    const response = await client.messages.create({
        model: "claude-opus-4-8",
        max_tokens: 4096,
        tools: TOOL_DEFINITIONS,
        messages,
    });

    messages.push({ role: "assistant", content: response.content });

    const toolUses = response.content.filter((b) => b.type === "tool_use");
    if (toolUses.length === 0) {
        const text = response.content.find((b) => b.type === "text");
        if (text) console.log(text.text);
        break;
    }

    const toolResults = [];
    for (const tool of toolUses) {
        try {
            const result = await executeTool(tool.name, tool.input, { auth: oauthClient });
            toolResults.push({ type: "tool_result", tool_use_id: tool.id, content: JSON.stringify(result) });
        } catch (err) {
            toolResults.push({ type: "tool_result", tool_use_id: tool.id, content: err.message, is_error: true });
        }
    }
    messages.push({ role: "user", content: toolResults });
}

const pending = listProposals().filter((p) => p.status === "pending_approval");
console.log(`\n${pending.length} proposte in attesa di approvazione (vedi proposals.json).`);
