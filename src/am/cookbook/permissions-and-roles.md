---
translation_locale: am
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-5
---

# ፈቃዶችና ሚናዎች {#permissions-and-roles}

## ውጤት {#outcome}

ሁለተኛ መለያ የእርስዎን መለያ ሜታዳታ ብቻ እንዲያዘምን ይፍቀዱ። ወሰኑ የተገለጸ አንድ ፈቃድ በቀጥታ ይሰጣሉ፣ በውክልና መጻፍ መቻሉን ያረጋግጣሉ፣ ከዚያም ፈቃዱን ይሽራሉ። ቀጥሎ ያንኑ ፈቃድ ደጋግመው መጠቀም በሚችሉበት ሚና ውስጥ ያካትታሉ።

## ቅድመ ሁኔታዎች {#prerequisites}

- በ[Iroha ማስጀመር](/am/get-started/launch-iroha.md) የተፈጠረ የአካባቢ አውታረ መረብ ከ`./localnet/client.toml` ጋር፣ እንዲሁም የ`iroha` እና `kagami` ሁለትዮሽ ፋይሎች።
- `jq`.
- ከሚና ጋር ለተያያዙት ደረጃዎች `CanManageRoles` ያለው ፈራሚ። ይህ ፈቃድ በጀነሲስ ጊዜ ይሰጣል። የተፈጠረ የአካባቢ አውታረ መረብ ይህን ፈቃድ አያካትትም። [የጀነሲስ ውቅር](/am/guide/configure/genesis.md) ይመልከቱ።

እንዲደረስበት የሚፈቅዱት የመረቡ የደንበኛ መለያ ነው። ወኪሉን ይፍጠሩና ለአገልግሎት ክፍያ የሚሆን ጥቂት XOR ይላኩለት። ማስተላለፉ መለያውንም ይመዘግባል፦

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## ደረጃዎች {#steps}

### 1. ለአንድ መለያ ብቻ የሚሠራ ፈቃድ ይስጡ {#_1-grant-a-permission-scoped-to-one-account}

የፈቃድ ቶከኖች የውሂብ ዓይነታቸው የተወሰነላቸው የJSON ኦብጀክቶች ናቸው። መለያውን በ`payload` ውስጥ በI105 ID መልክ ያስቀምጡ። ይህ ጥብቅ የቅርጽ መስፈርት ያለው መስክ ተለዋጭ ስም አይቀበልም።

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

መለያው የራሱን ሜታዳታ ስለሚቆጣጠር ያለ አስተዳዳሪ ጣልቃ ገብነት ይህን ፈቃድ ለሌላ መለያ መስጠት ይችላል።

### 2. በውክልና የተሰጠውን ፈቃድ ይጠቀሙ {#_2-exercise-the-delegated-permission}

