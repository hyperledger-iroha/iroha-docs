---
translation_locale: am
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-5
---

# ሜታዳታ {#metadata}

## ውጤት {#outcome}

በTaira ላይ ሜታዳታ ያንብቡ። የአገልግሎት ክፍያ እንዲከፍል በግልጽ በተዋቀረ ግብይት አንድ የመለያ ሜታዳታ እሴት ያስቀምጡና ያረጋግጡ፣ ከዚያም እሴቱን ያስወግዱ። ሜታዳታ በመለያ፣ በጎራ፣ በንብረት ዓይነት መግለጫ፣ በNFT ወይም በቀስቅሴ ላይ የሚቀመጥ ቁልፎችን ከJSON እሴቶች ጋር የሚያዛምድ አነስተኛ ስብስብ ነው።

## ቅድመ ሁኔታዎች {#prerequisites}

- `curl`፣ `jq`፣ Python 3.11 ወይም ከዚያ በኋላ የወጣ ስሪትና የአሁኑ `iroha` CLI።
- [ከTaira ጋር መገናኘት](./connect-to-taira.md) በሚለው መመሪያ መሠረት ገንዘብ ለገባበት መለያ የተዘጋጀ `taira.client.toml`።
- የዒላማውን መለያ ሜታዳታ የመለወጥ ሥልጣን። በምሳሌው ውስጥ ዒላማው በውቅሩ ኃላፊነት የተሰጠው መለያ ራሱ ነው። ለሌላ መለያ በትክክል የሚዛመድ ፈቃድ ያስፈልጋል።

## ደረጃዎች {#steps}

### 1. ያለ ፈራሚ ሜታዳታ ያንብቡ {#_1-read-metadata-without-a-signer}

ሜታዳታ የ`Name` ቁልፎችን ከJSON እሴቶች ጋር የሚያዛምድ፣ ትክክለኛነቱ የሚፈተሽ ስብስብ ነው። ባዶ ስብስቦችና ከማጣራት በኋላ የሚገኝ ባዶ ውጤት ተቀባይነት አላቸው።

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

ለመግለጫ ወይም መረጃ ጠቋሚ ለመገንባት የሚያገለግሉ ትናንሽ መስኮችን በሜታዳታ ያስቀምጡ። ትላልቅ ይዘቶችን ከመዝገቡ ውጭ አስቀምጠው በምትካቸው የሃሽ ውጤት፣ URI ወይም የSoraFS ማጣቀሻ ያስቀምጡ።

### 2. የታለመውን መለያ ID ያመንጩ {#_2-derive-the-target-account}

