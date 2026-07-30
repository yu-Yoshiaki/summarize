# summarize-cli 実装設計（knowledge準拠）

## 目的
- 既存CLI実装を、共通知見に沿った保守しやすい構成へ移行する。
- 実装時の判断を固定し、最小差分で段階的に移行する。

## 参照した知見
- `~/.codex/knowledge/rules/coding-principles.md`
- `~/.codex/knowledge/rules/javascript-typescript-policy.md`
- `~/.codex/knowledge/stack/typescript-node.md`
- `~/.codex/knowledge/rules/small-scale-modular-architecture.md`
- `~/.codex/knowledge/operations/agent-workflow.md`

## 現状とギャップ
- 現状は `bin/summarize.js` 1ファイル集中で、責務境界が不明確。
- バックエンド実装が JavaScript のため、言語選定ルールに未準拠。
- `--format` 等の値域検証が弱く、不正値が後段まで到達しうる。
- `config.json` の未知キーを暗黙無視しており、fail-fast方針と相性が悪い。

## 設計方針
- KISSを維持し、初期は2層（`core` / `edge`）で構成する。
- `core` は純粋ロジックのみ（Node API / SDK呼び出し禁止）。
- `edge` はCLI I/O、FS、Claude SDK接続など外部依存を担当。
- 入出力の検証は `Zod` で統一する。
- TypeScript導入時に `Vitest` を同時導入し、コアロジックを先にテスト可能にする。

## 目標ディレクトリ構成（最小）
```txt
src/
  features/
    summarize/
      core/
        schemas.ts
        build-prompt.ts
        collect-input.ts
        render-output.ts
      edge/
        parse-cli-args.ts
        load-config.ts
        read-stdin.ts
        load-files.ts
        claude-agent-client.ts
      index.ts
      summarize.test.ts
bin/
  summarize.ts
```

## 責務定義
- `core/schemas.ts`
  - `format`, `to`, `maxChars` 等の値域定義（Zod）。
  - 設定とCLIオプションの正規化ルールを定義。
- `core/build-prompt.ts`
  - 言語別プロンプト生成。外部依存を持たない。
- `core/collect-input.ts`
  - ファイル本文・引数テキスト・stdin文字列の統合順序を定義。
- `core/render-output.ts`
  - `text/json` への整形を責務化。
- `edge/*`
  - `process.argv` / `process.stdin` / `fs` / Claude SDK への接続のみ。
- `index.ts`
  - 公開境界。CLIエントリから呼ぶ単一路線を提供。

## フェーズ計画
1. 基盤移行
   - TypeScript化（`tsconfig.json`、build/test scripts）。
   - `Vitest` 導入と最小テスト追加。
2. ロジック分割
   - 既存1ファイルを `core` / `edge` に分割。
   - 既存挙動を維持しつつ責務を明確化。
3. 検証強化
   - Zodで引数・configをfail-fast検証。
   - 不正状態のメッセージを統一。
4. 運用整備
   - README更新、検証手順固定（`test`, `build`, `lint`）。
   - 必要に応じて Sentry のCLI例外通知を追加。

## 受け入れ基準
- バックエンド実装が TypeScript 化されている。
- コアロジックの単体テストが `Vitest` で実行できる。
- `core` に外部依存（FS, process, SDK）が混入していない。
- 不正入力が早期に失敗し、失敗理由が明示される。
- 公開境界（`index.ts`）から主要フローを追跡できる。

## 非目標（この設計で扱わない）
- APIサーバー化（`hono`）は対象外。現時点ではCLI専用を維持。
- 先回り抽象化（未確定プロバイダ向けinterfaceの先行導入）は行わない。