ለመጻፍ የተወካዩን ፈራሚና ለአገልግሎት ክፍያ የተመደበውን ቀሪ ሒሳቡን ይጠቀሙ። የJSON እሴቶቹ የሚነበቡት ከመደበኛው ግቤት ነው።

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. ፈቃዱን በሚና ውስጥ ያካትቱ {#_3-put-the-permission-in-a-role}

ሚና ስም የተሰጠው የፈቃዶች ስብስብ ነው። በርካታ መለያዎች ተመሳሳይ መዳረሻ ሲፈልጉ ሚና ይጠቀሙ። ፈራሚው `CanManageRoles` ያስፈልገዋል። `ledger role register` ባዶ ሚና ፈጥሮ ለፈራሚው ይመድባል። ቀጣዮቹ ትእዛዞች ፈቃዱን ይጨምሩና ሚናውን ለወኪሉ ይመድባሉ፦

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

የRust ደንበኞችም ይህንኑ አሠራር መጠቀም ይችላሉ። እዚህ `client` በ`registrar_account` ስም የሚፈርም `iroha::blocking::Client` ነው። ልክ እንደ CLI ሂደቱ ይህ መለያ የሚናው የመጀመሪያ ባለቤት ይሆናል። ሦስቱም የመለያ ተለዋዋጮች ቀድሞ ተተንትነው የተዘጋጁ የ`AccountId` እሴቶች ናቸው፦

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. የመዳረሻ ፈቃዱን ይሻሩ {#_4-revoke-the-access}

ፈቃዶችና ሚናዎች የማብቂያ ጊዜ የላቸውም። መዳረሻው ከእንግዲህ ሳያስፈልግ ሲቀር ይሻሯቸው፦

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

ሚናውን ካልፈጠሩ ሁለተኛውን ትእዛዝ ይዝለሉ።

## ማረጋገጥ {#verify}

ከደረጃ 2 በኋላ ፈቃዱንና ወኪሉ የጻፈውን ትክክለኛ እሴት ያንብቡ፦

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

የፈቃዶች ዝርዝሩ ለ`TARGET_ACCOUNT` ብቻ የሚሠራ `CanModifyAccountMetadata` መያዝ አለበት። ሜታዳታውን ሲያነቡ `"delegated"` መመለስ አለበት።

ከደረጃ 3 በኋላ የምደባውን ሁለቱንም ወገኖች ያንብቡ፦

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

ከደረጃ 4 በኋላ በደረጃ 2 የፈጸሙትን የመጻፍ ክዋኔ ይድገሙ። መረቡ ውድቅ ማድረግ አለበት።

## ችግሮችን መፍታት {#troubleshooting}

- `Can't register role` ከታየ ፈራሚው `CanManageRoles` የለውም። ወሰን ያለውን ፈቃድ ሰፋ ባለ ፈቃድ አይተኩ። የመረቡን ኦፕሬተር ፈቃዱን እንዲሰጥዎ ይጠይቁ።
- ፈቃድ ሲሰጡ የፈቃዱን ስም የሚጠቅስ ስህተት ከታየ ፈራሚው በፈቃዱ ይዘት ውስጥ ያለውን አካል አይቆጣጠርም ማለት ነው። ፈቃዱን ለሌላ ሊያስተላልፍ የሚችለው ፈቃዱ የሚመለከተው መለያ ወይም ፈቃዱን ቀድሞ የያዘ መለያ ብቻ ነው።
- ይዘቱን ሲተነትኑ ስህተት ከተከሰተ ብዙውን ጊዜ ምክንያቱ `account` ከ`payload` ጎን መቀመጡ፣ በI105 ID ፈንታ ተለዋጭ ስም መሰጠቱ ወይም የJSON እሴቱ ሁለት ጊዜ በጥቅስ ምልክቶች መከበቡ ነው።
- የአገልግሎት ክፍያው ውድቅ ከተደረገ ጉዳዩ የዚያን ደረጃ ግብይት የሚያስገባውን ፈራሚ ይመለከታል። ለአስተዳዳሪውና ለወኪሉ ለየብቻ ገንዘብ ያስገቡ።
- የሌላ መለያን ሚናዎች ወይም ፈቃዶች ለማንበብ በዚያ መለያ ላይ የሚሠራ `CanReadAccountData` ወይም `CanReadAllLedgerData` ያስፈልጋል።
- ለማጽዳት `account role revoke`፣ ከዚያ `ledger role permission revoke`፣ እና በመጨረሻም `ledger role unregister`ን ያሂዱ። እያንዳንዳቸው የተለየ የመጻፍ ክዋኔ ናቸው እና `--fee-payer authority` ማካተት አለባቸው።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የሚናዎች የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የፈቃዶች የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የአብሮገነብ ፈቃዶች የውሂብ ሞዴል](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [ፈቃዶችና ሚናዎች](/am/blockchain/permissions.md)
- [የፈቃድ ቶከኖች ማጣቀሻ](/am/reference/permissions.md)
- [ሜታዳታ](./metadata.md)
