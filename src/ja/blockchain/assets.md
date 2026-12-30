---
translation_locale: ja
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# 資産 {#assets}

Iroha の資産は、アカウントが保有する数値の残高です。個々の残高はすべて `AssetDefinition` を指し、この定義が、その資産の名前の付け方、ミント、表示、分割の方法を記述します。

## 資産定義 {#asset-definition}

`AssetDefinition` には、次のものが含まれます：

- `id`：資産定義の正規のアドレス
- `name`：人が読める表示名
- `description`：人が読める説明（任意）
- `alias`：`<name>#<domain>.<dataspace>` または `<name>#<dataspace>` 形式のエイリアス（任意）
- `spec`：残高の数値精度と制約
- `mintable`：ミントの可否に関するポリシー
- `logo`：`SoraFS` URI（任意）
- `metadata`：任意のキーと値のメタデータ
- `balance_scope_policy`: 残高をグローバルに扱うか、データスペース内に制限するかを定めるポリシー
- `owning_domain`：定義が属するドメイン（ある場合）
- `owned_by`：定義を登録した、または所有するアカウント
- `total_quantity`：発行済みの総数量
- `confidential_policy`：シールドされた資産の操作に関するポリシー

資産定義 ID は、正規の不透明なアドレスです。ドメインと名前から定義を構築した場合、Iroha は、UX とクエリのためにそのドメインと名前のプロジェクションを保持できますが、正規のテキスト形式は生成されたアドレスです。

## 資産残高 {#asset-balance}

`Asset` には、次のものが含まれます：

- `id`：`AssetId`。資産定義、保有者のアカウント、任意の残高スコープを組み合わせたもの
- `value`：`Quantity` 型の残高。負の値にはできない

保有者のアカウントは、ドメインを含まない正規の識別子を持ちます。資産定義は、`payments.universal` など、データスペース名で修飾されたドメインの下に対応付けることができます。

資産定義の最初の所有者は、その定義を登録したアカウントです。ジェネシスでは資産定義の所有権を財務部門に、ドメインの所有権をカストディアンに割り当てます。ジェネシス後も財務部門が発行権限を保持します。ドメインを譲渡しても、譲渡先にミント権限が与えられたり、顧客の残高が移動したりすることはありません。

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## ミント可能性 {#mintability}

資産定義は、次のミントモードに対応しています：

| モード | 意味 |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | 供給量は変動します。資産のミントとバーンを繰り返し実行できます。 |
| `Once` | 供給量が固定されたトークンです。1 回だけミントでき、その後はバーンできます。 |
| `Not` | 供給量が固定されたトークンです。バーンはできますが、再びミントすることはできません。 |
| `Limited(n)` | ポリシーにより、限られた回数の追加操作で新しい資産単位を発行できます。 |

通常の供給量が変動する資産には `Infinitely` を、供給量が固定された資産や上限のある資産には `Once` または `Limited(n)` を使用してください。資産の供給量がすでに確立されている場合を除き、最初のポリシーとして `Not` を使用しないでください。

## 残高の範囲 {#balance-scope}

`balance_scope_policy` は、残高の区分方法を制御します：

- `Global`：アカウントと資産定義の組み合わせごとに、残高の区分は 1 つ
- `DataspaceRestricted`: データスペースの文脈ごとに残高を分ける

同じ資産定義を複数の SORA Nexus データスペースで使いながら、残高を相互に分離しておく必要がある場合は、データスペース内に制限した残高が役立ちます。

## Taira で試す {#try-it-on-taira}

次の読み取り専用の呼び出しは、公開 Taira テストネット上の実際の資産定義を表示します：

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

現在の Taira XOR 手数料の資産定義を検索します：

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

メタデータを持つ定義を探します：

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

三つの例はいずれも読み取り操作です。Taira で資産を発行、焼却、送金する場合は、フォーセットから資金供給を受けたアカウントを使い、[Taira と Minamoto で SORA Nexus 向けアプリケーションを開発する](/ja/get-started/sora-nexus-dataspaces.md)に記載されたガード付きの手順に従ってください。

手数料を支払う Taira の資産操作では、まず[Taira でテストネット XOR を取得する](/ja/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)に記載された、事前準備を伴うフォーセットの手順で署名者に資金を供給します。次に、`ledger asset mint`、`ledger asset burn`、`ledger asset transfer` の各コマンドに `--fee-payer authority` を指定します。CLI は署名前に、Taira の手数料資産建てで正確な手数料を見積もります。

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## 命令 {#instructions}

資産は、Iroha 特殊命令で登録、ミント、バーン、移転できます：

- [`Register` と `Unregister`](/ja/blockchain/instructions.md#un-register)
- [`Mint` と `Burn`](/ja/blockchain/instructions.md#mint-burn)
- [`Transfer`](/ja/blockchain/instructions.md#transfer)
- [`SetKeyValue` と `RemoveKeyValue`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue)

既定では、次のルールが適用されます。

| 操作 | 実行できる主体 | 他のアカウント用のトークン |
| --- | --- | --- |
| ドメインに定義を登録する | ドメインの所有者 | なし |
| ミント | 定義の所有者 | `CanMintAssetWithDefinition`、`CanMintAssetToAccount` |
| バーン | 残高の保有者または定義の所有者 | `CanBurnAsset`、`CanBurnAssetWithDefinition` |
| 残高を移転する | 残高の保有者 | `CanTransferAsset`、`CanTransferAssetWithDefinition` |

定義の所有者は、アカウントを制限することもできます。移転をブロックする、一定期間に送り出せる額に上限を設ける、残高に上限を設ける、といった制限があります。[資産移転の制御](/ja/blockchain/financial-instruments.md#asset-transfer-controls)を参照してください。

関連項目：

- [CLI ガイド](/ja/get-started/operate-iroha-via-cli.md)
- [Rust チュートリアル](/ja/guide/tutorials/rust.md)
- [Python チュートリアル](/ja/guide/tutorials/python.md)
- [JavaScript/TypeScript チュートリアル](/ja/guide/tutorials/javascript.md)
- [データモデル](/ja/blockchain/data-model.md)
- [NFT](/ja/blockchain/nfts.md)
- [ネイティブ資産エスクロー](/ja/blockchain/escrow.md)
- [金融商品](/ja/blockchain/financial-instruments.md)
