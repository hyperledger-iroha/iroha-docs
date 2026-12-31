---
translation_locale: am
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# በKotodama ውስጥ ዲተርሚኒዝም እና የዘፈቀደነት {#determinism-and-randomness-in-kotodama}

እያንዳንዱ አረጋጋጭ ከአንድ ግብይት እና ኮሚት ከተደረገ ሁኔታ ተመሳሳይ ውጤት ማስላት አለበት። ኮንትራት የአካባቢ ሰዓትን፣ የስርዓተ ክወና የዘፈቀደ ቁጥር አመንጪን፣ የአውታረ መረብ ምላሽን ወይም በሃርድዌር ላይ የተመሰረተ ውጤትን እንደ የጋራ መግባባት ግብዓት ሊጠቀም አይችልም።

`context::block_height()` እየተገነባ ያለውን ብሎክ ከፍታ ይመልሳል። `context::transaction_time_ms()` የተፈረመው ግብይት የተፈጠረበትን ጊዜ ይመልሳል፤ ይህንንም ፈራሚው በኖዱ የመቀበያ ወሰን ውስጥ ይመርጠዋል፤ የቀስቅሴ ጥሪ በምትኩ የብሎክ ራስጌው የተፈጠረበትን ጊዜ ይቀበላል። ፈራሚ ተጽዕኖ ሊያሳድርባቸው ለማይገባ የጊዜ ገደቦች የብሎክ ከፍታዎችን ይጠቀሙ። ሁለቱም እሴቶች ሊገመቱ የሚችሉ ናቸው፤ ሚስጥራዊ የዘፈቀደነትም አይሰጡም።

## የትክክለኛ ዘመን የዘር እሴቶች {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` ለዚያ ትክክለኛ አሉታዊ ያልሆነ ዘመን ኮሚት የተደረገውን የዘር እሴት ያነባል። የሚገኝ የዘር እሴት በትክክል 32 ባይት አለው። አቀናባሪው ከክልል ውጭ የሆኑ ቀጥተኛ የዘመን እሴቶችን ውድቅ ያደርጋል። ከ`0..=18446744073709551615` ውጭ የሆነ የሩጫ ጊዜ ዘመን አፈጻጸሙን ያቋርጣል፤ ኮሚት የተደረገ የዘር እሴት የሌለው ዘመን `Option::none` ይመልሳል። ምንም ስውር የቅርብ ጊዜ የዘር እሴት ተተኪ የለም። በ`koto test` ውስጥ የ`vrf_epoch_seed(epoch, seed)` የሙከራ ውሂብ እርምጃ ለአንድ ትክክለኛ ዘመን የዘር እሴት ያዘጋጃል፤ የሙከራ ውሂብ የዘር እሴት የሌላቸው ዘመኖች እንደ `Option::none` ይነበባሉ።

የታተመ የዘር እሴት ይፋዊ ነው። ሃሽ ማድረጉ ሌላ ዲተርሚኒስቲክ ይፋዊ እሴት ያስገኛል። የወደፊት የዘር እሴት የሚጠቀም ፕሮቶኮል ያ የዘር እሴት ከመታወቁ በፊት ተሳታፊዎቹን እና ግብዓቶቹን ኮሚት ማድረግ አለበት፤ ህትመቱ ከዘገየ ምን እንደሚሆንም መግለጽ አለበት።

## ከመግለጥ በፊት ኮሚት ማድረግ {#commit-before-reveal}

ኮሚትመንት `nonce`ው እስኪገለጥ ድረስ ምርጫን ይደብቃል። ሊገመት የማይችል `nonce` በደንበኛው ላይ ያመንጩ፣ በኮሚትመንት ደረጃው ጊዜ በሚስጥር ይያዙት፣ እና `choice`ን ከ`player` እና ከ`contract` ጋር የሚያስር ዓይነት ያለው መዝገብ ሃሽ ያድርጉ።

