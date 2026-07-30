import { describe, expect, it } from "vitest";
import { parseParsedOptions, parseUserConfig } from "./schemas.js";

describe("parseUserConfig", () => {
  it("有効な設定を受け付ける", () => {
    const config = parseUserConfig({
      to: "ja",
      format: "text",
      maxChars: 1000
    });
    expect(config).toEqual({
      to: "ja",
      format: "text",
      maxChars: 1000
    });
  });

  it("未知キーを拒否する", () => {
    expect(() => parseUserConfig({
      to: "ja",
      unknown: "x"
    })).toThrowError();
  });
});

describe("parseParsedOptions", () => {
  it("有効なCLIオプションを受け付ける", () => {
    const options = parseParsedOptions({
      files: [],
      output: null,
      format: "json",
      model: null,
      to: "en",
      maxChars: 20000,
      help: false,
      version: false,
      text: ["hello"]
    });
    expect(options.format).toBe("json");
  });

  it("不正なformatを拒否する", () => {
    expect(() => parseParsedOptions({
      files: [],
      output: null,
      format: "xml",
      model: null,
      to: "en",
      maxChars: 20000,
      help: false,
      version: false,
      text: []
    })).toThrowError();
  });

  it("0以下のmaxCharsを拒否する", () => {
    expect(() => parseParsedOptions({
      files: [],
      output: null,
      format: "text",
      model: null,
      to: "ja",
      maxChars: 0,
      help: false,
      version: false,
      text: []
    })).toThrowError();
  });
});
