# SNSアプリ API 設計書（画面・API・DB対応表）

| 項目 | 内容 |
|---|---|
| 版 | 1.1.0（2026-12-10） |
| 担当 | 未指定 |
| OpenAPI定義 | リポジトリ内に定義なし。入出力は Express ルーターと Prisma スキーマに基づく |

## 1. 概要

- 目的は、タイムライン・プロフィール・リプライ一覧・通知の画面が利用するデータと取得元を確認し、Day1 の計測対象を特定すること。
- 利用者は SNS アプリの Next.js Web クライアント。
- ベースURLの既定値は、ローカルが `http://localhost:3001/api`、本番が `https://nextjs-sns-app-api-wnvl.onrender.com/api`。それぞれ `NEXT_PUBLIC_API_FOR_LOCAL`、`NEXT_PUBLIC_API_URL` で変更できる。
- §3 と §4 のパスは `/api` を含む。ベースURLに続けて指定するときは `/api` より後ろを使う。

## 2. 共通ルール

### 2.1 認証

- 認証必須のAPIは `Authorization: Bearer <JWT>` を受け付ける。ログインで発行する JWT の有効期限は1日。
- Bearer トークンの欠落・検証失敗・期限切れは `401`。リプライ一覧は認証済みでも本人以外の `userId` に対して `403` を返す。

### 2.2 共通ヘッダー

| ヘッダー | 方向 | 必須 | 内容 |
|---|---|---|---|
| Authorization | 送信 | §3の認証必須API | `Bearer <JWT>` |
| Content-Type | 送信 | JSON本文を送る場合 | `application/json`。Web クライアントは共通ヘッダーとして設定 |
| Content-Type | 受信 | JSON応答時 | `application/json; charset=utf-8` |

### 2.3 データ形式

- JSON のキーは lowerCamelCase。ID はレスポンスでは整数。パスやクエリの値は文字列として受信する。
- 日時は UTC の ISO 8601 形式（例 `2026-12-10T01:00:00.000Z`）。`bio`、`mediaUrl`、`readAt` など Prisma の nullable な項目は `null` を取り得る。`repostedBy` のように応答の種類によって省略される項目もある。

### 2.4 エラー形式

共通の Problem Details（RFC 9457）形式は未採用。多くのルートは `message` を持つ JSON オブジェクトを返す。通知・プロフィールの `500` は JSON 文字列。`get_post_status` の例外は Express の既定エラー処理に委ねるため、同じ JSON 形式は保証されない。

```json
{"message":"プロフィールが見つかりませんでした。"}
```

### 2.5 ページング

- タイムラインは `postLength` を10から10ずつ増やし、先頭から再取得する。通常は投稿とリポストにそれぞれ `take` を適用するため、正の `postLength` に対して最大でその2倍を返す。カーソルと次ページ情報は未実装。
- プロフィールの投稿一覧とリプライ一覧は各10件固定。通知一覧には件数指定がなく、対象ユーザー分を全件返す。

### 2.6 バージョニング

- 現行ルートは `/api` 配下。URL によるバージョン管理と旧版の提供期間は未定義。

### 2.7 制限

- Express 側の JSON・URL エンコード本文パーサーの上限は各 `10mb`。上限超過時はパーサーが `413` を返す。
- アプリ側のレート制限と `Idempotency-Key` は未実装。タイムラインの `postLength` とステータス取得の `postIds` に明示的な件数上限はない。

## 3. エンドポイント一覧

実行計画で指定された計測対象は No. 1〜5。No. 6〜8 は対象画面の表示に使う関連取得API。DB欄は処理で参照する Prisma モデルを示す。

