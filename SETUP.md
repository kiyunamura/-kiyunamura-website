# 初期設定ガイド（GitHub + Cloudflare Pages / 完全無料）

所要時間の目安: 20〜30分。必要なのは GitHubアカウントと Cloudflareアカウント（どちらも無料）だけです。
クレジットカード登録は不要です。

## 1. GitHubアカウント
1. https://github.com/signup でアカウント作成（既にあればログイン）
2. 右上「+」→「New repository」
   - Repository name: `kiyunamura-website`（自由ですが、この名前が後の管理で分かりやすいです）
   - Public / Private どちらでも可（Cloudflare Pagesは両方対応）
   - 「Create repository」
3. このフォルダの中身をアップロード:
   - 方法A（ブラウザ）: リポジトリ画面「uploading an existing file」→ 全ファイルをドラッグ＆ドロップ → Commit
   - 方法B（Museに依頼）: GitHubを連携すれば、こちらで push まで行えます。「GitHubにpushして」と伝えてください

## 2. Cloudflareアカウント
1. https://dash.cloudflare.com/sign-up でアカウント作成（無料プランでOK）
2. 左メニュー「Workers & Pages」→「Create」→「Pages」→「Connect to Git」
3. GitHubアカウントを連携し、手順1のリポジトリを選択
4. ビルド設定:
   - Project name: `kiyunamura` → 公開URLは `https://kiyunamura.pages.dev` になります（名前が空いていれば）
   - Framework preset: **None**
   - Build command: **空欄**
   - Build output directory: **/**
5. 「Save and Deploy」→ 1〜2分で公開

## 3. 公開後の確認
- スマートフォンで `https://<project>.pages.dev` を開き、メニュー・作品・展示が表示されるか確認
- InstagramプロフィールやXのリンク欄を、新URLに差し替える（任意。旧Wixは当面残しておくのが安全です）

## 4. 更新の流れ（今後）
GitHubのリポジトリが更新されるたび、Cloudflare Pagesが自動で再公開します（1〜2分）。
自分でコードを触る必要はありません。AIに「作品を追加して」と伝える運用は `AI_UPDATE.md` 参照。

## 費用について
- GitHub: 無料
- Cloudflare Pages: 無料枠（静的サイトなら十分。帯域も無料枠が広いです）
- pages.dev サブドメイン: 無料
- 独自ドメインは使わないのでドメイン代も0円
→ **維持費 合計0円**

## トラブル時
- ページが真っ白: `index.html` がリポジトリ直下にあるか確認
- 更新が反映されない: Cloudflare Dashboard → Pages → Deployments で最新デプロイが成功しているか確認。ブラウザのキャッシュの場合は少し待つ
