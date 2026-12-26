---
translation_locale: am
translation_source: /blockchain/nfts.md
translation_source_hash: 33d116a70ad1471d2d8813c8117e28bd0b657fe065ff71f698709f02844a5556
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# NFT {#nfts}

በIroha ውስጥ NFT አንድ ባለቤት ያለው ልዩ የመዝገብ አካል ነው። የመዝገብ ግቤት የራሱ ማንነት፣ ሜታዳታ፣ የሕይወት ዑደት ክስተቶችና ባለቤትነት የሚተላለፍበት ደንብ ሲያስፈልገውና በቁጥር የሚለካ ቀሪ ሒሳብ ሳያስፈልገው ሲቀር NFT ይጠቀሙ።

በቁጥር ከሚለካ [ንብረት](/am/blockchain/assets.md) በተለየ መልኩ NFT የቁጥር ትክክለኛነት ደረጃ፣ አዲስ ዩኒቶችን የመፍጠር አማራጭ ወይም በየመለያው የሚያዝ መጠን የለውም። NFT እንደ አንድ የመዝገብ አካል ይመዘገባል፣ ባለቤትነቱም በዚያው ግቤት ላይ በቀጥታ ይመዘገባል።

## መዋቅር {#structure}

የተመዘገበ `Nft` የሚከተሉትን ይይዛል፦

- `id`፦ የ`NftId` ዓይነት መታወቂያ
- `content`፦ NFT-ን የሚገልጽ ሜታዳታ
- `owned_by`፦ የNFT ባለቤት የሆነው መለያ

የ`content` መስክ የ`Metadata` ካርታ ነው። መጠኑን አነስተኛ ያድርጉ። ገላጭ መስኮችን፣ ቋሚ ማጣቀሻዎችን፣ ሃሾችን፣ URI ወይም የSoraFS ዱካዎችን እዚያ ያስቀምጡ። ትልልቅ ሰነዶችን፣ የሚዲያ ፋይሎችን ወይም በተደጋጋሚ የሚለወጠውን የመተግበሪያ ሁኔታ ከሰንሰለቱ ውጭ ያከማቹ፣ በNFT ላይም ሊረጋገጥ የሚችል ማጣቀሻ ብቻ ያስቀምጡ።

## በTaira ላይ ይሞክሩት {#try-it-on-taira}

በይፋዊው የTaira የሙከራ መረብ ላይ በአሁኑ ጊዜ የNFT ግቤቶች መኖራቸውን ይፈትሹ፦

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{total, nft_ids: [.items[].id]}'
```

ኖዱ የሚያቀርባቸውን የNFT መዳረሻ መስመሮች በወቅታዊው የOpenAPI ሰነድ ውስጥ ይፈልጉ፦

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

በይፋዊ የሙከራ መረብ ላይ ባዶ የ`items` ድርድር ትክክለኛ ምላሽ ነው። ትርጉሙ በአሁኑ ገጽ ላይ NFT የሉም ማለት ነው። የNFT ትእዛዞች አይገኙም ማለት አይደለም።

## NFT መታወቂያዎች {#nft-ids}

`NftId` የሚጻፈው በዚህ ቅርጽ ነው፦

```text
name$domain
name$domain.dataspace
```

ለምሳሌ `badge$docs.universal` በ`docs.universal` ጎራ ውስጥ ያለውን `badge` የተባለ NFT ይለያል። የውሂብ ቦታው ካልተጠቀሰ ተንታኙ የ`universal` የውሂብ ቦታን ስለሚጠቀም `badge$docs` ወደ `badge$docs.universal` ይተረጎማል።

ለNFT ID ቋሚ ስሞችን ይጠቀሙ። ትእዛዞች፣ የንባብ ጥያቄዎች፣ ፈቃዶች፣ የክስተት ማጣሪያዎችና የመተግበሪያ ማጣቀሻዎች የመዝገብ አካሉን የሚለዩት በID ነው።

## የሕይወት ዑደት {#lifecycle}

የNFT የሕይወት ዑደት ክዋኔዎች የIroha ልዩ ትእዛዞችን ይጠቀማሉ፦

- [`Register`](/am/blockchain/instructions.md#un-register) NFT-ውን ከመነሻ `content` ጋር ይፈጥራል። የፈረመው መለያ ባለቤት ይሆናል።
- [`Unregister`](/am/blockchain/instructions.md#un-register) NFT ያስወግዳል።
- [`Transfer`](/am/blockchain/instructions.md#transfer) የ`owned_by` እሴትን ይቀይራል።
- [`SetKeyValue` እና `RemoveKeyValue`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) የNFT ሜታዳታን ያዘምናሉ።

## በአካባቢዎ ይሞክሩት {#try-it-locally}

እነዚህ ምሳሌዎች የአካባቢ አውታረ መረብ እንዳስነሱና በ[CLI መመሪያ](/am/get-started/operate-iroha-via-cli.md) መሠረት የመነጨው የደንበኛ ውቅር እንዳለዎት ይገምታሉ። ግብይት የሚያስገቡ ትእዛዞች የአገልግሎት ክፍያውን የሚከፍለውን መለያ በ`--fee-payer authority` ይገልጻሉ፦

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN=wonderland.universal
export NFT_ID='badge_intro$wonderland.universal'
```

