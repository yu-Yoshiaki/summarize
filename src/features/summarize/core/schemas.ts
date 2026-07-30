import { ZodError, z } from "zod";
import type { ParsedOptions } from "./types.js";

const nonEmptyStringSchema = z.string().min(1);
const positiveIntSchema = z.number().int().positive();
const outputFormatSchema = z.enum(["text", "json"]);

export const userConfigSchema = z.object({
  format: outputFormatSchema.optional(),
  model: nonEmptyStringSchema.nullable().optional(),
  to: nonEmptyStringSchema.optional(),
  maxChars: positiveIntSchema.optional(),
  output: nonEmptyStringSchema.nullable().optional()
}).strict();

export type UserConfig = z.infer<typeof userConfigSchema>;

export const parsedOptionsSchema = z.object({
  files: z.array(nonEmptyStringSchema),
  output: nonEmptyStringSchema.nullable(),
  format: outputFormatSchema,
  model: nonEmptyStringSchema.nullable(),
  to: nonEmptyStringSchema,
  maxChars: positiveIntSchema,
  help: z.boolean(),
  version: z.boolean(),
  text: z.array(z.string())
}).strict();

function formatIssuePath(path: (string | number)[]): string {
  if (path.length === 0) {
    return "value";
  }
  return path.join(".");
}

export function toValidationErrorMessage(source: string, error: ZodError): string {
  const first = error.issues[0];
  if (!first) {
    return `${source} の検証に失敗しました`;
  }
  return `${source} の検証に失敗しました: ${formatIssuePath(first.path)} ${first.message}`;
}

export function parseUserConfig(raw: unknown): UserConfig {
  return userConfigSchema.parse(raw);
}

export function parseParsedOptions(raw: unknown): ParsedOptions {
  return parsedOptionsSchema.parse(raw);
}
