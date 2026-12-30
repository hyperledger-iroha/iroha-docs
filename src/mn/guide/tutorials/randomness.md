---
translation_locale: mn
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama дахь детерминизм ба санамсаргүй байдал {#determinism-and-randomness-in-kotodama}

Баталгаажуулагч бүр гүйлгээ болон бүртгэгдсэн төлөвөөс ижил үр дүнг тооцоолох ёстой. Гэрээ нь дотоод цаг, үйлдлийн системийн санамсаргүй тоо үүсгэгч, сүлжээний хариу эсвэл техник хангамжаас хамаарах үр дүнг зөвшилцлийн оролт болгон ашиглаж болохгүй.

`context::block_height()` нь бүтээгдэж буй блокийн өндрийг буцаана. `context::transaction_time_ms()` нь гарын үсэгтэй гүйлгээний үүсгэсэн цагийг буцаах бөгөөд үүнийг гарын үсэг зурагч зангилааны хүлээн авах хүлцлийн хүрээнд сонгоно; триггерийн дуудлага оронд нь блокийн толгойн үүсгэсэн цагийг авна. Гарын үсэг зурагч нөлөөлөх ёсгүй эцсийн хугацаанд блокийн өндрийг ашиглана. Хоёр утга хоёулаа урьдчилан таамаглах боломжтой бөгөөд нууц санамсаргүй байдлыг хангахгүй.

## Яг эпохын үрүүд {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` нь яг тэр сөрөг биш эпохын бүртгэгдсэн үрийг уншина. Байгаа үр яг 32 байттай. Хөрвүүлэгч мужаас гадуурх эпохын литералуудыг татгалзана. Гүйцэтгэлийн үед `0..=18446744073709551615`-аас гадуурх эпох гүйцэтгэлийг яаралтай зогсооно; бүртгэгдсэн үргүй эпох `Option::none`-г буцаана. Далд «хамгийн сүүлийн үр» нөөц хувилбар байхгүй. `koto test`-д `vrf_epoch_seed(epoch, seed)` фикстурын үйлдэл яг нэг эпохын үрийг тохируулна; фикстурын үргүй эпохуудыг `Option::none` гэж уншина.

Нийтлэгдсэн үр нийтэд ил байна. Түүнийг хэшлэх нь өөр детерминист нийтийн утгыг үүсгэнэ. Ирээдүйн үрийг ашигладаг протокол тухайн үр мэдэгдэхээс өмнө оролцогчид болон оролтуудаа бүртгэж баталгаажуулах ба нийтлэл хоцорвол юу болохыг тодорхойлох ёстой.

## Илчлэхээс өмнө амлалт өгөх {#commit-before-reveal}

Амлалт нь сонголтыг түүний `nonce` илчлэгдэх хүртэл нуудаг. Клиент дээр урьдчилан таамаглах боломжгүй `nonce` үүсгэж, амлалтын үе шатанд нууцалж, `choice`-ыг түүний `player` болон `contract`-тай холбосон төрөлжсөн бичлэгийг хэшлэнэ.

`codec::encode` нь яг нийтийн утгын схемийн хэш болон кодлогдсон утгын атомуудыг агуулсан каноник Norito `EntrypointReturnRecordV1`-г буцаана. Схемийн хэш нь номинал төрлийн таних тэмдэг, талбарын дараалал болон дотоод утгын төрлүүдийг багтаана. Энэ нь хоёрдмол утгатай мөр залгалтаас зайлсхийж, дансны танигчдад каноник байтын илэрхийлэл өгнө.

Энэ жишээ нэг тогтмол тойргийг нээнэ. Тоглогч бүрээс нэг амлалт хүлээн авч, илчлэлт эхлэхээс өмнө амлалтыг хааж, урьдчилсан дүрсийг бүтнээр нь шалгаж, амжилттай илчилсний дараа амлалтыг устгана. Энэ нь илчилсэн сонголтыг ялгаруулна; шагнал олгохгүй бөгөөд сонголттой илчлэлтийг хазайлтгүй санамсаргүй байдал болгохгүй.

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

Амлалтыг бэлтгэхийн тулд `digest_for`-г тохирох артефакттай дотооддоо ажиллуулна. Төлөвлөсөн байршуулсан хаягийг `contract` байтын аргумент болгон дамжуулна: Norito боодол эсвэл гэрээний кодын хэш биш, харин UTF-8-аар кодолсон каноник 60 байтын `irohac1…` текстийг нь. `address` харах функц эдгээр нийтийн байтыг буцаах ба ямар ч нууц оролт авахгүй. Цэвэр `digest_for` харах функц дотоод дуудлагын контекстийг уншдаггүй тул офлайн VM төлөвлөсөн жишээний шалгах дайжестийг яг адилаар бэлтгэж чадна. Өөр жишээний хаяг эсвэл тоглогч өөр амлалт үүсгэнэ. **Илчлэх үе шатаас өмнө `nonce`-г алсын харах төгсгөлийн цэг рүү бүү илгээ.** Дараа нь илгээх илчлэлтийн гүйлгээн дэх `nonce` нь зориуд нийтэд ил байна. Утгыг өөрөө кодолдог клиент яг тэр артефактын `Commitment` схем болон каноник Norito утгын бичлэгийн форматыг ашиглах ёстой.

Тест зөвхөн детерминист фикстурын байтуудыг ашиглана. Үйлдвэрлэлийн `nonce` утгуудыг клиентийн криптографын хувьд аюулгүй санамсаргүй тоо үүсгэгчээр үүсгэнэ.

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

Оролцогчид бусдын сонголтыг харсны дараа илчлэлтээ саатуулж болно. Илчлэлтүүдийг нэгтгэдэг аппликейшнд илэрхий эцсийн хугацаа, илчлээгүй тохиолдлын дүрэм болон протоколд нь шаардлагатай аливаа эдийн засгийн торгууль хэрэгтэй. Зөвхөн амлалт–илчлэлт нь энэ урамшууллын асуудлыг шийдэхгүй.

Хэлний үндсэн болон тестийн синтаксийг [Kotodama-тай танилцах аялал](./kotodama.md)-аас үзнэ үү. Ижил гэрээ болон тест тогтоосон commit-д [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) болон [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) нэрээр хадгалагдана.
