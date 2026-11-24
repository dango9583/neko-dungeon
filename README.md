<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# NEKO DUNGEON

猫と冒険する、ターン制ダンジョン探索ローグライクゲームです。

## ローカルで実行

必要環境: Node.js と npm

```bash
npm install
npm run dev
```

## ビルド確認

```bash
npm run lint
npm run build
```

## Vercel へのデプロイ

GitHub リポジトリを Vercel にインポートしてください。ビルドと出力先は `vercel.json` で設定されています。

- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`

このゲームの実行に API キーや環境変数は必要ありません。
