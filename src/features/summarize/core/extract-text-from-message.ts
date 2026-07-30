type TextBlock = string | { text?: unknown } | null | undefined;

type MessageNode = {
  content?: TextBlock[];
  message?: MessageNode;
  text?: unknown;
};

function asNode(value: unknown): MessageNode | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  return value as MessageNode;
}

export function extractTextFromMessage(message: unknown): string {
  const root = asNode(message);
  const candidates: TextBlock[][] = [];
  if (Array.isArray(root?.content)) {
    candidates.push(root.content);
  }
  if (Array.isArray(root?.message?.content)) {
    candidates.push(root.message.content);
  }
  if (Array.isArray(root?.message?.message?.content)) {
    candidates.push(root.message.message.content);
  }

  let text = "";
  for (const content of candidates) {
    for (const block of content) {
      if (typeof block === "string") {
        text += block;
        continue;
      }
      if (block && typeof block.text === "string") {
        text += block.text;
      }
    }
  }

  if (!text && typeof root?.text === "string") {
    text = root.text;
  }
  return text;
}
