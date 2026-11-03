# PersonalFinanceManagement

1.--------------------------
Cách mình đề xuất triển khai V1

| Phase                   | M sẽ làm                                         | Mục tiêu hiểu                    |
| ----------------------- | ------------------------------------------------ | -------------------------------- |
| **1. Requirement**      | Chốt Transaction là gì, field nào, behavior CRUD | Hiểu mình đang build cái gì      |
| **2. Database**         | Tạo `transactions` + thử SQL CRUD                | Hiểu DB lưu dữ liệu thế nào      |
| **3. Backend skeleton** | Spring Boot + PostgreSQL + JPA                   | Hiểu app kết nối DB ra sao       |
| **4. Backend CRUD**     | Entity → Repository → Service → Controller       | Hiểu request đi qua từng layer   |
| **5. API testing**      | Postman/Bruno                                    | Test backend độc lập với React   |
| **6. React**            | List → Form → Edit/Delete                        | Hiểu frontend gọi REST API       |
| **7. Filter + Summary** | Filter ngày/type + tổng income/expense           | Bắt đầu có business logic        |
| **8. Review**           | Validation + Exception + code review             | Kiểm tra xem m thật sự hiểu chưa |



--------------------------
Personal Finance Management
個人の収入・支出を管理するためのWebアプリケーションです。
Java / Spring Bootによるバックエンド、React.jsによるフロントエンド、PostgreSQLによるデータ管理を組み合わせ、Webアプリケーションの一連の開発フローを学習する目的で個人開発しています。
Project type: 個人開発・自己研鑽
Status: 開発中

Overview
収入・支出の取引データを登録・管理し、収入合計、支出合計、残高を確認できるアプリケーションです。
Tech Stack
Category	Technology
Backend	Java, Spring Boot
Data access	Spring Data JPA
Frontend	React.js, JavaScript, Vite
Database	PostgreSQL
API	REST API
Tools	Git, GitHub, Postman


Features
- 取引データの一覧表示
- 収入（INCOME）・支出（EXPENSE）の登録
- 取引データの編集・削除
- 取引種別による絞り込み
- 日付による絞り込み
- 収入合計・支出合計・残高の表示
- バックエンド側での収支集計
- Spring Data JPAを利用したデータベースアクセス
Architecture
React.js (Frontend)
       |
       | HTTP / REST API
       v
Spring Boot (Backend)
       |
       | Spring Data JPA
       v
PostgreSQL (Database)
BackendはController、Service、Repositoryの役割を分けた構成にしています。
Controller
    |
    v
Service
    |
    v
Repository
    |
    v
PostgreSQL
Project Structure
リポジトリ内の主な構成です。実際のディレクトリ名に合わせて必要に応じて更新してください。
PersonalFinanceManagement/
├── PersonalFMFrontend/
│   └── personal-finance-frontend/
│       └── src/
│           ├── api/
│           │   └── transactionApi.js
│           ├── components/
│           │   ├── TransactionList.jsx
│           │   ├── TransactionItem.jsx
│           │   └── SummaryCard.jsx
│           ├── App.jsx
│           └── main.jsx
└── [Spring Boot backend project]
Getting Started
Prerequisites
以下のツールを事前にインストールしてください。
- Java（Spring Bootプロジェクトで指定しているバージョン）
- Node.js and npm
- PostgreSQL
- Git
1. Clone the repository
git clone https://github.com/lamtran11/PersonalFinanceManagement.git
cd PersonalFinanceManagement
2. Set up PostgreSQL
PostgreSQLでデータベースを作成し、バックエンドの設定ファイルに接続情報を設定してください。

application.properties または application.yml の設定例：
spring.datasource.url=jdbc:postgresql://localhost:5432/YOUR_DATABASE_NAME
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
データベース名、ユーザー名、パスワードは、ご自身の環境に合わせて設定してください。認証情報をGitHubにコミットしないでください。

3. Run the backend
Spring Bootのバックエンドプロジェクトのルートディレクトリで実行します。

Maven Wrapperがある場合：
./mvnw spring-boot:run
Windowsの場合：
mvnw.cmd spring-boot:run
バックエンドのデフォルトURL：
http://localhost:8080
4. Run the frontend
別のターミナルでフロントエンドのディレクトリに移動します。
cd PersonalFMFrontend/personal-finance-frontend
npm install
npm run dev
フロントエンドのURL：
http://localhost:5173
API
現在実装している主なエンドポイントです。
Method	Endpoint	Description
GET	/api/transactions	取引一覧の取得
POST	/api/transactions	取引の新規登録
PUT	/api/transactions/{id}	取引の更新
DELETE	/api/transactions/{id}	取引の削除
GET	/api/transactions/summary	収入・支出・残高の集計取得


Summary APIでは、取引一覧のページ単位ではなく、データベース上の取引データを集計するようにしています。開始日・終了日を指定する場合は、次のクエリパラメータを利用します。
/api/transactions/summary?startDate=2026-01-01&endDate=2026-12-31
What I Learned
- React.jsからREST APIを呼び出し、取得したデータを画面に反映する方法
- Spring BootでController、Service、Repositoryを分けて実装する方法
- Spring Data JPAを利用したCRUD処理
- PostgreSQLとバックエンド間のデータ連携
- フロントエンドとバックエンドで責務を分ける設計
- SQLの集計処理を利用した収支サマリーの実装
Screenshots
画面のスクリーンショットは、準備でき次第ここに追加します。
docs/
└── screenshots/
    ├── dashboard.png
    ├── transaction-list.png
    └── transaction-form.png
Future Improvements
- フロントエンドでのページネーション対応
- 入力値のバリデーションとエラーメッセージの改善
- 自動テストの追加
- Azureへのデプロイ
- 必要に応じた認証・認可機能の追加
