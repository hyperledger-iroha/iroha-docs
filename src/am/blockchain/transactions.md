---
translation_locale: am
translation_source: /blockchain/transactions.md
translation_source_hash: 7381d8d8b210157ea5e9e4689570f44a5a83682dfd5f7768fe8c8a632ba559e4
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# ግብይቶች {#transactions}

**ግብይት** በብሎክቼይን ላይ ሥራ ለማስፈጸም የሚቀርብ ፊርማ ያለው ጥያቄ ነው። የሚፈጸመው ይዘት ከሚከተሉት ቅርጾች አንዱን ይይዛል፦

| የ`Executable` ዓይነት | ይዘት |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | በቅደም ተከተል የተዘጋጁ [ትእዛዞች](./instructions.md) |
| `ContractCall` | ከተሰማራ ውል የመግቢያ ነጥቦች ወደ አንዱ የሚደረግ ጥሪ |
| `Batch` | በቅደም ተከተል የተቀናጁ ትእዛዞችና የውል ጥሪዎች |
| `Ivm` | አንድ ጊዜ ብቻ የሚሠራና የማይሰማራ የIVM ባይትኮድ |
| `IvmProved` | የአፈጻጸሙ ማስረጃ የተያያዘለት የIVM ባይትኮድ። አውታረ መረቡ አይቀበለውም፤ ወረፋው እንዲህ ያሉትን ግብይቶች በሙሉ ውድቅ ያደርጋል |

ለአሁኑ የውል አፈጻጸም ሞዴል [ስማርት ውሎችን](./smart-contracts.md) ይመልከቱ።

ግብይት የማይከፋፈል አንድ ክዋኔ ነው። ትእዛዞቹና የውል ጥሪዎቹ በሙሉ በቅደም ተከተላቸው ተፈጽመው በአንድነት ይጸናሉ፣ አለበለዚያ አንዳቸውም አይጸኑም።

ግብይቶች ሁኔታን ይለውጣሉ ወይም ኮድ ያስኬዳሉ። ለንባብ ብቻ የሚደረግ ፍተሻ ፊርማ ያላቸውን የንባብ ጥያቄዎች ወይም ይፋዊ የንባብ ግንኙነት ነጥቦችን ይጠቀማል፣ ግብይትም አይፈጥርም።

በጸደቀ ብሎክ ውስጥ የተካተተ ግብይት ከአፈጻጸም ውጤቱ ጋር ይቀመጣል። በአፈጻጸም ወቅት ውድቅ ከተደረገም ይህ ውጤት ይመዘገባል። በብሎኩ ውስጥ ከመካተታቸው በፊት ውድቅ የተደረጉ ጥያቄዎች፣ ለምሳሌ ልክ ያልሆነ የመልእክት መያዣ ወይም ወረፋው ያልተቀበለው ግብይት፣ በብሎክ ውስጥ አይቀመጡም።

## የግብይት ይዘት {#what-a-transaction-contains}

ላኪው በእነዚህ መስኮች በሙሉ ላይ ስለሚፈርም መልእክቱ በሚተላለፍበት ጊዜ ማንም ሊቀይራቸው አይችልም፦

| መስክ | ትርጉም |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | ከጀነሲስ ብሎክ የሚገኘው `NetworkId`። ለአንድ አውታረ መረብ የተፈረመ ግብይት ለማንኛውም ሌላ አውታረ መረብ አይሠራም፣ ሁለቱም ተመሳሳይ የሰንሰለት ID ቢጠቀሙም እንኳ |
| `authority` | ግብይቱን የሚልከውና ፈቃዶቹ ተፈጻሚ የሚሆኑት መለያ |
| `creation_time_ms` | ደንበኛው ግብይቱን የፈጠረበት ጊዜ |
| `time_to_live_ms` | ግብይቱ ሊጠብቅ የሚችልበት ጊዜ። ከዚያ በኋላ ጊዜው ያበቃል። ይህ መስክ ግዴታ ነው፣ ነባሪው ከፍተኛ ገደብ አንድ ቀን ነው |
| `nonce` | በሌሎች መስኮቻቸው ሁሉ እኩል የሆኑ ሁለት ግብይቶችን የሚለይ አማራጭ ቁጥር |
| `instructions` | የሚፈጸመው ይዘት |
| `fee_payment` | የአገልግሎት ክፍያዎቹን ማን እንደሚከፍልና ለመክፈል የተስማማበት ከፍተኛው መጠን |
| `metadata` | አማራጭ [ሜታዳታ](./metadata.md) |
| `attachments` | ትእዛዞቹ የሚጠቀሙባቸው አማራጭ ማስረጃዎች |

