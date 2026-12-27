## Chimera: 複数の機能を持つ個人向け Web サービス

Chimera は開発コード名で、サービスの正式名称は「IMA」です。

### サービスへのリンク

サービスはこちらから利用できます: [IMA](https://ima.fly.dev)

### Fly.io へのデプロイ

本番環境には `chimera-app` のみをデプロイし、1 サービスを 1 コンテナ、
1 Machine で実行します。`chimera-collab` はデプロイしません。
本番ビルドではネットワーク図のメニューを非表示にし、
画面と共同編集トークン API へのアクセスに 404 を返します。
開発環境では引き続きネットワーク図と `chimera-collab` を利用できます。
利用可否はビルド時に決まるため、切り替えには再ビルドが必要です。
リポジトリの `docker-compose.yml` は開発用です。

デプロイには Fly.io の認証と、Auth0、Supabase、セッション用の環境変数が必要です。
環境変数は Fly のシークレットに設定し、値をリポジトリにコミットしないでください。
本番では `COLLAB_JWT_SECRET` は不要です。

- ポート: `PORT`（`fly.toml` の `internal_port` と同じ `8080`）
- Auth0: `AUTH0_DOMAIN`、`AUTH0_CLIENT_ID`、`AUTH0_CLIENT_SECRET`、
  `AUTH0_MANAGEMENT_API_IDENTIFIER`、`AUTH0_CALLBACK_URL`
- セッション: `SESSION_NAME`、`SESSION_SECRET`
- Supabase: `SUPABASE_URL`、`SUPABASE_SECRET_KEY`、`SUPABASE_JWT_SECRET`、
  `SUPABASE_PUBLISHABLE_KEY`

Supabase プロジェクトには、このリポジトリのマイグレーションを適用してください。

既存の `ima` アプリへデプロイする場合は、影響とロールバック手順を確認したうえで、
`chimera-app` ディレクトリから次を実行します。

```sh
flyctl auth login
flyctl deploy --ha=false
flyctl status
flyctl logs
```

`--ha=false` は初回デプロイ時に予備の Machine を作成しないための指定であり、
既存の Machine は削除しません。デプロイ前後に Machine の台数を確認してください。
現在の設定では Machine は自動停止せず、512MB のメモリを使用します。
利用料金は稼働時間やリージョンなどに応じて発生します。

### GitHub Actions によるデプロイとリリース

`main` への push で Supabase のマイグレーションと Fly.io へのデプロイを実行します。
PR マージと直接マージのどちらも push をきっかけに起動し、PR イベントでは二重に起動しません。
デプロイ成功後、`release/` ブランチからのマージであれば Git タグと GitHub Release を作成します。
このワークフローの変更を `main` に反映したときもデプロイが実行されます。
同時実行は制限され、待機中の実行は後からキューに入った実行に置き換えられる場合があります。

リリース判定の対象は push の最後のコミットのみです。リリースマージは単独で push してください。
直接マージの場合は、fast-forward ではなく `git merge --no-ff release/0.10.0` のように
マージコミットを作成し、デフォルトのコミットメッセージ
`Merge branch 'release/0.10.0'` を変更しないでください。
PR マージの場合は GitHub の PR 情報を使ってリリース元を判定します。

手動でリリースを復旧する場合は、GitHub Actions の「Release & Deploy」で
ブランチに `main`、`version` に `0.10.0` のようなバージョンを指定して実行します。
手動実行は、このワークフローの変更が `main` に反映された後に利用できます。
現在の `main` に対してマイグレーションとデプロイを再実行し、成功後にタグと Release を作成します。
実行前に本番環境への影響と同じタグの有無を確認してください。

### 機能

#### Todo

- [x] ↑↓ キーで選択行を移動
- [x] (Mac: Option, Win: Alt) + ↑↓ キーで選択行の表示順移動
- [x] return キーで選択行を編集
- [x] (Mac: Option, Win: Alt) + 1〜4 キーで選択行の状態を変更
- [x] (Mac: Option, Win: Alt) + delete キーで選択行を削除
- [x] 期限日情報を持つ。
- [x] 期限日でイベントカレンダーにタスク情報を表示

#### Memo

使い方として終わったものはタグをつけてアーカイブしておく。<br>
日々確認したり見たりしているファイルのも一覧い置いておく。<br>
必要になった時にアーカイブ済みのファイルからタグを元に検索して取り出す。

- [x] ↑↓ キーでフォーカス行を移動
- [x] (Mac: Option, Win: Alt) + ↑↓ キーで選択行の表示順移動
- [x] return キーで選択行を編集
- [x] (Mac: Option, Win: Alt) + return キーで選択行をアーカイブする(アーカイブから戻す)
- [x] (Mac: Option, Win: Alt) + delete キーで選択行を削除
- [x] (Mac: Option, Win: Ctrl) + ← キーでメモ一覧へフォーカス移動
- [x] (Mac: Option, Win: Ctrl) + → キーでメモ詳細のテキストエリアへフォーカス移動
- [x] メモは関連日付情報を持つ。
- [x] 関連日付でイベントカレンダーにメモ情報を表示
- [ ] パブリック URL を作成したメモはログインしないで共同編集可能（リアルタイム編集にしようかな）
- [ ] Undo Redo

#### Event

- [x] カレンダーへ イベントの追加、編集、削除が行える
- [x] カレンダーから Todo の参照、編集、削除が行える
- [x] カレンダーから Memo の参照、編集、削除が行える

#### ネットワーク図

複数人で同時編集可能なネットワーク図機能（本番環境では停止中）

#### 日記

普通の日記帳
左にカレンダー右にメモ内容を配置して
カレンダーには情報があるかどうかを表示

#### アカウント

アカウント管理およびに認証、認可には Auth0 を利用しています。

- [x] サインアップ、サインイン、サインアウト
- [x] ダークモード
- [x] 多言語対応
- [ ] タイムゾーン対応
- [x] パスワード再設定
- [ ] メールアドレス変更
