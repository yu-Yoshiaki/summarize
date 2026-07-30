import type { Writable } from "node:stream";
import { CONFIG_FILE } from "../core/types.js";

export function printHelp(output: Writable): void {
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
  output.write(text);
}
