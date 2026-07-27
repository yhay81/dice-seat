# Product metrics

Events:

- `visited`: product loaded
- `listing_created`: a public call was created
- `message_copied`: an application message was copied
- `contact_opened`: an allowed external contact link was opened
- `returned`: the same browser returned after at least 20 hours

イベントAPIは`event`だけを受け付けます。卓名、使用環境、候補日時、連絡先URL、参加者が選んだ日時・経験量、応募文はイベントへ含めません。

## Early signal

- 5人以上の掲載者が実募集を作る
- 10人以上が外部連絡先を開く

匿名イベントは操作シグナルであり、応募や参加確定の証明ではありません。
