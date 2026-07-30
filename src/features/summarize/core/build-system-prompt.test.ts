import { describe, expect, it } from "vitest";
import { buildSystemPrompt } from "./build-system-prompt.js";

describe("buildSystemPrompt", () => {
  it("英語指定で英語プロンプトを返す", () => {
    expect(buildSystemPrompt("en")).toBe("You are a concise summarizer.");
  });

  it("日本語指定で日本語プロンプトを返す", () => {
    expect(buildSystemPrompt("ja")).toBe("あなたは簡潔な要約アシスタントです。");
  });

  it("その他言語で言語指定付きプロンプトを返す", () => {
    expect(buildSystemPrompt("ko")).toBe("You are a concise summarizer. Respond in ko.");
  });
});
