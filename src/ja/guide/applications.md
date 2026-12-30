---
translation_locale: ja
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# アプリケーションを構築する {#build-an-application}

Node.js 24 を使用して 6 つの小さなアプリケーションを実行します。それぞれがローカルのサンプル データから開始して、その結果を確認します。次に、リンクされたレシピに従って、サンプル データを台帳操作に置き換えます。新しいローカル ネットワークで各書き込み演習を開始します。

[ローカルネットワークを開始する](/ja/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">サンプルをダウンロードする</a>

## ロイヤルティポイント {#loyalty-points}

ダウンロード ディレクトリにある最初の例を実行します。 100 ポイントを発行し、顧客に 25 を付与し、10 を引き換えます。発行者は 75 を保持し、顧客は 15 を保持します。残りの供給は 90 です。

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[ポイント資産を登録して鋳造する](/ja/cookbook/fungible-assets.md)

顧客用のアカウントを別に用意します。ポイントを付与したら、顧客のアカウントでポイントの利用を承認します。使用済みのポイントを焼却した後、双方の残高と総供給量を確認します。発行権限を持たない別のアカウントではポイントを発行できないことも確認します。

[範囲限定のアクセス許可を付与する](/ja/cookbook/permissions-and-roles.md)

## デジタルチケット {#digital-tickets}

番号付きのチケットを 1 枚発行し、来場者に譲渡します。入場時に現在の所有者を確認し、入場を一度だけ記録します。2 回目のスキャンが拒否されることを確認します。

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[チケットの登録と譲渡](/ja/cookbook/nfts.md)

入場の判定と記録を一つの不可分な操作として処理します。ゲートが一つならスキャンを順に処理し、複数ある場合はコントラクトで入場条件を適用します。入場が記録されてからゲートを開きます。

[契約を作成してテストする](/ja/cookbook/smart-contracts.md)

## マーケットプレイス {#marketplace}

注文用に 12 トークンを予約します。配達後に販売者にリリースするか、キャンセル時に購入者に返品してください。両方のブランチを試して、エスクローが二重に支払うことができないことを確認してください。

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[エスクローを開いて検査する](/ja/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

注文参照をエスクロー識別子とともに保存します。リリース後、最終状態と販売者の残高を確認します。決済後の返金は、元の取引記録に関連付けられた別の支払いとなります。

[払い戻しを発行する](/ja/blockchain/payments.md)

## 共同資金の支払い承認 {#treasury-approvals}

重み 1、1、および 2 の 3 人の署名者を作成します。合計 3 が必要です。最初の 2 人だけで支払いを承認することはできません。署名を繰り返しても重みはかかりません。

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[ポリシーを登録し、提案を承認する](/ja/cookbook/multisig.md)

共同口座に資金を提供し、サンプルのメタデータ命令を転送に置き換え、承認前に正確な命令ハッシュを確認します。しきい値に達したら、受信者の残高を確認してください。

## ウォレットのチェックアウト {#wallet-checkout}

ウォレットをチェックアウト セッションとペアリングします。金額と宛先を表示します。拒否する場合は注文を未払いのままにしておく必要があります。承認されたら、注文と一緒にトランザクション ハッシュを保存します。

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[ブラウザとウォレットを接続する](/ja/cookbook/wallet-connect.md)

まずは断ってみてください。次に、承認された支払いを 1 つ送信し、注文を履行する前にその取引記録と要求された金額および宛先を比較します。

## 決済モニター {#payment-monitor}

2 回の支払いを監視します。最初の後に切断し、複製を再生して、保存されているレコードから 2 番目を復元します。成功した支払いを 1 回ずつ数えます。

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[ライブイベントを購読する](/ja/cookbook/stream-events.md)

送信する前にストリームを開きます。最後に処理されたブロックとトランザクション ハッシュを保持します。再接続後、失われたすべてのブロックを調整し、重複したハッシュを無視します。注文を入金する前に結果を確認してください。

[保存されたトランザクションを確認する](/ja/cookbook/submit-and-verify-transactions.md)
