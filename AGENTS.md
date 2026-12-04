# 実証方針

私はマークアップ経験１年４ヶ月、システム開発４ヶ月のフロントエンドエンジニアです。
自己学習のためのアプリケーションを開発するため、実装時は以下のことに注意してください。

・必要以上の抽象化や共通化を行わない
・修正を行う際はその根拠と理由を述べること

また、設計のスキルを身につけるため、役割分担を下記のとおりとする

| 開発タスク           | AIに任せる領域（徹底的に時短）                                                | 自分で実装・理解する領域                                                                         |
| -------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| UI・スタイリング     | Tailwind CSSのクラス生成、shadcn/uiなどのコンポーネント配置、レスポンシブ調整 | マークアップ経験を活かした「使いやすさ（UI/UX）の最終調整」とコンポーネント分割の基準            |
| TypeScriptの型定義   | APIレスポンスの複雑な型変換ユーティリティの提案                               | Propsやデータモデルのインターフェース設計（any を使わず自力で型を定義する）                      |
| 状態管理・非同期処理 | fetch やライブラリの基本的な書き方のサンプル提示                              | データの取得タイミング（Server / Client Componentsの使い分け）、ローディング・エラー時の画面制御 |
| DB・バックエンド連携 | PrismaなどのORMスキーマ記述の補助、ダミーデータ生成                           | テーブル間のリレーション設計、認証（ログイン状態）に応じたアクセス制御の仕組み                   |
| ドキュメント・テスト | READMEの構成案作成、単体テストのひな形生成                                    | 「なぜこの技術を選んだか」「工夫した点・苦労した点」の言語化                                     |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
