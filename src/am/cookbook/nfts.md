---
translation_locale: am
translation_source: /cookbook/nfts.md
translation_source_hash: a182a3797a6f65ec418ce89aec4e854685150513ab12847f5a524bf24b7ced93
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# NFT {#nfts}

## ውጤት {#outcome}

በTaira ላይ ያለውን የNFT ሁኔታ ይመርምሩ። ከዚያ በፈጠሩት የአካባቢ አውታረ መረብ ላይ ልዩ NFT ይመዝግቡ፣ ያዘምኑ፣ ያስተላልፉና በንባብ ጥያቄ ያግኙት። ሂደቱ ሙሉ ስያሜውን በ`name$domain.dataspace` ቅርጽ የያዘ የNFT ID እና የባለቤቶቹን መደበኛ የI105 ID ይጠቀማል።

## ቅድመ ሁኔታዎች {#prerequisites}

- `curl`፣ `jq` እና የአሁኑ ስሪት የ`iroha`፣ `kagami` እና `musubi` ሁለትዮሽ ፋይሎች።
- ለንባብ ብቻ የሚያገለግል የTaira መዳረሻ።
- ለመጻፍ፣ በ[Iroha ማስጀመር](/am/get-started/launch-iroha.md) መሠረት የተፈጠረ፣ `./localnet/client.toml` ያለውና Torii በ`http://127.0.0.1:8080` የሚሠራበት የአካባቢ አውታረ መረብ።

## ደረጃዎች {#steps}

### 1. ይፋዊውን የTaira ስብስብ ይመርምሩ {#_1-inspect-the-public-taira-collection}

ባዶ ገጽ ከተመለሰ የንባብ ክዋኔው ተሳክቷል። በጠየቁት ገጽ ላይ ለእርስዎ የሚታዩ NFT የሉም ማለት ነው።

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT እያንዳንዳቸው የራሳቸው ልዩ ማንነት ያላቸው የመዝገብ ግቤቶች እንጂ በቁጥር የሚገለጹ ቀሪ ሒሳቦች አይደሉም። እያንዳንዳቸው ID፣ አንድ ባለቤትና ቁልፎችን ከJSON እሴቶች ጋር የሚያዛምድ አነስተኛ ስብስብ አላቸው። በግቤቶቹ ስብስብ ውስጥ ይህ ዝምድና `metadata` ይባላል። የNFT ግቤቱና `iroha` CLI ደግሞ `content` ይሉታል።

### 2. በአካባቢዎ የባለቤቶችን ID ያዘጋጁ {#_2-prepare-local-owner-ids}

NFT የአንድ ጎራ አካል ነው። የጎራው ባለቤት በውስጡ NFT መመዝገብ ይችላል። ለአካባቢው ደንበኛ መለያ ጎራ ያግኙ፦

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

የደንበኛውን የግል ቁልፍ ሳይገልጡ የመለያውን ID ያመንጩ፣ ከዚያም NFTን የሚቀበል ሁለተኛ መለያ ይፍጠሩ፦

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

በዚህ መረብ ላይ ሌላ የኮድ ምሳሌ አስኪደው ከሆነ የ`musubi`፣ `kagami` እና `account register` ትእዛዞችን ይዝለሉና የተለዋዋጮቹን እሴቶች ብቻ ይወስኑ።

የ`$` መለያያ የNFT የጽሑፍ ቅርጽ አካል ነው። ጎራውንና የውሂብ ቦታውን የሚያካትተውን `docs.universal` የኋላ ቅጥያ ሙሉ በሙሉ ያቆዩ።

### 3. NFT ከመነሻ ይዘቱ ጋር ይመዝግቡ {#_3-register-the-nft-with-initial-content}

