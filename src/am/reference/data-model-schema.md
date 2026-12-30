---
translation_locale: am
translation_source: /reference/data-model-schema.md
translation_source_hash: 7e6cebdb3dd69b2b5f62ef847fdbd75931da02241cc8a971f816c430086d69f4
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የውሂብ ሞዴሉ መዋቅር መግለጫ {#data-model-schema}

የውሂብ ሞዴሉ የውሂብ መዋቅር መግለጫ Iroha በግብይቶች፣ በንባብ ጥያቄዎች፣ በክስተቶችና በተከማቸ ሁኔታ ውስጥ የሚጠቀምባቸውን ዓይነቶች በሙሉ ይዘረዝራል። ለደንበኛ የውሂብ ዓይነቶችን ለማመንጨት ወይም ሁለት ግንባታዎችን ለማነጻጸር ይጠቀሙበት።

## ሙሉውን የውሂብ መዋቅር መግለጫ ያግኙ {#get-the-full-schema}

Kagami የራሱን ግንባታ የውሂብ መዋቅር መግለጫ በJSON ቅርጽ ይጽፋል፦

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami`ን ውህደቱ ከሚመለከተው ኖድ ጋር ከአንድ የምንጭ ኮድ ክለሳ ይገንቡ። ፋይሉን ከሚገልጸው ግንባታ ጎን ያስቀምጡ። የኮድ ማከማቻውም የዚህን ክለሳ ፋይል በ[`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/references/schema.json) ይዟል።

ፋይሉ አንድ የJSON ኦብጀክት ነው። እያንዳንዱ ቁልፍ የውሂብ ዓይነት ስም ሲሆን እያንዳንዱ እሴት ደግሞ ዓይነቱ ከሌሎች ዓይነቶች እንዴት እንደሚገነባ ይገልጻል። ለምሳሌ `Transfer` የያዙትን ስሞች ይፈልጉና አንድ መግለጫ ያትሙ፦

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

የጀነሲስ ገላጭ ፋይሉን የውሂብ መዋቅር መግለጫም ለመጻፍ `--genesis-out <FILE>` ይጨምሩ።

## በሥራ ላይ ያለ ኖድ ይፈትሹ {#check-a-running-node}

Torii በ`GET /v1/schema` ማጠቃለያ ያቀርባል። በእያንዳንዱ ምድብ ያሉትን የውሂብ ዓይነቶች ብዛትና በፊደል ቅደም ተከተል የመጀመሪያዎቹን 64 የዓይነት ስሞች ይዟል። የዓይነቶቹን መግለጫዎች አይይዝም።

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

ብዛቱ ከተለያየ ሁለቱ ኖዶች የተለያዩ የውሂብ ሞዴሎችን እንደሚጠቀሙ ያሳያል። ብዛቱ እኩል መሆኑ ሞዴሎቹ አንድ መሆናቸውን ስለማያረጋግጥ ለዚያ ተመሳሳይ የምንጭ ኮድ ክለሳዎችን ይጠቀሙ።

መስመሩ የነባሪው `iroha3d` ግንባታ አካል ነው። የ`schema-endpoint` የCargo ባህሪ ያልተካተተበት ግንባታ `404` ይመልሳል።

## ተዛማጅ ማጣቀሻዎች {#related-references}

የውሂብ መዋቅር መግለጫው የሚገልጸው የውሂብ ዓይነቶችን እንጂ የHTTP መስመሮችን አይደለም። ለጥያቄዎችና ምላሾች [የTorii API ኮንሶል](./torii-api-console.md) ይጠቀሙ። የእነዚህን ዓይነቶች ሁለትዮሽ ቅርጽ ለማየት [Norito](./norito.md) ይመልከቱ።
