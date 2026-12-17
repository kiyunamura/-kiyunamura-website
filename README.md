# 南村杞憂 公式サイト（リニューアル版）

現代美術作家・南村杞憂の公式サイト。ビルド不要の静的サイトです。
GitHubに置いて Cloudflare Pages に繋ぐだけで、無料の `*.pages.dev` で公開できます。維持費0円。

## 構成
- `index.html` … 本体（Home / News / Artworks / Exhibitions / Profile / Links）
- `assets/style.css` … デザイン（スマートフォン対応）
- `assets/data.js` … **作品・展示・ニュース・プロフィールのデータ。更新は基本ここだけ**
- `assets/main.js` … data.js を画面に表示する処理
- `assets/images/` … 作品画像を置く場所（作ってください）
- `SETUP.md` … GitHub + Cloudflare Pages の初期設定手順
- `AI_UPDATE.md` … AIへの指示テンプレート（作品・展示の追加方法）

## 公開方法（概要）
1. GitHubで新規リポジトリを作成し、このフォルダの中身をアップロード
2. Cloudflare Pages でそのリポジトリを接続
3. ビルド設定: Framework preset = None / Build command = 空欄 / Output directory = `/`
4. `https://<プロジェクト名>.pages.dev` で公開。以後は GitHub に push するたび自動で再公開

詳しくは `SETUP.md` を見てください。

## 旧サイトから引き継いだ情報
- プロフィール本文、学歴、受賞歴（2021/2023/2024）、メディア・イベント歴
- 個展歴 2018〜2024.04（旧サイト最終更新 2024-04-15 時点の全11件）
- 外部リンク: Instagram / X（旧Twitter表記を x.com に更新）/ BASEショップ
- フリーフォント「ネオひらがな」の紹介文

## 旧サイトに無かった／今回追加したもの
- 作品カタログ（旧サイトには実質ありませんでした）: BASE掲載の代表作から初期登録
- 2024.04以降の展示: 2025・2026年の cafe Anamune 個展を既知情報から追加
- News欄、スマホ対応メニュー、OGPメタタグ

## 要確認（公開前にチェック）
- [ ] 作品画像: `assets/images/` に画像を置き、`data.js` の各作品の `image` にパスを設定（例: `assets/images/4c-necklace.jpg`）
- [ ] 「ネオひらがな」フォントファイル（.zip）の置き場所: GitHubに直接置く場合は25MB以下に注意。大きい場合はBASE等へのリンクに変更
- [ ] 隠しページ（galleryダミー／新しいインターネット／砂漠）は移行していません。残したい場合は教えてください
- [ ] FM MOOV「世界の音楽」の出演情報が現在も同じか
- [ ] 2024.04〜2025年の間に抜けている展示・受賞があれば追加


## 作品ごとの共有リンク（OGP）
作品詳細はハッシュURL（`/#/work/<id>`）で表示するが、そのまま共有すると
サイト共通のサムネイル画像になる。作品ごとのサムネイルで共有する
ための静的ページが `work/<id>.html`（表示中の全作品分。URLは拡張子なしの
`/work/<id>`）。開くと詳細ページへリダイレクトし、クローラーには作品名・
説明・メイン画像のOGPを返す。詳細ページを開くとアドレスバーも
`/work/<id>` に書き換わる（app.js）ので、アドレスバーからコピーしても
作品ごとのサムネイルになる。詳細ページの「共有リンクをコピー」ボタンも
このURLをコピーする。旧共有URL `/share/work/<id>`（`share/work/<id>.html`）も
互換のため残してあり、canonicalは `/work/<id>` を指す。

作品を追加・変更したら再生成して、変更分をpushする:
`python3 scripts/generate-share-pages.py`