`fee_payment` ኃላፊነት ያለበትን መለያ ወይም በመዝገቡ ላይ ያለ የክፍያ መሸፈኛ ፕሮግራም ይጠቅሳል። ለእያንዳንዱ የአገልግሎት ክፍያ ዓይነት ከፍተኛውን መጠን ሊወስን ይችላል። የጋዝ ገደቡንም ይይዛል፤ ግብይቱ ውል ወይም የIVM ባይትኮድ ሲያስኬድ ይህ ገደብ የግድ ያስፈልጋል። ፊርማው ገደቡን ስለሚያካትት የግብይቱ ወጪ ላኪው ከተስማማበት መጠን ፈጽሞ አይበልጥም። የሜታዳታ ቁልፎቹ `fee_sponsor`፣ `gas_limit` እና `gas_asset_id` ውድቅ ይደረጋሉ።

በአንድ ቁልፍ የሚተዳደር መለያ አንድ ጊዜ ይፈርማል። ባለብዙ ፊርማ ፖሊሲ ያለው መለያ የፖሊሲውን መስፈርት ለማሟላት የሚበቁ አባላት ፊርማዎችን ይይዛል።

አውታረ መረቡ የእያንዳንዱን ግብይት መጠን ይገድባል። ነባሪ እሴቶቹ አስተዳደሩ ሊቀይራቸው የሚችል በሰንሰለቱ ላይ ያሉ ግቤቶች ናቸው፦

| ግቤት | ነባሪ |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | 1 ቀን |

## ግብይት የሚያልፍባቸው ደረጃዎች {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. አንድ አቻ ግብይቱን ተቀብሎ ወረፋ ያስገባዋል።
2. አንድ አረጋጋጭ ከወረፋው አውጥቶ በብሎክ ውስጥ ያስገባዋል።
3. ሁሉም ትእዛዞች በተሳካ ሁኔታ ከተፈጸሙ ግብይቱ ይፈቀዳል።
4. አንድ ትእዛዝ እንኳ ካልተሳካ ግብይቱ ውድቅ ይደረጋል። የአገልግሎት ክፍያ ካለ ከዚያ በስተቀር ምንም አይለውጥም።
5. ከተወሰነለት የቆይታ ጊዜ በላይ ከጠበቀ ጊዜው ያበቃል፣ ፈጽሞም አይፈጸምም።

</FlowScene>

| ሁኔታ | ትርጉም |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | አቻ ግብይቱን ተቀብሎታል፣ ግብይቱም ብሎክ ይጠብቃል |
| `Expired` | ከተወሰነለት የቆይታ ጊዜ በላይ ስለጠበቀ አይፈጸምም |
| `Approved` | በብሎክ ውስጥ በተሳካ ሁኔታ ተፈጽሟል |
| `Rejected` | በብሎክ ውስጥ ቢሠራም አልተሳካም። የአገልግሎት ክፍያ ካለ ከዚያ በስተቀር ምንም አልቀየረም፣ ምክንያቱም ተቀምጧል |

ግብይት የመጨረሻ ውሳኔ የሚያገኘው ብሎኩ ሲጸድቅ ነው፤ ውጤቱ በንባብ ጥያቄዎች የሚታየው ደግሞ ብሎኩ ተግባራዊ ሲሆን ነው። የRust ደንበኛው `submit_transaction_and_wait` እና `iroha tx status --wait` ሁለቱም እስከዚያ ድረስ ይጠብቃሉ። የHTTP ጥያቄ ተቀባይነት ማግኘቱ አንድ አቻ ግብይቱን ወረፋ አስገብቶታል ማለት ብቻ ነው።

ግላዊነትን ጠብቆ ንብረት ስለማስተላለፍ [ማንነትን የሚሰውሩ ግብይቶች](./anonymous-transactions.md) ይመልከቱ። ማንነትን የሚሰውሩ ግብይቶች ከመለያ ወደ መለያ በሚደረግ ዝውውር የቀሪ ሒሳብ ለውጦችን ይፋ በማድረግ ፈንታ ዝርዝራቸው የተሰወረ የንብረት ኖቶችን፣ የምስጠራ ማሰሪያ እሴቶችን፣ ዳግም አጠቃቀምን የሚያግዱ እሴቶችንና ሚስጥሩን ሳይገልጹ የሚቀርቡ ማስረጃዎችን ይጠቀማሉ።

በግልጽ ከሚታዩ የአፈጻጸም ውጤቶች መካከል ለተመረጡት ስለሚቀርብ ማስረጃ [FastPQ](./fastpq.md) ይመልከቱ። FastPQ መደበኛው የግብይት አፈጻጸም ከተጠናቀቀ በኋላ የአፈጻጸሙን ማረጋገጫ ውሂብ ይጠቀማል። ለሚደግፋቸው የሁኔታ ሽግግሮችም ግብዓቱ ተመሳሳይ ከሆነ ሁልጊዜ ተመሳሳይ የማስረጃ ጥቅሎችን ይገነባል።

## በTaira ላይ ይሞክሩት {#try-it-on-taira}

የፊርማ መለያ ሳይኖርዎት የይፋዊውን Taira የቅርብ ጊዜ ብሎኮችና የግብይቶች ሁኔታ ለመመርመር የአሳሹን መስመሮች ይጠቀሙ፦

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

