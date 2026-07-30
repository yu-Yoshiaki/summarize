import { query } from "@anthropic-ai/claude-agent-sdk";
import { buildSystemPrompt } from "../core/build-system-prompt.js";
import { extractTextFromMessage } from "../core/extract-text-from-message.js";

type SummarizeWithAgentInput = {
  prompt: string;
  to: string;
  model: string | null;
};

export async function summarizeWithAgent({
  prompt,
  to,
  model
}: SummarizeWithAgentInput): Promise<string> {
  const options: Record<string, unknown> = {
    allowedTools: [],
    tools: [],
    maxTurns: 1,
    permissionMode: "default",
    systemPrompt: buildSystemPrompt(to)
  };

  if (model) {
    options.model = model;
  }

  let output = "";
  for await (const message of query({ prompt, options })) {
    const text = extractTextFromMessage(message);
    if (text) {
      if (output && !output.endsWith("\n")) {
        output += "\n";
      }
      output += text;
    }
  }

  return output.trim() || "(要約の生成に失敗しました)";
}
