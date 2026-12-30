---
translation_locale: kk
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/kk/reference/binaries.md)

Iroha NFT — бір иесі бар бірегей тізілім нысаны. Жазбаға өз сәйкестігі, метадеректері, өмірлік цикл оқиғалары және иелік құқығын аудару мүмкіндігі қажет болып, сандық баланс қажет болмаса, NFT пайдаланыңыз.

Сандық [активтен](/kk/blockchain/assets.md) айырмашылығы — NFT токенінде дәлдік, эмиссиялану мүмкіндігі немесе аккаунт бойынша мөлшер болмайды. NFT тіркелген бір нысан ретінде болады, ал иелік құқығы тікелей сол нысанда қадағаланады.

## Құрылым {#structure}

Тіркелген `Nft` мыналарды қамтиды:

- `id`: `NftId` мәні
- `content`: NFT токенін сипаттайтын метадеректер
- `owned_by`: NFT иесі болып табылатын аккаунт

`content` өрісі — `Metadata` картасы. Оны ықшам ұстаңыз: онда сипаттамалық өрістерді, тұрақты сілтемелерді, хэштерді, URI немесе SoraFS жолдарын сақтаңыз. Үлкен құжаттарды, медианы немесе жиі өзгеретін қолданба күйін блокчейннен тыс сақтап, NFT ішінде тек тексеруге болатын сілтемені қалдырыңыз.

## Taira желісінде сынап көру {#try-it-on-taira}

Жалпыға ашық Taira сынақ желісінде қазір NFT жазбалары бар-жоғын тексеріңіз:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Түйін ұсынатын NFT маршруттарын жұмыс істеп тұрған OpenAPI құжатынан тексеріңіз:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Жалпыға ашық сынақ желісінде бос `items` массиві — дұрыс жауап. Ол NFT нұсқауларының қолжетімсіз екенін емес, ағымдағы бетте NFT жоқ екенін білдіреді.

## NFT ЖСН {#nft-ids}

`NftId` мынадай мәтін түрін пайдаланады:

```text
name$domain
name$domain.dataspace
```

Мысалы, `badge$docs.universal` `docs.universal` доменіндегі `badge` NFT токенін анықтайды. Деректер кеңістігі көрсетілмесе, талдағыш `universal` деректер кеңістігін пайдаланады, сондықтан `badge$docs` мәні `badge$docs.universal` болып анықталады.

NFT ID үшін тұрақты атауларды пайдаланыңыз. ID — нұсқаулар, сұраулар, рұқсаттар, оқиға сүзгілері және қолданба сілтемелері пайдаланатын нысан сәйкестігі.

## Өмірлік цикл {#lifecycle}

NFT өмірлік циклінің операциялары Iroha арнайы нұсқауларын пайдаланады:

