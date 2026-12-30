---
translation_locale: my
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama တွင် Determinism နှင့် ကျပန်းဖြစ်မှု {#determinism-and-randomness-in-kotodama}

Validator တိုင်းသည် transaction တစ်ခုနှင့် commit လုပ်ထားသော အခြေအနေမှ တူညီသော ရလဒ်ကို တွက်ချက်ရမည်။ စာချုပ်တစ်ခုသည် ဒေသတွင်း နာရီ၊ operating system ၏ ကျပန်းဂဏန်းထုတ်စနစ်၊ ကွန်ရက်တုံ့ပြန်မှု သို့မဟုတ် hardware အလိုက် ကွဲပြားသော ရလဒ်ကို consensus input အဖြစ် မသုံးနိုင်ပါ။

`context::block_height()` သည် တည်ဆောက်နေဆဲ ဘလော့ခ်၏ အမြင့်ကို ပြန်ပေးသည်။ `context::transaction_time_ms()` သည် လက်မှတ်ထိုးထားသော transaction ၏ ဖန်တီးချိန်ကို ပြန်ပေးပြီး ယင်းကို လက်မှတ်ထိုးသူက နိုဒ်၏ ဝင်ခွင့်သည်းခံနိုင်မှုအတွင်း ရွေးချယ်သည်။ Trigger ခေါ်ဆိုမှုတစ်ခုသည် ယင်းအစား ဘလော့ခ် header ၏ ဖန်တီးချိန်ကို ရရှိသည်။ လက်မှတ်ထိုးသူက လွှမ်းမိုးခြင်း မပြုရသော နောက်ဆုံးသတ်မှတ်ချိန်များအတွက် ဘလော့ခ်အမြင့်များကို သုံးပါ။ တန်ဖိုးနှစ်ခုစလုံးကို ကြိုတင်ခန့်မှန်းနိုင်ပြီး လျှို့ဝှက် ကျပန်းဖြစ်မှုကို မပေးပါ။

## Epoch seed အတိအကျများ {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` သည် ထို အနုတ်မဟုတ်သော epoch အတိအကျအတွက် commit လုပ်ထားသော seed ကို ဖတ်သည်။ ရှိနေသော seed တစ်ခုတွင် bytes 32 ခု အတိအကျ ရှိသည်။ Compiler သည် အပိုင်းအခြားပြင်ပ epoch literal များကို ပယ်ချသည်။ လည်ပတ်ချိန်တွင် `0..=18446744073709551615` ပြင်ပရှိ epoch သည် trap ဖြစ်သည်။ Commit လုပ်ထားသော seed မရှိသည့် epoch သည် `Option::none` ကို ပြန်ပေးသည်။ နောက်ဆုံး seed သို့ သွယ်ဝိုက် ပြန်လှည့်သုံးခြင်း မရှိပါ။ `koto test` တွင် `vrf_epoch_seed(epoch, seed)` စမ်းသပ်ဒေတာ လုပ်ဆောင်ချက်သည် epoch အတိအကျ တစ်ခုကို seed ထည့်ပေးသည်။ စမ်းသပ်ဒေတာ seed မပါသော epoch များကို `Option::none` အဖြစ် ဖတ်သည်။

ထုတ်ပြန်ပြီးသော seed သည် အများသိဖြစ်သည်။ ၎င်းကို ဟက်ရှ်လုပ်ခြင်းသည် deterministic အများသိ တန်ဖိုးနောက်တစ်ခုကို ထုတ်ပေးသည်။ အနာဂတ် seed ကို သုံးသော protocol သည် ထို seed မသိရှိရမီ ၎င်း၏ ပါဝင်သူများနှင့် input များကို commit လုပ်ထားရမည်ဖြစ်ပြီး ထုတ်ပြန်မှု နောက်ကျပါက ဘာဖြစ်မည်ကို သတ်မှတ်ရမည်။

## ထုတ်ဖော်ခြင်းမပြုမီ commit လုပ်ပါ {#commit-before-reveal}

Commitment တစ်ခုသည် ၎င်း၏ `nonce` ကို ထုတ်ဖော်သည်အထိ ရွေးချယ်မှုကို ဖုံးကွယ်ထားသည်။ ခန့်မှန်း၍မရသော `nonce` ကို client ပေါ်တွင် ထုတ်ပြီး commitment အဆင့်အတွင်း လျှို့ဝှက်ထားကာ `choice` ကို ၎င်း၏ `player` နှင့် `contract` တို့နှင့် ချိတ်ဆက်သော typed record တစ်ခုကို ဟက်ရှ်လုပ်ပါ။

`codec::encode` သည် အများသုံး တန်ဖိုး schema အတိအကျ၏ ဟက်ရှ်နှင့် ကုဒ်သွင်းထားသော တန်ဖိုး atom များ ပါဝင်သည့် canonical Norito `EntrypointReturnRecordV1` ကို ပြန်ပေးသည်။ Schema ဟက်ရှ်တွင် nominal type အထောက်အထား၊ field အစီအစဉ်နှင့် အဆင့်ဆင့်ပါဝင်သော တန်ဖိုး type များ ပါဝင်သည်။ ၎င်းသည် မရှင်းလင်းသော string ဆက်စပ်ခြင်းကို ရှောင်ရှားပြီး အကောင့် identifier များကိုလည်း canonical byte ကိုယ်စားပြုမှု ပေးသည်။

ဤဥပမာသည် ပုံသေ အလှည့်တစ်ခုကို ဖွင့်သည်။ ၎င်းသည် ကစားသူတစ်ဦးလျှင် commitment တစ်ခုကို လက်ခံပြီး ထုတ်ဖော်မှုများ မစတင်မီ commitment များကို ပိတ်ကာ preimage တစ်ခုလုံးကို စစ်ဆေးပြီး အောင်မြင်စွာ ထုတ်ဖော်ပြီးနောက် commitment ကို ဖယ်ရှားသည်။ ၎င်းသည် ထုတ်ဖော်ထားသော ရွေးချယ်မှုကို ထုတ်လွှတ်သည်။ ဆုများကို မခွဲဝေသလို ရွေးချယ်နိုင်သော ထုတ်ဖော်မှုကို ဘက်မလိုက်သော ကျပန်းဖြစ်မှုအဖြစ်လည်း မပြောင်းလဲပါ။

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

Commitment ကို ပြင်ဆင်ရန် ကိုက်ညီသော artifact ဖြင့် `digest_for` ကို ဒေသတွင်း၌ လုပ်ဆောင်ပါ။ ရည်ရွယ်ထားသော ဖြန့်ချိလိပ်စာကို `contract` bytes argument အဖြစ် ပေးပါ- ၎င်းသည် UTF-8 အဖြစ် ကုဒ်သွင်းထားသော ၎င်း၏ canonical 60-byte `irohac1…` စာသား ဖြစ်ပြီး Norito wrapper သို့မဟုတ် စာချုပ်၏ ကုဒ်ဟက်ရှ် မဟုတ်ပါ။ `address` view သည် ဤအများသိ bytes များကို ပြန်ပေးပြီး လျှို့ဝှက် input ကို မယူပါ။ သန့်စင်သော `digest_for` view သည် ဒေသတွင်း ခေါ်ဆိုမှု context ကို မဖတ်သောကြောင့် offline VM တစ်ခုသည် ရည်ရွယ်ထားသော instance က စစ်ဆေးမည့် digest အတိအကျကို ပြင်ဆင်နိုင်သည်။ မတူသော instance လိပ်စာ သို့မဟုတ် ကစားသူသည် မတူသော commitment ကို ထုတ်ပေးသည်။ **ထုတ်ဖော်သည့်အဆင့် မတိုင်မီ `nonce` ကို အဝေးရှိ view endpoint သို့ မပို့ပါနှင့်။** နောက်ဆုံး ထုတ်ဖော်သည့် transaction ရှိ `nonce` သည် ဒီဇိုင်းအရ အများသိ ဖြစ်သည်။ တန်ဖိုးကို ကိုယ်တိုင် ကုဒ်သွင်းသော client သည် artifact အတိအကျ၏ `Commitment` schema နှင့် canonical Norito တန်ဖိုးမှတ်တမ်း ပုံစံကို သုံးရမည်။

စမ်းသပ်မှုသည် deterministic စမ်းသပ်ဒေတာ bytes များကိုသာ သုံးသည်။ ထုတ်လုပ်ရေးသုံး `nonce` တန်ဖိုးများကို client ၏ cryptographic လုံခြုံသော ကျပန်းဂဏန်းထုတ်စနစ်ဖြင့် ထုတ်ပါ။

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

ပါဝင်သူများသည် အခြားရွေးချယ်မှုများကို မြင်ပြီးနောက် ၎င်းတို့၏ ထုတ်ဖော်မှုများကို ထိန်းထားနိုင်သည်။ ထုတ်ဖော်မှုများကို ပေါင်းစပ်သော အက်ပ်များသည် အတိအလင်း နောက်ဆုံးသတ်မှတ်ချိန်၊ ထုတ်ဖော်မှု မရှိခြင်းဆိုင်ရာ စည်းမျဉ်းနှင့် ၎င်းတို့၏ protocol လိုအပ်သော စီးပွားရေး ပြစ်ဒဏ် မှန်သမျှ လိုအပ်သည်။ Commit–reveal တစ်ခုတည်းဖြင့် ထိုမက်လုံးပြဿနာကို မဖြေရှင်းနိုင်ပါ။

ဘာသာစကားနှင့် စမ်းသပ်မှု syntax အခြေခံများအတွက် [Kotodama လမ်းညွှန်ခရီး](./kotodama.md) ကို ကြည့်ပါ။ တူညီသော စာချုပ်နှင့် စမ်းသပ်မှုကို သတ်မှတ်ထားသော commit တွင် [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) နှင့် [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) အဖြစ် ခြေရာခံထားသည်။
