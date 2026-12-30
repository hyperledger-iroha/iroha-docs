---
translation_locale: am
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+codex+claude-opus-5-5
---

# ከTaira ጋር መገናኘት {#connect-to-taira}

## ውጤት {#outcome}

ከTaira ጋር መገናኘት እንደሚቻል ያረጋግጡ፣ ከአካባቢው የደንበኛ ውቅር መደበኛውን የI105 መለያ ID ያመንጩ፣ ለፈራሚው የሙከራ መረቡን XOR ያስገቡለትና የአገልግሎት ክፍያው የተገመተ አንድ የሙከራ ግብይት ያስገቡ። ይህ የኮድ ምሳሌ ወደ Minamoto የመጻፍ ጥያቄ ፈጽሞ አይልክም።

## ቅድመ ሁኔታዎች {#prerequisites}

- `curl`፣ `jq`፣ እንዲሁም ከ[Iroha 3 መጫን](/am/get-started/install-iroha.md) የሚገኙት የ`iroha` እና `kagami` ሁለትዮሽ ፋይሎች።
- የTaira ሰንሰለት፣ የመረብ ID፣ የግንኙነት ነጥብ፣ የመለያ መገለጫና ለሙከራ መረቡ ብቻ የተመደበ ቁልፍ የያዘ `taira.client.toml` ፋይል። [የTaira ደንበኛ ውቅር ይፍጠሩ](/am/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) ላይ ያሉትን ደረጃዎች ይከተሉ፣ ፋይሉንም ሆነ ቁልፉን በምንጭ ኮድ ስሪት ቁጥጥር ውስጥ አያስገቡ።

## ደረጃዎች {#steps}

### 1. ሂደቱ መሥራቱን ከዝግጁነቱ ለይተው ይፈትሹ {#_1-separate-liveness-from-readiness}

`/livez` እና `/readyz` ተራ ጽሑፍ የሚመልሱ የፍተሻ ነጥቦች ሲሆኑ `/status` JSON ይመልሳል። በሥራ ላይ ያለ ኖድ ገና በስምምነት ሂደቱ መሳተፍ ካልቻለ ከ`/readyz` `503` መመለሱ መደበኛ ነው።

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

ሂደቱ ምላሽ መስጠቱን ለማወቅ `/livez`ን ብቻ ይጠቀሙ። ትራፊክን ለመቀበል `/readyz`ን ይጠቀሙ። የእሱ `503` ምንም የእንቅፋት ዝርዝር የሌለው የ`service_unavailable` የስህተት ውሂብ መያዣ ነው፣ ስለዚህ እንደ መቋረጥ ከመቁጠርዎ በፊት ከታች ያሉትን ምርመራዎች ያሂዱ።

### 2. ይፋዊውን ምርመራ ያስኪዱ {#_2-run-the-public-diagnostics}

ይህ ፍተሻ ለንባብ ብቻ የሚያገለግል ሲሆን የፈራሚውን ውቅር አይጭንም፦

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

የምርመራ መሣሪያው በDNS፣ TLS፣ በሰንሰለቱ ወይም በግንኙነት ነጥቡ ላይ ከባድ ብልሽት ካሳየ ወደ መጻፍ ደረጃው አይቀጥሉ። ይፋዊው ወረፋ መሙላቱ ጊዜያዊ ነው። ትንሽ ይጠብቁና በተወሰነ ገደብ እንደገና ይሞክሩ።

### 3. ሚስጥሩን ሳያሳዩ የTaira መለያ ID ያመንጩ {#_3-derive-the-taira-account-id-without-printing-a-secret}

ከውቅሩ ይፋዊ ቁልፉን ብቻ ያንብቡ፣ ከዚያም በTaira I105 መገለጫ መሠረት ወደ ኮድ ይቀይሩት። የመለያ ID ጎራ አይይዝም።

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

ውጤቱ ጎራ የማይዝ መደበኛ የI105 አድራሻ ነው። እንደ `wallet@payments.universal` ያሉ ስሞች ተለዋጭ ስሞች ናቸው። ጥብቅ መስፈርት ባላቸው የመለያ መስኮች ውስጥ ከመጠቀምዎ በፊት ስሞቹ የሚያመለክቷቸውን መለያዎች ማግኘት አለብዎት።

### 4. የሙከራ መረብ XOR ይጠይቁ {#_4-claim-testnet-xor}

Taira የአገልግሎት ክፍያ በXOR (`xor#universal`) ያስከፍላል። የሙከራ ቶከን ማከፋፈያውን ፖሊሲ ያንብቡ፣ የተፈረመ ጥያቄ ያዘጋጁና ያስገቡ። ማከፋፈያው መለያዎ ከሌለ ይፈጥርልዎታል፣ የጥያቄውንም የአገልግሎት ክፍያ ይሸፍናል።

የቴስትኔት የገንዘብ ድጋፍ አገልግሎት ፖሊሲ የአሁኑን የክፍያ ንብረት ፍቺ ይሰይማል። መታወቂያውን ከሌላ አውታረ መረብ ወይም ከአሮጌ ሩጫ ከመቅዳት ይልቅ የፖሊሲውን Base58 መታወቂያ ያስቀምጡ። ፖሊሲው ለማግኘት የሚያገለግል ያልተፈረመ ውሂብ ነው፣ ስለዚህ አውቶሜሽን እያንዳንዱን ምላሽ ከማመን ይልቅ የሚጠብቃቸውን ሰጪ፣ የንብረት ፍቺ እና መጠን በቋሚነት መወሰን አለበት።

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` የማከፋፈያውን የሥራ ማስረጃ እንቆቅልሽ ይፈታና የተፈረመውን ጥያቄ በአዲስ ማውጫ ያስቀምጣል። `submit` ጥያቄውን ይልክና ውጤቱን ይጠብቃል። ከዚያ ቀሪ ሒሳቡን ያንብቡ፦

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` እና በመቀጠል `musubi wallet fund` ቢያስኬዱ በእነዚህ ሁለት ትእዛዞች Musubi በሚያስተዳድረው ቁልፍ ተመሳሳይ ሥራ ይከናወናል።

