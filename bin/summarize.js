#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { query } from "@anthropic-ai/claude-agent-sdk";

const VERSION = "0.1.0";
const CONFIG_FILE = "config.json";
const DEFAULTS = {
  format: "text",
  model: null,
  to: "ja",
  maxChars: 20000,
  output: null
};

function printHelp() {
  const text = `
使い方:
  summarize [options] [text]

入力:
  - 直接テキストを渡す
  - -f/--file でファイルを指定
  - 標準入力 (パイプ)

オプション:
  -f, --file <path>       要約するファイル (複数指定可)
  -o, --output <path>     出力先ファイル
  --format <text|json>    出力形式 (既定: text)
  --model <name>          使用するモデル名
  --to <code>             出力言語 (既定: ja)
  --max-chars <n>         入力の最大文字数 (既定: 20000)
  --help                  ヘルプを表示
  --version               バージョンを表示

設定:
  - カレントディレクトリの ${CONFIG_FILE} を読み込み、オプションの既定値に反映します

例:
  summarize "この文章を要約して"
  summarize -f README.md
  cat report.txt | summarize
`;
  process.stdout.write(text);
}

function parseArgs(argv, defaults = {}) {
  const opts = {
    files: [],
    output: defaults.output ?? null,
    format: defaults.format ?? "text",
    model: defaults.model ?? null,
    to: defaults.to ?? "ja",
    maxChars: Number.isFinite(defaults.maxChars) ? defaults.maxChars : 20000,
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
      opts.format = value;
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

  return opts;
}

async function readConfigFile() {
  const configPath = path.resolve(process.cwd(), CONFIG_FILE);
  try {
    const raw = await fs.readFile(configPath, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error(`${CONFIG_FILE} はオブジェクト(JSON)である必要があります`);
    }
    return parsed;
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return null;
    }
    throw new Error(`${CONFIG_FILE} の読み込みに失敗しました: ${error.message}`);
  }
}

function applyConfig(defaults, config) {
  if (!config) {
    return { ...defaults };
  }

  const next = { ...defaults };
  const allowed = new Set(["format", "model", "to", "maxChars", "output"]);

  for (const [key, value] of Object.entries(config)) {
    if (!allowed.has(key)) {
      continue;
    }
    if (key === "maxChars") {
      if (typeof value !== "number" || Number.isNaN(value)) {
        throw new Error(`${CONFIG_FILE} の maxChars は数値で指定してください`);
      }
      next.maxChars = value;
      continue;
    }
    if (key === "model" || key === "output") {
      if (value === null) {
        next[key] = null;
        continue;
      }
      if (typeof value !== "string") {
        throw new Error(`${CONFIG_FILE} の ${key} は文字列で指定してください`);
      }
      next[key] = value;
      continue;
    }
    if (key === "format" || key === "to") {
      if (typeof value !== "string") {
        throw new Error(`${CONFIG_FILE} の ${key} は文字列で指定してください`);
      }
      next[key] = value;
    }
  }

  return next;
}

