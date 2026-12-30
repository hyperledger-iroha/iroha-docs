---
translation_locale: am
translation_source: /blockchain/transactions.md
translation_source_hash: 4a8623105d3a3852421bdfeca9a8cdae90aa1b0668afc5601b63eba4dbd8947b
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# ግብይቶች {#transactions}

ግብይት በብሎክቼይን ላይ ስራን ለማስፈጸም የተፈረመ ጥያቄ ነው። ሊተገበር የሚችል ጭነት የታዘዘ ቅደም ተከተል [መመሪያዎች](./instructions.md)፣ የኮንትራት ቴክኒካል ጥሪ፣ IVM ባይት ኮድ ወይም የተረጋገጠ IVM አፈፃፀም ሊሆን ይችላል። ለአሁኑ የኮንትራት ማስፈጸሚያ ሞዴል [ስማርት ኮንትራቶች](./smart-contracts.md) ይመልከቱ።

ግብይቶች ሁኔታን የሚቀይር ወይም የሚፈጸም ሥራ ያከናውናሉ። ለንባብ ብቻ የሚደረግ ምርመራ የተፈረሙ የውሂብ ጥያቄዎችን ወይም ክፍት የንባብ መገናኛ ነጥቦችን ይጠቀማል፣ ግብይትም አይፈጥርም።

በተጠናቀቀው ብሎክ ውስጥ የተካተተ ግብይት ማንኛውንም የማስፈጸሚያ ውድቅ ማድረግን ጨምሮ ከአፈፃፀሙ ውጤት ጋር ይመዘገባል። በብሎክ ውስጥ ከመካተታቸው በፊት ውድቅ የተደረጉ ጥያቄዎች፣ ለምሳሌ ልክ ያልሆነ የውሂብ መያዣ ወይም በወረፋው ውድቅ የተደረገ ግብይት፣ በብሎክ ውስጥ አልተመዘገቡም።

ግላዊነትን ለመጠበቅ የንብረት እንቅስቃሴ፣ [ስም-አልባ ግብይቶች](./anonymous-transactions.md) የሚለውን ይመልከቱ። ማንነታቸው ያልታወቁ ግብይቶች ከህዝብ መለያ-ወደ-መለያ ቀሪ ሂሳብ ለውጦች ይልቅ የተከለሉ የንብረት ማስታወሻዎችን፣ ክሪፕቶግራፊያዊ ኮሚትመንቶችን፣ ከዝርዝሮችን እና ዜሮ-እውቀት ማረጋገጫዎችን ይጠቀማሉ።

በተመረጡ ግልጽ የማስፈጸሚያ ውጤቶች ላይ ማረጋገጫ ለማግኘት [FastPQ](./fastpq.md) ይመልከቱ። FastPQ ከመደበኛ የግብይት አፈፃፀም በኋላ የማስፈጸሚያ ምስክሮችን ይጠቀማል እና ለሚደገፉ የስቴት ሽግግሮች ዲተርሚኒስቲክ የማረጋገጫ ስብስቦችን ይገነባል።

ዛፉ ሦስት ቅጠሎች ሲኖሩት የመጨረሻው ሃሽ ሳይቀየር ወደ ላይኛው ደረጃ ያልፋል። አረጋጋጩ የአንድ ወንድም አንጓ ሃሽ ያስፈልገዋል። የሥሩንም ሆነ የቅጠሎቹን ብዛት ትክክለኛነት ማረጋገጥ አለበት። መካከለኛ ሃሾችን በጊዜያዊ ማኅደር ማስቀመጥ ለቀጣይ ማስረጃዎች የሚያስፈልገውን ስሌት ይቀንሳል። የአፈጻጸሙን ውጤት ለብቻው ያረጋግጡ።

በማህደረ ትውስታ ውስጥ `MerkleTree` የሌሉትን አንጓዎች በ`None` ይወክላል። ባዶ ቦታም ቢሆን የማህደረ ትውስታ ቦታ ይይዛል። ዛፉ በሌለ አንጓ ፈንታ ዜሮዎችን ብቻ የያዘ ሃሽ ፈጽሞ አይጠቀምም። ሁለቱም ልጅ አንጓዎች ከሌሉ የወላጅ አንጓው ሃሽ አይሰላም።

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## ይህንን የስራ ፍሰት በ Taira ላይ ያሂዱ {#try-it-on-taira}

የቅርብ ጊዜ ይፋዊ Taira ብሎኮችን እና የግብይት ሁኔታዎችን ያለ ፊርማ መለያ ለመመርመር የአሳሽ መንገዶችን ይጠቀሙ -

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?page=1&per_page=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?page=1&per_page=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

መተግበሪያዎ ቀደም ብሎ ያስገባውን ግብይት ለመከተል `hash` ከዝርዝሩ ውስጥ ይቅዱ እና የአሳሽ ዝርዝር መንገድን ይፈትሹ -