## ማረጋገጥ {#verify}

በክንውን መዝገብ ላይ የመጻፍ ትእዛዝ ያስገቡ፣ የJSON ደረሰኙን ያስቀምጡና ግብይቱ Applied የሚል የመጨረሻ ውሳኔ እስኪያገኝ ይጠብቁ። በግልጽ የመረጡት `--fee-payer authority` የሚፈርሙበት ይዘት አካል ነው። CLI ከመፈረሙ በፊት ትክክለኛውን የአገልግሎት ክፍያ ግምት ያገኛል። `--no-wait` ካልጨመሩ ግብይቱን የማስገባት ሂደት ማረጋገጫ እስኪደርስ ይጠብቃል። ሁኔታውን ለይተው ማንበብዎ የተከታታይ የሥራ ሂደቱን የመጨረሻ ሁኔታ ያረጋግጣል።

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

የመጨረሻው ትእዛዝ የሚሳካው ግብይቱ `Applied` ወደሚለው የማጠናቀቂያ ሁኔታ ከደረሰ በኋላ ብቻ ነው። ሃሹን ከሙከራው ማስረጃ ጋር ያቆዩ። የግል ቁልፉንም ሆነ ሙሉ የደንበኛ ውቅሩን ከሃሹ ጋር ፈጽሞ አያስቀምጡ።

## ችግሮችን መፍታት {#troubleshooting}

- `/livez`፣ `/health` እና `/readyz` JSON ብቻ ሲጠየቁ `406` ይመልሳሉ፣ ምክንያቱም ምላሻቸውን በ`text/plain` ይሰጣሉ። ከላይ የሚታዩትን የ`Accept` ራስጌዎች ይላኩ።
- `/livez` እና `/status` እየሠሩም `/readyz` `503` ሊመልስ ይችላል። ኖዱን ይጠብቁ። ቁልፎችን እንደገና ማመንጨት የኖዱን ዝግጁነት አይቀይርም።
- በ`submit` ወቅት የሚከሰት የቴስትኔት የገንዘብ ድጋፍ አገልግሎት `502` ወይም የጊዜ ማብቂያ የይገባኛል ጥያቄውን ውጤት የማይታወቅ ያደርገዋል፦ ሌላ የይገባኛል ጥያቄ ከማዘጋጀት ይልቅ በተመሳሳይ ውቅር እና የሂደት መዝገብ `taira account faucet resume`ን ያሂዱ። የቆየ የስራ ማረጋገጫ መልህቅ `prepare`ን ያከሽፋል፤ በአዲስ የሂደት መዝገብ ማውጫ ውስጥ እንደገና ያዘጋጁ።
- የመረብ ID ስህተት ከታየ Taira ወደ መነሻ ሁኔታው ተመልሷል ወይም ውቅሩ የሌላ መረብ ነው። `network_id` ኦፕሬተሩ ይፋ ከሚያደርገው እሴት ጋር ያነጻጽሩ።
- የI105 ቅድመ ቅጥያ ስህተት ይፋዊ ቁልፉ በተሳሳተ መገለጫ ኮድ እንደተደረገ ያሳያል። `iroha tools address convert --profile taira` እንደገና ያስኪዱ።
- የክፍያ ዋጋ ግምት አለመቀበል ብዙውን ጊዜ የፈቃድ ባለቤቱ የገንዘብ ድጋፍ አልተደረገለትም ወይም የተዋቀረው `network_id` የ Taira አይደለም ማለት ነው። የጎደለ `--fee-payer`፣ ወይም በ`--metadata` ውስጥ እንደ `gas_asset_id` ያለ የክፍያ ቁልፍ፣ ከዋጋ ግምቱ በፊት በአካባቢው አይሳካም።
- ይህ ሙከራ ከተሳካ በኋላም ምዝገባ፣ አዲስ ዩኒቶችን መፍጠር ወይም የስም ክልል አስተዳደር ውድቅ ሊደረጉ ይችላሉ። እነዚህ ክዋኔዎች የተለዩ የራንታይም ፈቃዶች ይፈልጋሉ። Taira ላይ ለመሥራት ፈቃድ ካልተሰጥዎ በተፈጠረው የአካባቢ አውታረ መረብ ላይ ይለማመዷቸው።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- በተሰካው የምንጭ-ኮድ ክለሳ ላይ ያሉት [Taira CLI ምርመራ እና የካናሪ ምንጭ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) እና [የቴስትኔት የገንዘብ ድጋፍ አገልግሎት ትዕዛዞች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የአገልግሎት ክፍያን በግልጽ የመምረጥና በCLI የማስገባት ምንጭ ኮድ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [የTaira መለያና የሙከራ ቶከን ማከፋፈያ መመሪያ](/am/get-started/sora-nexus-dataspaces.md)
- [የደንበኛ ውቅር](/am/guide/configure/client-configuration.md)
- [ግብይቶች](/am/blockchain/transactions.md)