ከTaira ውቅር ይፋዊ ቁልፉን ብቻ ያንብቡና ጎራ ወደማይዘው መደበኛ የI105 ቅርጽ ይቀይሩት።

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. አንድ የJSON እሴት ያስቀምጡ {#_3-set-one-json-value}

ከመደበኛ ግቤት የተነበበው JSON የመለያው `cookbook_profile` እሴት ይሆናል። [መደበኛ JSON](/am/blockchain/metadata.md#json-input-for-the-cli) መሆን አለበት። ቁልፎቹ በቅደም ተከተል የተደረደሩ መሆን አለባቸው፣ ክፍተትም ሆነ መጨረሻ ላይ የአዲስ መስመር ምልክት አይኑረው። አጠቃላይ አማራጩ `--metadata <PATH>` ይለያል። የቁልፍና የእሴት ጥንዶችን ስብስብ ከግብይቱ ራሱ ጋር እንጂ ከመለያው ጋር አያያይዝም።

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI ከመፈረሙ በፊት ትክክለኛውን ክፍያ በ Taira የክፍያ ንብረት የሚገልጽ የክፍያ ዋጋ ግምት ያቀርባል፣ ከዚያም ግብይቱን ያስገባል እና ከመመለሱ በፊት የተተገበረውን የመጨረሻነት ይጠብቃል።

::: warning የፈቃድ ወሰን

የመረቡ አስፈጻሚ እያንዳንዱን አካል ማን መቀየር እንደሚችል ይወስናል። ሌላ መለያ ለማዘመን በተለምዶ `CanModifyAccountMetadata` ያስፈልጋል። ጎራዎች፣ የንብረት ዓይነት መግለጫዎች፣ NFT እና ቀስቅሴዎች እያንዳንዳቸው ለየራሳቸው የተመደቡ የሜታዳታ ፈቃዶች አሏቸው። በአካባቢዎ አውታረ መረብ ላይ ለመለማመድ እነዚሁን ትእዛዞች `./localnet/client.toml` እና የዚያን መለያ መደበኛ የI105 ID በመጠቀም ያስኪዱ።

:::

### 4. ቁልፉን ያስወግዱ {#_4-remove-the-key}

መጀመሪያ በመዝገቡ ላይ የጸደቀውን እሴት ያንብቡ፣ ከዚያም እሴቱን ለማስወገድ የተለየ ግብይት ያስገቡ።

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

ለPython መተግበሪያዎች ተዛማጆቹ የውሂብ ዓይነታቸው የተወሰነላቸው መገንቢያዎች `Instruction.set_account_key_value` እና `Instruction.remove_account_key_value` ናቸው። [ደረጃ በደረጃ በሚሰጠው የPython ትምህርት](/am/guide/tutorials/python.md#shared-setup) የቀረበውን ውጤት የሚጠብቅ አጋዥ ተግባር ተጠቅመው ያስገቧቸው።

## ማረጋገጥ {#verify}

እሴቱን የሚያስቀምጠው ግብይት ከተፈጸመ በኋላ `meta get` የሚመልሰው ኦብጀክት `version: 1` መያዝ አለበት። እሴቱ ከተወገደ በኋላ ግን በቀጥታ ሲፈልጉት ምንም እሴት መመለስ የለበትም፦

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

መለያውን ለብቻው ማንበብ የሜታዳታ ቁልፉ አለመኖሩን ከመረብ ወይም ከመለያ ችግር ለመለየት ያስችላል። ለተጨባጭ ሥራ የሚውል ኮድ እሴቱን ካስቀመጠ በኋላ ሙሉውን የJSON እሴትም ማረጋገጥ ይገባዋል።

## ችግሮችን መፍታት {#troubleshooting}

- መደበኛው ግቤት አንድ ትክክለኛ የJSON እሴት መያዝ አለበት። ሕብረቁምፊዎች በJSON የጥቅስ ምልክቶች መከበብ አለባቸው፣ ኦብጀክቶችና ድርድሮችም ትክክለኛውን ቅርጽ መከተል አለባቸው።
- የሜታዳታ ቁልፎች የ`Name` እሴቶች ናቸው። ከተተነተኑ በኋላ ትልልቅና ትንንሽ ፊደላት ተለይተው ይታያሉ። የውሂብ መዋቅር መግለጫው በተለወጠ ቁጥር የስሪት ቁጥር ያላቸውን ቁልፎች ከመፍጠር ይልቅ ቋሚ የቁልፍ ስሞችን ይጠቀሙ።
- `--metadata` የግብይት ሜታዳታ ነው። በመዝገቡ ላይ ላለ ኦብጀክት ሜታዳታ አያስቀምጥም። ለዚህም የሚመለከተውን አካል የ`meta set` ንዑስ ትእዛዝ ይጠቀሙ።
- ከጻፉ ወዲያውኑ የቀድሞው እሴት ከታየ የንባብ ጥያቄው በአንድ ብሎክ ወደኋላ ለቀረ ኖድ ደርሶ ሊሆን ይችላል። ግብይቱን ዳግም ከማስገባትዎ በፊት የንባብ ጥያቄውን እንደገና ይሞክሩ።
- ጥያቄው በፈቃድ እጥረት ውድቅ ሲሆን ምላሹ የታለመውን ኦብጀክትና ኃላፊነት ለሚያርፍበት መለያ የተፈቀደውን የሥራ ወሰን ይገልጻል። በአካባቢዎ ይለማመዱ ወይም ለክዋኔው የተወሰነውን ቶከን ይጠይቁ። የመዳረሻ ቁጥጥርን ለማለፍ የመተግበሪያውን የግል ውሂብ ወደ ይፋዊ የሜታዳታ መስክ አያዛውሩ።
- የግል ቁልፎችን፣ ጥሬ የግለሰብ መታወቂያዎችን፣ የመዳረሻ ቶከኖችን ወይም ትላልቅ ሰነዶችን በሜታዳታ ውስጥ ፈጽሞ አያከማቹ።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የሜታዳታ የንባብ ጥያቄ የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የPython SDK የግብይት መገንቢያዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [ሜታዳታ](/am/blockchain/metadata.md)
- [ሜታዳታና በመዝገቡ ላይ የማከማቻ አማራጮች](/am/guide/configure/metadata-and-store-assets.md)
- [የትእዛዞች ማጣቀሻ](/am/reference/instructions.md)
- [የፈቃድ ቶከኖች](/am/reference/permissions.md)
