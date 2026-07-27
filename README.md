# Dice Seat

オンラインTRPGの募集条件、空席、候補日時を一枚の卓札にまとめ、参加希望者が連絡文を端末内で作れる日本語Webアプリです。

## Stack

- Cloudflare Workers / D1 / Rate Limiting
- Hono / Hono JSX
- Vite+
- TypeScript

Better Authは使っていません。参加者情報やサーバー所有アカウントを持たず、掲載者は高エントロピーの管理URLで募集を終了できます。

## Local development

```powershell
npm install
npm run dev
```

品質確認:

```powershell
npm run release:check
npm run check
npm test
npm run build
npm audit
```

## Data boundary

卓名、システム、進行形式、空席、使用環境、候補日時、補足、外部連絡URLを最大14日間公開します。オフライン会場、正確な住所、電話番号、メール、個人連絡ID、参加者プロフィール、R18、金銭、キャラクターシート、決済、内部チャットは扱いません。