| No. | メソッド | パス | 画面・機能 | 認証 | 参照DB | 主なステータス |
|---|---|---|---|---|---|---|
| 1 | GET | `/api/posts/get_latest_post` | Timeline `/` の「すべて」、ポスト検索 `/search` | 必須 | `Post`, `Repost`, `Like`, `User`, `Profile` | 200, 400, 401, 500 |
| 2 | GET | `/api/posts/get_following_post` | Timeline `/` のフォロー中タブ | 必須 | `Follow`, `Post`, `Repost`, `Like`, `User`, `Profile` | 200, 401, 500 |
| 3 | POST | `/api/posts/get_post_status` | Timeline・ポスト検索の反応状態と件数 | 不要 | `Like`, `Repost`, `Post` | 200, 500 |
| 4 | POST | `/api/posts/get_notification` | Notifications `/notifications` の通知一覧 | 必須 | `Notification`, `User`, `Post` | 200, 401, 500 |
| 5 | GET | `/api/users/profile/{userId}` | Profile `/profile/{userId}` のプロフィール情報、ナビゲーションのプロフィール画像 | 不要 | `Profile`, `User` | 200, 404, 500 |
| 6 | GET | `/api/posts/reply/{userId}` | Reply `/reply/{userId}` の受信リプライ一覧 | 必須・本人 | `Post`, `User`, `Profile` | 200, 401, 403, 500 |
| 7 | GET | `/api/posts/{userId}` | Profile の投稿一覧 | 不要 | `Post`, `User` | 200, 500 |
| 8 | GET | `/api/users/follow_count/{userId}` | Profile のフォロー数・フォロワー数・関係表示 | 必須 | `User`, `Follow` | 200, 401, 404, 500 |

## 4. エンドポイント詳細

### 4.1 GET `/api/posts/get_latest_post`（最新ポスト一覧）

| クエリ | 型 | 必須 | 制約・説明 |
|---|---|---|---|
| `postLength` | 整数を表す文字列 | 任意 | 10進数でパースし、省略・変換不可・`0` は `10`。投稿・リポストそれぞれの取得件数に適用 |
| `searchWord` | string | 任意 | 全角空白を半角に置換して前後の空白を除去。空文字になれば通常取得。文字列以外は `400` |

通常は `Post.parentId IS NULL` の投稿と `Repost` を取得し、各項目の `createdAt` の降順にまとめる。検索語がある場合は投稿本文の部分一致で絞り、リポストを取得しない。投稿の抽出順序は `createdAt DESC, id DESC`。

| ステータス | 条件 | 本文 |
|---|---|---|
| 200 | 取得成功 | タイムライン項目の配列。通常投稿は `{ type: "post", createdAt, post }`、リポストは `{ type: "repost", createdAt, post, repostedBy }`。該当なしは `[]` |
| 400 | `searchWord` が文字列以外 | `{ message }` |
| 401 | 認証エラー | `{ message }` |
| 500 | 取得失敗 | `{ message }` |

`post` に投稿データ、`author`、`likes`、`replies` を含む。各リプライにも `likes` と `author` を含む。通常投稿の `post` には `_count`（`replies`、`likes`、`reposts`）が付く。`createdAt` は通常投稿なら投稿日時、リポストならリポスト日時。

| パス | 返却するフィールド |
|---|---|
| `post.author` | `username`、`accountId`、`profile` |
| `post.replies[].author` | `username`、`accountId`、`profile` |
| 各 `author.profile` | `profileImageUrl`。プロフィールがなければ `null` |
| `repostedBy` | `username`。リポスト項目に付く |

### 4.2 GET `/api/posts/get_following_post`（フォロー中のポスト一覧）

| クエリ | 型 | 必須 | 制約・説明 |
|---|---|---|---|
| `postLength` | 整数を表す文字列 | 任意 | 4.1 と同じ既定値・変換。投稿・リポストそれぞれの取得件数に適用 |

`Follow.followerId` がログインユーザーの行から `followingId` を集め、本人のIDも加える。対象者が書いた親投稿（`Post.parentId IS NULL`）と、対象者が行ったリポストを取得し、`createdAt` 降順で返す。

| ステータス | 条件 | 本文 |
|---|---|---|
| 200 | 取得成功 | 4.1 と同じタイムライン項目の配列。`post._count` は省略。該当なしは `[]` |
| 401 | 認証エラー | `{ message }` |
| 500 | 取得失敗 | `{ message }` |

### 4.3 POST `/api/posts/get_post_status`（ポスト反応状態の一括取得）

| 本文の項目 | 型 | 必須 | 制約・説明 |
|---|---|---|---|
| `postIds` | integer[] | ○ | 対象投稿のID。実装では `.map(Number)` で各値を変換 |
| `userId` | integer | ○ | いいね・リポストの判定対象ユーザーID。実装では `Number` で変換 |

| ステータス | 条件 | 本文 |
|---|---|---|
| 200 | 取得成功 | `{ likes, reposts, statuses }`。`likes` と `reposts` は指定ユーザーの該当レコード。`statuses` は該当する投稿ごとに全ユーザー分の `likes`、`reposts` と `replies` を含む。未存在の投稿は配列から省かれ、入力順は保証されない |
| 500 | 入力変換またはDB処理の例外 | Express の既定エラー応答 |

