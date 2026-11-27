---
translation_locale: dz
translation_source: /guide/tutorials/randomness.md
translation_source_hash: e520302a5eed5a43d390ace1400841f3a4bb650a6005a8cb340f8c204e3a4d9a
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Kotodama ནང་ གཏན་འཁེལ་རང་བཞིན་དང་ གང་བྱུང་ {#determinism-and-randomness-in-kotodama}

བདེན་དཔྱད་པ་རེ་རེ་གིས་ ཚོང་འབྲེལ་ཅིག་དང་ རྩིས་དེབ་ནང་ཐོ་བཀོད་འབད་ཡོད་པའི་ གནས་སྟངས་ལས་ གྲུབ་འབྲས་གཅིག་པ་ རྩིས་བཏོན་འབད་དགོ། གན་རྒྱ་ཅིག་གིས་ ས་གནས་ཀྱི་ ཆུ་ཚོད་ བཀོལ་སྤྱོད་རིམ་ལུགས་ཀྱི་ གང་བྱུང་ཨང་གྲངས་བཟོ་མི་ ཡོངས་འབྲེལ་གྱི་ལན་ ཡང་ན་ སྲ་ཆས་ལུ་ བརྟེན་པའི་ གྲུབ་འབྲས་ཚུ་ མོས་མཐུན་གྱི་ ནང་འཇུག་སྦེ་ ལག་ལེན་འཐབ་མི་ཚུགས།

`context::block_height()` གིས་ བཟོ་བཞིན་ཡོད་པའི་ སྡེབ་ཚན་གྱི་ མཐོ་ཚད་ སླར་ལོག་འབདཝ་ཨིན། `context::transaction_time_ms()` གིས་ མིང་རྟགས་བཀོད་ཡོད་པའི་ ཚོང་འབྲེལ་ བཟོ་བའི་དུས་ཚོད་ སླར་ལོག་འབདཝ་ཨིན། དེ་ མིང་རྟགས་བཀོད་མི་གིས་ མཐུད་མཚམས་ཀྱི་ ངོས་ལེན་བཟོད་ཚད་ནང་ གདམ་ཁ་རྐྱབ་ཨིན། སྐུལ་རྟེན་འབོད་བརྡ་ཅིག་གིས་ དེའི་ཚབ་ལུ་ སྡེབ་ཚན་མགོ་ཡིག་གི་ བཟོ་བའི་དུས་ཚོད་ ཐོབ་ཨིན། མིང་རྟགས་བཀོད་མི་གིས་ ཤུགས་རྐྱེན་བཏང་མི་ཆོག་པའི་ དུས་ཚོད་མཐའ་མ་ཚུ་གི་དོན་ལུ་ སྡེབ་ཚན་མཐོ་ཚད་ཚུ་ ལག་ལེན་འཐབ། གནས་གོང་གཉིས་ཆ་ར་ སྔོན་དཔག་འབད་ཚུགསཔ་ལས་ གསང་བའི་ གང་བྱུང་ མི་བྱིན།

## དུས་མཚམས་ངེས་བདེན་གྱི་ ས་བོན་ཚུ་ {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` གིས་ ཀླད་ཀོར་ལས་མ་ཉུང་བའི་ དུས་མཚམས་ངེས་བདེན་དེའི་དོན་ལུ་ རྩིས་དེབ་ནང་ཐོ་བཀོད་འབད་ཡོད་པའི་ ས་བོན་ ལྷགཔ་ཨིན། ཡོད་པའི་ ས་བོན་ཅིག་ལུ་ བཱའིཊི་ ངེས་བདེན་ 32 ཡོདཔ་ཨིན། ཀོམ་པའི་ལར་གྱིས་ ཁྱབ་ཚད་ལས་བརྒལ་བའི་ འབྱུང་ཁུངས་ནང་ཐད་ཀར་བྲིས་མི་དུས་མཚམས་ཀྱི་ཨང་གྲངས་ཚུ་ ངོས་ལེན་མི་འབད། `0..=18446744073709551615` གི་ཕྱི་ཁར་ཡོད་པའི་ རན་ཊའིམ་དུས་མཚམས་ཅིག་གིས་ ལག་ལེན་བཀག་ཆ་འབདཝ་ཨིན། རྩིས་དེབ་ནང་ཐོ་བཀོད་འབད་ཡོད་པའི་ ས་བོན་མེད་པའི་ དུས་མཚམས་ཅིག་གིས་ `Option::none` སླར་ལོག་འབདཝ་ཨིན། ས་བོན་གསར་ཤོས་འདི་ རང་བཞིན་གྱིས་ཚབ་སྦེ་ལག་ལེན་མི་འཐབ། `koto test` ནང་ `vrf_epoch_seed(epoch, seed)` བརྟག་དཔྱད་གནས་སྡུད་ཀྱི་ བྱ་བ་གིས་ དུས་མཚམས་ངེས་བདེན་གཅིག་ལུ་ ས་བོན་བཙུགསཔ་ཨིན། བརྟག་དཔྱད་གནས་སྡུད་ཀྱི་ ས་བོན་མེད་པའི་ དུས་མཚམས་ཚུ་ `Option::none` སྦེ་ ལྷགཔ་ཨིན།

དཔར་བསྐྲུན་འབད་ཡོད་པའི་ ས་བོན་ཅིག་ མི་མང་ཨིན། དེ་ ཧེཤ་འབད་བ་ཅིན་ གཏན་འཁེལ་ཅན་གྱི་ མི་མང་གནས་གོང་གཞན་ཅིག་ ཐོནམ་ཨིན། མ་འོངས་པའི་ ས་བོན་ ལག་ལེན་འཐབ་མི་ ལམ་ལུགས་ཅིག་གིས་ ས་བོན་དེ་ མ་ཤེས་པའི་ཧེ་མ་ དེའི་ བཅའ་མར་གཏོགས་མི་དང་ ནང་འཇུག་ཚུ་ ཤུལ་ལས་བསྒྱུར་མ་ཚུགསཔ་སྦེ་ གཏན་འཁེལ་བཟོ་དགོཔ་དང་ དཔར་བསྐྲུན་ ཕྱི་འགྱངས་པ་ཅིན་ ག་ཅི་འབྱུངམ་ཨིན་ན་ ངེས་འཛིན་འབད་དགོ།

## གསལ་སྟོན་མ་འབད་བའི་ཧེ་མ་ ཁས་བླངས་འབད་ {#commit-before-reveal}

ཁས་བླངས་ཅིག་གིས་ དེའི་ `nonce` མ་ཕྱེ་ཚུན་ཚོད་ གདམ་ཁ་ཅིག་ སྦ་བཞགཔ་ཨིན། མཁོ་མངགས་གློག་རིམ་གྱི་ཐོག་ སྔོན་དཔག་འབད་མ་ཚུགས་པའི་ `nonce` ཅིག་ བཟོ་སྟེ་ ཁས་བླངས་ཀྱི་རིམ་པའི་སྐབས་ གསང་སྟེ་བཞག་ཞིནམ་ལས་ `choice` འདི་ དེའི་ `player` དང་ `contract` ལུ་ འབྲེལ་མཐུད་འབད་མི་ དབྱེ་བ་ཅན་གྱི་ ཐོ་བཀོད་ཅིག་ ཧེཤ་འབད།

`codec::encode` གིས་ མི་མང་གནས་གོང་ བཀོད་རིས་ ངེས་བདེན་གྱི་ ཧེཤ་དང་ ཨང་སྒྲིག་འབད་ཡོད་པའི་ གནས་གོང་ཆ་ཕྲན་ཚུ་ཡོད་པའི་ ཚད་ལྡན་ Norito `EntrypointReturnRecordV1` ཅིག་ སླར་ལོག་འབདཝ་ཨིན། བཀོད་རིས་ཧེཤ་འདི་ནང་ མིང་གི་དབྱེ་བའི་ ངོ་རྟགས་ ས་སྒོའི་ གོ་རིམ་ དེ་ལས་ ནང་སྦྲེལ་གནས་གོང་གི་ དབྱེ་བ་ཚུ་ ཚུདཔ་ཨིན། འདི་གིས་ ཐེ་ཚོམ་ཅན་གྱི་ ཡིག་རྒྱུན་སྦྲེལ་མཐུད་ བཀག་ཐབས་འབདཝ་ཨིནམ་དང་ རྩིས་ཐོའི་ ངོ་རྟགས་ཚུ་ལུ་ ཚད་ལྡན་ བཱའིཊི་ཚབ་རྟགས་ཅིག་ཡང་ བྱིནམ་ཨིན།

དཔེ་འདི་གིས་ གཏན་འཁེལ་ཅན་གྱི་ སྐོར་ཐེངས་གཅིག་ ཁ་ཕྱེཝ་ཨིན། རྩེད་མི་རེ་ལས་ ཁས་བླངས་གཅིག་ ངོས་ལེན་འབད་ གསལ་སྟོན་ཚུ་ མ་འགོ་བཙུགས་པའི་ཧེ་མ་ ཁས་བླངས་ཚུ་ ཁ་བསྡམས་ སྔོན་གཟུགས་ཧྲིལ་བུ་ བརྟག་ཞིབ་འབད་ དེ་ལས་ གསལ་སྟོན་ མཐར་འཁྱོལ་བའི་ཤུལ་ལས་ ཁས་བླངས་དེ་ བཏོན་གཏངམ་ཨིན། འདི་གིས་ གསལ་སྟོན་འབད་ཡོད་པའི་ གདམ་ཁ་ བཏོནམ་ཨིན། གསོལ་རས་ བགོ་བཀྲམ་མི་འབད་ནི་དང་ གདམ་ཁ་ཅན་གྱི་ གསལ་སྟོན་ཅིག་ ཕྱོགས་རིས་མེད་པའི་ གང་བྱུང་ལུ་ མི་བསྒྱུར།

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

ཁས་བླངས་ གྲ་སྒྲིག་འབད་ནིའི་དོན་ལུ་ མཐུན་སྒྲིག་ཅན་གྱི་ བཟོ་རྫས་དང་གཅིག་ཁར་ `digest_for` ས་གནས་ལུ་ གཡོག་བཀོལ། ཁྱོད་ཀྱིས་འབོ་ནི་ཨིན་པའི་ བཀྲམ་སྤེལ་འབད་ཡོད་པའི་གན་རྒྱའི་ཁ་བྱང་འདི་ `contract` བཱའིཊི་ནང་འཇུག་གནས་གོང་སྦེ་ བཏང་། དེ་ཡང་ UTF-8 སྦེ་ ཨང་སྒྲིག་འབད་ཡོད་པའི་ ཚད་ལྡན་ 60 བཱའིཊི་གི་ `irohac1…` ཡིག་འབྲུ་ཨིན་མ་གཏོགས་ Norito གི་ ཐུམ་ཤུབ་ ཡང་ན་ གན་རྒྱའི་ ཀོཌ་ཧེཤ་ མེན། `address` མཐོང་སྣང་གིས་ མི་མང་བཱའིཊི་འདི་ཚུ་ སླར་ལོག་འབདཝ་ཨིནམ་དང་ གསང་བའི་ ནང་འཇུག་ག་ནི་ཡང་ མི་ལེན། གཙང་མ་ `digest_for` མཐོང་སྣང་གིས་ ས་གནས་ཀྱི་ འབོད་བརྡའི་ སྐབས་དོན་ མི་ལྷགཔ་ལས་ དྲ་མེད་ VM ཅིག་གིས་ དམིགས་ཡུལ་གཞི་བཙུགས་ཀྱིས་ བདེན་དཔྱད་འབད་མི་ ཧེཤ་ ངེས་བདེན་འདི་ གྲ་སྒྲིག་འབད་ཚུགས། གཞི་བཙུགས་ཁ་བྱང་ ཡང་ན་ རྩེད་མི་ སོ་སོ་ཅིག་གིས་ ཁས་བླངས་ སོ་སོ་ཅིག་ བཟོཝ་ཨིན། **གསལ་སྟོན་རིམ་པའི་ཧེ་མ་ `nonce` འདི་ ཐག་རིང་གི་ མཐོང་སྣང་མཐའ་མཚམས་ཅིག་ལུ་ མ་གཏང་།** མཇུག་ལུ་ འབད་མི་ གསལ་སྟོན་ཚོང་འབྲེལ་ནང་གི་ `nonce` འདི་ བཟོ་བཀོད་ཀྱི་ཐོག་ལས་ མི་མང་ཨིན། གནས་གོང་འདི་ རང་གིས་ ཨང་སྒྲིག་འབད་མི་ མཁོ་མངགས་གློག་རིམ་ཅིག་གིས་ བཟོ་རྫས་ངེས་བདེན་གྱི་ `Commitment` བཀོད་རིས་དང་ ཚད་ལྡན་ Norito གནས་གོང་ཐོ་བཀོད་ཀྱི་ བཟོ་རྣམ་ ལག་ལེན་འཐབ་དགོ།

བརྟག་དཔྱད་འདི་གིས་ གཏན་འཁེལ་ཅན་གྱི་ བརྟག་དཔྱད་གནས་སྡུད་བཱའིཊི་རྐྱངམ་ཅིག་ ལག་ལེན་འཐབ་ཨིན། ཐོན་སྐྱེད་ཀྱི་ `nonce` གནས་གོང་ཚུ་ མཁོ་མངགས་གློག་རིམ་གྱི་ གསང་རིག་ཐོག་ལས་ ཉེན་སྲུང་ཅན་གྱི་ གང་བྱུང་ཨང་གྲངས་བཟོ་མི་གིས་ བཟོ།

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

བཅའ་མར་གཏོགས་མི་ཚུ་གིས་ གདམ་ཁ་གཞན་ཚུ་ མཐོང་བའི་ཤུལ་ལས་ ཁོང་རའི་ གསལ་སྟོན་ཚུ་ བཀག་བཞག་ཚུགས། གསལ་སྟོན་ཚུ་ མཉམ་སྡེབ་འབད་མི་ གློག་རིམ་ཚུ་ལུ་ གསལ་ཏོག་ཏོ་ཡོད་པའི་ དུས་ཚོད་མཐའ་མ་ གསལ་སྟོན་མེད་པའི་ ལམ་ལུགས་ དེ་ལས་ ཁོང་གི་ ལམ་ལུགས་ཀྱིས་ དགོས་མཁོ་ཡོད་པའི་ དཔལ་འབྱོར་གྱི་ ཉེས་ཆད་ག་ཅི་ར་ཨིན་རུང་ དགོཔ་ཨིན། ཁས་བླངས་-གསལ་སྟོན་ རྐྱངམ་གཅིག་གིས་ སྐུལ་སློང་གི་ དཀའ་ངལ་དེ་ སེལ་མི་ཚུགས།

གཞི་རིམ་ སྐད་ཡིག་དང་ བརྟག་དཔྱད་ཀྱི་ བརྗོད་སྒྲིག་གི་དོན་ལུ་ [Kotodama སྐོར་བསྐྱོད་](./kotodama.md) ལུ་བལྟ། གན་རྒྱ་དང་ བརྟག་དཔྱད་གཅིག་པ་འདི་ ཚད་བཟུང་འབད་ཡོད་པའི་ ཀོ་མིཊ་ནང་ [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/ivm/docs/examples/20_commit_reveal.ko) དང་ [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/ivm/docs/examples/20_commit_reveal.test.ko) སྦེ་ རྗེས་འདེད་འབདཝ་ཨིན།
