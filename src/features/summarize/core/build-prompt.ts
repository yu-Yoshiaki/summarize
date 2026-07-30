export function buildPrompt(input: string, toLang: string): string {
  const normalizedTo = String(toLang || "").toLowerCase();

  if (normalizedTo === "en" || normalizedTo === "english") {
    return `Summarize the following content in English.
Rules:
- Provide a short summary (3-5 sentences).
- Provide 3-5 bullet points of key facts.
- If the content includes multiple files, summarize across all of them.
- If information is missing, say so briefly.

Content:\n${input}`;
  }

  if (normalizedTo === "ja" || normalizedTo === "japanese" || normalizedTo === "jp") {
    return `以下の内容を日本語で要約してください。
ルール:
- 3〜5文の短い要約。
- 重要な事実を3〜5件の箇条書き。
- 複数ファイルが含まれる場合は全体を俯瞰して要約。
- 情報が不足している場合は簡潔に示す。

内容:\n${input}`;
  }

  return `Summarize the following content in ${toLang}.
Rules:
- Provide a short summary (3-5 sentences).
- Provide 3-5 bullet points of key facts.
- If the content includes multiple files, summarize across all of them.
- If information is missing, say so briefly.

Content:\n${input}`;
}
