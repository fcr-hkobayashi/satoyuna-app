# 家計簿アプリ (satoyuna-app)

毎月の入金・支出を管理するシンプルな家計簿アプリです。Next.js (App Router) + TypeScript + Prisma (SQLite) + Tailwind CSS で構築しています。

## 主な機能

- ダッシュボード: 月ごとの収入・支出・収支サマリー、カテゴリ別支出の円グラフ、直近の取引
- 取引管理: 収入・支出の登録、編集、削除（月別フィルタ付き一覧）
- カテゴリ管理: 収入・支出カテゴリの追加、削除（使用中のカテゴリは削除不可）

## 技術スタック

- [Next.js](https://nextjs.org/) 16 (App Router, Turbopack)
- TypeScript
- [Prisma](https://www.prisma.io/) 6 + SQLite
- Tailwind CSS 4
- [Recharts](https://recharts.org/)（カテゴリ別支出グラフ）
- [Zod](https://zod.dev/)（APIリクエストのバリデーション）

## セットアップ

```bash
npm install
cp .env.example .env
npx prisma migrate deploy
npm run db:seed   # 初期カテゴリ（給与・食費など）を投入
npm run dev
```

[http://localhost:3000](http://localhost:3000) を開いてください。

## スクリプト

| コマンド | 説明 |
| --- | --- |
| `npm run dev` | 開発サーバーを起動 |
| `npm run build` | 本番ビルド |
| `npm run start` | 本番サーバーを起動 |
| `npm run lint` | ESLint を実行 |
| `npm run db:seed` | 初期カテゴリをDBに投入 |

## データモデル

- `Category`: カテゴリ（名前・種別（収入/支出）・色）
- `Transaction`: 取引（日付・金額・種別・メモ・カテゴリ）

スキーマは `prisma/schema.prisma` を参照してください。
