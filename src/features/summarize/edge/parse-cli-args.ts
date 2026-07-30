import { ZodError } from "zod";
import { parseParsedOptions, toValidationErrorMessage } from "../core/schemas.js";
import type { AppDefaults, OutputFormat, ParsedOptions } from "../core/types.js";

export function parseCliArgs(argv: string[], defaults: Partial<AppDefaults> = {}): ParsedOptions {
  const opts: ParsedOptions = {
    files: [],
    output: defaults.output ?? null,
    format: defaults.format ?? "text",
    model: defaults.model ?? null,
    to: defaults.to ?? "ja",
    maxChars: typeof defaults.maxChars === "number" && Number.isFinite(defaults.maxChars)
      ? defaults.maxChars
      : 20000,
    help: false,
    version: false,
    text: []
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--version" || arg === "-v") {
      opts.version = true;
    } else if (arg === "-f" || arg === "--file") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error("--file にはパスが必要です");
      }
      opts.files.push(value);
      i += 1;
    } else if (arg === "-o" || arg === "--output") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error("--output にはパスが必要です");
      }
      opts.output = value;
      i += 1;
    } else if (arg === "--format") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error("--format には値が必要です");
      }
      opts.format = value as OutputFormat;
      i += 1;
    } else if (arg === "--model") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error("--model には値が必要です");
      }
      opts.model = value;
      i += 1;
    } else if (arg === "--to") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error("--to には値が必要です");
      }
      opts.to = value;
      i += 1;
    } else if (arg === "--max-chars") {
      const value = argv[i + 1];
      if (!value || Number.isNaN(Number(value))) {
        throw new Error("--max-chars には数値が必要です");
      }
      opts.maxChars = Number(value);
      i += 1;
    } else if (arg.startsWith("-")) {
      throw new Error(`不明なオプション: ${arg}`);
    } else {
      opts.text.push(arg);
    }
  }

  try {
    return parseParsedOptions(opts);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new Error(toValidationErrorMessage("CLIオプション", error));
    }
    throw error;
  }
}
