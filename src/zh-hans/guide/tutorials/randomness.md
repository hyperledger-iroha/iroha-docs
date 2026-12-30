---
translation_locale: zh-hans
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama 中的确定性与随机性 {#determinism-and-randomness-in-kotodama}

每个验证者都必须根据交易和已提交的状态计算出相同的结果。合约不能将本地时钟、操作系统随机数生成器、网络响应或特定于硬件的结果用作共识输入。

`context::block_height()` 返回当前正在生成的区块的高度。`context::transaction_time_ms()` 返回已签名交易的创建时间，该时间由签名者在节点准入容差范围内选择；触发器调用则会改为获得区块头的创建时间。对于签名者不应能够影响的截止时间，请使用区块高度。这两个值都是可预测的，不提供保密的随机性。

## 精确的纪元种子 {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` 读取该确切非负纪元的已提交种子。存在的种子恰好为 32 字节。编译器会拒绝超出范围的纪元字面量。运行时纪元若超出 `0..=18446744073709551615` 会触发陷阱；没有已提交种子的纪元返回 `Option::none`。不存在隐式回退到最新种子的行为。在 `koto test` 中，`vrf_epoch_seed(epoch, seed)` 测试数据操作会为一个确切纪元设置种子；没有测试数据种子的纪元读取结果为 `Option::none`。

已发布的种子是公开的。对其进行哈希运算会产生另一个确定性的公开值。使用未来种子的协议必须在该种子公开之前对其参与者和输入作出承诺，并规定发布延迟时如何处理。

## 先提交、后揭示 {#commit-before-reveal}

承诺会隐藏一个选择，直到其 `nonce` 被披露。请在客户端生成一个不可预测的 `nonce`，在承诺阶段对其保密，并对一条将 `choice` 与其 `player` 和 `contract` 绑定的带类型记录进行哈希。

`codec::encode` 返回一个规范的 Norito `EntrypointReturnRecordV1`，其中包含确切公共值模式的哈希和编码后的值原子。模式哈希包括名义类型身份、字段顺序和嵌套值类型。这样可以避免有歧义的字符串拼接，同时也为账户标识符提供规范的字节表示。

此示例开启一个固定的轮次。它为每位玩家接受一个承诺，在揭示开始之前关闭承诺提交，检查完整的原像，并在成功揭示后移除对应的承诺。它会发出被揭示的选择；它不会分配奖品，也不会把可选的揭示变成无偏的随机性。

```kotodama file=commit_reveal.ko
seiyaku CommitReveal {
    error enum CommitmentError {
        InvalidWindow = 1,
        CommitClosed = 2,
        RevealClosed = 3,
        InvalidDigest = 4,
        Duplicate = 5,
        Missing = 6,
        InvalidNonce = 7,
        Mismatch = 8,
    }

    struct Commitment {
        string domain,
        bytes contract,
        AccountId player,
        int choice,
        bytes nonce,
    }

    event Revealed {
        AccountId player,
        int choice,
    }

    state int commit_deadline;
    state int reveal_deadline;
    state StateMap<AccountId, bytes> Commitments;

    hajimari(int commit_until, int reveal_until) {
        require(context::block_height() < commit_until, CommitmentError::InvalidWindow);
        require(commit_until < reveal_until, CommitmentError::InvalidWindow);
        commit_deadline = commit_until;
        reveal_deadline = reveal_until;
    }

    fn commitment_digest(bytes contract, AccountId player, int choice, bytes nonce) -> bytes {
        require(bytes::len(value: nonce) >= 32, CommitmentError::InvalidNonce);
        require(bytes::len(value: nonce) <= 256, CommitmentError::InvalidNonce);
        return crypto::blake2b256(
            value: codec::encode(
                value: Commitment {
                    domain: "KotodamaCommitRevealV1",
                    contract: contract,
                    player: player,
                    choice: choice,
                    nonce: nonce,
                },
            ),
        );
    }

    view fn address() authorize(anyone) -> bytes {
        return context::seiyaku_address();
    }

    view fn digest_for(
        bytes contract,
        AccountId player,
        int choice,
        bytes nonce,
    ) authorize(anyone) -> bytes {
        return commitment_digest(contract: contract, player: player, choice: choice, nonce: nonce);
    }

    kotoage fn commit(bytes digest) authorize(anyone) {
        require(context::block_height() <= commit_deadline, CommitmentError::CommitClosed);
        require(bytes::len(value: digest) == 32, CommitmentError::InvalidDigest);
        let player = context::authority();
        require(!Commitments.contains(key: player), CommitmentError::Duplicate);
        Commitments[player] = digest;
    }

    kotoage fn reveal(int choice, bytes nonce) authorize(anyone) {
        require(context::block_height() > commit_deadline, CommitmentError::RevealClosed);
        require(context::block_height() <= reveal_deadline, CommitmentError::RevealClosed);
        let player = context::authority();
        let expected = Commitments.get(key: player).expect(CommitmentError::Missing);
        let actual = commitment_digest(
            contract: context::seiyaku_address(),
            player: player,
            choice: choice,
            nonce: nonce,
        );
        require(actual == expected, CommitmentError::Mismatch);
        let _ = Commitments.remove(key: player);
        emit Revealed {
            player: player,
            choice: choice,
        };
    }
}
```

使用对应的制品在本地运行 `digest_for` 来准备承诺。将预期的部署地址作为 `contract` 字节参数传入：即其规范的 60 字节 `irohac1…` 文本按 UTF-8 编码后的字节，而不是 Norito 封装或合约的代码哈希。`address` 视图返回这些公开字节，且不接受任何秘密输入。纯 `digest_for` 视图不读取本地调用上下文，因此离线 VM 可以准确地准备出预期实例所验证的摘要。不同的实例地址或玩家会产生不同的承诺。**在揭示阶段之前，不要将 `nonce` 发送到远程视图端点**。最终揭示交易中的 `nonce` 按设计是公开的。自行编码该值的客户端必须使用确切制品的 `Commitment` 模式和规范的 Norito 值记录格式。

该测试仅使用确定性的测试数据字节。生产环境中的 `nonce` 值应使用客户端的密码学安全随机数生成器生成。

```kotodama file=commit_reveal.test.ko test
module CommitRevealTests {
    koto_test { target: "commit_reveal.ko" }

    fixture players {
        actor("alice");
        actor("bob");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "players")]
    fn commitment_binds_the_player_and_closes_after_reveal() {
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 10,
                reveal_until: 20,
            },
        );
        let nonce = b"0123456789abcdef0123456789abcdef";
        let player = test::actor_account(actor: "alice");
        let target = test::invoke_kotoage(kotoage: "address", arguments: {});
        let digest = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: target,
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        let other_a = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: b"irohac1qyqqqqqqqqqqqq8y2pcrtkxvkrn5nt74kjjkjcst6kc56qcqa2dqp",
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        let other_b = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: b"irohac1qyqqqqqqqqqqqqpze5aq5vfxha4qlvu4q80e0ff4yesw50c37z96q",
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        test::assert(other_a != other_b);
        test::invoke_kotoage_as(actor: "alice", kotoage: "commit", arguments: { digest: digest });
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: digest },
            expected: CommitmentError::Duplicate,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::RevealClosed,
        );
        test::invoke_kotoage_as(actor: "bob", kotoage: "commit", arguments: { digest: digest });
        test::set_block_height(height: 11);
        test::expect_reject_as(
            actor: "bob",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::Mismatch,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 8,
                nonce: nonce,
            },
            expected: CommitmentError::Mismatch,
        );
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::Missing,
        );
    }

    #[test(fixture = "players")]
    fn deadlines_and_nonce_bounds_are_enforced() {
        test::expect_reject_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 0,
                reveal_until: 20,
            },
            expected: CommitmentError::InvalidWindow,
        );
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 10,
                reveal_until: 20,
            },
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: b"short" },
            expected: CommitmentError::InvalidDigest,
        );
        let player = test::actor_account(actor: "alice");
        let target = test::invoke_kotoage(kotoage: "address", arguments: {});
        test::expect_reject_as(
            actor: "alice",
            kotoage: "digest_for",
            arguments: {
                contract: target,
                player: player,
                choice: 7,
                nonce: b"short",
            },
            expected: CommitmentError::InvalidNonce,
        );
        test::set_block_height(height: 21);
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: b"0123456789abcdef0123456789abcdef" },
            expected: CommitmentError::CommitClosed,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: b"0123456789abcdef0123456789abcdef",
            },
            expected: CommitmentError::RevealClosed,
        );
    }
}
```

参与者可以在看到其他人的选择后扣留自己的揭示。组合多个揭示的应用需要明确的截止时间、缺失揭示规则，以及其协议所需的任何经济惩罚。仅靠先提交后揭示的机制无法解决这一激励问题。

有关基本语言和测试语法，请参阅 [Kotodama 语言之旅](./kotodama.md)。同一合约和测试在固定提交中以 [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) 和 [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) 的形式进行跟踪。
