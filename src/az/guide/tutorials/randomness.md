---
translation_locale: az
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama-da determinizm və təsadüfilik {#determinism-and-randomness-in-kotodama}

Hər təsdiqləyici əməliyyatdan və təsdiqlənmiş vəziyyətdən eyni nəticəni hesablamalıdır. Müqavilə konsensus girişi kimi lokal saatdan, əməliyyat sisteminin təsadüfi ədəd generatorundan, şəbəkə cavabından və ya aparata xas nəticədən istifadə edə bilməz.

`context::block_height()` qurulan blokun hündürlüyünü qaytarır. `context::transaction_time_ms()` imzalanmış əməliyyatın yaradılma vaxtını qaytarır; bu vaxtı imzalayan qovşağın qəbul tolerantlığı daxilində seçir, tətikləyici çağırışı isə bunun əvəzinə blok başlığının yaradılma vaxtını alır. İmzalayanın təsir etməməli olduğu son tarixlər üçün blok hündürlüklərindən istifadə edin. Hər iki dəyər proqnozlaşdırıla biləndir və gizli təsadüfilik təmin etmir.

## Dəqiq epoxa toxumları {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` həmin dəqiq mənfi olmayan epoxa üçün təsdiqlənmiş toxumu oxuyur. Mövcud toxum düz 32 baytdır. Kompilyator diapazondan kənar epoxa literallarını rədd edir. `0..=18446744073709551615` xaricindəki icra zamanı epoxası icranı qəza ilə dayandırır; təsdiqlənmiş toxumu olmayan epoxa `Option::none` qaytarır. Ən son toxuma gizli keçid yoxdur. `koto test` daxilində `vrf_epoch_seed(epoch, seed)` sınaq resursu əməliyyatı bir dəqiq epoxa üçün toxum təyin edir; sınaq resursunda toxumu olmayan epoxalar `Option::none` kimi oxunur.

Dərc edilmiş toxum ictimaidir. Onun heşlənməsi başqa deterministik ictimai dəyər yaradır. Gələcək toxumdan istifadə edən protokol həmin toxum məlum olmazdan əvvəl öz iştirakçılarını və girişlərini qəti şəkildə qeyd etməli və dərc gecikərsə nə baş verəcəyini müəyyən etməlidir.

## Açıqlamadan əvvəl öhdəlik {#commit-before-reveal}

Öhdəlik seçimi onun `nonce` dəyəri açıqlanana qədər gizlədir. Müştəri tərəfində proqnozlaşdırılmayan `nonce` yaradın, öhdəlik mərhələsində onu gizli saxlayın və `choice` dəyərini onun `player` və `contract` dəyərlərinə bağlayan tipli qeydi heşləyin.

`codec::encode` dəqiq ictimai dəyər sxeminin heşini və kodlaşdırılmış dəyər atomlarını ehtiva edən kanonik Norito `EntrypointReturnRecordV1` qaytarır. Sxem heşi nominal tip identikliyini, sahə sırasını və iç-içə dəyər tiplərini əhatə edir. Bu, birmənalı olmayan sətir birləşdirməsinin qarşısını alır və həmçinin hesab identifikatorlarına kanonik bayt təqdimatı verir.

Bu nümunə bir sabit raund açır. O, hər oyunçudan bir öhdəlik qəbul edir, açıqlamalar başlamazdan əvvəl öhdəlikləri bağlayır, bütün proobrazı yoxlayır və uğurlu açıqlamadan sonra öhdəliyi silir. O, açıqlanan seçimi hadisə kimi yayır; mükafat təyin etmir və ixtiyari açıqlamanı qərəzsiz təsadüfiliyə çevirmir.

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

Öhdəliyi hazırlamaq üçün `digest_for`-u uyğun artefaktla lokal olaraq işə salın. Nəzərdə tutulan yerləşdirilmiş ünvanı `contract` bayt arqumenti kimi ötürün: Norito sarğısını və ya müqavilənin kod heşini deyil, onun UTF-8 kimi kodlaşdırılmış kanonik 60 baytlıq `irohac1…` mətnini. `address` baxışı bu ictimai baytları qaytarır və heç bir gizli giriş qəbul etmir. Təmiz `digest_for` baxışı lokal çağırış kontekstini oxumur, buna görə oflayn VM nəzərdə tutulan nüsxənin yoxladığı xülasəni dəqiq hazırlaya bilər. Fərqli nüsxə ünvanı və ya oyunçu fərqli öhdəlik yaradır. **Açıqlama mərhələsindən əvvəl `nonce` dəyərini uzaq baxış son nöqtəsinə göndərməyin.** Sonrakı açıqlama əməliyyatındakı `nonce` dizayn etibarilə ictimaidir. Dəyəri özü kodlaşdıran müştəri dəqiq artefaktın `Commitment` sxemindən və kanonik Norito dəyər qeydi formatından istifadə etməlidir.

Test yalnız deterministik sınaq resursu baytlarından istifadə edir. İstehsal mühiti üçün `nonce` dəyərlərini müştərinin kriptoqrafik cəhətdən təhlükəsiz təsadüfi ədəd generatoru ilə yaradın.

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

İştirakçılar digər seçimləri gördükdən sonra öz açıqlamalarını saxlaya bilərlər. Açıqlamaları birləşdirən tətbiqlərə açıq son tarix, çatışmayan açıqlama qaydası və protokollarının tələb etdiyi istənilən iqtisadi cərimə lazımdır. Təkcə öhdəlik–açıqlama sxemi bu stimul problemini həll etmir.

Əsas dil və test sintaksisi üçün [Kotodama turuna](./kotodama.md) baxın. Eyni müqavilə və test sabitlənmiş kommitdə [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) və [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) kimi izlənilir.
