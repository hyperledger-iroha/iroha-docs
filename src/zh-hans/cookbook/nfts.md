---
translation_locale: zh-hans
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## 结果 {#outcome}

查看 Taira 上的 NFT 状态，然后在生成的本地网络上注册、更新、转移和查询一个唯一的 NFT。该工作流使用完全限定的 `name$domain.dataspace` NFT ID 和规范的 I105 所有者 ID。

## 前提条件 {#prerequisites}

- `curl`、`jq`，以及当前的 `iroha`、`kagami` 和 `musubi` 二进制文件。
- 对 Taira 的只读访问。
- 对于写入，需要按照[启动 Iroha](/zh-hans/get-started/launch-iroha.md) 生成的本地网络，包含 `./localnet/client.toml`，并且 Torii 位于 `http://127.0.0.1:8080`。

## 步骤 {#steps}

### 1. 查看公共 Taira 集合 {#_1-inspect-the-public-taira-collection}

空页表示读取成功：它说明所请求的页中没有可见的 NFT。

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT 是唯一的记录，而不是数值余额。它们有一个 ID、一个所有者和一个紧凑的 JSON 值映射。集合将该映射称为 `metadata`；NFT 记录和 `iroha` CLI 将其称为 `content`。

### 2. 准备本地所有者 ID {#_2-prepare-local-owner-ids}

NFT 属于一个域，域的所有者可以在其中注册 NFT。为本地客户端账户获取一个域：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

在不暴露私钥的情况下派生客户端的账户 ID，然后创建第二个账户来接收 NFT：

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

如果已在此网络上运行过另一个示例，跳过 `musubi`、`kagami` 和 `account register` 命令，只设置变量。

`$` 分隔符属于 NFT 文本形式。保留完整的 `docs.universal` 域和数据空间后缀。

### 3. 使用初始内容注册 NFT {#_3-register-the-nft-with-initial-content}

CLI 从标准输入读取初始 JSON 对象。当前的授权账户成为所有者。

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. 更新内容映射 {#_4-update-the-content-map}

元数据值是 JSON。设置一个键会插入或替换该条目，不会替换整个 NFT 记录。

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. 转移所有权 {#_5-transfer-ownership}

提供两个规范的 I105 账户 ID。别名必须先经过解析，才能用作 `--from` 或 `--to`。

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning 权限边界

使用 `taira.client.toml` 和你的账户在 Taira 上租用的域，相同的命令也可在该网络上使用。如果账户不拥有该域或 NFT，则需要相应的确切权限：`CanRegisterNft`、`CanTransferNft`、`CanUnregisterNft` 或 `CanModifyNftMetadata`。

:::

### 6. 在合约中使用 NFT {#_6-use-nfts-in-a-contract}

对于由合约拥有的工作流，Kotodama 提供带类型的 NFT 宿主调用。此示例注册一个 NFT，转移它，更新其内容，然后将其移除：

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

两个固定的账户 ID 是测试值。它们不是 CLI 操作步骤中的 `CURRENT_OWNER` 和 `NEW_OWNER`。对于应用程序合约，将账户作为参数接收，然后按照[智能合约](./smart-contracts.md)编译、测试、部署并调用合约。合约以自己的账本账户执行操作，因此该账户需要对域和 NFT 的权限。

## 验证 {#verify}

直接读取该 NFT，并断言其所有者已改变，而其内容仍附加在其上：

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

要查找某个账户拥有的所有 NFT，对集合进行过滤：

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## 故障排除 {#troubleshooting}

- 始终写出 NFT ID 的完整 `name$domain.dataspace` 形式。在 shell 中，用单引号将其引起来，以免 `$` 被展开。
- 重复注册相同的 NFT ID 会被拒绝。使用新的本地网络，或为另一条记录选择稳定的新 ID。
- 元数据输入必须是标准输入上的有效 JSON。没有 JSON 引号的 shell 字符串不是元数据值。
- 由当前所有者以外的账户签名的转移，需要拥有该 NFT 的域名或具备确切的 `CanTransferNft` 授权；更改 `--from` 不会改变签名者。
- 转移只会变更 `owned_by`。元数据更新和取消注册仍由域名所有者，或持有该 NFT 的 `CanModifyNftMetadata` 或 `CanUnregisterNft` 的账户负责；新所有者可以再将其转移出去。
- Taira 可能返回空的 NFT 集合。不要将 `items: []` 视为 NFT 指令不可用的证明。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的 NFT 集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [固定提交版本中的 Kotodama NFT 宿主调用测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [固定提交版本中的精确 Kotodama NFT 生命周期测试数据](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [固定提交中的 Kotodama 文档示例测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/zh-hans/blockchain/nfts.md)
- [元数据](/zh-hans/blockchain/metadata.md)
- [指令](/zh-hans/blockchain/instructions.md)
- [权限令牌](/zh-hans/reference/permissions.md)