async function readStdin() {
  if (process.stdin.isTTY) {
    return "";
  }
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function loadFiles(filePaths) {
  const parts = [];
  for (const filePath of filePaths) {
    const resolved = path.resolve(process.cwd(), filePath);
    const stat = await fs.stat(resolved);
    if (stat.isDirectory()) {
      throw new Error(`ディレクトリは指定できません: ${filePath}`);
    }
    const content = await fs.readFile(resolved, "utf8");
    parts.push(`### File: ${filePath}\n${content}`);
  }
  return parts.join("\n\n");
}

function buildPrompt(input, toLang) {
  const normalizedTo = String(toLang || "").toLowerCase();

  if (normalizedTo === "en" || normalizedTo === "english") {
    return `Summarize the following content in English.
Rules:
- Provide a short summary (3-5 sentences).
- Provide 3-5 bullet points of key facts.
- If the content includes multiple files, summarize across all of them.
- If information is missing, say so briefly.

Content:\n${input}`;
  }

  if (normalizedTo === "ja" || normalizedTo === "japanese" || normalizedTo === "jp") {
    return `以下の内容を日本語で要約してください。
ルール:
- 3〜5文の短い要約。
- 重要な事実を3〜5件の箇条書き。
- 複数ファイルが含まれる場合は全体を俯瞰して要約。
- 情報が不足している場合は簡潔に示す。

内容:\n${input}`;
  }

  return `Summarize the following content in ${toLang}.
Rules:
- Provide a short summary (3-5 sentences).
- Provide 3-5 bullet points of key facts.
- If the content includes multiple files, summarize across all of them.
- If information is missing, say so briefly.

Content:\n${input}`;
}

function extractTextFromMessage(message) {
  const candidates = [];
  if (message && Array.isArray(message.content)) {
    candidates.push(message.content);
  }
  if (message && message.message && Array.isArray(message.message.content)) {
    candidates.push(message.message.content);
  }
  if (message && message.message && message.message.message && Array.isArray(message.message.message.content)) {
    candidates.push(message.message.message.content);
  }

  let text = "";
  for (const content of candidates) {
    for (const block of content) {
      if (typeof block === "string") {
        text += block;
      } else if (block && typeof block.text === "string") {
        text += block.text;
      } else if (block && block.type === "text" && typeof block.text === "string") {
        text += block.text;
      }
    }
  }

  if (!text && typeof message?.text === "string") {
    text = message.text;
  }

  return text;
}

async function run() {
  const argv = process.argv.slice(2);
  const wantsHelpOrVersion = argv.includes("--help")
    || argv.includes("-h")
    || argv.includes("--version")
    || argv.includes("-v");

  let opts;
  try {
    const config = wantsHelpOrVersion ? null : await readConfigFile();
    const defaults = applyConfig(DEFAULTS, config);
    opts = parseArgs(argv, defaults);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.stderr.write("--help で使い方を確認してください。\n");
    process.exitCode = 1;
    return;
  }

  if (opts.help) {
    printHelp();
    return;
  }

  if (opts.version) {
    process.stdout.write(`${VERSION}\n`);
    return;
  }

  const stdinText = await readStdin();
  const fileText = opts.files.length > 0 ? await loadFiles(opts.files) : "";
  const argText = opts.text.join(" ");
  const combined = [fileText, argText, stdinText].filter(Boolean).join("\n\n");

  if (!combined.trim()) {
    printHelp();
    process.exitCode = 1;
    return;
  }

  let input = combined;
  if (input.length > opts.maxChars) {
    process.stderr.write(`入力が長すぎるため先頭${opts.maxChars}文字に切り詰めます。\n`);
    input = input.slice(0, opts.maxChars);
  }

  const prompt = buildPrompt(input, opts.to);
  const normalizedTo = String(opts.to || "").toLowerCase();

  const options = {
    allowedTools: [],
    tools: [],
    maxTurns: 1,
    permissionMode: "default",
    systemPrompt:
      normalizedTo === "en" || normalizedTo === "english"
        ? "You are a concise summarizer."
        : normalizedTo === "ja" || normalizedTo === "japanese" || normalizedTo === "jp"
          ? "あなたは簡潔な要約アシスタントです。"
          : `You are a concise summarizer. Respond in ${opts.to}.`
  };

  if (opts.model) {
    options.model = opts.model;
  }

  let output = "";
  for await (const message of query({ prompt, options })) {
    const text = extractTextFromMessage(message);
    if (text) {
      if (output && !output.endsWith("\n")) {
        output += "\n";
      }
      output += text;
    }
  }

  const finalText = output.trim() || "(要約の生成に失敗しました)";
  const rendered = opts.format === "json"
    ? JSON.stringify({ summary: finalText }, null, 2)
    : finalText;

  if (opts.output) {
    await fs.writeFile(opts.output, `${rendered}\n`, "utf8");
  } else {
    process.stdout.write(`${rendered}\n`);
  }
}

run().catch((error) => {
  process.stderr.write(`${error?.message || error}\n`);
  process.exitCode = 1;
});