የተፈጠረው የአካባቢ አውታረ መረብ `wonderland.universal`ንና የSNS ሊዙን አስቀድሞ ያዘጋጃል። ሌላ ጎራ ለመጠቀም መጀመሪያ በ[ጎራዎች](/am/blockchain/domains.md#registration) ውስጥ እንደተገለጸው የሚፈለገውን ሁኔታ በሚገልጸው የ`app alias setup plan` እና `app alias setup apply` የሥራ ሂደት ይፍጠሩት።

NFT ይመዝግቡ። ምዝገባው የመነሻ ይዘቱን JSON ከመደበኛው ግብዓት ያነባል፦

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT-ውን በቀጥታ ይመርምሩ፣ ከዚያ ሁሉንም NFT ይዘርዝሩ፦

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list
```

የሜታዳታ ቁልፍ ያክሉና NFT-ን እንደገና ያንብቡ፦

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

የሜታዳታ ቁልፉን ያስወግዱ፦

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

ከፈለጉ NFT-ውን ያስተላልፉ። የአሁኑን ባለቤት ከ`owned_by` ለማንበብ `ledger nft get`ን፣ የመዳረሻ መለያ ID ለማግኘት ደግሞ `account list`ን ይጠቀሙ።

```bash
iroha --config "$IROHA_CONFIG" \
  account list

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

ልምምዱን ሲጨርሱ ለምሳሌነት የተጠቀሙበትን NFT ያስወግዱ። NFT-ው ወደ ሌላ መለያ ከተላለፈ በኋላም እንኳ የጎራው ባለቤት ሊያስወግደው ይችላል፦

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## የንባብ ጥያቄዎችና ክስተቶች {#queries-and-events}

NFT ለመዘርዘር [`FindNfts`](/am/reference/queries.md#assets-nfts-and-rwas)፣ አንዱን ለማንበብ [`FindNftById`](/am/reference/queries.md#assets-nfts-and-rwas)፣ የአንድ መለያ ንብረት የሆኑ NFT ለመዘርዘር ደግሞ [`FindNftsByAccountId`](/am/reference/queries.md#assets-nfts-and-rwas) ይጠቀሙ።

NFT ሲመዘገብ፣ ሲሰረዝ፣ ሲተላለፍና ሜታዳታው ሲዘምን የNFT ውሂብ ክስተቶች ይመነጫሉ። የመዝገብ ለውጦች እንዲደርሱዎት ሲመዘገቡ ወይም ለNFT የሕይወት ዑደት ክስተቶች ምላሽ የሚሰጡ ቀስቅሴዎችን ሲገነቡ የ`Nft` የውሂብ ክስተት ማጣሪያ ይጠቀሙ።

## ፈቃዶች {#permissions}

የጎራው ባለቤት በጎራው ውስጥ ያሉትን NFT ይቆጣጠራል። የNFT ባለቤት ሊያስተላልፈው ይችላል፣ ያለ ቶከን ግን ይዘቱን መቀየርም ሆነ እሱን ማስወገድ አይችልም፦

| እርምጃ | በነባሪ ሊፈጽመው የሚችል | ለሌላ መለያ የሚያስፈልግ ቶከን |
| --- | --- | --- |
| NFT መመዝገብ | የጎራ ባለቤት | `CanRegisterNft` |
| የNFT ምዝገባን መሰረዝ | የጎራ ባለቤት | `CanUnregisterNft` |
| NFT ማስተላለፍ | የNFT ባለቤት ወይም የጎራ ባለቤት | `CanTransferNft` |
| የNFT ይዘትን መቀየር | የጎራ ባለቤት | `CanModifyNftMetadata` |

እነዚህን ደንቦች የሚያስከብረው የአውታረ መረቡ [አስፈጻሚ](/am/blockchain/permissions.md#runtime-validators) ስለሆነ አውታረ መረቡ አስፈጻሚውን በማሻሻል የፈቃድ አሰጣጡን እንደ ፍላጎቱ ማበጀት ይችላል። የነባሪ ቶከኖችን ዝርዝር ለማየት [የፈቃድ ቶከኖችን](/am/reference/permissions.md) ይመልከቱ።

## NFT መሸጥ {#selling-nfts}

ተራ ዝውውር ክፍያ አይሰበስብም። የውሂብ ሞዴሉ በተወሰነ ዋጋ መሸጥንም ያካትታል። ሻጩ NFT በተወሰነ ዋጋ ያቀርባል፣ ገዢውም በአንድ እርምጃ ከፍሎ ይቀበለዋል። ነባሪው አስፈጻሚ እነዚህን ትእዛዞች ውድቅ ያደርጋል። [የNFT የሽያጭ አቅርቦቶችን](/am/blockchain/financial-instruments.md#nft-offers) ይመልከቱ።

## NFT የሚመረጡበት ጊዜ {#choosing-nfts}

ልዩነታቸውና ባለቤትነታቸው አስፈላጊ ለሆኑ የመዝገብ ግቤቶች NFT ይጠቀሙ፦

- የምስክር ወረቀቶች፣ መለያ ምልክቶች፣ ፈቃዶችና ምስክርነቶች
- የአባልነት ወይም የመዳረሻ ግቤቶች
- ከማንነት ጋር የተሳሰሩ ወይም ባለቤታቸው መለያ የሆነ የመተግበሪያ ግቤቶች
- ከሰንሰለቱ ውጭ ያሉ የሚዲያ ፋይሎች፣ ሰነዶች ወይም ገላጭ ፋይሎች ማጣቀሻዎች

እርስ በርስ የሚተካኩ ዩኒቶች ላሏቸው ቀሪ ሒሳቦች በቁጥር የሚለካ ንብረት ይጠቀሙ። ውሂቡ የአንድን ነባር የመዝገብ አካል ባህሪ በአጭሩ ለመግለጽ ብቻ የሚያገለግል ከሆነ መደበኛ [ሜታዳታ](/am/blockchain/metadata.md) ይጠቀሙ።

እነዚህንም ይመልከቱ፦

- [ንብረቶች](/am/blockchain/assets.md)
- [ሜታዳታ](/am/blockchain/metadata.md)
- [ትእዛዞች](/am/blockchain/instructions.md)
- [የንባብ ጥያቄዎች](/am/blockchain/queries.md)