የመዝገብ አሳሹ ሃሹን በ`hash:<HEX>#<CHECKSUM>` ቅርጽ ይጽፋል። የዝርዝር መረጃ መስመሩ የሚቀበለው የአሥራ ስድስትዮሽ ክፍሉን ብቻ ነው፤ CLI እና SDK የሚያሳዩትም ይህንኑ ነው፦

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

ይህም ለንባብ ብቻ ነው። ግብይት ለማስገባት ለTaira አውታረ መረብ የተፈረመ የNorito መልእክት መያዣ፣ የአገልግሎት ክፍያና ከሙከራ ቶከን ማከፋፈያው ገንዘብ ያገኘ የTaira መለያ ያስፈልጋሉ።

በ Taira ላይ ክፍያ ለሚጠይቁ ምሳሌዎች፣ የገንዘብ ድጋፍ አጋዡን ከ [በ Taira የሙከራ መረብ XOR ያግኙ](/am/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) ወስደው `taira_faucet_claim.py` በሚል ስም ያስቀምጡ፤ ከዚያ በመጀመሪያ ፈራሚውን በሕዝብ የገንዘብ ድጋፍ አገልግሎት በኩል ይሙሉ፦

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

curl -fsS https://taira.sora.org/v1/accounts/faucet/puzzle | jq .
python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

የሙከራ ቶከን ማከፋፈያው የእንቆቅልሽ ወይም የቶከን መጠየቂያ መስመር `502` ከመለሰ፣ ግብይቱን ራሱን ለስህተት ከመፈተሽዎ በፊት ትንሽ ቆይተው እንደገና ይሞክሩ።

ከዚያ አነስተኛ ግብይት ያስገቡ። `--fee-payer authority` የአገልግሎት ክፍያውን የሚከፍለው ፈራሚው መለያ መሆኑን ይገልጻል። CLI የአገልግሎት ክፍያ ግምት ከኖዱ ይጠይቃል፣ ግብይቱን ይፈርማል፣ ተግባራዊ እስኪሆንም ይጠብቃል፦

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

ሙሉውን የኮድ ምሳሌ ለማግኘት [ግብይቶችን ማስገባትና ማረጋገጥ](/am/cookbook/submit-and-verify-transactions.md) ይመልከቱ።

## ያለ መረብ የሚዘጋጁ ግብይቶች {#offline-transactions}

Iroha ከመስመር ውጭ ለሚከናወኑ ግብይቶች ሁለት የሥራ ሂደቶች አሉት፦

- **ከአውታረ መረብ ውጭ መፈረም** የመፈረሚያ መሣሪያው ከመረቡ ተቋርጦ ሳለ መደበኛ ፊርማ ያለው ግብይት ይፈጥራል። ከመረቡ ጋር የተገናኘ ደንበኛ የተፈረመውን የመልእክት መያዣ ወደ Torii እስኪያስገባ ድረስ ግብይቱ አይከናወንም። ስለዚህ ትክክለኛው የአውታረ መረብ ID፣ ኃላፊነት ያለበት መለያ፣ ፈቃዶች፣ የአገልግሎት ክፍያዎችና የግብይት ቆይታ ጊዜ አሁንም ያስፈልጉታል።
- **ከመረብ ውጭ የሚያገለግል የKagemusha ጥሬ ገንዘብ** የኪስ ቦርሳ ከመረብ ጋር ተገናኝቶ ሳለ ገንዘብ ይጭንበታል፣ ሁለት የኪስ ቦርሳዎች ሁለቱም ከመረብ ውጭ እያሉ እርስ በርሳቸው እንዲከፋፈሉ ያስችላል፣ በኋላም ገንዘቡን ወደ መዝገቡ ይመልሳል። አንድ የኪስ ቦርሳ ከመረቡ ጋር ዳግም እስኪገናኝ ድረስ መዝገቡ ከመረብ ውጭ የተፈጸመን ክፍያ ማየት አይችልም። ይህ የሥራ ሂደት ተተግብሯል፣ ለእውነተኛ ገንዘብ ብቁ መሆኑ ግን ገና አልተረጋገጠም። [ያለ መረብ መክፈል](/am/blockchain/payments.md#pay-offline) ይመልከቱ።

## ግብይት መፍጠር {#create-a-transaction}

ቀጥሎ የ`Grant` ትእዛዝን በመጠቀም አዲስ ግብይት የመፍጠር ምሳሌ ቀርቧል። በዚህ ግብይት Mouse ለAlice የተጠቀሰውን ሚና (`role_id`) ይሰጣል። [ሙሉውን ምሳሌ](./permissions.md#register-a-new-role) ይመልከቱ።

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` የሚገኘው ከደንበኛው ውቅር ነው። በመተግበሪያ ውስጥ [ስለ Rust ደረጃ በደረጃ በሚሰጠው ትምህርት](/am/guide/tutorials/rust.md) የቀረበውን ደንበኛ ይጠቀሙ። ይህ ደንበኛ የአገልግሎት ክፍያ ግምትም ይሰጣል፣ ግብይቱንም ያስገባል።
