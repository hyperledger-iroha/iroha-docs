---
translation_locale: zh-hant
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama 中的確定性與隨機性 {#determinism-and-randomness-in-kotodama}

每個驗證者都必須根據交易和已提交的狀態計算出相同的結果。合約不能將本地時鐘、作業系統亂數產生器、網路回應或特定於硬體的結果用作共識輸入。

`context::block_height()` 回傳目前正在生成的區塊的高度。`context::transaction_time_ms()` 回傳已簽名交易的建立時間，該時間由簽名者在節點准入容差範圍內選擇；觸發器呼叫則會改為獲得區塊頭的建立時間。對於簽名者不應能夠影響的截止時間，請使用區塊高度。這兩個值都是可預測的，不提供保密的隨機性。

## 精確的紀元種子 {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` 讀取該確切非負紀元的已提交種子。存在的種子恰好為 32 位元組。編譯器會拒絕超出範圍的紀元字面值。執行階段紀元若超出 `0..=18446744073709551615` 會觸發陷阱；沒有已提交種子的紀元回傳 `Option::none`。不存在隱式回退到最新種子的行為。在 `koto test` 中，`vrf_epoch_seed(epoch, seed)` 測試資料操作會為一個確切紀元設定種子；沒有測試資料種子的紀元讀取結果為 `Option::none`。

已發布的種子是公開的。對其進行雜湊運算會產生另一個確定性的公開值。使用未來種子的協議必須在該種子公開之前對其參與者和輸入作出承諾，並規定發布延遲時如何處理。

## 先提交、後揭示 {#commit-before-reveal}

承諾會隱藏一個選擇，直到其 `nonce` 被披露。請在用戶端生成一個不可預測的 `nonce`，在承諾階段對其保密，並對一條將 `choice` 與其 `player` 和 `contract` 繫結的帶型別記錄進行雜湊。

`codec::encode` 回傳一個規範的 Norito `EntrypointReturnRecordV1`，其中包含確切公共值模式的雜湊和編碼後的值原子。模式雜湊包括名義型別身份、欄位順序和巢狀值型別。這樣可以避免有歧義的字串拼接，同時也為帳戶識別碼提供規範的位元組表示。

此範例開啟一個固定的輪次。它為每位玩家接受一個承諾，在揭示開始之前關閉承諾提交，檢查完整的原像，並在成功揭示後移除對應的承諾。它會發出被揭示的選擇；它不會分配獎品，也不會把可選的揭示變成無偏的隨機性。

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

使用對應的製品在本地執行 `digest_for` 來準備承諾。將預期的部署地址作為 `contract` 位元組參數傳入：即其規範的 60 位元組 `irohac1…` 文字按 UTF-8 編碼後的位元組，而不是 Norito 封裝或合約的程式碼雜湊。`address` 檢視回傳這些公開位元組，且不接受任何秘密輸入。純 `digest_for` 檢視不讀取本地呼叫上下文，因此離線 VM 可以準確地準備出預期實例所驗證的摘要。不同的實例地址或玩家會產生不同的承諾。**在揭示階段之前，不要將 `nonce` 傳送到遠端檢視端點**。最終揭示交易中的 `nonce` 按設計是公開的。自行編碼該值的用戶端必須使用確切製品的 `Commitment` 模式和規範的 Norito 值記錄格式。

該測試僅使用確定性的測試資料位元組。生產環境中的 `nonce` 值應使用用戶端的密碼學安全亂數產生器生成。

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

參與者可以在看到其他人的選擇後扣留自己的揭示。組合多個揭示的應用需要明確的截止時間、缺失揭示規則，以及其協議所需的任何經濟懲罰。僅靠先提交後揭示的機制無法解決這一激勵問題。

有關基本語言和測試語法，請參閱 [Kotodama 語言之旅](./kotodama.md)。同一合約和測試在固定提交中以 [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) 和 [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) 的形式進行追蹤。
