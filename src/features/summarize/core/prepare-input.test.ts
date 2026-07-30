import { describe, expect, it } from "vitest";
import { combineInput, prepareInput } from "./prepare-input.js";

describe("combineInput", () => {
  it("file, arg, stdin の順で結合する", () => {
    const result = combineInput({
      fileText: "file",
      argText: "arg",
      stdinText: "stdin"
    });
    expect(result).toBe("file\n\narg\n\nstdin");
  });

  it("空文字は除外して結合する", () => {
    const result = combineInput({
      fileText: "",
      argText: "arg",
      stdinText: ""
    });
    expect(result).toBe("arg");
  });
});

describe("prepareInput", () => {
  it("上限超過時に切り詰める", () => {
    const result = prepareInput("abcdef", 3);
    expect(result).toEqual({ text: "abc", wasTruncated: true });
  });

  it("上限内ならそのまま返す", () => {
    const result = prepareInput("abc", 3);
    expect(result).toEqual({ text: "abc", wasTruncated: false });
  });
});