`codec::encode` የትክክለኛውን ይፋዊ የእሴት ንድፍ ሃሽ እና የተቀመጡትን የእሴት አቶሞች የያዘ ቀኖናዊ የNorito `EntrypointReturnRecordV1` ይመልሳል። የንድፉ ሃሽ የስም ዓይነት ማንነትን፣ የመስክ ቅደም ተከተልን እና የተካተቱ የእሴት ዓይነቶችን ያካትታል። ይህ አሻሚ የሕብረቁምፊ ማያያዝን ያስወግዳል፤ ለመለያ መታወቂያዎችም ቀኖናዊ የባይት ውክልና ይሰጣል።

ይህ ምሳሌ አንድ ቋሚ ዙር ይከፍታል። ከእያንዳንዱ ተጫዋች አንድ ኮሚትመንት ይቀበላል፣ መግለጦች ከመጀመራቸው በፊት ኮሚትመንቶችን ይዘጋል፣ ሙሉውን ቅድመ-ምስል ይፈትሻል፣ እና ከተሳካ መግለጥ በኋላ ኮሚትመንቱን ያስወግዳል። የተገለጠውን ምርጫ ያወጣል፤ ሽልማቶችን አይመድብም፣ አማራጭ መግለጥንም ወደ አድልዎ የሌለበት የዘፈቀደነት አይቀይርም።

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

ኮሚትመንቱን ለማዘጋጀት `digest_for`ን ከተዛማጁ አርቲፋክት ጋር በአካባቢው ያሂዱ። ሊሰማራ የታሰበውን አድራሻ እንደ `contract` የባይት ነጋሪ እሴት ያስተላልፉ፦ ማለትም በUTF-8 የተቀመጠውን ቀኖናዊ 60 ባይት `irohac1…` ጽሑፍ እንጂ የNorito መጠቅለያን ወይም የኮንትራቱን ኮድ ሃሽ አይደለም። የ`address` እይታ እነዚህን ይፋዊ ባይቶች ይመልሳል፤ ምንም ሚስጥራዊ ግብዓት አይወስድም። ንጹሁ የ`digest_for` እይታ የአካባቢውን የጥሪ አውድ አያነብም፤ ስለዚህ ከመስመር ውጭ ያለ VM የታሰበው ኢንስታንስ የሚያረጋግጠውን ዳይጀስት በትክክል ማዘጋጀት ይችላል። የተለየ የኢንስታንስ አድራሻ ወይም ተጫዋች የተለየ ኮሚትመንት ያስገኛል። **ከመግለጫ ደረጃው በፊት `nonce`ን ወደ ሩቅ የእይታ መገናኛ ነጥብ አይላኩ።** በመጨረሻ በሚደረግ የመግለጫ ግብይት ውስጥ ያለው `nonce` በንድፍ ይፋዊ ነው። እሴቱን ራሱ የሚያስቀምጥ ደንበኛ የትክክለኛውን አርቲፋክት `Commitment` ንድፍ እና ቀኖናዊውን የNorito የእሴት-መዝገብ ቅርጸት መጠቀም አለበት።

ሙከራው ዲተርሚኒስቲክ የሙከራ ውሂብ ባይቶችን ብቻ ይጠቀማል። ለምርት አካባቢ የሚውሉ `nonce` እሴቶችን በደንበኛው ክሪፕቶግራፊያዊ ደህንነቱ የተጠበቀ የዘፈቀደ ቁጥር አመንጪ ያመንጩ።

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

ተሳታፊዎች ሌሎች ምርጫዎችን ካዩ በኋላ መግለጫዎቻቸውን ሊከለክሉ ይችላሉ። መግለጫዎችን የሚያጣምሩ መተግበሪያዎች ግልጽ የጊዜ ገደብ፣ ለጎደለ መግለጫ ደንብ እና ፕሮቶኮላቸው የሚጠይቀውን ማንኛውንም ኢኮኖሚያዊ ቅጣት ያስፈልጋቸዋል። ኮሚት-መግለጥ ብቻውን ያንን የማበረታቻ ችግር አይፈታም።

ለመሠረታዊ የቋንቋ እና የሙከራ አገባብ [የKotodama ጉብኝት](./kotodama.md)ን ይመልከቱ። ተመሳሳዩ ኮንትራት እና ሙከራ በተሰካው ኮሚት ላይ [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) እና [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) ተብለው ይከታተላሉ።
