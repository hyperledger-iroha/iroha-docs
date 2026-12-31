---
translation_locale: uz
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama da determinizm va tasodifiylik {#determinism-and-randomness-in-kotodama}

Har bir validator tranzaksiya va qayd etilgan holatdan bir xil natijani hisoblashi kerak. Shartnoma mahalliy soat, operatsion tizimning tasodifiy sonlar generatori, tarmoq javobi yoki apparatga xos natijadan konsensus kirishi sifatida foydalana olmaydi.

`context::block_height()` qurilayotgan blokning balandligini qaytaradi. `context::transaction_time_ms()` imzolangan tranzaksiyaning yaratilish vaqtini qaytaradi; bu vaqtni imzolovchi tugunning qabul qilish chegarasi doirasida tanlaydi; trigger chaqiruvi esa uning o‘rniga blok sarlavhasining yaratilish vaqtini oladi. Imzolovchi ta’sir qila olmasligi kerak bo‘lgan muddatlar uchun blok balandliklaridan foydalaning. Ikkala qiymat ham oldindan aytib bo‘ladigan bo‘lib, maxfiy tasodifiylikni ta’minlamaydi.

## Aniq davr urug‘lari {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` aynan shu manfiy bo‘lmagan davr uchun qayd etilgan urug‘ni o‘qiydi. Mavjud urug‘ aynan 32 baytdan iborat. Kompilyator ruxsat etilgan oraliqdan tashqaridagi davr literallarini rad etadi. Bajarilish vaqtida `0..=18446744073709551615` oralig‘idan tashqaridagi davr bajarilishni favqulodda to‘xtatadi; qayd etilgan urug‘i bo‘lmagan davr `Option::none` qaytaradi. Yashirin «eng so‘nggi urug‘» zaxira varianti yo‘q. `koto test` da `vrf_epoch_seed(epoch, seed)` fikstura amali bitta aniq davr urug‘ini belgilaydi; fikstura urug‘i bo‘lmagan davrlar `Option::none` sifatida o‘qiladi.

E’lon qilingan urug‘ ochiq bo‘ladi. Uni xeshlash boshqa deterministik ochiq qiymatni hosil qiladi. Kelajakdagi urug‘dan foydalanadigan protokol o‘z ishtirokchilari va kirish ma’lumotlarini o‘sha urug‘ ma’lum bo‘lishidan oldin qayd etishi hamda e’lon kechiksa nima bo‘lishini belgilashi kerak.

## Oshkor qilishdan oldin majburiyat qayd etish {#commit-before-reveal}

Majburiyat tanlovni uning `nonce` qiymati oshkor qilinguncha yashiradi. Mijozda oldindan aytib bo‘lmaydigan `nonce` yarating, uni majburiyat bosqichida maxfiy saqlang va `choice` ni uning `player` va `contract` qiymatlariga bog‘laydigan tiplashtirilgan yozuvni xeshlang.

`codec::encode` aniq ochiq qiymat sxemasining xeshi va kodlangan qiymat atomlarini o‘z ichiga olgan kanonik Norito `EntrypointReturnRecordV1` ni qaytaradi. Sxema xeshi nominal tur identifikatori, maydonlar tartibi va ichki qiymat turlarini qamrab oladi. Bu ikki ma’noli satr birlashtirishdan qochishga yordam beradi va hisob identifikatorlariga kanonik baytli ko‘rinish beradi.

Ushbu misol bitta belgilangan raundni ochadi. U har bir o‘yinchidan bitta majburiyat qabul qiladi, oshkor qilish boshlanishidan oldin majburiyatlarni yopadi, butun dastlabki tasvirni tekshiradi va muvaffaqiyatli oshkor qilingandan so‘ng majburiyatni o‘chiradi. U oshkor qilingan tanlovni chiqaradi; mukofot tayinlamaydi va ixtiyoriy oshkor qilishni xolis tasodifiylikka aylantirmaydi.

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

Majburiyatni tayyorlash uchun `digest_for` ni mos artefakt bilan mahalliy ishga tushiring. Mo‘ljallangan joylashtirilgan manzilni `contract` bayt argumenti sifatida bering: uning UTF-8 da kodlangan kanonik 60 baytli `irohac1…` matnini, Norito o‘ramini yoki shartnomaning kod xeshini emas. `address` ko‘rish funksiyasi shu ochiq baytlarni qaytaradi va hech qanday maxfiy kirishni qabul qilmaydi. Sof `digest_for` ko‘rish funksiyasi mahalliy chaqiruv kontekstini o‘qimaydi, shuning uchun oflayn VM mo‘ljallangan nusxa tekshiradigan dayjestni aynan tayyorlay oladi. Boshqa nusxa manzili yoki o‘yinchi boshqa majburiyatni hosil qiladi. **Oshkor qilish bosqichidan oldin `nonce` ni masofaviy ko‘rish oxirgi nuqtasiga yubormang.** Keyinchalik yuboriladigan oshkor qilish tranzaksiyasidagi `nonce` atayin ochiq bo‘ladi. Qiymatni o‘zi kodlaydigan mijoz aynan shu artefaktning `Commitment` sxemasi va kanonik Norito qiymat yozuvi formatidan foydalanishi shart.

Test faqat deterministik fikstura baytlaridan foydalanadi. Ishlab chiqarishdagi `nonce` qiymatlarini mijozning kriptografik jihatdan xavfsiz tasodifiy sonlar generatori bilan yarating.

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

Ishtirokchilar boshqa tanlovlarni ko‘rgach, o‘z oshkor qilishlarini ushlab qolishlari mumkin. Oshkor qilishlarni birlashtiradigan ilovalarga aniq muddat, oshkor qilinmagan holatlar qoidasi va protokoli talab qiladigan har qanday iqtisodiy jarima kerak. Faqat majburiyat–oshkor qilish sxemasining o‘zi bu rag‘batlantirish muammosini hal qilmaydi.

Asosiy til va test sintaksisi uchun [Kotodama bilan tanishuv](./kotodama.md) ga qarang. Xuddi shu shartnoma va test mahkamlangan commitda [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) va [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) sifatida kuzatiladi.
