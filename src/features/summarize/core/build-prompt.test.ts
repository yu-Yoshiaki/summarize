import { describe, expect, it } from "vitest";
import { buildPrompt } from "./build-prompt.js";

describe("buildPrompt", () => {
  it("英語指定なら英語テンプレートを返す", () => {
    const prompt = buildPrompt("hello", "en");
    expect(prompt).toContain("Summarize the following content in English.");
    expect(prompt).toContain("Content:\nhello");
  });

  it("日本語指定なら日本語テンプレートを返す", () => {
    const prompt = buildPrompt("こんにちは", "ja");
    expect(prompt).toContain("以下の内容を日本語で要約してください。");
    expect(prompt).toContain("内容:\nこんにちは");
  });

  it("その他言語なら動的テンプレートを返す", () => {
    const prompt = buildPrompt("text", "ko");
    expect(prompt).toContain("Summarize the following content in ko.");
    expect(prompt).toContain("Content:\ntext");
  });
});
