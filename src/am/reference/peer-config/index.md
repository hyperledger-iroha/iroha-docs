---
translation_locale: am
translation_source: /reference/peer-config/index.md
translation_source_hash: d82e506560e46db46767c35e94fd37786856596f36d1dd2de6e1dce0b057a6d7
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# በማዋቀር ላይ Iroha {#configuring-iroha}

የአካባቢ አውታረ መረብ አቻ ውቅር ተቀናብሯል TOML ፋይሎች. ይህ በሰንሰለት ላይ ከተቀየረ ውቅር የተለየ ነው [`SetParameter`](/am/blockchain/instructions.md#setparameter) መመሪያዎች. የምርት ባህሪ በውቅር ውስጥ መወከል አለበት ፋይል ወይም በሰንሰለት ላይ ያለው መለኪያ; የአካባቢ ተለዋዋጮች የባህሪ በሮች አይደሉም።

ጥቅም [`--config`](../iroha3d-cli#arg-config) CLI ወደ ፋይሉ የሚወስደውን መንገድ ለመግለጽ ክርክር።

በሥራ ላይ ያለው ኖድ ለደንበኞች የሚያሳያቸውን ቅንብሮች ለማንበብ የተፈቀደ የኦፕሬተር ቁልፍ በመጠቀም የ [`GET /v1/configuration`](/am/reference/torii-endpoints.md#configuration-reads-and-updates) ጥያቄውን ይፈርሙ። የ TOML ፋይሉን ካስተካከሉ በኋላ ኖዱን እንደገና ያስጀምሩ።

## አብነት {#template}

ለእያንዳንዱ ግቤት ዝርዝር መግለጫ ለማግኘት እባክዎ የ [መለኪያዎች](./params.md) ማጣቀሻውን ይመልከቱ።

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## የማዋቀሪያ ፋይሎችን ማቀናበር {#composing-configuration-files}

TOML የማዋቀሪያ ፋይሎች ወደ ሌላ TOML ፋይል(ዎች) የሚያመለክቱ ተጨማሪ `extends` መስክ አላቸው። አንድ ነጠላ መንገድ ወይም ብዙ መንገዶች ሊሆን ይችላል -

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha በ `extends` ውስጥ የተገለጹትን ሁሉንም ፋይሎች በተደጋጋሚ ያነባል እና ወደ ንብርብሮች ያዋህዳቸዋል፣ በኋላ ላይ የቀደሙትን በመለኪያ ደረጃ ይተካሉ። ለምሳሌ፣ `config.toml` ሲያነቡ -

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

የተገኘው ውቅር `chain` ከ`a.toml`፣ `max_content_len` ከ`b.toml`፣ እና `torii.address` ከ`config.toml` (`b.toml`) ይሆናል።

## መላ ፍለጋ {#troubleshooting}

ማለፍ [`--trace-config`](../iroha3d-cli#arg-trace-config) CLI ውቅሩ እንዴት እንደሚነበብ እና እንደሚተነተን ዱካ ለማየት ባንዲራ ያድርጉ።
