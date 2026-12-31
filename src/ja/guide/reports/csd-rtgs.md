---
translation_locale: ja
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# CSD と RTGS の決済 {#csd-and-rtgs-settlement}

証券集中保管機関（CSD）は、証券の所有者を記録します。即時グロス決済（RTGS）システムは、その代金を動かします。2 つのシステムが異なるタイミングで動作すると、一方の当事者がリスクを負います。証券を引き渡したのに代金を受け取れない、または代金を支払ったのに証券を受け取れない可能性があるためです。

Iroha は、両方を 1 つのステップで動かすことで、このリスクを取り除きます。この方式は、アジア開発銀行および富士通と実施した、CSD システムと RTGS システムを連携させる概念実証で試されました。このページでは、Iroha 3 でこのような連携を構築する方法を説明します。

## 2 つのシステムをモデル化する {#model-the-two-systems}

| 市場での役割 | 台帳上の表現 |
| --- | --- |
| 証券 | 保管機関が所有する資産定義。利払いも台帳で行う必要がある場合は[債券](/ja/blockchain/financial-instruments.md#bonds)を使用します。 |
| 資金 | 中央銀行またはその代理機関が所有する資産定義 |
| 参加者 | 両方の資産を保有するアカウント |
| ISIN などの識別子 | 証券の資産定義に付けるメタデータ |
| 保有者または送付者を制限するルール | [権限](/ja/blockchain/permissions.md)と[移転制御](/ja/blockchain/financial-instruments.md#asset-transfer-controls) |

## 取引を決済する {#settle-a-trade}

証券と資金の同時決済（DvP）では、2 つのレグを持つ 1 つの命令 `DvpIsi` を使用します：

<FlowScene name="settlement">

1. 買い手と売り手が条件に合意します。双方が条件から同じハッシュを計算します。
2. 買い手が、そのハッシュに対する `CanExecuteSettlement` を付与します。
3. 売り手が決済に署名して送信します。
4. 証券と現金の所有者が、同じ手順で入れ替わります。一方のレグが失敗した場合は、どちらも移動しません。

</FlowScene>

Rust による完全な例は[決済](/ja/blockchain/financial-instruments.md#settlement)を参照してください。コマンドラインでは、売り手が次のように決済します：

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

決済 ID は、参照番号と所有者のアカウントを `$` でつないだものです。成功するのは 1 回だけなので、繰り返し送信しても取引が二重に決済されることはありません。最後の 2 つのオプションは、ISO 20022 メッセージを使用するシステム向けに、決済の `sese.023` プレビューを書き出します。これらのオプションによって台帳の動作が変わることはありません。

2 つの通貨を交換するには、`iroha app settlement pvp` による通貨間の同時決済（PvP）を使用します。

## 2 つのシステムを分離しておく {#keep-the-two-systems-apart}

証券保管機関と中央銀行は、1 つの台帳を共有できないことがよくあります。それぞれに SORA Nexus 上の専用の[データスペース](/ja/blockchain/lanes-and-dataspaces.md)を用意し、独自のルールと残高を持たせてください。その場合でも、1 つの決済で両方を対象にできます：

- [アトミックなプライベート決済](/ja/get-started/atomic-private-settlement.md)は、異なるプライベートデータスペースにあるレグを決済し、金額を非公開に保ちます。
- [レーンとデータスペース](/ja/blockchain/lanes-and-dataspaces.md)では、1 つのトランザクションで複数のデータスペースをまとめて変更する仕組みを説明しています。

## 既存のシステムを接続する {#connect-existing-systems}

Torii には、`securities-csd` プロファイルを備えた ISO 20022 ブリッジがあります。次の証券メッセージを受け付けます：

| メッセージ | 用途 |
| --- | --- |
| `sese.023` | 決済指図 |
| `sese.024` | 決済ステータス |
| `sese.025` | 決済の確認 |
| `colr.012` | 担保の差し替え |

ブリッジは、金融商品、取引の執行市場、決済アカウントなど、運用者が提供する参照データと各メッセージを照合します。メッセージとそのステータスを記録しますが、ブリッジ自体が CSD や RTGS のネットワークに接続することはありません。その接続は運用者が運用する必要があります。[ISO 20022 ブリッジ](/ja/reference/torii-endpoints.md#iso-20022-bridge)を参照してください。

## 本番稼働の前に {#before-you-go-live}

- 資金側のレグを失敗させ、証券が移転していないことを確認してください。
- 同意がない場合と、金額が変更された場合をテストしてください。どちらの場合も決済は失敗しなければなりません。
- 両方の資産を、CSD の記録および RTGS システムの記録と突き合わせてください。
- アカウントをブロックできる人を決め、その統制をテストしてください。
- [リリース準備の確認](/ja/guide/best-practices/release-readiness.md)を完了してください。
