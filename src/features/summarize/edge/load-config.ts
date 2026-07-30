import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { ZodError } from "zod";
import { parseUserConfig, toValidationErrorMessage, type UserConfig } from "../core/schemas.js";
import { CONFIG_FILE, type AppDefaults, type OutputFormat } from "../core/types.js";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

export async function readConfigFile(): Promise<UserConfig | null> {
  const configPath = path.resolve(process.cwd(), CONFIG_FILE);
  try {
    const raw = await fs.readFile(configPath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return parseUserConfig(parsed);
  } catch (error) {
    const errno = error as NodeJS.ErrnoException;
    if (errno.code === "ENOENT") {
      return null;
    }
    if (error instanceof ZodError) {
      throw new Error(toValidationErrorMessage(CONFIG_FILE, error));
    }
    if (error instanceof SyntaxError) {
      throw new Error(`${CONFIG_FILE} のJSONが不正です: ${error.message}`);
    }
    throw new Error(`${CONFIG_FILE} の読み込みに失敗しました: ${getErrorMessage(error)}`);
  }
}

export function applyConfig(defaults: AppDefaults, config: UserConfig | null): AppDefaults {
  if (!config) {
    return { ...defaults };
  }

  const next: AppDefaults = { ...defaults };
  if (config.format !== undefined) {
    next.format = config.format as OutputFormat;
  }
  if (config.model !== undefined) {
    next.model = config.model;
  }
  if (config.to !== undefined) {
    next.to = config.to;
  }
  if (config.maxChars !== undefined) {
    next.maxChars = config.maxChars;
  }
  if (config.output !== undefined) {
    next.output = config.output;
  }

  return next;
}