```bash
TX_HASH='<transaction-hash>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

ይህ አሁንም የንባብ ብቻ ክዋኔ ነው። ግብይት መላክ የተፈረመ Norito ኤንቨሎፕ፣ ትክክለኛ የሰንሰለት ID እና የአውታረ መረብ ID፣ በግልጽ የተጠቀሰ ከፋይ እና ከፋውሴት ገንዘብ የተሞላለት የTaira መለያ ይፈልጋል።

በTaira ላይ ክፍያ ለሚፈልጉ ምሳሌዎች፣ በ[በTaira ላይ የሙከራ አውታረ መረብ XOR ማግኘት](/am/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) ያለውን ቀድሞ የማዘጋጀት ፋውሴት ሂደት ተጠቅመው የፈራሚውን መለያ ይሙሉ፣ ከዚያም የክፍያ ንብረቱን ቀሪ ሒሳብ ያረጋግጡ:

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET="$(
  curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
    | jq -er '.asset_definition_id'
)"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

የፋውሴት መንገድ `502` ከመለሰ ግብይቱን ራሱን ከመመርመርዎ በፊት ይጠብቁና እንደገና ይሞክሩ።

ከዚያ ግብይቱን ሲልኩ ከፋዩን ይምረጡ። በ`--fee-payer authority` ፈራሚው መለያ ይከፍላል፣ CLIም ከመፈረም በፊት ትክክለኛውን ክፍያ በTaira የክፍያ ንብረት ያስላል:

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

## ከመስመር ውጭ ግብይቶች {#offline-transactions}

Iroha ሁለት ከመስመር ውጭ የግብይት የስራ ፍሰቶች አሉት -

- ከመስመር ውጭ መፈረም የፊርማ መሳሪያው ግንኙነቱ ሲቋረጥ መደበኛ የተፈረመ ግብይት ይፈጥራል። የመስመር ላይ ደንበኛ የተፈረመውን የውሂብ መያዣ ወደ Torii እስኪያቀርብ ድረስ ግብይቱ አይካሄድም፣ ስለዚህ አሁንም ትክክለኛውን የሰንሰለት መታወቂያ፣ የፈቃድ ባለቤት፣ ፈቃዶች፣ ክፍያዎች፣ እና የግብይት የህይወት ዘመን.
- **የKagemusha ከመስመር ውጭ ጥሬ ገንዘብ** በሃርድዌር የተጠበቀ የተመዘገበ ቦርሳ በመስመር ላይ ሳለ እሴት ይጭናል፣ ሁለቱም ቦርሳዎች ከመስመር ውጭ ሲሆኑ በመካከላቸው ክፍያ ያስችላል፣ ቦርሳው እንደገና በመስመር ላይ ሲመጣም የቀረውን እሴት ወደ መዝገብ መለያ ይመልሳል።

Torii አንድ ሁኔታ የሚቀይር የKagemusha መንገድ፣ `POST /v1/kagemusha/enrollment`፣ ያቀርባል። በመለያ የተረጋገጡ `application/x-norito` የምዝገባ ፍሬሞችን ይቀበላል፣ በመሸጎጫ መቀመጥ የሌለባቸውን የግል ምላሾችም ይመልሳል። በ`/v1/kagemusha/{scheme}/wallets/{wallet}/` ስር ያሉ በመለያ የተፈረሙ የSDK የንባብ መንገዶች ለእሴት መጫኛዎች (Load) እና ለጠሪው የማንቃት (Activate) እና የማውረድ (Unload) ሙከራዎች ደረሰኞችን እና የመጨረሻነት ማስረጃን ይመልሳሉ፤ እነዚህ በ`/openapi.json` ውስጥ አልተዘረዘሩም። ምላሽ ብቻውን የመጨረሻነትን አያረጋግጥም፦ በSwift እና Android SDKs የሚጋራው ቤተኛ የቦርሳ እምብርት የእሴት መጫኛን ከመጠቀሙ ወይም ሙከራን ከማረጋገጡ በፊት የSumeragi የኮሚት ሰርተፊኬትን ለብቻው ትክክለኛነታቸው ከተረጋገጡት ጀነሲስ እና የአረጋጋጭ ዘመኖች (epoch) አንጻር ያረጋግጣል። የዚህ የሕይወት ዑደት የመዝገብ ክፍል `KagemushaWalletLedgerV1` መመሪያ የያዙ መደበኛ የተፈረሙ ግብይቶችን ይጠቀማል፦

| ክዋኔ | ዓላማ |
| --- | --- |
| `Activate` | የተመዘገበ ቦርሳ ማንቃት፤ ናቲቭ የመነሻ ማረጋገጥ ግዴታ ነው |
| `IssueLoad` | ከከፋዩ ሒሳብ መቀነስ እና የቦርሳውን ቀጣይ Load በአንድ አቶሚክ ክዋኔ መመዝገብ |
| `Unload` | ሙሉ Unload ጥያቄን ለተያያዘው መለያ ቢበዛ አንድ ጊዜ መክፈል |
| `ClaimFee` | ሙሉ የክፍያ ጥያቄን ለተወሰነው ተጠቃሚ መክፈል |
| `Abandon` | ያልተጠቀመ ምዝገባ መተው |

የተለመደው ፍሰት የሚከተለው ነው-

1. አይነት ያለው የSwift ወይም Android ቦርሳ በመጠቀም በ`/v1/kagemusha/enrollment` ቦርሳውን ይመዝግቡ፣ ከዚያም ያንቁት።
2. `IssueLoad` ግብይት ይላኩ። አፈጻጸሙ የሚጠበቀውን ቀጣይ የLoad ቅደም ተከተል ቁጥር እና ዜሮ ያልሆነ የጥያቄ ID ያረጋግጣል፣ ስለዚህ ያረጀ ወይም የተለወጠ ዳግም ሙከራ ይከሽፋል። ምላሽ ከጠፋ ሌላ Load ከመፈረም ይልቅ ዋናውን የLoad ደረሰኝ ያንብቡ።
3. ቦርሳዎቹ ከመስመር ውጭ ሳሉ በመካከላቸው ክፍያዎችን በአካባቢው ይለዋወጡና ያረጋግጡ፤ እያንዳንዱን ዝውውር ከማረጋገጥዎ በፊት የቦርሳውን ሁኔታ በቋሚነት ያስቀምጡ።
4. ቦርሳው እንደገና በመስመር ላይ ሲመጣ የUnload ጥያቄውን ይላኩና የመጨረሻነትን ይጠብቁ።

ኮሚት የተደረገ ላክ (Send) ከከፋዩ ላይ በቋሚነት ይቀንሳል። ተመላሽ፣ መሰረዝ ወይም በጊዜ ገደብ መቀልበስ የለም፤ የማድረሻ ማረጋገጫ ከጠፋ በኋላ ከፋዩ ማድረግ የሚችለው ያንኑ የክፍያ (Payment) ባይቶች ለታሰረው ተቀባይ እንደገና ማቅረብ ብቻ ነው። መቀበል (Receive) እሴቱን ያለ ምንም ቀጣይ ማስታረቅ ወይም ሂሳብ ማጠናቀቅ በቋሚነት የተቀባዩ ንብረት ያደርገዋል። የአካባቢው የአመጣጥ ሰንሰለት ማረጋገጫ አሁን ያለበት የቦርሳ ሁኔታ ላይ ከደረሰ በኋላ ተቀባዩ እሴቱን ከመስመር ውጭ ወደ ሌላ ማስተላለፍ ይችላል፤ ያ ማረጋገጫ አውታረ መረብም ሆነ ሌላ ወገን አያስፈልገውም። ቀኖናዊ ክፍያ (Payment) ከክፍያ ታሪኩ ነፃ ሆኖ ቢበዛ 10,034 ባይት ነው። እንደ ዕለታዊ ወይም ወርሃዊ ገደቦች እና የማረጋገጫ ጊዜ ማብቂያ ያሉ አማራጭ የቁጥጥር መቆጣጠሪያዎች በነባሪ ተሰናክለዋል፤ ከመስመር ውጭ ያለ ቦርሳ እንደገና እንዲገናኝ ሊያስገድድ የሚችለው የነቃ መቆጣጠሪያ ብቻ ነው።

እነዚህ ዋስትናዎች የተለቀቀው የቦርሳ መተግበሪያ ባልተቀየረ እና ባልተጠለፈ የስልክ ስርዓተ ክወና (OS) ላይ እንደሚሠራ ይገምታሉ። በሃርድዌር የተደገፉ የክፍያ ቁልፎች የፊርማ ቁልፍ ጥበቃን ይከላከላሉ፤ የመተግበሪያው ዘላቂ የሶፍትዌር ሁኔታ ደግሞ ቀሪ ሒሳቦችን እና ከድጋሚ ማጫወት ጥበቃን ያስፈጽማል። የተሰካውን [የKagemusha ንድፍ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_single_design_proposal.md) ይመልከቱ።

Kagemusha ለልቀት ብቁ መሆኑ ገና አልተረጋገጠም፦ የቀጥታ የገንዘብ ብቃት ማረጋገጫ፣ የተቀናጀው የማረጋገጫ ግላዊነት ክርክር ግምገማ፣ የiOS ሁኔታ ዘላቂነት እና የመልሶ ማግኛ ባህሪ እንዲሁም በአካላዊ መሣሪያዎች ላይ የስልክ ምዝገባ፣ ማንቃት እና ክፍያ ገና ያልተጠናቀቁ ናቸው። የተሰካውን [የብቃት ግቦች](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_first_release_goals.md) ይመልከቱ።

ከ`Grant` መመሪያ ጋር አዲስ ግብይት የመፍጠር ምሳሌ ይኸውና። በዚህ ግብይት ውስጥ Mouse Alice የተገለጸውን ሚና (`role_id`) እየሰጠ ነው። [ሙሉ ምሳሌ](./permissions.md#register-a-new-role) ን ያረጋግጡ።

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
