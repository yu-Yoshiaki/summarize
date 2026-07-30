import process from "node:process";
import { buildPrompt } from "./core/build-prompt.js";
import { combineInput, prepareInput } from "./core/prepare-input.js";
import { renderOutput } from "./core/render-output.js";
import { DEFAULTS, VERSION } from "./core/types.js";
import { applyConfig, readConfigFile } from "./edge/load-config.js";
import { loadFiles, readStdin } from "./edge/load-input-sources.js";
import { parseCliArgs } from "./edge/parse-cli-args.js";
import { printHelp } from "./edge/print-help.js";
import { summarizeWithAgent } from "./edge/summarize-with-agent.js";
import { writeResult } from "./edge/write-result.js";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

export async function runSummarizeCli(argv: string[]): Promise<number> {
  const wantsHelpOrVersion = argv.includes("--help")
    || argv.includes("-h")
    || argv.includes("--version")
    || argv.includes("-v");

  let opts;
  try {
    const config = wantsHelpOrVersion ? null : await readConfigFile();
    const defaults = applyConfig(DEFAULTS, config);
    opts = parseCliArgs(argv, defaults);
  } catch (error) {
    process.stderr.write(`${getErrorMessage(error)}\n`);
    process.stderr.write("--help で使い方を確認してください。\n");
    return 1;
  }

  if (opts.help) {
    printHelp(process.stdout);
    return 0;
  }

  if (opts.version) {
    process.stdout.write(`${VERSION}\n`);
    return 0;
  }

  const stdinText = await readStdin();
  const fileText = opts.files.length > 0 ? await loadFiles(opts.files) : "";
  const argText = opts.text.join(" ");
  const combined = combineInput({ fileText, argText, stdinText });

  if (!combined.trim()) {
    printHelp(process.stdout);
    return 1;
  }

  const prepared = prepareInput(combined, opts.maxChars);
  if (prepared.wasTruncated) {
    process.stderr.write(`入力が長すぎるため先頭${opts.maxChars}文字に切り詰めます。\n`);
  }

  const prompt = buildPrompt(prepared.text, opts.to);
  const summary = await summarizeWithAgent({
    prompt,
    to: opts.to,
    model: opts.model
  });
  const rendered = renderOutput(summary, opts.format);
  await writeResult(rendered, opts.output);
  return 0;
}
