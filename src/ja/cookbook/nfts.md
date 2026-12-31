---
translation_locale: ja
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## 達成できること {#outcome}

Taira の NFT の状態を確認し、次に、生成したローカルネットワークで一意の NFT を登録、更新、移転、照会します。このワークフローでは、`name$domain.dataspace` 形式の完全修飾された NFT ID と、所有者の正規の I105 ID を使用します。

## 前提条件 {#prerequisites}

- `curl`、`jq`、および最新の `iroha`、`kagami`、`musubi` のバイナリ。
- Taira への読み取り専用アクセス。
- 書き込みでは、[Iroha の起動](/ja/get-started/launch-iroha.md)で生成したローカルネットワーク。`./localnet/client.toml` があり、Torii が `http://127.0.0.1:8080` で動作しているもの。

## 手順 {#steps}

### 1. 公開 Taira のコレクションを確認する {#_1-inspect-the-public-taira-collection}

空のページは、読み取りが成功したことを示します。要求したページに、表示可能な NFT がないという意味です。

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT は数値の残高ではなく、一意のレコードです。ID、1 人の所有者、JSON 値のコンパクトなマップを持ちます。このマップは、コレクションでは `metadata`、NFT レコードと `iroha` CLI では `content` と呼ばれます。

### 2. ローカルの所有者 ID を準備する {#_2-prepare-local-owner-ids}

NFT はドメインに属し、ドメインの所有者はそこに NFT を登録できます。ローカルのクライアントアカウント用にドメインを取得します：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

秘密鍵を公開せずにクライアントのアカウント ID を導出し、NFT を受け取る 2 つ目のアカウントを作成します：

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

このネットワークですでに別のレシピを実行している場合は、`musubi`、`kagami`、`account register` の各コマンドを省略し、変数だけを設定してください。

区切り文字 `$` は、NFT のテキスト形式の一部です。ドメインとデータスペースのサフィックス `docs.universal` は、省略せずにすべて残してください。

### 3. 初期コンテンツを指定して NFT を登録する {#_3-register-the-nft-with-initial-content}

CLI は、最初の JSON オブジェクトを標準入力から読み取ります。現在の認可主体が所有者になります。

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. コンテンツマップを更新する {#_4-update-the-content-map}

メタデータの値は JSON です。キーを設定すると、その 1 つのエントリが挿入または置換されます。NFT のレコード全体が置き換えられることはありません。

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. 所有権を移転する {#_5-transfer-ownership}

両方の正規の I105 アカウント ID を指定してください。エイリアスは、`--from` または `--to` として使用する前に解決する必要があります。

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning 権限の境界

`taira.client.toml` と、自分のアカウントがそこでリースしているドメインを使えば、同じコマンドが Taira でも動作します。ドメインまたは NFT を所有していないアカウントには、`CanRegisterNft`、`CanTransferNft`、`CanUnregisterNft`、`CanModifyNftMetadata` のうち該当する権限が必要です。

:::

### 6. コントラクトで NFT を使用する {#_6-use-nfts-in-a-contract}

コントラクトが所有するワークフロー向けに、Kotodama は型付きの NFT ホスト呼び出しを提供しています。この例では、NFT を登録し、移転し、その内容を更新して、削除します：

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

固定された 2 つのアカウント ID はテスト用の値です。CLI の手順で使った `CURRENT_OWNER` と `NEW_OWNER` ではありません。アプリケーションのコントラクトでは、アカウントを引数として受け取るようにし、[スマートコントラクト](./smart-contracts.md)の手順に従って、コンパイル、テスト、デプロイ、呼び出しを行ってください。コントラクトは専用の台帳アカウントとして動作するため、そのアカウントにドメインと NFT に対する権限が必要です。

## 確認する {#verify}

NFT を直接読み取り、所有者が変わり、内容が付いたままであることをアサートします：

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

アカウントが所有するすべての NFT を見つけるには、コレクションをフィルターします：

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## トラブルシューティング {#troubleshooting}

- NFT ID は、必ず `name$domain.dataspace` の完全な形式で記述してください。シェルでは、`$` が展開されないようにシングルクォートで囲みます。
- 同じ NFT ID を繰り返し登録すると拒否されます。新しいローカルネットワークを使用するか、別のレコードには新しい固定の ID を選択してください。
- メタデータの入力は、標準入力で渡す有効な JSON でなければなりません。JSON の引用符がないシェル文字列は、メタデータの値ではありません。
- 現在の所有者以外のアカウントによって署名された譲渡には、NFT のドメインの所有権、または正確な `CanTransferNft` の付与が必要です。`--from`を変更しても暗号署名者は変わりません。
- 譲渡で変わるのは `owned_by` だけです。メタデータの更新と登録解除は、引き続きドメインの所有者、またはその NFT に対する `CanModifyNftMetadata` か `CanUnregisterNft` を保持するアカウントが行います。新しい所有者はそれをさらに譲渡できます。
- Taira は、空の NFT コレクションを返すことがあります。`items: []` を、NFT 命令が利用できないことの証拠として扱わないでください。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおける NFT の統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [固定されたコミットにおける Kotodama の NFT ホスト呼び出しテスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [固定されたコミットにおける Kotodama の NFT ライフサイクルの正確なテストデータ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [固定されたソースコードのリビジョンでの Kotodama ドキュメント例テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/ja/blockchain/nfts.md)
- [メタデータ](/ja/blockchain/metadata.md)
- [命令](/ja/blockchain/instructions.md)
- [権限トークン](/ja/reference/permissions.md)
