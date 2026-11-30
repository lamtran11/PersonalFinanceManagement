# 家計簿アプリ（Personal Finance Management）

収入・支出をカテゴリ別に記録・管理し、月ごとの状況を確認できるWebアプリケーションです。
React・Spring Boot・PostgreSQL を使い、設計・実装から Azure へのデプロイまでを個人で行っています。

---

## デモ

> ⚠️ **デモ版についての注意**
> - 認証機能はまだ実装していないため、どなたでもデータの追加・編集・削除ができます。
> - 登録されているデータはすべてサンプルデータです。個人情報は入力しないでください。
> - 本格的な認証機能（JWT）は今後のバージョンで対応予定です。

---

## 開発の目的

- 日々の収入・支出をカテゴリ別に把握できるようにすること
- 実務では BrSE として調整業務が中心だったため、**フロントエンドからバックエンド、DB、クラウドへのデプロイまで一貫して自分で設計・実装する経験**を積むこと

---

## 使用技術

| 分類 | 技術 |
|---|---|
| フロントエンド | React, Vite, React Router, CSS |
| バックエンド | Java 21, Spring Boot（Web / Data JPA / Security） |
| データベース | PostgreSQL |
| インフラ | Azure（Static Web Apps / App Service / Database for PostgreSQL） |
| 開発ツール | IntelliJ IDEA, VS Code, Postman, Git / GitHub |

---

## 主な機能

| 機能 | 内容 | 状況 |
|---|---|---|
| 取引管理 | 収入・支出の登録・編集・削除 | ✅ |
| 絞り込み・ページネーション | 種別などによる絞り込み、ページ単位での一覧表示 | ✅ |
| 概要（Overview） | 収入・支出の集計表示 | ✅ |
| カテゴリ管理 | カテゴリの追加・編集・削除（種別ごとの重複禁止、使用中カテゴリの削除防止） | ✅ |
| 月次予算 | カテゴリ・月ごとの予算設定 | 🚧 開発中 |

---

## システム構成

```mermaid
flowchart LR
    U[ユーザー] --> F["React<br/>(Azure Static Web Apps)"]
    F -->|REST API / JSON| B["Spring Boot<br/>(Azure App Service)"]
    B -->|JPA| D[("PostgreSQL<br/>(Azure Database for PostgreSQL)")]
```

バックエンドは **Controller → Service → Repository** の3層構成で、依存性はコンストラクタインジェクションで注入しています。

| 層 | 役割 |
|---|---|
| Controller | リクエストの受付、レスポンスの返却 |
| Service | 業務ロジック、入力値・整合性のチェック |
| Repository | データベースへのアクセス（Spring Data JPA） |


## API一覧（主なもの）

<!-- TODO: 実際のパスと一致しているか確認 -->

| メソッド | パス | 内容 |
|---|---|---|
| GET | `/api/transactions` | 取引一覧（絞り込み・ページネーション） |
| POST | `/api/transactions` | 取引の登録 |
| PUT | `/api/transactions/{id}` | 取引の更新 |
| DELETE | `/api/transactions/{id}` | 取引の削除 |
| GET | `/api/categories?type=EXPENSE` | カテゴリ一覧（種別で絞り込み可） |
| POST | `/api/categories` | カテゴリの登録 |
| PUT | `/api/categories/{id}` | カテゴリの更新 |
| DELETE | `/api/categories/{id}` | カテゴリの削除 |

### エラー時のステータスコード

| コード | 発生するケース |
|---|---|
| 400 | 入力値が不正（金額が負の数、存在しない種別、カテゴリと取引の種別が不一致など） |
| 404 | 対象のデータが存在しない |
| 409 | カテゴリ名の重複、使用中のカテゴリの削除、使用中カテゴリの種別変更 |

---

## 工夫した点

### 1. 既存データを保持したままのDB移行
当初、カテゴリは取引テーブルに文字列で保存していましたが、名前の変更や重複に対応するため**別テーブルに分けて外部キーで参照する形**（正規化）に変更しました。
既存データを失わないよう、次の手順で段階的に移行しました。

1. `pg_dump` でバックアップを取得
2. `categories` テーブルを作成し、既存のカテゴリを登録
3. `transactions` に `category_id`（NULL許可）を追加し、既存データすべてに値を設定
4. 旧 `category` カラムを削除し、`category_id` を NOT NULL に変更

### 2. DTO を使ったリクエスト設計
取引の登録・更新では Entity を直接受け取らず、`categoryId` を含む **DTO** を使っています。
Service 側でカテゴリの**存在確認**と、**取引とカテゴリの種別（収入／支出）が一致しているか**を検証しています。

### 3. ステータスコードを使い分けたエラーハンドリング
入力不正（400）、データなし（404）、データの状態との衝突（409）を区別し、画面にはバックエンドからのエラーメッセージを表示しています。

### 4. 設定値の環境変数化
DB のパスワードや API の接続先、CORS の許可オリジンを環境変数で管理し、**パスワードなどをリポジトリに含めない**ようにしています。

### 5. ブランチ運用
`main` / `develop` / `feature/*` のブランチに分けて開発しています。

## ローカルでの起動方法

### 前提
- Java 21
- Node.js
- PostgreSQL

### バックエンド
```bash
# DB のパスワードは環境変数で指定します
export SPRING_DATASOURCE_PASSWORD=your_password

# TODO: Maven / Gradle に合わせて修正
./mvnw spring-boot:run
```

### フロントエンド
```bash
cd frontend
npm install

# API の接続先
echo "VITE_API_BASE_URL=http://localhost:8080" > .env.local

npm run dev
```

---

## 今後の予定

| バージョン | 内容 |
|---|---|
| V2 | 月次予算、月次ダッシュボード、CSV出力、定期取引、バリデーション強化 |
| — | フロントエンドの TypeScript 化 |
| V3 | ユーザー登録・ログイン（JWT）、ユーザーごとのデータ管理 |
| V4 | Docker 化、GitHub Actions による CI/CD |
| V5 | API ドキュメント（OpenAPI）、ログ、キャッシュ、パフォーマンス改善 |
| V6 | 監視・アラート、バックアップ、シークレット管理などの本番運用を想定した整備 |