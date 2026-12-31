---
translation_locale: uz
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## Natija {#outcome}

Taira tarmog‘idagi NFT holatini ko‘zdan kechiring, keyin yaratilgan mahalliy tarmoqda noyob NFT tokenini ro‘yxatdan o‘tkazing, yangilang, o‘tkazing va so‘rang. Bu jarayonda to‘liq `name$domain.dataspace` ko‘rinishidagi NFT identifikatori va egalarning kanonik I105 identifikatorlari ishlatiladi.

## Dastlabki talablar {#prerequisites}

- `curl`, `jq` hamda joriy `iroha`, `kagami` va `musubi` bajariladigan fayllari.
- Taira tarmog‘iga faqat o‘qish uchun kirish.
- Yozish uchun [Iroha-ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasida yaratilgan mahalliy tarmoq; `./localnet/client.toml` fayli va Torii manzili `http://127.0.0.1:8080` bo‘lishi kerak.

## Qadamlar {#steps}

### 1. Ommaviy Taira to‘plamini ko‘rib chiqish {#_1-inspect-the-public-taira-collection}

Bo‘sh sahifa — muvaffaqiyatli o‘qish: u so‘ralgan sahifada ko‘rinadigan NFT yo‘qligini bildiradi.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT — sonli balanslar emas, balki noyob yozuvlar. Ularda identifikator, bitta ega va JSON qiymatlarining ixcham xaritasi bor. To‘plamda bu xarita `metadata` deb, NFT yozuvida va `iroha` CLI vositasida esa `content` deb ataladi.

### 2. Mahalliy egalar identifikatorlarini tayyorlash {#_2-prepare-local-owner-ids}

NFT domenga tegishli bo‘ladi va domen egasi unda NFT ro‘yxatdan o‘tkazishi mumkin. Mahalliy mijoz hisobi uchun domen oling:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Maxfiy kalitni oshkor qilmasdan mijozning hisob identifikatorini hosil qiling, so‘ngra NFT oladigan ikkinchi hisobni yarating:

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

Bu tarmoqda boshqa amaliy misolni allaqachon bajargan bo‘lsangiz, `musubi`, `kagami` va `account register` buyruqlarini o‘tkazib yuboring, faqat o‘zgaruvchilarni belgilang.

`$` ajratgichi NFT matn shakliga tegishli. `docs.universal` domeni va ma’lumotlar makoni qo‘shimchasini to‘liq saqlang.

### 3. NFT tokenini boshlang‘ich mazmun bilan ro‘yxatdan o‘tkazish {#_3-register-the-nft-with-initial-content}

CLI dastlabki JSON obyektini standart kirishdan o‘qiydi. Joriy vakolatli hisob ega bo‘ladi.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Mazmun xaritasini yangilash {#_4-update-the-content-map}

Metama’lumot qiymatlari — JSON. Kalitni o‘rnatish shu bitta yozuvni qo‘shadi yoki almashtiradi; u butun NFT yozuvini almashtirmaydi.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Egalikni o‘tkazish {#_5-transfer-ownership}

Ikkala kanonik I105 hisob identifikatorini bering. Taxallusni `--from` yoki `--to` sifatida ishlatishdan oldin uning kanonik identifikatorini aniqlash shart.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Ruxsat chegarasi

Xuddi shu buyruqlar Taira tarmog‘ida `taira.client.toml` va hisobingiz u yerda ijaraga olgan domen bilan ishlaydi. Domenga yoki NFT tokeniga egalik qilmaydigan hisobga aniq ruxsat kerak: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` yoki `CanModifyNftMetadata`.

:::

### 6. NFT tokenlaridan shartnomada foydalanish {#_6-use-nfts-in-a-contract}

Shartnomaga tegishli jarayonlar uchun Kotodama tiplangan NFT xost chaqiruvlarini taqdim etadi. Bu misol NFT tokenini ro‘yxatdan o‘tkazadi, uzatadi, mazmunini yangilaydi va olib tashlaydi:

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

Ikki o‘zgarmas hisob identifikatori — sinov qiymatlari. Ular CLI misolidagi `CURRENT_OWNER` va `NEW_OWNER` emas. Ilova shartnomasida hisoblarni argument sifatida oling, so‘ngra shartnomani [Aqlli shartnomalar](./smart-contracts.md) sahifasiga ko‘ra kompilyatsiya qiling, sinang, joylashtiring va chaqiring. Shartnoma o‘zining reyestr hisobi nomidan ishlaydi, shuning uchun bu hisobga domen va NFT ustidan vakolat kerak.

## Tekshirish {#verify}

NFT tokenini bevosita o‘qing va mazmuni o‘ziga biriktirilgan holda qolgani, egasi esa o‘zgarganini tekshiring:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Hisobga tegishli barcha NFT yozuvlarini topish uchun to‘plamni filtrlang:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Muammolarni bartaraf etish {#troubleshooting}

- NFT identifikatorini har doim to‘liq `name$domain.dataspace` shaklida yozing. Buyruq qobig‘ida `$` almashtirib yuborilmasligi uchun uni bittalik qo‘shtirnoqqa oling.
- Bir xil NFT identifikatorini takroran ro‘yxatdan o‘tkazish rad etiladi. Yangi mahalliy tarmoqdan foydalaning yoki alohida yozuv uchun barqaror yangi identifikator tanlang.
- Metama’lumotlar standart kirishda to‘g‘ri JSON ko‘rinishida berilishi shart. JSON qo‘shtirnoqlarisiz yozilgan qobiq satri metama’lumot qiymati emas.
- Joriy egadan boshqa hisob imzolagan o‘tkazish uchun NFT domeniga egalik yoki aniq berilgan `CanTransferNft` ruxsati kerak; `--from` ni o‘zgartirish imzolovchini o‘zgartirmaydi.
- O‘tkazish faqat `owned_by` ni o‘zgartiradi. Metama’lumotni yangilash va ro‘yxatdan chiqarish domen egasida yoki shu NFT uchun `CanModifyNftMetadata` yoxud `CanUnregisterNft` ruxsatiga ega hisobda qoladi; yangi ega esa uni keyingi egaga o‘tkaza oladi.
- Taira bo‘sh NFT to‘plamini qaytarishi mumkin. `items: []` ni NFT ko‘rsatmalari mavjud emasligining isboti deb hisoblamang.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi NFT integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Qat’iy belgilangan kommitdagi Kotodama NFT xost chaqiruvlari testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Qat’iy belgilangan kommitdagi Kotodama NFT hayot sikli uchun aniq sinov ma’lumotlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Mahkamlangan commitdagi Kotodama hujjatlari misollari sinovlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/uz/blockchain/nfts.md)
- [Metama’lumotlar](/uz/blockchain/metadata.md)
- [Ko‘rsatmalar](/uz/blockchain/instructions.md)
- [Ruxsat tokenlari](/uz/reference/permissions.md)
