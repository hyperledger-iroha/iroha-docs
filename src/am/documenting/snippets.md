---
translation_locale: am
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# የኮድ ቅንጫቢዎች {#code-snippets}

የመነጩ ቅንጥቦች ምሳሌዎችን ካመነጫቸው የ Iroha ክለሳ ኮድ፣ ውቅር እና ስኪማዎች ጋር እንደተያያዙ ያቆያሉ።

## ከIroha የተገኙ ፋይሎችን ማደስ {#refreshing-iroha-artifacts}

ድረ ጣቢያውን በተለመደው መንገድ ለመገንባት የአውታረ መረብ መዳረሻም ሆነ በዚያው ዋና ማውጫ ሥር ያለ ሌላ የኮድ ማከማቻ እንዳያስፈልግ ከIroha የተወሰዱት የኮድ ቅንጫቢዎች በምንጭ ኮዱ ማከማቻ ውስጥ ተመዝግበዋል። ለማደስ የሚከተለውን ትእዛዝ በቀጥታ ያስኪዱ፦

```bash
pnpm refresh:iroha --source /path/to/iroha
```

በማከማቻው ውስጥ የተመዘገበው የ`etc/refresh-iroha.ts` የሥራ ሂደት ያልተቀየረውን የምንጭ ኮዱን የሥራ ቅጂ ከ`provenance/iroha.json` ጋር በማነጻጸር ያረጋግጣል፣ `/src/snippets` እና የTorii OpenAPI የአንድ ጊዜ ሁኔታ ቅጂን እንደገና ያመነጫል፣ የSHA-256 ሃሾችንም ያዘምናል። በይዘቱና ምንጩን በሚገልጸው መረጃ ላይ የተደረጉትን ለውጦች አብረው ይገምግሙ። ጥገኛ ጥቅሎችን በተለመደው መንገድ ሲጭኑና በVitePress ሲገነቡ ሊለወጥ የሚችል የኮድ ቅርንጫፍ ሳይወርድ በማከማቻው ውስጥ የተመዘገቡት ፋይሎች ጥቅም ላይ ይውላሉ።

## ቅንጫቢዎችን ማካተት {#including-snippets}

የተመነጨ ወይም በአካባቢዎ ያለ ምንጭ ኮድ ለማካተት [የVitePress የኮድ ቅንጫቢዎች አጻጻፍ ሥርዓት](https://vitepress.dev/guide/markdown#import-code-snippets) ይጠቀሙ፦

```md
<<< @/snippets/client.template.toml
```

ስም የተሰጠውን የኮድ ክፍል ለማካተት የክፍሉን ስም መጨረሻ ላይ ይጨምሩ፦

```md
<<< @/example_code/lorem.rs#ipsum
```

በእጅ የሚጽፏቸው ምሳሌዎች አጭር ይሁኑ። ለይፋዊ መገናኛዎች፣ ለውቅር አብነቶች፣ ለተመነጩ የውሂብ መዋቅር መግለጫዎችና ለትእዛዝ ውጤቶች ከምንጭ ኮዱ የታደሱትን ፋይሎች መጠቀም ይመረጣል።
