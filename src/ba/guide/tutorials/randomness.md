---
translation_locale: ba
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama телендә детерминизм һәм осраҡлылыҡ {#determinism-and-randomness-in-kotodama}

Һәр валидатор транзакциянан һәм раҫланған тороштан бер үк һөҙөмтәне иҫәпләп сығарырға тейеш. Контракт урындағы сәғәтте, операцион системаның осраҡлы һандар генераторын, селтәр яуабын йәки аппаратҡа хас һөҙөмтәне консенсус инеше итеп ҡуллана алмай.

`context::block_height()` төҙөлгән блоктың бейеклеген ҡайтара. `context::transaction_time_ms()` ҡул ҡуйылған транзакцияның булдырылыу ваҡытын ҡайтара, уны ҡул ҡуйыусы төйөндөң ҡабул итеү сиктәрендә үҙе һайлай; триггер саҡырыуы уның урынына блок башлығының булдырылыу ваҡытын ала. Ҡул ҡуйыусы йоғонто яһай алмаҫҡа тейешле срогтар өсөн блок бейеклектәрен ҡулланығыҙ. Ике ҡиммәт тә алдан билдәле һәм йәшерен осраҡлылыҡ бирмәй.

## Теүәл эпоха орлоҡтары {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` тап шул тиҫкәре булмаған эпоха өсөн раҫланған орлоҡто уҡый. Булған орлоҡ теүәл 32 байттан тора. Компилятор диапазондан тыш эпоха литералдарын кире ҡаға. Башҡарыу ваҡытында `0..=18446744073709551615` диапазонынан тыш эпоха башҡарыуҙы ғәҙәттән тыш туҡтата; раҫланған орлоғо булмаған эпоха `Option::none` ҡайтара. Һуңғы орлоҡҡа йәшерен кире ҡайтыу юҡ. `koto test` эсендә `vrf_epoch_seed(epoch, seed)` фикстура ғәмәле бер теүәл эпохаға орлоҡ бирә; фикстура орлоғо булмаған эпохалар `Option::none` булып уҡыла.

Баҫтырылған орлоҡ асыҡ була. Уның хешын иҫәпләү тағы бер детерминистик асыҡ ҡиммәт бирә. Киләсәк орлоҡто ҡулланған протокол был орлоҡ билдәле булғансы үҙенең ҡатнашыусыларын һәм инештәрен беркетергә һәм баҫтырыу һуңлаһа нимә буласағын билдәләргә тейеш.

## Асыҡлауҙан алда беркетеү {#commit-before-reveal}

Йөкләмә һайлауҙы уның `nonce` ҡиммәте асыҡланғансы йәшерә. Клиентта алдан белеп булмаған `nonce` булдырығыҙ, уны йөкләмә этабында йәшерен тотоғоҙ һәм `choice`-ты уның `player` һәм `contract` ҡиммәттәре менән бәйләгән типлы яҙманың хешын иҫәпләгеҙ.

`codec::encode` теүәл асыҡ ҡиммәт схемаһының хешын һәм кодланған ҡиммәт атомдарын үҙ эсенә алған каноник Norito `EntrypointReturnRecordV1` ҡайтара. Схема хешы исемле тип идентификацияһын, яландар тәртибен һәм эсләнгән ҡиммәт типтарын үҙ эсенә ала. Был юлдарҙы күп мәғәнәле берләштереүҙән ҡотҡара һәм иҫәп идентификаторҙарына каноник байт күрһәтелешен бирә.

Был миҫал бер билдәләнгән раунд аса. Ул һәр уйынсынан бер йөкләмә ҡабул итә, асыҡлауҙар башланғансы йөкләмәләр ҡабул итеүҙе яба, бөтә прообразды тикшерә һәм уңышлы асыҡланғандан һуң йөкләмәне юя. Ул асыҡланған һайлауҙы ваҡиға итеп сығара; ул приздар тәғәйенләмәй һәм мотлаҡ булмаған асыҡлауҙы битараф осраҡлылыҡҡа әйләндермәй.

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

Йөкләмәне әҙерләү өсөн `digest_for`-ты тап килгән артефакт менән урында эшләтегеҙ. `contract` байттар аргументы итеп маҡсатлы урынлаштырыу адресын бирегеҙ: уның UTF-8 итеп кодланған каноник 60 байтлыҡ `irohac1…` тексын, ә Norito тышлығын йәки контракттың код хешын түгел. `address` ҡарау функцияһы был асыҡ байттарҙы ҡайтара һәм йәшерен инеш ҡабул итмәй. Таҙа `digest_for` ҡарау функцияһы урындағы саҡырыу контексын уҡымай, шуға күрә офлайн VM маҡсатлы экземпляр тикшергән дайджесты теүәл әҙерләй ала. Башҡа экземпляр адресы йәки уйынсы башҡа йөкләмә бирә. **Асыҡлау этабына тиклем `nonce`-ты алыҫтағы ҡарау ос нөктәһенә ебәрмәгеҙ.** Аҙаҡ булған асыҡлау транзакцияһындағы `nonce` махсус асыҡ итеп эшләнгән. Ҡиммәтте үҙе кодлаған клиент артефакттың теүәл `Commitment` схемаһын һәм каноник Norito ҡиммәт яҙмаһы форматын ҡулланырға тейеш.

Һынау тик детерминистик фикстура байттарын ғына ҡуллана. Эш мөхите өсөн `nonce` ҡиммәттәрен клиенттың криптографик яҡтан хәүефһеҙ осраҡлы һандар генераторы менән булдырығыҙ.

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

Ҡатнашыусылар башҡа һайлауҙарҙы күргәндән һуң үҙ асыҡлауҙарын тотҡарлай ала. Асыҡлауҙарҙы берләштергән ҡушымталарға асыҡ срок, асыҡламау осрағы өсөн ҡағиҙә һәм уларҙың протоколы талап иткән теләһә ниндәй иҡтисади штраф кәрәк. Беркетеү–асыҡлау схемаһы үҙе генә был ҡыҙыҡһындырыу мәсьәләһен хәл итмәй.

Телдең төп синтаксисы һәм һынау синтаксисы өсөн [Kotodama буйынса күҙәтеүҙе](./kotodama.md) ҡарағыҙ. Шул уҡ контракт һәм һынау беркетелгән коммитта [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) һәм [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) булараҡ һаҡлана.