CLI የመጀመሪያውን የJSON ኦብጀክት ከመደበኛው ግቤት ያነባል። በአሁኑ ጊዜ ኃላፊነት ያለበት መለያ ባለቤት ይሆናል።

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. የይዘት ካርታውን ያዘምኑ {#_4-update-the-content-map}

የሜታዳታ እሴቶች በJSON ቅርጽ ይቀመጣሉ። ለቁልፍ እሴት ሲሰጡ የሚጨመረው ወይም የሚተካው ያ አንድ ግቤት ብቻ ነው። ሙሉው የNFT መዝገብ አይተካም።

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. ባለቤትነትን ያስተላልፉ {#_5-transfer-ownership}

ሁለቱንም መደበኛ የI105 መለያ ID ያቅርቡ። ተለዋጭ ስምን ለ`--from` ወይም ለ`--to` ከመጠቀምዎ በፊት የሚወክለውን መለያ ማግኘት አለብዎት።

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning የፈቃድ ወሰን

ተመሳሳይ ትእዛዞች በTaira ላይ በ`taira.client.toml` እና መለያዎ እዚያው በኪራይ በያዘው ጎራ ይሠራሉ። የጎራው ወይም የNFT ባለቤት ላልሆነ መለያ ለክዋኔው የተወሰነው ፈቃድ ያስፈልገዋል። ይኸውም `CanRegisterNft`፣ `CanTransferNft`፣ `CanUnregisterNft` ወይም `CanModifyNftMetadata` ነው።

:::

### 6. በውል ውስጥ NFT ይጠቀሙ {#_6-use-nfts-in-a-contract}

ውሉ ራሱ ለሚያስተዳድራቸው የሥራ ሂደቶች Kotodama የውሂብ ዓይነታቸው የተወሰነላቸውን የNFT አስተናጋጅ ጥሪዎች ያቀርባል። ይህ ምሳሌ NFT ይመዘግባል፣ ያስተላልፋል፣ ይዘቱን ያዘምናል፣ ከዚያም ያስወግደዋል፦

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

ሁለቱ ቋሚ የመለያ ID የሙከራ እሴቶች ናቸው። በCLI መመሪያው የተጠቀሱት `CURRENT_OWNER` እና `NEW_OWNER` አይደሉም። ለመተግበሪያ ውል መለያዎቹን እንደ ግቤት ይቀበሉ። ከዚያ [ስማርት ውሎች](./smart-contracts.md) ላይ የተገለጸውን ተከትለው ውሉን በኮምፓይለር ያዘጋጁ፣ ይሞክሩ፣ ያሰማሩና ይጥሩት። ውሉ በራሱ የመዝገብ መለያ ስለሚሠራ መለያው በጎራውና በNFT ላይ ሥልጣን ያስፈልገዋል።

## ማረጋገጥ {#verify}

NFT-ን በቀጥታ ያንብቡና ባለቤቱ መቀየሩንና ይዘቱ እንደተያያዘበት መቆየቱን ያረጋግጡ፦

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

አንድ መለያ ባለቤት የሆነባቸውን NFT በሙሉ ለማግኘት ስብስቡን ያጣሩ፦

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## ችግሮችን መፍታት {#troubleshooting}

- የNFT ID ሁልጊዜ በሙሉ `name$domain.dataspace` ቅርጽ ይጻፉ። በሼል ውስጥ `$` በተለዋዋጭ እሴት እንዳይተካ በነጠላ ጥቅሶች ያጥሩት።
- ተመሳሳዩን የNFT ID እንደገና ለመመዝገብ የሚቀርብ ጥያቄ ውድቅ ይደረጋል። አዲስ የአካባቢ አውታረ መረብ ይጠቀሙ ወይም ለተለየ መዝገብ አዲስ ቋሚ ID ይምረጡ።
- ሜታዳታው በመደበኛ ግቤት በትክክለኛ የJSON ቅርጽ መቅረብ አለበት። በJSON የጥቅስ ምልክቶች ያልተከበበ የሼል ሕብረቁምፊ የሜታዳታ እሴት አይደለም።
- የንብረት ዝውውሩን የሚፈርመው ከአሁኑ ባለቤት ሌላ መለያ ከሆነ ለዝውውሩ የተወሰነው ፈቃድ ያስፈልገዋል። `--from` መቀየር ፈራሚውን አይቀይርም።
- ከዝውውሩ በኋላ የቀድሞው ደንበኛ NFT-ን የመቀየር ወይም ምዝገባውን የመሰረዝ ፈቃድ ላይኖረው ይችላል። የአዲሱን ባለቤት ፈራሚ ወይም ፈቃድ ያለውን ተቆጣጣሪ ይጠቀሙ።
- Taira ባዶ የNFT ስብስብ ሊመልስ ይችላል። `items: []` መመለሱን የNFT ትእዛዞች እንደማይገኙ የሚያሳይ ማስረጃ አድርገው አይውሰዱ።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የNFT የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/nft.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የKotodama NFT የአስተናጋጅ ጥሪ ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የKotodama NFT የሕይወት ዑደት ትክክለኛ የሙከራ ውሂብ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/ivm/docs/examples/12_nft_flow.ko)
- [NFT](/am/blockchain/nfts.md)
- [ሜታዳታ](/am/blockchain/metadata.md)
- [ትእዛዞች](/am/blockchain/instructions.md)
- [የፈቃድ ቶከኖች](/am/reference/permissions.md)
