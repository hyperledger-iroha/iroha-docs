---
translation_locale: ar
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# الحتمية والعشوائية في Kotodama {#determinism-and-randomness-in-kotodama}

يجب على كل عقدة تحقق حساب النتيجة نفسها من المعاملة والحالة المثبّتة. لا يمكن للعقد استخدام ساعة محلية، أو مولّد أرقام عشوائية من نظام التشغيل، أو استجابة من الشبكة، أو نتيجة خاصة بالعتاد كمدخل للإجماع.

يعيد `context::block_height()` ارتفاع الكتلة الجاري بناؤها. ويعيد `context::transaction_time_ms()` وقت إنشاء المعاملة الموقّعة، الذي يختاره الموقّع ضمن حد التسامح المسموح به لقبول العقدة؛ أما استدعاء المحفز فيتلقى بدلًا من ذلك وقت إنشاء ترويسة الكتلة. استخدم ارتفاعات الكتل للمواعيد النهائية التي يجب ألا يؤثر فيها الموقّع. كلتا القيمتين قابلتان للتنبؤ ولا توفران عشوائية سرية.

## بذور الحقبة الدقيقة {#exact-epoch-seeds}

يقرأ `crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` البذرة المثبّتة لتلك الحقبة غير السالبة المحددة. تتكون البذرة الموجودة من 32 بايت بالضبط. يرفض المصرّف القيم الحرفية للحقب الواقعة خارج النطاق. وتؤدي الحقبة الواقعة خارج `0..=18446744073709551615` في وقت التشغيل إلى توقف اضطراري؛ أما الحقبة التي لا توجد لها بذرة مثبّتة فتعيد `Option::none`. لا يوجد رجوع ضمني إلى أحدث بذرة. في `koto test`، يُدرج إجراء بيئة الاختبار `vrf_epoch_seed(epoch, seed)` بذرة لحقبة واحدة محددة؛ وتُقرأ الحقب التي ليس لها بذرة في بيئة الاختبار على أنها `Option::none`.

البذرة المنشورة علنية. وتجزئتها تنتج قيمة عامة حتمية أخرى. يجب على البروتوكول الذي يستخدم بذرة مستقبلية أن يثبّت مشاركيه ومدخلاته قبل أن تصبح تلك البذرة معروفة، وأن يحدد ما يحدث إذا تأخر النشر.

## التثبيت قبل الكشف {#commit-before-reveal}

يُخفي الالتزام التشفيري الخيار حتى يُكشف عن `nonce` الخاص به. ولّد `nonce` غير قابل للتنبؤ على العميل، وأبقه سريًا خلال مرحلة الالتزام، واحسب تجزئة سجل محدد النوع يربط `choice` بـ `player` و`contract` الخاصين به.

يعيد `codec::encode` سجل `EntrypointReturnRecordV1` معياريًا بصيغة Norito يحتوي على تجزئة مخطط القيمة العامة الدقيق وذرّات القيمة المرمّزة. تتضمن تجزئة المخطط هوية النوع الاسمية وترتيب الحقول وأنواع القيم المتداخلة. يتجنب ذلك الدمج الملتبس للسلاسل النصية، ويمنح معرّفات الحسابات أيضًا تمثيلًا معياريًا بالبايتات.

يفتح هذا المثال جولة ثابتة واحدة. فهو يقبل التزامًا واحدًا لكل لاعب، ويغلق باب الالتزامات قبل بدء الكشف، ويتحقق من الصورة الأصلية كاملة، ويزيل الالتزام بعد كشفه بنجاح. يُصدر الخيار المكشوف؛ ولا يوزّع جوائز ولا يحوّل الكشف الاختياري إلى عشوائية غير منحازة.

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

شغّل `digest_for` محليًا مع الأثر المطابق لإعداد الالتزام. مرّر العنوان المنشور المقصود بوصفه وسيطة البايتات `contract`: أي نصه المعياري `irohac1…` المكوّن من 60 بايت والمرمّز بصيغة UTF-8، وليس حاوية Norito ولا تجزئة شيفرة العقد. يعيد العرض `address` هذه البايتات العامة ولا يأخذ أي مدخلات سرية. لا يقرأ العرض النقي `digest_for` سياق الاستدعاء المحلي، لذا يمكن لآلة VM غير متصلة إعداد الملخص نفسه بالضبط الذي تتحقق منه النسخة المقصودة. ينتج عنوان نسخة مختلف أو لاعب مختلف التزامًا مختلفًا. **لا ترسل `nonce` إلى نقطة نهاية عرض بعيدة قبل مرحلة الكشف.** يكون `nonce` في معاملة الكشف اللاحقة علنيًا بحكم التصميم. يجب على العميل الذي يرمّز القيمة بنفسه أن يستخدم مخطط `Commitment` الخاص بالأثر الدقيق وصيغة سجل القيمة المعيارية في Norito.

لا يستخدم الاختبار إلا بايتات حتمية من بيئة الاختبار. ولّد قيم `nonce` لبيئة الإنتاج باستخدام مولّد الأرقام العشوائية الآمن تشفيريًا لدى العميل.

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

يمكن للمشاركين حجب كشوفاتهم بعد رؤية خيارات الآخرين. تحتاج التطبيقات التي تجمع بين الكشوفات إلى موعد نهائي صريح، وقاعدة للكشف المفقود، وأي عقوبة اقتصادية يتطلبها بروتوكولها. لا يحل مخطط التثبيت ثم الكشف وحده مشكلة الحوافز هذه.

للاطلاع على صياغة اللغة والاختبارات الأساسية، راجع [جولة Kotodama](./kotodama.md). العقد والاختبار نفساهما متتبَّعان في الإيداع المثبّت باسم [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) و[`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko).
