---
translation_locale: am
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# ችግሮችን መፍታት {#troubleshooting}

ይህ ክፍል ከIroha ጋር ሲሠሩ ችግር ቢያጋጥምዎት እንዲረዳዎት ተዘጋጅቷል። ችግር ካጋጠመዎት በመጀመሪያ [ቁልፎቹን ይፈትሹ](#check-the-keys)። ይህ ካልረዳዎት ለእያንዳንዱ ደረጃ የተሰጡትን ችግር መፍቻ መመሪያዎች ይመልከቱ፦

- [የመጫን ችግሮች](./installation-issues.md)
- [የውቅር ችግሮች](./configuration-issues.md)
- [የማሰማራት ችግሮች](./deployment-issues.md)
- [የውህደት ችግሮች](./integration-issues.md)

ያጋጠመዎት ችግር እዚህ ካልተገለጸ በ[Telegram](https://t.me/hyperledgeriroha) ያግኙን።

## ቁልፎቹን መፈተሽ {#check-the-keys}

ለአብዛኞቹ ችግሮች መንስኤው የቁልፎች አለመዛመድ ነው። ይህን ደንብ እንዲከተሉ የምንመክረውም ለዚህ ነው፦ **ችግር ካጋጠመዎት በመጀመሪያ ቁልፎቹን ይፈትሹ**።

በአጭሩ፣ የአቻዎቹ ቁልፎች በታመኑ አቻዎች ድርድር ውስጥ ካሉት ቁልፎች ጋር ሳይዛመዱ ሲቀሩ የሚከሰቱትን ስህተቶች በተለያዩ መልእክቶች ማመልከት አይቻልም። ምክንያቱም ይህ የአቻዎቹን ይፋዊ ቁልፍ ያጋልጣል። በስርዓቱ የላይኛው ክፍል የሚከሰቱ ችግሮችን ከመመርመርዎ በፊት በእያንዳንዱ አቻ ላይ የሚከተሉትን እሴቶች ያነጻጽሩ፦

- [`public_key`](/am/reference/peer-config/params.md#param-public-key) እና በኖዱ `secrets/validator.key` ውስጥ ያለው ቁልፍ
- [`trusted_peers`](/am/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/am/reference/peer-config/params.md#param-trusted-peers-pop)፣ ለእያንዳንዱ አረጋጋጭ ቁልፉን መያዙን የሚያሳይ ማስረጃ መያዝ አለበት

`iroha3d --config <file> --check-config` ከ`public_key` ጋር የማይዛመድ የግል ቁልፍ ካለ ያሳውቃል።

ጥርጣሬ ካለዎት [አዲስ የቁልፍ ጥንድ ያመንጩ](/am/guide/security/generating-cryptographic-keys.md)።
