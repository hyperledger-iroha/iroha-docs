---
translation_locale: he
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# דטרמיניזם ואקראיות ב־Kotodama {#determinism-and-randomness-in-kotodama}

כל מאמת חייב לחשב את אותה תוצאה מתוך עסקה וממצב שנרשם. חוזה אינו יכול להשתמש בשעון מקומי, במחולל אקראיות של מערכת ההפעלה, בתגובת רשת או בתוצאה תלוית חומרה כקלט לקונצנזוס.

`context::block_height()` מחזיר את הגובה של הבלוק שנבנה. `context::transaction_time_ms()` מחזיר את זמן היצירה של העסקה החתומה, שהחותם בוחר בתוך מרווח הסבילות של הצומת לקבלה; קריאת טריגר מקבלת במקום זאת את זמן היצירה של כותרת הבלוק. השתמשו בגובהי בלוקים עבור מועדים אחרונים שאסור שהחותם ישפיע עליהם. שני הערכים צפויים ואינם מספקים אקראיות סודית.

## זרעים מדויקים של התקופה {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` קורא את הזרע שנרשם עבור אותה תקופה אי־שלילית מדויקת. זרע קיים הוא באורך 32 בייטים בדיוק. המהדר דוחה ליטרלים של תקופות מחוץ לטווח. תקופה בזמן ריצה מחוץ ל־`0..=18446744073709551615` גורמת לעצירה חריגה; תקופה ללא זרע שנרשם מחזירה `Option::none`. אין חזרה מרומזת לזרע האחרון. ב־`koto test`, פעולת ערכת הבדיקה `vrf_epoch_seed(epoch, seed)` זורעת תקופה מדויקת אחת; תקופות ללא זרע בערכת הבדיקה נקראות כ־`Option::none`.

זרע שפורסם הוא ציבורי. גיבוב שלו מפיק ערך ציבורי דטרמיניסטי אחר. פרוטוקול שמשתמש בזרע עתידי חייב לקבע את המשתתפים והקלטים שלו לפני שהזרע הזה נודע, ולהגדיר מה קורה אם הפרסום מתעכב.

## קיבוע לפני חשיפה {#commit-before-reveal}

התחייבות מסתירה בחירה עד שה־`nonce` שלה נחשף. צרו `nonce` בלתי צפוי בצד הלקוח, שמרו אותו פרטי במהלך שלב ההתחייבות, וחשבו גיבוב של רשומה בעלת טיפוס שקושרת את ה־`choice` ל־`player` ול־`contract` שלו.

`codec::encode` מחזיר `EntrypointReturnRecordV1` קנוני של Norito, המכיל את הגיבוב של סכמת הערך הציבורי המדויקת ואת אטומי הערך המקודדים. גיבוב הסכמה כולל את זהות הטיפוס הנומינלית, את סדר השדות ואת טיפוסי הערכים המקוננים. כך נמנע שרשור מחרוזות דו־משמעי, ומזהי חשבון מקבלים גם ייצוג בייטים קנוני.

דוגמה זו פותחת סבב קבוע אחד. היא מקבלת התחייבות אחת לכל שחקן, סוגרת את ההתחייבויות לפני תחילת החשיפות, בודקת את קדם־התמונה במלואה, ומסירה התחייבות לאחר חשיפתה המוצלחת. היא פולטת את הבחירה שנחשפה; היא אינה מחלקת פרסים ואינה הופכת חשיפה אופציונלית לאקראיות בלתי מוטה.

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

הריצו את `digest_for` מקומית עם הארטיפקט התואם כדי להכין את ההתחייבות. העבירו את הכתובת הפרוסה המיועדת כארגומנט הבייטים `contract`: הטקסט הקנוני שלה `irohac1…` באורך 60 בייטים, מקודד ב־UTF-8, ולא מעטפת Norito או גיבוב הקוד של החוזה. התצוגה `address` מחזירה את הבייטים הציבוריים האלה ואינה מקבלת קלט סודי. התצוגה הטהורה `digest_for` אינה קוראת את הקשר ההפעלה המקומי, ולכן VM לא מקוון יכול להכין בדיוק את התקציר שהמופע המיועד מאמת. כתובת מופע אחרת או שחקן אחר מפיקים התחייבות אחרת. **אל תשלחו את ה־`nonce` לנקודת קצה מרוחקת של תצוגה לפני שלב החשיפה.** ה־`nonce` בעסקת החשיפה שתבוא בהמשך הוא ציבורי מעצם התכנון. לקוח שמקודד את הערך בעצמו חייב להשתמש בסכמת `Commitment` של הארטיפקט המדויק ובפורמט רשומת הערך הקנוני של Norito.

הבדיקה משתמשת רק בבייטים דטרמיניסטיים של ערכת הבדיקה. צרו ערכי `nonce` לסביבת ייצור באמצעות מחולל האקראיות המאובטח קריפטוגרפית של הלקוח.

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

משתתפים יכולים לעכב את החשיפות שלהם לאחר שראו בחירות אחרות. יישומים שמשלבים חשיפות זקוקים למועד אחרון מפורש, לכלל עבור חשיפה חסרה ולכל קנס כלכלי שהפרוטוקול שלהם דורש. קיבוע־וחשיפה לבדו אינו פותר את בעיית התמריצים הזו.

לתחביר הבסיסי של השפה ושל הבדיקות, ראו את [הסיור ב־Kotodama](./kotodama.md). אותו חוזה ואותה בדיקה נשמרים ב־commit המקובע בשם [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) ו־[`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko).
