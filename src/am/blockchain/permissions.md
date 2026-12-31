---
translation_locale: am
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+reviewed-supplemental-naming-link+claude-opus-5-6
---

# ፈቃዶች {#permissions}

መለያዎች በብሎክ ሰንሰለት ላይ የተለያዩ ድርጊቶችን ለመፈጸም፣ ለምሳሌ አዲስ የንብረት ዩኒቶችን ለመፍጠር ወይም ዩኒቶችን ከስርጭት ለማስወጣት፣ የፈቃድ ቶከኖች ያስፈልጓቸዋል።

ለተጠቃሚዎች የሚሰጡ ፈቃዶች በይፋዊና በግል የብሎክ ሰንሰለቶች ላይ ይለያያሉ። በይፋዊ የብሎክ ሰንሰለት ላይ አብዛኞቹ መለያዎች ተመሳሳይ የፈቃድ ስብስብ አላቸው። በግል የብሎክ ሰንሰለት ላይ ግን አብዛኞቹ መለያዎች ተገቢው ፈቃድ በግልጽ ካልተሰጣቸው በስተቀር ከተሰጣቸው ሥልጣን ውጭ ምንም ማድረግ እንደማይችሉ ይቆጠራል።

አንድን ተግባር ለመፈጸም ፈቃድ መኖሩ መለያው ተዛማጅ `Permission` አለው ማለት ነው። ፈቃዶች በቀጥታ ወይም የፈቃዶችን ስብስብ በሚያቀፍ [`Role`](#permission-groups-roles) በኩል ሊሰጡ ይችላሉ። ፈቃዶች በ `Grant` መመሪያ ይሰጣሉ። ፈቃዶችና ሚናዎች የማብቂያ ጊዜ የላቸውም፤ በ `Revoke` መመሪያ ያስወግዷቸው።

## የፈቃድ ቶከኖች {#permission-tokens}

የፈቃድ ቶከኖች ዓይነታቸውን በሥራ ላይ ያለው አስፈጻሚ የሚወስንላቸው የውሂብ አካላት ናቸው። እንደ `CanManagePeers` ያሉት በመላው አውታረ መረብ ላይ ይሠራሉ። ሌሎቹ ደግሞ እንደ መለያ፣ ንብረት፣ የንብረት ዓይነት መግለጫ፣ ጎራ፣ NFT፣ ሚና ወይም ቀስቅሴ ላለ አንድ የተወሰነ የመዝገብ አካል ብቻ ያገለግላሉ።

ቶከን `name` እና `payload` አሉት። ይዘቱ ግቤቶቹን ይይዛል። ለተለያዩ የፈቃድ ቶከኖች የሚያገለግሉ አንዳንድ የይዘት ምሳሌዎች እነሆ፦

- የአንድን የተወሰነ መለያ ሜታዳታ ለመቀየር ፈቃድ የሚሰጥ ቶከን የ`account` መስክ ይይዛል፦

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- አንድ የተወሰነ የንብረት ዓይነት መግለጫ የሚያመለክታቸውን ንብረቶች ለማስተላለፍ ፈቃድ የሚሰጥ ቶከን የ`asset_definition` መስክ ይይዛል፦

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- እንደ `CanManagePeers` ያለ አጠቃላይ ቶከን መስኮች ስለሌሉት ይዘቱ `null` ነው፦

  ```json
  null
  ```

እያንዳንዱ ቶከን ተፈጻሚ የሚሆነው በስም በጠቀሰው አካል ላይ ብቻ ነው። ለአንድ የንብረት ዓይነት መግለጫ የተሰጠ ቶከን ሌላ መግለጫ አይሸፍንም።

### አስቀድመው የተዋቀሩ የፈቃድ ቶከኖች {#pre-configured-permission-tokens}

አስቀድመው የተዋቀሩ የፈቃድ ቶከኖችን ዝርዝር በ[ማጣቀሻ](/am/reference/permissions) ምዕራፍ ውስጥ ያገኛሉ።

### ፈቃድ መስጠት የሚችለው ማን ነው? {#who-can-grant-a-permission}

ፈቃድ መስጠት የሚችሉት በሁለት ሁኔታዎች ነው፦

- ቶከኑ የሚጠቅሰው አካል ባለቤት ከሆኑ። ለምሳሌ የንብረት ዓይነት መግለጫ ባለቤት ሌላ መለያ ለዚያ ንብረት አዲስ ዩኒቶችን እንዲፈጥር ሊፈቅድ ይችላል። የመለያ ባለቤትም ሌላ መለያ የመለያውን ሜታዳታ እንዲቀይር ሊፈቅድ ይችላል።
- ያው ቶከን አስቀድሞ ካለዎት። አብዛኞቹን ቶከኖች በዚህ መንገድ ለሌላ መስጠት ይቻላል።

አንዳንድ ቶከኖች የበለጠ ጥብቅ ደንቦች አሏቸው። ለምሳሌ ሒሳብ ለማወራረድ ይሁንታ ሊሰጥ የሚችለው የቀሪ ሒሳቡ ባለቤት ብቻ ነው። እንደ `CanManagePeers`፣ `CanManageRoles` እና `CanUpgradeExecutor` ያሉ ከፍተኛውን ሥልጣን የሚሰጡ ቶከኖች ሊሰጡ የሚችሉት በጀነሲስ ብሎክ ብቻ ነው። እነዚህ ልዩ ሁኔታዎች በ[ማጣቀሻው](/am/reference/permissions.md#who-can-grant-a-token) ተዘርዝረዋል።

የንብረት ትርጉሙ ባለቤት የደመወዝ ክፍሉ ለአንድ ተቀባይ ብቻ አዲስ አሃድ እንዲፈጥር ሊፈቅድ ይችላል። ለሁለተኛ ተቀባይ የቀረበ ጥያቄ ውድቅ መሆኑን ይፈትሹ። በሚናዎች አማካይነት የበለጠ ሰፊ ፈቃድ ተሰጥቶ እንደሆነም ያረጋግጡ። ባለቤቱም እንኳን ማጽደቂያ እንዲያገኝ የሚያስገድድ ደንብ ከሆነ የአስፈጻሚው ፖሊሲ አዲስ አሃድ የሚፈጠርባቸውን መንገዶች በሙሉ ማካተት አለበት።

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## የፈቃድ ቡድኖች (ሚናዎች) {#permission-groups-roles}

የፈቃዶች ስብስብ **ሚና** ይባላል። እንደ ፈቃድ ቶከኖች ሁሉ ሚናዎች በ `Grant` መመሪያ ሊሰጡ እና በ `Revoke` መመሪያ ሊነሱ ይችላሉ።

ሚናን ለመለያ ከመስጠትዎ በፊት መጀመሪያ ሚናውን መመዝገብ ይገባዎታል።

በርካታ መለያዎች ተመሳሳይ የፈቃድ ስብስብ ማግኘት ሲገባቸው ሚናዎች ይጠቅማሉ። ሚናውን አንድ ጊዜ ይመዝግቡ፣ ፈቃዶቹን ለሚናው ይስጡ፣ ከዚያም ለየመለያው ሚናውን ይስጡ ወይም ይሻሩ።

በሚናዎች ላይ የሚከተሉት ደንቦች ተፈጻሚ ይሆናሉ፦

| እርምጃ | ለፈራሚው የሚያስፈልገው |
| --- | --- |
| ሚና መመዝገብ | `CanManageRoles` እና በሚናው የተካተተውን እያንዳንዱን ፈቃድ የመስጠት መብት |
| የሚና ምዝገባን መሰረዝ | `CanManageRoles` |
| ሚና መስጠት ወይም መሻር | ሚናው ራሱና በውስጡ ያለውን እያንዳንዱን ፈቃድ የመስጠት መብት |
| በሚና ውስጥ ፈቃድ ማከል ወይም ማስወገድ | ሚናው ራሱና ያን ፈቃድ የመስጠት መብት |

### አዲስ ሚና መመዝገብ {#register-a-new-role}

ለሌላ መለያ ሲሰጥ በMouse መለያ ውስጥ ያለውን [ሜታዳታ](/am/blockchain/metadata.md) ለማግኘት የሚያስችል አዲስ ሚና እንመዝግብ። Mouse የ`CanManageRoles` ፈቃድ ያለው ሲሆን ትእዛዙን ይፈርማል። ለ`Role::new` የሚሰጠው ሁለተኛ ግብዓት ሚናውን በመጀመሪያ የሚቀበለው መለያ ነው፦

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
client.submit(
    Register::role(role),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### ሚና መስጠት {#grant-a-role}

ሚናው ከተመዘገበ በኋላ Mouse ለAlice ሊሰጠው ይችላል፦

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

በሁለቱም ምሳሌዎች `client` በMouse መለያ የተዋቀረ የRust SDK `Client` ነው። [የRust መመሪያው](/am/guide/tutorials/rust.md) እንዴት እንደሚፈጥሩት ያሳያል።

## ፈቃድ ፈታሾች {#permission-validators}

ፈቃዶች የሚያገለግሉት የተጠበቀን እርምጃ መፈጸም የሚችሉት ተፈላጊው የፈቃድ ቶከን ያላቸው መለያዎች ብቻ እንዲሆኑ ነው። ነባሪው አስፈጻሚ ትእዛዝ ወይም የንባብ ጥያቄ ከማስኬዱ በፊት ፈቃዶችን ይፈትሻል።

ነባሪዎቹ ቶከኖች በመዝገቡ የሥራ ዘርፍ ይመደባሉ፦

- የአቻዎች አስተዳደር
- ጎራዎችና መለያዎች
- ንብረቶች፣ NFT እና ኤስክሮዎች
- ቀስቅሴዎች
- ሚናዎችና ፈቃዶች
- አስፈፃሚ/የአሂድ ጊዜ፣ ማረጋገጫዎች፣ ድልድዮች እና SORA Nexus ሞጁሎች

ከምንጭ ኮዱ የተወሰደውን ትክክለኛ የቶከኖች ዝርዝር በ[የፈቃድ ቶከኖች](/am/reference/permissions.md) ማጣቀሻ ውስጥ ያገኛሉ።

### የራንታይም ፈታሾች {#runtime-validators}

የፈቃድ ፍተሻዎችን የሚያስከብረው በሥራ ላይ ያለው አስፈጻሚ ነው። ነባሪው አስፈጻሚ አብሮገነብ የፈቃድ አረጋጋጮችንና የቶከን መግለጫዎችን ያቀርባል። አውታረ መረቡ የሚጠቀመውን አስፈጻሚ በማሻሻል ፖሊሲውን ሊቀይር ይችላል።

አስፈጻሚው ክዋኔውን ይፈቅዳል ወይም ምክንያቱን ገልጾ ይከለክላል። በግብይት ውስጥ አንድ ትእዛዝ ከተከለከለ ሙሉው ግብይት ውድቅ ይሆናል፣ ከለውጦቹም አንዱም ተፈጻሚ አይሆንም።

ነባሪው አስፈጻሚ የሚቀበለው የሚያውቃቸውን ትእዛዞች ብቻ ነው። [የትእዛዞች ማጣቀሻው](/am/reference/instructions.md#availability) የትኞቹ ትእዛዞች ሌላ አስፈጻሚ እንደሚያስፈልጋቸው ያሳያል።

[አስፈጻሚ እና የፈቃድ ፖሊሲ](/am/blockchain/executor.md) ፈቃድ መስጠት ብቻውን መቼ እንደሚበቃ፣ አዲስ አስፈጻሚ መቼ እንደሚያስፈልግና ለውጡን እንዴት እንደሚገመግሙ ያብራራል።

## የሚደገፉ የንባብ ጥያቄዎች {#supported-queries}

ስለ ፈቃድ ቶከኖችና ስለ ሚናዎች የንባብ ጥያቄዎችን ማቅረብ ይቻላል።

ለሚናዎች የሚቀርቡ የንባብ ጥያቄዎች፦

- [`FindRoles`](/am/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/am/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/am/reference/queries.md#accounts-and-permissions)

ለፈቃድ ቶከኖች የሚቀርቡ የንባብ ጥያቄዎች፦

- [`FindPermissionsByAccountId`](/am/reference/queries.md#accounts-and-permissions)
