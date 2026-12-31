---
translation_locale: ja
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

Iroha の NFT は、所有者が 1 人だけの一意の台帳オブジェクトです。レコードに、独自の識別情報、メタデータ、ライフサイクルイベント、所有権の移転の仕組みが必要で、数値の残高は必要ない場合に、NFT を使ってください。

数値の[資産](/ja/blockchain/assets.md)とは異なり、NFT には、精度、ミントの可否、アカウントごとの数量がありません。NFT は 1 つの登録済みオブジェクトとして存在し、所有権はそのオブジェクト上で直接管理されます。

## 構造 {#structure}

登録済みの `Nft` には、次のものが含まれます：

- `id`：`NftId`
- `content`：NFT を説明するメタデータ
- `owned_by`：NFT を所有するアカウント

`content` フィールドは `Metadata` マップです。コンパクトに保ち、説明用のフィールド、安定した参照、ハッシュ、URI、または SoraFS パスを保存してください。大きなドキュメント、メディア、頻繁に変わるアプリケーションの状態はオフチェーンに保存し、NFT には検証可能な参照だけを保持します。

## Taira で試す {#try-it-on-taira}

公開 Taira テストネットに現在 NFT レコードがあるかどうかを確認します：

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

ノードが公開している NFT ルートを、ライブの OpenAPI ドキュメントで確認します：

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

公開テストネットでは、空の `items` 配列も有効なレスポンスです。これは、現在のページに NFT がないことを意味し、NFT 命令を利用できないことを意味するものではありません。

## NFT ID {#nft-ids}

`NftId` は、次のテキスト形式を使います：

```text
name$domain
name$domain.dataspace
```

たとえば、`badge$docs.universal` は、`docs.universal` ドメインの `badge` NFT を識別します。データスペースを省略すると、パーサーは `universal` データスペースを使うため、`badge$docs` は `badge$docs.universal` に解決されます。

NFT の ID には、安定した名前を使ってください。ID は、命令、クエリ、権限、イベントフィルター、アプリケーションの参照で使われるオブジェクトの識別情報です。

## ライフサイクル {#lifecycle}

NFT のライフサイクル操作には、Iroha 特殊命令を使います：

- [`Register`](/ja/blockchain/instructions.md#un-register) は、初期 `content` を持つ NFT を作成します。署名したアカウントが所有者になります。
- [`Unregister`](/ja/blockchain/instructions.md#un-register) は、NFT を削除します。
- [`Transfer`](/ja/blockchain/instructions.md#transfer) は、`owned_by` を変更します。
- [`SetKeyValue` と `RemoveKeyValue`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) は、NFT のメタデータを更新します。

## ローカルで試す {#try-it-locally}

以下の例では、ローカルネットワークを起動済みで、[CLI ガイド](/ja/get-started/operate-iroha-via-cli.md)で生成したクライアント設定があることを前提とします。トランザクションを送信するコマンドでは、`--fee-payer authority` で手数料の支払者を指定します：

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

生成したローカルネットワークでは、クライアント用のアプリケーションドメインは登録されません。`NFT_DOMAIN` には、署名アカウントが所有するドメイン、またはそのアカウントが `CanRegisterNft` 権限を持つドメインを指定してください。ドメインの作成には、[ドメイン](/ja/blockchain/domains.md#registration)に記載された宣言型の `app alias setup plan` と `app alias setup apply` の手順を使います。

NFT を登録します。登録では、初期の内容の JSON を標準入力から読み取ります：

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT を直接確認してから、すべての NFT を一覧表示します：

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

メタデータキーを追加し、NFT をもう一度読み取ります：

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

メタデータキーを削除します：

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

必要に応じて NFT を移転します。`ledger nft get` の `owned_by` から現在の所有者を確認し、`account list --all` で移転先のアカウント ID を探します。

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

手順を終えたら、例の NFT を削除します。NFT のドメインの所有者は、別のアカウントに移転した後でも削除できます：

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## クエリとイベント {#queries-and-events}

NFT を一覧表示するには [`FindNfts`](/ja/reference/queries.md#assets-nfts-and-rwas)、1 つを読み取るには [`FindNftById`](/ja/reference/queries.md#assets-nfts-and-rwas)、アカウントが所有する NFT を一覧表示するには [`FindNftsByAccountId`](/ja/reference/queries.md#assets-nfts-and-rwas) を使います。

NFT の登録、削除、移転、メタデータの更新では、NFT データイベントが発行されます。台帳の変更を購読する場合や、NFT のライフサイクルイベントに反応するトリガーを構築する場合は、`Nft` データイベントフィルターを使ってください。

## 権限 {#permissions}

ドメインの所有者は、その中の NFT を管理します。NFT の所有者はそれを移転できますが、トークンがなければ、内容の変更や削除はできません：

| 操作 | 既定で実行できるアカウント | 別のアカウントに必要なトークン |
| --- | --- | --- |
| NFT を登録する | ドメインの所有者 | `CanRegisterNft` |
| NFT の登録を解除する | ドメインの所有者 | `CanUnregisterNft` |
| NFT を移転する | NFT の所有者またはドメインの所有者 | `CanTransferNft` |
| NFT の内容を変更する | ドメインの所有者 | `CanModifyNftMetadata` |

これらのルールはネットワークの[エグゼキューター](/ja/blockchain/permissions.md#runtime-validators)が適用するため、エグゼキューターをアップグレードすれば、ネットワークの認可をカスタマイズできます。既定のトークンの一覧は、[権限トークン](/ja/reference/permissions.md)を参照してください。

## NFT の販売 {#selling-nfts}

単純な移転では、代金を受け取れません。データモデルには固定価格の販売もあります。売り手が NFT を価格付きで出品し、買い手が支払いと受け取りを 1 ステップで行います。既定のエグゼキューターは、これらの命令を拒否します。[NFT の販売オファー](/ja/blockchain/financial-instruments.md#nft-offers)を参照してください。

## NFT を選ぶ場合 {#choosing-nfts}

NFT は、一意性と所有権が重要なレコードに使ってください：

- 証明書、バッジ、ライセンス、アテステーション
- メンバーシップまたはアクセスのレコード
- アイデンティティに結び付けられた、またはアカウントが所有するアプリケーションレコード
- オフチェーンのメディア、ドキュメント、マニフェストへの参照

代替可能な残高には数値資産を使い、データが既存の台帳オブジェクトの小さな属性にすぎない場合は、単純な[メタデータ](/ja/blockchain/metadata.md)を使ってください。

関連項目：

- [資産](/ja/blockchain/assets.md)
- [メタデータ](/ja/blockchain/metadata.md)
- [命令](/ja/blockchain/instructions.md)
- [クエリ](/ja/blockchain/queries.md)