### 4.4 POST `/api/posts/get_notification`（通知一覧）

パス引数・クエリ・本文は不要。`Notification.recipientId` が認証ユーザーと一致する行を `createdAt DESC, id DESC` で返す。この処理で `readAt` の更新は行わない。

| ステータス | 条件 | 本文 |
|---|---|---|
| 200 | 取得成功 | 通知の配列。各項目は `id`, `type`（`LIKE` / `REPOST` / `REPLY`）, `recipientId`, `actorId`, `postId`, `likeId`, `repostId`, `replyPostId`, `createdAt`, `readAt`, `actor: { username }`, `post: { content }`。該当なしは `[]` |
| 401 | 認証エラー | `{ message }` |
| 500 | 取得失敗 | JSON文字列 `"情報を取得できませんでした"` |

### 4.5 GET `/api/users/profile/{userId}`（プロフィール取得）

| パス引数 | 型 | 必須 | 制約・説明 |
|---|---|---|---|
| `userId` | 整数を表す文字列 | ○ | `User.id`。`parseInt` で変換し、`Profile.userId` で検索 |

| ステータス | 条件 | 本文 |
|---|---|---|
| 200 | 取得成功 | `Profile` の `id`, `userId`, `bio`, `profileImageUrl` と、`user` および `user.profile` |
| 404 | 対応するプロフィールなし | `{ message }` |
| 500 | IDの変換結果やDB処理でエラー | `error.message` を含む JSON 文字列 |

### 4.6 GET `/api/posts/reply/{userId}`（受信リプライ一覧）

パス引数 `userId` は必須。JWT のユーザーIDを文字列化した値との完全一致を要求する。親投稿の `authorId` が本人であるリプライを `createdAt DESC, id DESC` で最大10件取得する。

| ステータス | 条件 | 本文 |
|---|---|---|
| 200 | 取得成功 | `id`, `content`, `createdAt`, `authorId`, `author: { username, accountId, profile: { profileImageUrl } }`, `parent: { content, mediaUrl }` を持つ項目の配列。該当なしは `[]` |
| 401 | 認証エラー | `{ message }` |
| 403 | パスの `userId` が本人と一致しない | `{ message }` |
| 500 | 取得失敗 | `{ message }` |

### 4.7 GET `/api/posts/{userId}`（プロフィールの投稿一覧）

パス引数 `userId` は必須。`parseInt` で変換した値を `Post.authorId` と照合する。リプライを含め、`createdAt DESC` で最大10件を返す。

| ステータス | 条件 | 本文 |
|---|---|---|
| 200 | 取得成功 | 投稿に `author` を含む配列。該当なしは `[]` |
| 500 | IDの変換結果やDB処理でエラー | `{ message }` |

### 4.8 GET `/api/users/follow_count/{userId}`（フォロー件数・関係取得）

パス引数 `userId` は必須。`parseInt` で変換した値を `User.id` と照合し、対象者からのフォロー（`Follow.followerId`）と対象者へのフォロー（`Follow.followingId`）を集計する。ログインユーザーとの関係は双方向を確認する。

| ステータス | 条件 | 本文 |
|---|---|---|
| 200 | 取得成功 | `{ followingCount, followersCount, isFollowing, isFollowed, isOwnProfile }`。`isFollowing` は自分から対象者、`isFollowed` は対象者から自分へのフォローの有無 |
| 401 | 認証エラー | `{ message }` |
| 404 | 対象ユーザーなし | `{ message }` |
| 500 | 取得失敗 | `{ message }` |

フォロー中一覧（4.2）、プロフィール（4.5）、ユーザー投稿一覧（4.7）には、`User` の全スカラー項目を展開する箇所がある。最新ポスト一覧（4.1）のユーザー項目は、4.1の返却フィールド表に従う。

## 5. 変更履歴

| 日付 | 版 | 内容 |
|---|---|---|
| 2026-12-10 | 1.0.0 | 初版。Day1の計測対象5本と関連する取得API3本を記録 |
| 2026-12-10 | 1.1.0 | 最新ポスト一覧の投稿者・返信者・リポストしたユーザーの返却項目を更新 |
