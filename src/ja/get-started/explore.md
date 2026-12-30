---
translation_locale: ja
translation_source: /get-started/explore.md
translation_source_hash: 5bd2a84b2c92ede793b818a5c673c2c15a99201f2070f3dee7c28a63efe9b85c
translation_status: machine-validated
translation_engine: google-translate
---

# Taira を試す {#explore-taira}

ブラウザからパブリック テスト ネットワークを検査します。オフラインの例から始めるか、Taira からスナップショットをリクエストしてください。ウォレット、トークン、インストールは必要ありません。

## ブロックを読む {#read-a-block}

ブロック高はこれまでに記録されたブロックの数です。キューには取り込み待ちのトランザクション数が表示されます。取引のない間はブロック高が変わらなくても正常です。

`peers` — このノードに接続している他のノードの数です。

<TairaExplorer />

## 取引記録を読む {#read-a-receipt}

取引記録のハッシュとウォレットのハッシュを照合します。ブロック番号は、トランザクションが記録された場所を示します。ブロックには拒否されたトランザクションが含まれる場合があるため、個々の結果も確認してください。

- `authority` — トランザクションを承認したアカウントです。
- `status` — ブロックに記録された処理結果です。例のブロックにある 2 件のトランザクションを比較してみましょう。成功したのは 1 件だけです。

ルックアップでは、パブリック トランザクション ハッシュのみが Taira に送信されます。秘密キーは決して入力しないでください。取引記録が見つからない場合は、ネットワークを確認し、後で同じハッシュを再度確認してください。

## 自分で試してみてください {#try-it-yourself}

[ウォレット支払いを実践する](/ja/get-started/using-iroha.md)

[コードを使用して公開データを読み取る](/ja/cookbook/query-ledger-state.md)

[テストアカウントを作成して資金を投入する](/ja/cookbook/connect-to-taira.md)
