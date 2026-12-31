---
translation_locale: mn
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## Үр дүн {#outcome}

Taira дээрх NFT-ийн төлөвийг шалгаж, дараа нь үүсгэсэн дотоод сүлжээнд давтагдашгүй NFT-г бүртгэж, шинэчилж, шилжүүлж, лавлана уу. Ажлын урсгал бүрэн тодотгосон `name$domain.dataspace` NFT ID болон эзэмшигчийн каноник I105 ID-г ашиглана.

## Урьдчилсан шаардлага {#prerequisites}

- `curl`, `jq`, мөн одоогийн `iroha`, `kagami`, `musubi` программууд.
- Taira-г зөвхөн унших хандалт.
- Бичихэд [Iroha-г эхлүүлэх](/mn/get-started/launch-iroha.md) хуудсаар үүсгэсэн, `./localnet/client.toml`-той, Torii нь `http://127.0.0.1:8080` дээр ажилладаг дотоод сүлжээ.

## Алхмууд {#steps}

### 1. Нийтийн Taira цуглуулгыг шалгах {#_1-inspect-the-public-taira-collection}

Хоосон хуудас нь амжилттай уншилт: хүссэн хуудсанд харагдах NFT байхгүй гэсэн үг.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT нь тоон үлдэгдэл биш, давтагдашгүй бичлэгүүд юм. Тэдгээр нь ID, нэг эзэмшигч, JSON утгуудын авсаархан тольтой. Цуглуулга тэр толийг `metadata` гэж нэрлэдэг; NFT бичлэг болон `iroha` CLI түүнийг `content` гэж нэрлэдэг.

### 2. Дотоод эзэмшигчийн ID бэлтгэх {#_2-prepare-local-owner-ids}

NFT домэйнд хамаардаг бөгөөд домэйны эзэмшигч дотор нь NFT бүртгэж болно. Дотоод клиентийн дансанд домэйн авна уу:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Клиентийн дансны ID-г хувийн түлхүүрийг нь ил гаргалгүйгээр гаргаж, дараа нь NFT хүлээн авах хоёр дахь данс үүсгэнэ үү:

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

Энэ сүлжээнд өөр жорыг аль хэдийн ажиллуулсан бол `musubi`, `kagami`, `account register` командуудыг алгасаж, зөвхөн хувьсагчдыг тохируулна уу.

`$` тусгаарлагч нь NFT-ийн текст хэлбэрийн хэсэг юм. `docs.universal` домэйн ба өгөгдлийн орон зайн дагаврыг бүтнээр нь үлдээнэ үү.

### 3. NFT-ийг анхны агуулгатайгаар бүртгэх {#_3-register-the-nft-with-initial-content}

CLI эхний JSON объектыг стандарт оролтоос уншина. Одоогийн эрх бүхий данс эзэмшигч болно.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Агуулгын хүснэгтийг шинэчлэх {#_4-update-the-content-map}

Метадатагийн утга нь JSON. Түлхүүрт утга тогтоох нь зөвхөн тэр нэг бичлэгийг нэмэх эсвэл солих бөгөөд NFT-ийн бичлэгийг бүхэлд нь солихгүй.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Эзэмшлийг шилжүүлэх {#_5-transfer-ownership}

Хоёр дансны каноник I105 ID-г хоёуланг нь өгнө үү. Алиасыг `--from` эсвэл `--to`-д ашиглахаас өмнө тодорхойлуулах ёстой.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Зөвшөөрлийн хил хязгаар

Ижил командууд Taira дээр `taira.client.toml` болон тэнд данс нь түрээсэлсэн домэйнтой ажиллана. Домэйн эсвэл NFT-г эзэмшдэггүй дансанд яг тодорхой зөвшөөрөл хэрэгтэй: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` эсвэл `CanModifyNftMetadata`.

:::

### 6. NFT-ийг гэрээнд ашиглах {#_6-use-nfts-in-a-contract}

Гэрээ эзэмшдэг ажлын урсгалд Kotodama төрөлжүүлсэн NFT хост дуудлагууд өгдөг. Энэ жишээ NFT бүртгэж, шилжүүлж, агуулгыг нь шинэчилж, устгана:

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

Тогтмол хоёр дансны ID нь туршилтын утга юм. Тэдгээр нь CLI-ийн алхамчилсан зааврын `CURRENT_OWNER` ба `NEW_OWNER` биш. Аппликейшний гэрээнд дансуудыг аргументаар авч, дараа нь [Ухаалаг гэрээ](./smart-contracts.md)-ний дагуу эмхэтгэж, туршиж, байршуулж, дуудна уу. Гэрээ өөрийн бүртгэлийн дансаар үйлддэг тул тэр дансанд домэйн болон NFT-ийн эрх хэрэгтэй.

## Шалгах {#verify}

NFT-г шууд уншиж, агуулга нь хавсаргаастай хэвээр эзэмшигч нь өөрчлөгдсөнийг шалгана уу:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Дансны эзэмшдэг бүх NFT-г олохын тулд цуглуулгыг шүүнэ үү:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Асуудал шийдвэрлэх {#troubleshooting}

- NFT-ийн ID-г үргэлж `name$domain.dataspace` бүтэн хэлбэрээр бичнэ үү. Shell-д `$` задрахгүйн тулд дан хашилтад авна уу.
- Ижил NFT ID-г дахин бүртгэхээс татгалзана. Шинэ дотоод сүлжээ ашиглах, эсвэл өөр бичлэгт тогтвортой шинэ ID сонгоно уу.
- Метадатагийн оролт нь стандарт оролт дахь хүчинтэй JSON байх ёстой. JSON хашилтгүй shell мөр нь метадатагийн утга биш.
- Одоогийн эзэмшигчээс өөр дансны гарын үсэг зурсан шилжүүлэгт NFT-ийн домэйныг эзэмших эсвэл яг `CanTransferNft` эрхийн олголт шаардлагатай; `--from`-ийг өөрчлөх нь гарын үсэг зурагчийг өөрчлөхгүй.
- Шилжүүлэг нь зөвхөн `owned_by`-г өөрчилдөг. Метадатын шинэчлэл болон бүртгэлээс хасах эрх домэйны эзэмшигч, эсвэл тухайн NFT-д зориулсан `CanModifyNftMetadata` эсвэл `CanUnregisterNft`-тэй дансанд үлддэг; шинэ эзэмшигч үүнийг цааш шилжүүлж болно.
- Taira хоосон NFT цуглуулга буцааж болно. `items: []`-ийг NFT-ийн заавар боломжгүйн нотолгоо гэж бүү үз.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь NFT-ийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Бэхэлсэн коммит дахь Kotodama-ийн NFT хост дуудлагын тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Бэхэлсэн коммит дахь Kotodama-ийн NFT амьдралын мөчлөгийн яг туршилтын өгөгдөл](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Тогтоосон commit дахь Kotodama баримт бичгийн жишээний тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/mn/blockchain/nfts.md)
- [Метадата](/mn/blockchain/metadata.md)
- [Заавар](/mn/blockchain/instructions.md)
- [Зөвшөөрлийн токен](/mn/reference/permissions.md)
