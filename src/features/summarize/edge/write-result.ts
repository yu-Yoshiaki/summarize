import fs from "node:fs/promises";
import process from "node:process";

export async function writeResult(rendered: string, outputPath: string | null): Promise<void> {
  if (outputPath) {
    await fs.writeFile(outputPath, `${rendered}\n`, "utf8");
    return;
  }
  process.stdout.write(`${rendered}\n`);
}
