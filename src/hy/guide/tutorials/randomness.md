---
translation_locale: hy
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Դետերմինիզմ և պատահականություն Kotodama-ում {#determinism-and-randomness-in-kotodama}

Յուրաքանչյուր վավերացնող պետք է նույն արդյունքը հաշվարկի գործարքից և հաստատված վիճակից։ Պայմանագիրը չի կարող որպես կոնսենսուսի մուտքային տվյալ օգտագործել տեղային ժամացույց, օպերացիոն համակարգի պատահական թվերի գեներատոր, ցանցային պատասխան կամ ապարատային մասից կախված արդյունք։

`context::block_height()`-ը վերադարձնում է կառուցվող բլոկի բարձրությունը։ `context::transaction_time_ms()`-ը վերադարձնում է ստորագրված գործարքի ստեղծման ժամանակը, որը ստորագրողն ընտրում է հանգույցի ընդունման թույլատրելի շեղման սահմաններում․ գործարկիչի կանչը փոխարենը ստանում է բլոկի գլխագրի ստեղծման ժամանակը։ Այն վերջնաժամկետների համար, որոնց վրա ստորագրողը չպետք է ազդի, օգտագործեք բլոկների բարձրությունները։ Երկու արժեքներն էլ կանխատեսելի են և գաղտնի պատահականություն չեն ապահովում։

## Ճշգրիտ դարաշրջանի սերմեր {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>`-ը կարդում է հաստատված սերմը հենց այդ ոչ բացասական դարաշրջանի համար։ Առկա սերմն ունի ճիշտ 32 բայթ։ Կոմպիլյատորը մերժում է միջակայքից դուրս դարաշրջանի լիտերալները։ `0..=18446744073709551615`-ից դուրս գործարկման ժամանակի դարաշրջանը ընդհատում է կատարումը․ հաստատված սերմ չունեցող դարաշրջանը վերադարձնում է `Option::none`։ Վերջին սերմին անուղղակի անցում չկա։ `koto test`-ում `vrf_epoch_seed(epoch, seed)` թեստային տվյալների գործողությունը սերմ է սահմանում մեկ ճշգրիտ դարաշրջանի համար․ թեստային սերմ չունեցող դարաշրջանները կարդացվում են որպես `Option::none`։

Հրապարակված սերմը հանրային է։ Դրա հեշավորումը տալիս է մեկ այլ դետերմինիստական հանրային արժեք։ Ապագա սերմ օգտագործող պրոտոկոլը պետք է ամրագրի իր մասնակիցներին և մուտքային տվյալները նախքան այդ սերմի հայտնի դառնալը և սահմանի, թե ինչ է տեղի ունենում, եթե հրապարակումն ուշանում է։

## Ամրագրում բացահայտումից առաջ {#commit-before-reveal}

Պարտավորությունը թաքցնում է ընտրությունը, մինչև դրա `nonce`-ը բացահայտվի։ Հաճախորդի կողմում ստեղծեք անկանխատեսելի `nonce`, պահեք այն գաղտնի պարտավորության փուլում և հեշավորեք տիպավորված գրառում, որը `choice`-ը կապում է իր `player`-ին և `contract`-ին։

`codec::encode`-ը վերադարձնում է կանոնական Norito `EntrypointReturnRecordV1`, որը պարունակում է հանրային արժեքի ճշգրիտ սխեմայի հեշը և կոդավորված արժեքի ատոմները։ Սխեմայի հեշը ներառում է անվանական տիպի ինքնությունը, դաշտերի կարգը և ներդրված արժեքների տիպերը։ Սա բացառում է տողերի երկիմաստ միակցումը և նաև հաշիվների նույնացուցիչներին տալիս է կանոնական բայթային ներկայացում։

Այս օրինակը բացում է մեկ ֆիքսված փուլ։ Այն ընդունում է մեկ պարտավորություն յուրաքանչյուր խաղացողից, փակում է պարտավորությունների ընդունումը նախքան բացահայտումների սկսվելը, ստուգում է ամբողջ նախապատկերը և հեռացնում է պարտավորությունը դրա հաջող բացահայտումից հետո։ Այն արձակում է բացահայտված ընտրությունը որպես իրադարձություն․ այն մրցանակներ չի բաշխում և ոչ պարտադիր բացահայտումը չի վերածում անաչառ պատահականության։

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

Պարտավորությունը պատրաստելու համար տեղում գործարկեք `digest_for`-ը համապատասխան արտեֆակտով։ Որպես `contract` բայթային արգումենտ փոխանցեք նախատեսված տեղակայված հասցեն՝ դրա կանոնական 60-բայթանոց `irohac1…` տեքստը՝ կոդավորված որպես UTF-8, այլ ոչ թե Norito թաղանթ կամ պայմանագրի կոդի հեշը։ `address` դիտումը վերադարձնում է այս հանրային բայթերը և գաղտնի մուտքային տվյալներ չի ընդունում։ Մաքուր `digest_for` դիտումը չի կարդում տեղային կանչի համատեքստը, ուստի անցանց VM-ը կարող է պատրաստել ճիշտ այն դայջեստը, որը ստուգում է նախատեսված օրինակը։ Օրինակի այլ հասցեն կամ այլ խաղացողը տալիս է այլ պարտավորություն։ **Մի՛ ուղարկեք `nonce`-ը հեռավոր դիտման վերջնակետին նախքան բացահայտման փուլը։** Հետագա բացահայտման գործարքում `nonce`-ը ըստ նախագծի հանրային է։ Հաճախորդը, որն ինքն է կոդավորում արժեքը, պետք է օգտագործի ճշգրիտ արտեֆակտի `Commitment` սխեման և Norito արժեքային գրառման կանոնական ձևաչափը։

Թեստն օգտագործում է միայն դետերմինիստական թեստային տվյալների բայթեր։ Արտադրական միջավայրի `nonce` արժեքները ստեղծեք հաճախորդի կրիպտոգրաֆիկորեն անվտանգ պատահական թվերի գեներատորով։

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

Մասնակիցները կարող են այլ ընտրություններ տեսնելուց հետո հետ պահել իրենց բացահայտումները։ Բացահայտումները համակցող հավելվածներին անհրաժեշտ են բացահայտ վերջնաժամկետ, բացակայող բացահայտման կանոն և ցանկացած տնտեսական տույժ, որը պահանջում է դրանց պրոտոկոլը։ Միայն ամրագրում–բացահայտում սխեման չի լուծում խթանների այդ խնդիրը։

Լեզվի և թեստերի հիմնական շարահյուսության համար տե՛ս [Kotodama-ի ակնարկը](./kotodama.md)։ Նույն պայմանագիրը և թեստը ամրագրված commit-ում պահվում են որպես [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) և [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko)։
