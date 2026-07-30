export type OutputFormat = "text" | "json";

export type AppDefaults = {
  format: OutputFormat;
  model: string | null;
  to: string;
  maxChars: number;
  output: string | null;
};

export type ParsedOptions = AppDefaults & {
  files: string[];
  help: boolean;
  version: boolean;
  text: string[];
};

export const VERSION = "0.1.0";
export const CONFIG_FILE = "config.json";

export const DEFAULTS: AppDefaults = {
  format: "text",
  model: null,
  to: "ja",
  maxChars: 20000,
  output: null
};
