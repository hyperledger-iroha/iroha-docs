---
translation_locale: am
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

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
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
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
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

የተፈጠረ አካባቢያዊ አውታረ መረብ ለደንበኛው የመተግበሪያ ጎራ አይመዘግብም። `NFT_DOMAIN`ን ፈራሚው መለያ ባለቤት ወደሆነበት ወይም `CanRegisterNft` ፈቃድ ወዳለው ጎራ ያዘጋጁ። አዲስ ለመፍጠር በ[ጎራዎች](/am/blockchain/domains.md#registration) የተገለጸውን አዋጅ መሰል `app alias setup plan` እና `app alias setup apply` ሂደት ይጠቀሙ።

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
  ledger nft list --all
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

ከፈለጉ NFTን ያስተላልፉ። የአሁኑን ባለቤት ከ`owned_by` ለማንበብ `ledger nft get`፣ የመዳረሻ መለያ ID ለማግኘትም `account list --all` ይጠቀሙ።

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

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