- [`Register`](/kk/blockchain/instructions.md#un-register) бастапқы `content` мәні бар NFT жасайды. Қол қоятын аккаунт оның иесі болады.
- [`Unregister`](/kk/blockchain/instructions.md#un-register) NFT токенін алып тастайды.
- [`Transfer`](/kk/blockchain/instructions.md#transfer) `owned_by` мәнін өзгертеді.
- [`SetKeyValue` және `RemoveKeyValue`](/kk/blockchain/instructions.md#setkeyvalue-removekeyvalue) NFT метадеректерін жаңартады.

## Жергілікті желіде сынап көру {#try-it-locally}

Бұл мысалдар сіз жергілікті желіні іске қостыңыз және сізде [CLI нұсқаулығы](/kk/get-started/operate-iroha-via-cli.md) бойынша жасалған клиент конфигурациясы бар деп есептейді. Транзакция жіберетін пәрмендер комиссия төлеушіні `--fee-payer authority` арқылы көрсетеді:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Жасалған жергілікті желі клиенті үшін қолданба доменін тіркемейді. `NFT_DOMAIN` мәнін қол қоюшы есептік жазба иеленетін немесе оған `CanRegisterNft` рұқсаты бар доменге орнатыңыз. Жаңа домен жасау үшін [Домендер](/kk/blockchain/domains.md#registration) бөліміндегі декларативті `app alias setup plan` және `app alias setup apply` үдерісін пайдаланыңыз.

NFT тіркеңіз. Тіркеу бастапқы мазмұн JSON дерегін стандартты кірістен оқиды:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT нысанын тікелей қарап шығып, содан кейін барлық NFT тізімін шығарыңыз:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Метадерек кілтін қосып, NFT токенін қайта оқыңыз:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Метадерек кілтін алып тастаңыз:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

Қажет болса, NFT-ті аударыңыз. Ағымдағы иесін `owned_by` өрісінен оқу үшін `ledger nft get`, ал алушы есептік жазбасының ID-ін табу үшін `account list --all` пәрменін пайдаланыңыз.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Мысалды аяқтаған соң үлгі NFT нысанын алып тастаңыз. Оны NFT доменінің иесі, тіпті ол басқа аккаунтқа аударылғаннан кейін де алып тастай алады:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Сұраулар және оқиғалар {#queries-and-events}

NFT тізімін шығару үшін [`FindNfts`](/kk/reference/queries.md#assets-nfts-and-rwas), біреуін оқу үшін [`FindNftById`](/kk/reference/queries.md#assets-nfts-and-rwas), ал аккаунтқа тиесілі NFT тізімін шығару үшін [`FindNftsByAccountId`](/kk/reference/queries.md#assets-nfts-and-rwas) пайдаланыңыз.

NFT тіркеу, алып тастау, аудару және метадеректерін жаңарту NFT деректер оқиғаларын шығарады. Тізілім өзгерістеріне жазылғанда немесе NFT өмірлік цикл оқиғаларына әрекет ететін триггерлер құрастырғанда `Nft` деректер оқиғасының сүзгісін пайдаланыңыз.

## Рұқсаттар {#permissions}

Домен иесі ондағы NFT нысандарын басқарады. NFT иесі оны аудара алады, бірақ токенсіз оның мазмұнын өзгерте немесе оны алып тастай алмайды:

| Әрекет | Әдепкі бойынша кім орындай алады | Басқа аккаунтқа арналған токен |
| --- | --- | --- |
| NFT тіркеу | Домен иесі | `CanRegisterNft` |
| NFT тіркеуден шығару | Домен иесі | `CanUnregisterNft` |
| NFT аудару | NFT иесі немесе домен иесі | `CanTransferNft` |
| NFT мазмұнын өзгерту | Домен иесі | `CanModifyNftMetadata` |

Бұл ережелердің орындалуын желінің [орындаушы модулі](/kk/blockchain/permissions.md#runtime-validators) қамтамасыз етеді, сондықтан желі оны жаңарту арқылы авторизацияны бейімдей алады. Әдепкі токендер тізімін [Рұқсат токендері](/kk/reference/permissions.md) бетінен қараңыз.

## NFT сату {#selling-nfts}

Кәдімгі аударым төлем алмайды. Деректер моделінде бағасы белгіленген сату да бар: сатушы NFT нысанын белгілі бір бағамен ұсынады, ал сатып алушы бір қадамда төлеп, оны алады. Әдепкі орындаушы модуль бұл нұсқауларды қабылдамайды. [NFT ұсыныстары](/kk/blockchain/financial-instruments.md#nft-offers) бетін қараңыз.

## NFT таңдау {#choosing-nfts}

NFT токенін бірегейлік пен иелік құқығы маңызды жазбалар үшін пайдаланыңыз:

- сертификаттар, белгілер, лицензиялар және аттестациялар
- мүшелік немесе қол жеткізу жазбалары
- сәйкестікке байланған немесе аккаунтқа тиесілі қолданба жазбалары
- блокчейннен тыс медиаға, құжаттарға немесе манифестерге сілтемелер

Өзара алмастырылатын баланстар үшін сандық активті, ал дерек бар тізілім нысанының ықшам атрибуты ғана болса, кәдімгі [метадеректерді](/kk/blockchain/metadata.md) пайдаланыңыз.

Сондай-ақ қараңыз:

- [Активтер](/kk/blockchain/assets.md)
- [Метадеректер](/kk/blockchain/metadata.md)
- [Нұсқаулар](/kk/blockchain/instructions.md)
- [Сұраулар](/kk/blockchain/queries.md)
