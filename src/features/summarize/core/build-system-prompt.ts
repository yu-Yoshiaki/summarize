export function buildSystemPrompt(toLang: string): string {
  const normalizedTo = String(toLang || "").toLowerCase();
  if (normalizedTo === "en" || normalizedTo === "english") {
    return "You are a concise summarizer.";
  }
  if (normalizedTo === "ja" || normalizedTo === "japanese" || normalizedTo === "jp") {
    return "あなたは簡潔な要約アシスタントです。";
  }
  return `You are a concise summarizer. Respond in ${toLang}.`;
}
