import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

export async function readStdin(): Promise<string> {
  if (process.stdin.isTTY) {
    return "";
  }
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function loadFiles(filePaths: string[]): Promise<string> {
  const parts: string[] = [];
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
