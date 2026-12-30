---
translation_locale: am
translation_source: /blockchain/permissions.md
translation_source_hash: 4060f4595b52a4d95c14f4e0749e6d52d396421a4c56c61a9e6e9b2001aaec75
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# ፈቃዶች {#permissions}

መለያዎች በብሎክቼይን ላይ ለተለያዩ ድርጊቶች የፍቃድ ቶከኖች ያስፈልጋቸዋል፣ ለምሳሌ ንብረቶችን ለማውጣት ወይም ለማጥፋት።

ለተጠቃሚዎች ከተሰጡ ፈቃዶች አንፃር በህዝብ እና በግል blockchain መካከል ልዩነት አለ። በይፋዊ blockchain ውስጥ፣ አብዛኛዎቹ መለያዎች ተመሳሳይ የፍቃድ ስብስብ አላቸው። በግል ብሎክቼይን ውስጥ፣ አብዛኛዎቹ መለያዎች ተገቢውን ፍቃድ በግልፅ ካልተሰጣቸው በስተቀር ከተሰጣቸው ፈቃድ ውጭ ምንም ማድረግ አይችሉም ተብሎ ይታሰባል።

አንድን ተግባር ለመፈጸም ፈቃድ መኖሩ መለያው ተዛማጅ `Permission` አለው ማለት ነው። ፈቃዶች በቀጥታ ወይም የፈቃዶችን ስብስብ በሚያቀፍ [`Role`](#permission-groups-roles) በኩል ሊሰጡ ይችላሉ። ፈቃዶች በ `Grant` መመሪያ ይሰጣሉ። ፈቃዶችና ሚናዎች የማብቂያ ጊዜ የላቸውም፤ በ `Revoke` መመሪያ ያስወግዷቸው።

## የፍቃድ ቶከኖች {#permission-tokens}

የፍቃድ ቶከኖች በነቃ አስፈፃሚው የተገለጹ የተተየቡ ነገሮች ናቸው። አንዳንድ ቶከኖች እንደ `CanManagePeers` ያሉ ዓለም አቀፋዊ ናቸው፣ እና ሌሎች እንደ መለያ፣ ንብረት፣ የንብረት ፍቺ፣ ጎራ፣ NFT፣ ሚና ወይም ቀስቅሴ ላሉ የተወሰነ የብሎክቼይን መዝገብ ነገር የተያዙ ናቸው።

ለተለያዩ የፍቃድ ቶከኖች ጥቅም ላይ የዋሉ መለኪያዎች አንዳንድ ምሳሌዎች እነሆ -

- ለአንድ የተወሰነ መለያ ሜታዳታን ለመቀየር ፍቃድ የሚሰጥ ቶከን `account` መስክን ይይዛል -

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- ለአንድ የተወሰነ የንብረት ፍቺ ንብረቶችን ለማስተላለፍ ፍቃድ የሚሰጥ ቶከን `asset_definition` መስክን ይይዛል -

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- እንደ `CanManagePeers` ያለ ዓለም አቀፍ ቶከን ምንም መስኮች የሉትም -

  ```json
  {}
  ```

### አስቀድመው የተዋቀሩ የፍቃድ ምልክቶች {#pre-configured-permission-tokens}

አስቀድመው የተዋቀሩ የፍቃድ ቶከኖችን ዝርዝር በ[ማጣቀሻ](/am/reference/permissions) ምዕራፍ ውስጥ ማግኘት ይችላሉ።

## የፈቃድ ቡድኖች (ሚናዎች) {#permission-groups-roles}

የፈቃዶች ስብስብ **ሚና** ይባላል። እንደ ፈቃድ ቶከኖች ሁሉ ሚናዎች በ `Grant` መመሪያ ሊሰጡ እና በ `Revoke` መመሪያ ሊነሱ ይችላሉ።

ለመለያ ሚና ከመስጠቱ በፊት ሚናው መጀመሪያ መመዝገብ አለበት።

ብዙ መለያዎች ተመሳሳይ የፍቃድ ስብስብ ሲፈልጉ ሚናዎች ጠቃሚ ናቸው። ሚናውን አንድ ጊዜ ያስመዝግቡ፣ ፈቃዶችን ለሚናው ይመድቡ እና ከዚያ ሚናውን ለግለሰብ መለያዎች ይመድቡ ወይም ያስወግዱት።

### አዲስ ሚና ይመዝገቡ {#register-a-new-role}

ሲሰጥ ሌላ መለያ በMouse መለያ ውስጥ ያለውን [ሜታዳታ](/am/blockchain/metadata.md) እንዲያገኝ የሚፈቅድ አዲስ ሚና እናስመዝግብ፦

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
let register_role = Register::role(role);
```

### ሚና ይስጡ {#grant-a-role}

ሚናው ከተመዘገበ በኋላ Mouse ለ Alice ሊሰጥ ይችላል -

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```

## የፈቃድ አረጋጋጮች {#permission-validators}

ፈቃዶች ያሉት አስፈላጊው የፈቃድ ቶከን ያላቸው መለያዎች ብቻ የተጠበቀ ተግባር እንዲፈጽሙ ነው። ነባሪው አስፈጻሚ ግብይቶችና መመሪያዎች ሲፈጸሙ እና መጠይቆች ሲረጋገጡ ፈቃዶችን ይፈትሻል።

ነባሪው አረጋጋጭ ወለል በብሎክቼይን መዝገብ አካባቢ ተከፋፍሏል -

- የአውታረ መረብ አቻ አስተዳደር
- ጎራዎች እና መለያዎች
- NFTs እና የ ‹SEO› እና የ ‹SEO› ን
- ቀስቅሴዎች
- ሚናዎች እና ፈቃዶች
- አስፈፃሚ/የአሂድ ጊዜ፣ ማረጋገጫዎች፣ ድልድዮች እና SORA Nexus ሞጁሎች

ትክክለኛው የቶከን ዝርዝር በ [የፍቃድ ቶከኖች ማጣቀሻ](/am/reference/permissions.md) ውስጥ በምንጭ የተደገፈ ነው።

### የሶፍትዌር ማስፈጸሚያ አካባቢ አረጋጋጮች {#runtime-validators}

የፍቃድ ፍተሻዎች የሚተገበሩት በነቃ አስፈፃሚው ነው። ነባሪው አስፈፃሚው አብሮገነብ የፍቃድ አረጋጋጮችን እና የቶከን ፍቺዎችን ያቀርባል፣ እና አውታረ መረብ የሚጠቀመውን አስፈፃሚ በማሻሻል ፖሊሲን ሊለውጥ ይችላል።

አስፈጻሚው ክዋኔን ይፈቅዳል ወይም በ`ValidationFail` ምክንያት ውድቅ ያደርገዋል። ውድቅ የተደረገ መመሪያ ግብይቱን ውድቅ ያደርጋል፣ ውድቅ የተደረገ መጠይቅ ደግሞ ስህተቱን ለጠሪው ይመልሳል።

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

## የሚደገፉ መጠይቆች {#supported-queries}

የፍቃድ ምልክቶች እና ሚናዎች ሊጠየቁ ይችላሉ።

ለሚናዎች መጠይቆች -

- [`FindRoles`](/am/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/am/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/am/reference/queries.md#accounts-and-permissions)

የፍቃድ ቶከኖች መጠይቆች -

- [`FindPermissionsByAccountId`](/am/reference/queries.md#accounts-and-permissions)
