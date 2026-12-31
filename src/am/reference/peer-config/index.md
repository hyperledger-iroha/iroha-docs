---
translation_locale: am
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-6
---

# Iroha ማዋቀር {#configuring-iroha}

የእያንዳንዱ አቻ የራሱ ውቅር በTOML ፋይሎች ውስጥ ይቀናበራል። ይህ በ[`SetParameter`](/am/blockchain/instructions.md#setparameter) ትእዛዞች ከሚቀየረው በሰንሰለቱ ላይ ካለው ውቅር የተለየ ነው። በተጨባጭ ሥራ ላይ የሚከተለው አሠራር በውቅር ፋይል ወይም በሰንሰለቱ ላይ ባለ ግቤት መገለጽ አለበት። የአካባቢ ተለዋዋጮች ባህሪያትን ለማንቃትና ለማሰናከል አያገለግሉም።

ይህ ገጽ የኖድ ፋይል እንዴት እንደሚጽፉ፣ በበርካታ ፋይሎች እንደሚከፋፍሉና ውጤቱን እንደሚፈትሹ ያሳያል። ለመግቢያ ያህል [ኖድ ማዋቀር](/am/guide/configure/overview.md) የሚለውን ይመልከቱ።

የውቅር ፋይሉን ዱካ ለመግለጽ የCLI ነጋሪ እሴት [`--config`](../iroha3d-cli#arg-config) ይጠቀሙ።

በሥራ ላይ ያለው ኖድ ለደንበኞች የሚያሳያቸውን ቅንብሮች ለማንበብ የተፈቀደ የኦፕሬተር ቁልፍ በመጠቀም የ [`GET /v1/configuration`](/am/reference/torii-endpoints.md#operator-request-protocol) ጥያቄውን ይፈርሙ። የ TOML ፋይሉን ካስተካከሉ በኋላ ኖዱን እንደገና ያስጀምሩ።

`kagami node init` ለሥራ ዝግጁ የሆነ የኖድ ፋይል ይጽፋል። ለሥራ የሚበቃው በጣም አጭር ፋይል ሁሉም ኖዶች የሚጋሩትን ፋይል መሠረት አድርጎ የአንድ ኖድ እሴቶችን ይጨምራል፦

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## አብነት {#template}

[የውቅር ግቤቶች](./params.md) የተለመዱትን ቅንብሮች ያብራራል። [ሁሉም የኖድ ቅንብሮች](./all-parameters.md) እያንዳንዱን ቅንብር ይዘረዝራል። የማይታወቁ፣ ስማቸው የተቀየረና የተወገዱ ቅንብሮች ሲኖሩ ምን እንደሚከሰትም ያሳያል።

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## የውቅር ፋይሎችን ማጣመር {#composing-configuration-files}

የTOML ውቅር ፋይሎች ወደ አንድ ወይም ከአንድ በላይ የTOML ፋይሎች የሚጠቁም ተጨማሪ የ`extends` መስክ አላቸው። መስኩ አንድ ዱካ ወይም በርካታ ዱካዎችን ሊይዝ ይችላል፦

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha በ`extends` የተጠቀሱትን ፋይሎች በሙሉ፣ እነሱም የሚጠቅሷቸውን ፋይሎች እስከ መጨረሻው ድረስ እየተከተለ ያነብና በንብርብር ያጣምራል። ለአንድ ግቤት በኋለኛው ንብርብር የተሰጠው እሴት ቀዳሚውን ይተካል። ለምሳሌ `config.toml` ሲያነብ፦

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

በውጤቱ የሚገኘው ውቅር `chain`-ን ከ`a.toml`፣ `max_content_len`-ን ከ`b.toml`፣ `torii.address`-ን ደግሞ ከ`config.toml` ይወስዳል (ይህም በ`b.toml` ያለውን እሴት ይተካል)።

የሚከተሉት ደንቦችም ተፈጻሚ ይሆናሉ፦

- በ`extends` ውስጥ ያለ ዱካ የሚጀምረው ዱካውን ከያዘው ፋይል ማውጫ ነው።
- ኖዱን በ`--config` ሲያስጀምሩ ኖዱ የውቅር እሴቶችን ከአካባቢ ተለዋዋጮች አያነብም።
- ዝርዝር እንደ አንድ እሴት ይቆጠራል። በኋላ የሚነበብ ፋይል ሙሉ ዝርዝሩን ይተካል።
- አንድ የኖድ ፋይል እስከ 32 ደረጃ ጥልቀት ቢበዛ 64 ፋይሎችን መጫን ይችላል። ፋይሎቹ ወደ መነሻው ተመልሶ በሚደርስ መልኩ ሊጠቋቀሱ ወይም ምሳሌያዊ አገናኞች ሊሆኑ አይችሉም።

## ችግሮችን መፍታት {#troubleshooting}

ኖዱን ሳያስነሱ ፋይሉን ይፈትሹ። ትእዛዙ የጎደሉ፣ የተሳሳቱና የማይታወቁ ቅንብሮችን ይዘረዝራል፦

```bash
iroha3d --config config.toml --check-config
```

ውቅሩ እንዴት እንደሚነበብና እንደሚተነተን በዝርዝር ለመከታተል የCLI ጠቋሚውን [`--trace-config`](../iroha3d-cli#arg-trace-config) ያስተላልፉ።
