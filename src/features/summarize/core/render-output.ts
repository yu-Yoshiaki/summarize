import type { OutputFormat } from "./types.js";

export function renderOutput(summary: string, format: OutputFormat): string {
  if (format === "json") {
    return JSON.stringify({ summary }, null, 2);
  }
  return summary;
}
