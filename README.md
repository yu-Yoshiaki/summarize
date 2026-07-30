# summarize-cli

入力されたテキストやファイルを Claude Agent SDK (Claude Code SDK) で要約する CLI です。

## 必要要件
- Node.js 18 以上
- Claude Code / Claude Agent SDK が動作する環境（API キー等は公式手順に従って設定）

## セットアップ
```bash
npm install
npm link
```

## 開発コマンド
```bash
npm run build
npm test
```

## 使い方
```bash
summarize "この文章を要約して"

summarize -f README.md

cat report.txt | summarize
```

## オプション
- `-f, --file <path>`: 要約するファイル（複数指定可）
- `-o, --output <path>`: 出力先ファイル
- `--format <text|json>`: 出力形式（既定: text）
- `--model <name>`: 使用するモデル名
- `--to <code>`: 出力言語（既定: ja、例: en, ja, ko, zh）
- `--max-chars <n>`: 入力の最大文字数（既定: 20000）

## 設定ファイル (config.json)
カレントディレクトリの `config.json` を読み込み、オプションの既定値に反映します。

例:
```json
{
  "to": "ko",
  "model": "claude-3-5-sonnet-20241022",
  "format": "text",
  "maxChars": 20000,
  "output": "summary.txt"
}
```

対応キー:
- `to`, `model`, `format`, `maxChars`, `output`

## メモ
- 複数ファイルを渡した場合は、全体を俯瞰した要約を返します。
- 入力が長すぎる場合は先頭から切り詰めます。
