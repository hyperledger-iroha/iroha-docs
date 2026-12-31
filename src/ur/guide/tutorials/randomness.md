---
translation_locale: ur
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama میں تعینیت اور بے ترتیبی {#determinism-and-randomness-in-kotodama}

ہر تصدیق کنندہ کو ٹرانزیکشن اور کمٹ شدہ حالت سے ایک ہی نتیجہ نکالنا ضروری ہے۔ کوئی معاہدہ مقامی گھڑی، آپریٹنگ سسٹم کے رینڈم جنریٹر، نیٹ ورک کے جواب، یا ہارڈویئر کے مخصوص نتیجے کو اتفاق رائے کے ان پٹ کے طور پر استعمال نہیں کر سکتا۔

`context::block_height()` زیرِ تعمیر بلاک کی بلندی واپس کرتا ہے۔ `context::transaction_time_ms()` دستخط شدہ ٹرانزیکشن کا تخلیقی وقت واپس کرتا ہے، جسے دستخط کنندہ نوڈ کی داخلے کی رواداری کے اندر منتخب کرتا ہے؛ ٹرگر کال کو اس کے بجائے بلاک ہیڈر کا تخلیقی وقت ملتا ہے۔ ایسی آخری تاریخوں کے لیے بلاک کی بلندیاں استعمال کریں جن پر دستخط کنندہ اثر انداز نہ ہو سکے۔ دونوں اقدار قابلِ پیش گوئی ہیں اور خفیہ بے ترتیبی فراہم نہیں کرتیں۔

## عین ایپوک بیج {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` اسی عین غیر منفی ایپوک کے لیے کمٹ شدہ بیج پڑھتا ہے۔ موجود بیج بالکل 32 بائٹس کا ہوتا ہے۔ کمپائلر حد سے باہر ایپوک لفظی اقدار کو مسترد کرتا ہے۔ `0..=18446744073709551615` سے باہر رن ٹائم ایپوک ٹریپ ہو جاتا ہے؛ جس ایپوک کا کمٹ شدہ بیج نہ ہو وہ `Option::none` واپس کرتا ہے۔ تازہ ترین بیج پر کوئی مضمر متبادل نہیں ہے۔ `koto test` میں `vrf_epoch_seed(epoch, seed)` آزمائشی ڈیٹا کارروائی ایک عین ایپوک کا بیج مقرر کرتی ہے؛ جن ایپوکس کا آزمائشی ڈیٹا میں بیج نہ ہو وہ `Option::none` کے طور پر پڑھے جاتے ہیں۔

شائع شدہ بیج عوامی ہوتا ہے۔ اسے ہیش کرنے سے ایک اور متعین عوامی قدر بنتی ہے۔ مستقبل کا بیج استعمال کرنے والے پروٹوکول کو اس بیج کے معلوم ہونے سے پہلے اپنے شرکاء اور ان پٹس کو کمٹ کرنا ہوگا، اور یہ طے کرنا ہوگا کہ اشاعت میں تاخیر ہونے پر کیا ہو۔

## ظاہر کرنے سے پہلے کمٹ کریں {#commit-before-reveal}

کمٹمنٹ کسی انتخاب کو اس وقت تک چھپاتی ہے جب تک اس کا `nonce` ظاہر نہ کیا جائے۔ کلائنٹ پر ناقابلِ پیش گوئی `nonce` تیار کریں، کمٹمنٹ کے مرحلے کے دوران اسے نجی رکھیں، اور ایک ٹائپ شدہ ریکارڈ کو ہیش کریں جو `choice` کو اس کے `player` اور `contract` سے باندھتا ہے۔

`codec::encode` ایک کینونیکل Norito `EntrypointReturnRecordV1` واپس کرتا ہے جس میں عین عوامی قدر اسکیما کا ہیش اور انکوڈ شدہ قدر کے ایٹمز ہوتے ہیں۔ اسکیما ہیش میں نام سے متعین قسم کی شناخت، فیلڈز کی ترتیب اور اندرونی قدر کی اقسام شامل ہیں۔ اس سے مبہم اسٹرنگ جوڑ سے بچاؤ ہوتا ہے اور اکاؤنٹ شناخت کنندگان کو کینونیکل بائٹ نمائندگی بھی ملتی ہے۔

یہ مثال ایک مقررہ راؤنڈ کھولتی ہے۔ یہ ہر کھلاڑی سے ایک کمٹمنٹ قبول کرتی ہے، انکشافات شروع ہونے سے پہلے کمٹمنٹس بند کر دیتی ہے، پوری پری امیج کی جانچ کرتی ہے، اور کامیاب انکشاف کے بعد کمٹمنٹ ہٹا دیتی ہے۔ یہ ظاہر کیا گیا انتخاب خارج کرتی ہے؛ یہ انعامات تفویض نہیں کرتی اور نہ کسی اختیاری انکشاف کو غیر جانبدار بے ترتیبی میں بدلتی ہے۔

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

کمٹمنٹ تیار کرنے کے لیے مطابقت رکھنے والے آرٹیفیکٹ کے ساتھ `digest_for` کو مقامی طور پر چلائیں۔ مطلوبہ تعینات شدہ ایڈریس کو `contract` بائٹس دلیل کے طور پر دیں: اس کا کینونیکل 60 بائٹ `irohac1…` متن UTF-8 میں انکوڈ شدہ، نہ کہ Norito ریپر یا معاہدے کا کوڈ ہیش۔ `address` ویو یہی عوامی بائٹس واپس کرتا ہے اور کوئی خفیہ ان پٹ نہیں لیتا۔ خالص `digest_for` ویو مقامی کال کا سیاق نہیں پڑھتا، اس لیے ایک آف لائن VM بالکل وہی ڈائجسٹ تیار کر سکتی ہے جس کی مطلوبہ انسٹینس تصدیق کرتی ہے۔ مختلف انسٹینس ایڈریس یا کھلاڑی مختلف کمٹمنٹ پیدا کرتا ہے۔ **انکشاف کے مرحلے سے پہلے `nonce` کو کسی دور دراز ویو اینڈ پوائنٹ پر نہ بھیجیں۔** حتمی انکشافی ٹرانزیکشن میں `nonce` ڈیزائن کے مطابق عوامی ہوتا ہے۔ جو کلائنٹ قدر کو خود انکوڈ کرے اسے عین آرٹیفیکٹ کا `Commitment` اسکیما اور کینونیکل Norito قدر ریکارڈ کی شکل استعمال کرنی ہوگی۔

ٹیسٹ صرف متعین آزمائشی ڈیٹا بائٹس استعمال کرتا ہے۔ پروڈکشن کی `nonce` اقدار کلائنٹ کے خفیہ نگاری کے لحاظ سے محفوظ رینڈم جنریٹر سے تیار کریں۔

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

شرکاء دوسروں کے انتخاب دیکھنے کے بعد اپنے انکشافات روک سکتے ہیں۔ انکشافات کو یکجا کرنے والی ایپلیکیشنز کو ایک واضح آخری تاریخ، انکشاف نہ ہونے کی صورت کا قاعدہ، اور ان کے پروٹوکول کا مطلوبہ کوئی بھی معاشی جرمانہ درکار ہے۔ صرف کمٹ اور انکشاف کا طریقہ ترغیب کا یہ مسئلہ حل نہیں کرتا۔

زبان اور ٹیسٹ کے بنیادی نحو کے لیے [Kotodama کا تعارفی دورہ](./kotodama.md) دیکھیں۔ یہی معاہدہ اور ٹیسٹ مقررہ کمٹ پر [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) اور [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) کے طور پر محفوظ ہیں۔
