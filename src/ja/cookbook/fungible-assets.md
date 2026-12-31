---
translation_locale: ja
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# 代替可能資産 {#fungible-assets}

## 達成できること {#outcome}

独自のトークンを作成します。Taira で稼働中の資産定義を調べ、生成されたローカルネットワークで資産の登録、ミント、移転、バーンを行い、残高を確認します。このレシピでは、プレフィックスのない正規の Base58 資産定義 ID、ドメインで修飾されたエイリアス、ドメインを含まない I105 アカウント ID、明示的な手数料の支払いを使用します。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Node.js 24、および最新の `iroha`、`kagami`、`musubi` のバイナリ。
- Taira への読み取り専用アクセス。
- 書き込みの手順では、[Iroha の起動](/ja/get-started/launch-iroha.md)で生成したローカルネットワーク。`./localnet/client.toml` があり、Torii が `http://127.0.0.1:8080` で動作しているもの。

## 手順 {#steps}

### 1. 署名者なしで Taira の定義を調べる {#_1-inspect-taira-definitions-without-a-signer}

資産の定義には、不透明なBase58 ID、表示名、資産発行ポリシー、数値スケール、オプションの別名、所有者、オプションの所有ドメインまたはデータスペース、残高ポリシー、および総数量が含まれます。具体的な残高には、保有しているアカウントとオプションのデータスペーススコープも含まれます。

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript 版は `node taira-assets.mjs` で実行します。公開される資産 ID は、何も付いていない Base58 値です。`cookbook_credit#docs.universal` のような読みやすい値は、これらの ID のいずれかに解決されるエイリアスです。

### 2. ローカルの認可主体と宛先を準備する {#_2-prepare-the-local-authority-and-destination}

すべての資産定義は、その作成者が所有するドメインに属します。ローカルのクライアントアカウント用にドメインを取得します：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

クライアントのアカウント ID を公開鍵から導出し、資産を受け取る 2 つ目のアカウントを作成します。秘密鍵が出力されることはありません。

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

このネットワークですでに別のレシピを実行している場合は、`musubi`、`kagami`、`account register` の各コマンドを省略し、変数だけを設定してください。

### 3. 数値資産の定義を登録する {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` のようなエイリアスを使うと、Base58 ID の代わりに読みやすい名前を使用できます。ドメインの所有者は、そのドメインの資産エイリアスを管理する権限を自分に付与できます：

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI が受け付ける `payload` は、空白を含まない[正規の JSON](/ja/blockchain/metadata.md#json-input-for-the-cli) だけです。

定義を登録します。スケール `2` では、小数点以下 2 桁まで使用できます。`--mint-once` を省略すると、既定の `Infinitely` ポリシーのままになります。

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

この ID は、プライベートネットワーク用の例です。Taira 上の定義には、固有の ID と、自分のアカウントがそのネットワークでリースしているドメインが必要です。Rust では、`AssetDefinitionId::derive_from_components(domain, name)` を使って、ドメインと資産名から有効な ID を導出できます。

### 4. ミント、移転、バーンを行う {#_4-mint-transfer-and-burn}

すべての書き込みコマンドでは、手数料支払者として認可主体を明示的に指定します。CLI は署名前に対象トランザクションの正確な手数料見積もりを提示し、既定では完了を待機します。

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

バーンの後は、移転元の残高が `64.50`、移転先の残高が `25.50`、総量が `90.00` になります。

::: warning 権限の境界

Taira では、すべての書き込みに `--fee-payer authority` を使用してください。CLI は署名前に、Taira の手数料資産で表した正確な手数料の見積もりを提示します。登録には定義の `--domain` を所有していることが必要で、エイリアスにはさらに `CanManageAssetDefinitionAlias` が必要です。発行には、定義を所有しているか、`CanMintAssetWithDefinition` または `CanMintAssetToAccount` を保持していることが必要です。転送と破棄には、元の残高に対する権限が必要です。フォーセットから資金提供されたアカウントが、自動的に発行者になるわけではありません。

:::

## 確認する {#verify}

両方の具体的な残高を読み取り、続いて定義を読み取ります。成功の判断基準は、この実行後の状態のクエリです。送信のレシートだけでは成功とはいえません。最後のコマンドは、すべての保有者を一覧表示します：

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

アプリケーションのアサーションでは、数値を 2 進浮動小数点値ではなく固定小数点の 10 進数として比較し、アカウントだけでなく定義 ID も検証してください。

## トラブルシューティング {#troubleshooting}

- `#` を含む ID は、エイリアスまたは具体的な残高のリテラルであり、正規の資産定義 ID ではありません。`--definition` には Base58 の値だけを指定するか、バインド済みのエイリアスを `--definition-alias` で渡してください。
- `Scale` エラーは、数量の小数部の桁数が、定義で許可された桁数を超えていることを意味します。
- `Mintability` による拒否は、`Once`、`Not`、`Limited(n)` のいずれかのポリシーによって、ミントの回数が使い切られたか、ミントが許可されていないことを意味します。履歴を書き換えないでください。定義のクエリが返すポリシーに従ってください。
- 既定では、未登録のアカウント ID への移転によって、そのアカウントが作成されます。ネットワークによってはこの機能を無効にできるため、ステップ 2 で先に移転先を登録しています。
- `Can't register asset definition` は、署名者が `--domain` のドメインを所有していないことを意味します。`CanManageAssetDefinitionAlias` に関するエラーは、エイリアスの権限が付与されていないことを意味します。
- 手数料による拒否は、命令が実行される前に発生します。支払者を選択し、その XOR 残高を確認してください。
- 固定のローカル定義が以前の実行ですでに存在する場合は、新しいローカルネットワークを生成して起動するか、既存の状態のまま続行してください。Base58 の ID の代わりに、不正な形式のランダムな文字列を使用することは決してしないでください。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおける資産ライフサイクルの統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [固定されたコミットにおける Rust の資産構築の例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [資産](/ja/blockchain/assets.md)
- [命令](/ja/blockchain/instructions.md)
- [権限トークン](/ja/reference/permissions.md)
- [JavaScript と TypeScript](/ja/guide/tutorials/javascript.md)
