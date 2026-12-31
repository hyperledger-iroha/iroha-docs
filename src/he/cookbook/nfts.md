---
translation_locale: he
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## תוצאה {#outcome}

בדקו את המצב של NFT ב-Taira, ואז רשמו, עדכנו והעבירו NFT ייחודי והריצו עליו שאילתה ברשת מקומית שנוצרה בכלי. התהליך משתמש במזהה NFT מלא בצורת `name$domain.dataspace` ובמזהי בעלים קנוניים מסוג I105.

## דרישות מוקדמות {#prerequisites}

- `curl`, `jq` והקבצים הבינאריים הנוכחיים `iroha`, `kagami` ו-`musubi`.
- גישה לקריאה בלבד ל-Taira.
- לפעולות כתיבה, רשת מקומית שנוצרה בכלי לפי [הפעלת Iroha](/he/get-started/launch-iroha.md), עם `./localnet/client.toml` ועם Torii ב-`http://127.0.0.1:8080`.

## שלבים {#steps}

### 1. בחינת האוסף הציבורי ב-Taira {#_1-inspect-the-public-taira-collection}

עמוד ריק הוא קריאה מוצלחת: פירושו שאין NFT גלויים בעמוד שביקשתם.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT הם רשומות ייחודיות, לא יתרות מספריות. יש להם מזהה, בעלים אחד ומפה קומפקטית של ערכי JSON. האוסף קורא למפה הזאת `metadata`; רשומת ה-NFT וה-CLI `iroha` קוראים לה `content`.

### 2. הכנת מזהי בעלים מקומיים {#_2-prepare-local-owner-ids}

NFT שייך לדומיין, והבעלים של הדומיין רשאי לרשום בו NFT. השיגו דומיין לחשבון הלקוח המקומי:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

גזרו את מזהה החשבון של הלקוח בלי לחשוף את המפתח הפרטי שלו, ואז צרו חשבון שני שיקבל את ה-NFT:

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

אם כבר הרצתם מתכון אחר ברשת הזאת, דלגו על הפקודות `musubi`, `kagami` ו-`account register` והגדירו רק את המשתנים.

המפריד `$` שייך לצורת הטקסט של ה-NFT. שמרו על הסיומת המלאה `docs.universal` של הדומיין ומרחב הנתונים.

### 3. רישום ה-NFT עם תוכן ראשוני {#_3-register-the-nft-with-initial-content}

ה-CLI קורא את אובייקט ה-JSON ההתחלתי מהקלט הסטנדרטי. החשבון החותם הנוכחי הופך לבעלים.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. עדכון מפת התוכן {#_4-update-the-content-map}

ערכי מטא-נתונים הם JSON. הגדרה של מפתח מוסיפה או מחליפה את הרשומה האחת הזאת; היא אינה מחליפה את כל רשומת ה-NFT.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. העבירו בעלות {#_5-transfer-ownership}

ספקו את שני מזהי החשבון הקנוניים מסוג I105. חובה לפענח כינוי לפני שמשתמשים בו בתור `--from` או `--to`.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning גבול ההרשאה

אותן פקודות עובדות ב-Taira עם `taira.client.toml` ועם דומיין שהחשבון שלכם חוכר שם. חשבון שאינו הבעלים של הדומיין או של ה-NFT זקוק להרשאה מדויקת: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` או `CanModifyNftMetadata`.

:::

### 6. שימוש ב-NFT בחוזה {#_6-use-nfts-in-a-contract}

לתהליכים שבבעלות חוזה, Kotodama חושפת קריאות מארח עם טיפוסים ל-NFT. הדוגמה הזאת רושמת NFT, מעבירה אותו, מעדכנת את התוכן שלו ומסירה אותו:

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

שני מזהי החשבון הקבועים הם ערכי בדיקה. הם אינם `CURRENT_OWNER` ו-`NEW_OWNER` מן ההדרכה ל-CLI. בחוזה של יישום, קבלו את החשבונות כארגומנטים, ואז הדרו, בדקו ופרסו אותו וקראו לו לפי [חוזים חכמים](./smart-contracts.md). חוזה פועל כחשבון משלו בספר החשבונות, ולכן אותו חשבון זקוק לסמכות על הדומיין ועל ה-NFT.

## אימות {#verify}

קראו את ה-NFT ישירות וודאו שהבעלים שלו השתנה והתוכן שלו נשאר מצורף:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

כדי למצוא כל NFT שבבעלות חשבון, סננו את האוסף:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## פתרון בעיות {#troubleshooting}

- כתבו תמיד את הצורה המלאה `name$domain.dataspace` של מזהה NFT. ב-shell, הקיפו אותה בגרשיים בודדים כדי ש-`$` לא יורחב.
- רישום חוזר של אותו מזהה NFT נדחה. השתמשו ברשת מקומית חדשה, או בחרו מזהה חדש ויציב לרשומה נפרדת.
- קלט המטא-נתונים חייב להיות JSON תקין בקלט הסטנדרטי. מחרוזת של המעטפת בלי מרכאות של JSON אינה ערך מטא-נתונים.
- העברה שנחתמה על ידי חשבון שאינו הבעלים הנוכחי דורשת בעלות על הדומיין של ה־NFT או הענקת `CanTransferNft` מדויקת; שינוי `--from` אינו משנה את החותם.
- העברה משנה רק את `owned_by`. עדכוני מטא-נתונים וביטול רישום נשארים בידי בעלי הדומיין או בידי חשבון שמחזיק ב־`CanModifyNftMetadata` או ב־`CanUnregisterNft` עבור אותו NFT; הבעלים החדש יכול להעביר אותו הלאה.
- Taira יכולה להחזיר אוסף NFT ריק. אל תתייחסו ל-`items: []` כהוכחה שהוראות NFT אינן זמינות.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [בדיקות אינטגרציה של NFT בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [בדיקות של קריאות מארח ל-NFT ב-Kotodama בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [נתוני בדיקה מדויקים של מחזור החיים של NFT ב-Kotodama בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [בדיקות דוגמאות התיעוד של Kotodama ב־commit המקובע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/he/blockchain/nfts.md)
- [מטא-נתונים](/he/blockchain/metadata.md)
- [הוראות](/he/blockchain/instructions.md)
- [אסימוני הרשאה](/he/reference/permissions.md)
