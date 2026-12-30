---
translation_locale: hy
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# Մետատվյալներ {#metadata}

## Արդյունք {#outcome}

Կարդացեք մետատվյալներ Taira-ում, միջնորդավճար վճարողը հստակ նշող գործարքով սահմանեք և ստուգեք հաշվի մետատվյալների մեկ արժեք, ապա հեռացրեք այն։ Մետատվյալները JSON արժեքների փոքր արտապատկերում են, որը պահվում է հաշվի, դոմենի, ակտիվի սահմանման, NFT-ի կամ տրիգերի մեջ։

## Նախապայմաններ {#prerequisites}

- `curl`, `jq`, Python 3.11 կամ ավելի նոր տարբերակ և ընթացիկ `iroha` CLI։
- Միջոցներ ունեցող հաշվի `taira.client.toml`՝ [Միացում Taira-ին](./connect-to-taira.md) էջից։
- Լիազորություն թիրախային հաշվի մետատվյալների նկատմամբ։ Օրինակի թիրախը հենց կազմաձևված լիազորող հաշիվն է. այլ հաշվի համար պահանջվում է ճշգրիտ թույլտվություն։

## Քայլեր {#steps}

### 1. Մետատվյալների ընթերցում առանց ստորագրողի {#_1-read-metadata-without-a-signer}

Մետատվյալները ստուգված `Name`-ից JSON արտապատկերում են։ Դատարկ արտապատկերումները և դատարկ ֆիլտրված ելքը վավեր արդյունքներ են։

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Մետատվյալներն օգտագործեք նկարագրական կամ ինդեքսավորման փոքր դաշտերի համար։ Մեծ բովանդակությունը պահեք մատյանից դուրս, իսկ դրանում պահպանեք դայջեստ, URI կամ SoraFS հղում։

### 2. Թիրախային հաշվի ստացում {#_2-derive-the-target-account}

Taira-ի կազմաձևումից կարդացեք միայն հանրային բանալին և փոխակերպեք այն դոմեն չպարունակող կանոնիկ I105 ձևի։

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Մեկ JSON արժեքի սահմանում {#_3-set-one-json-value}

Ստանդարտ մուտքից կարդացված JSON-ը դառնում է հաշվի `cookbook_profile` արժեքը։ Այն պետք է լինի [կանոնիկ JSON](/hy/blockchain/metadata.md#json-input-for-the-cli)՝ դասավորված բանալիներով, առանց բացատների և առանց վերջում տողադարձի։ Գլոբալ `--metadata <PATH>` ընտրանքն այլ է. այն արտապատկերումը կցում է հենց գործարքին, ոչ թե հաշվին։

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI-ն ստորագրելուց առաջ ստանում է ճշգրիտ վճարային առաջարկ Taira-ի վճարային ակտիվով, ապա ներկայացնում է գործարքը և մինչև աշխատանքն ավարտելը սպասում է Applied վերջնականությանը։

::: warning Թույլտվությունների սահման

Ցանցի կատարիչը որոշում է, թե ով կարող է փոփոխել յուրաքանչյուր օբյեկտը։ Այլ հաշիվ թարմացնելու համար սովորաբար պահանջվում է `CanModifyAccountMetadata`. դոմենները, ակտիվների սահմանումները, NFT-ները և տրիգերներն ունեն մետատվյալների իրենց առանձին թույլտվությունները՝ ըստ թիրախի։ Տեղային փորձարկման համար նույն հրամանները գործարկեք `./localnet/client.toml`-ով և այդ հաշվի կանոնիկ I105 ID-ով։

:::

### 4. Բանալու հեռացում {#_4-remove-the-key}

Նախ կարդացեք ամրագրված արժեքը, ապա ուղարկեք հեռացման առանձին գործարք։

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Python հավելվածների համար համապատասխան տիպավորված կառուցող մեթոդներն են `Instruction.set_account_key_value`-ն և `Instruction.remove_account_key_value`-ն. ուղարկեք դրանք [Python-ի ձեռնարկում](/hy/guide/tutorials/python.md#shared-setup) բերված սպասող օժանդակ ֆունկցիայով։

## Ստուգում {#verify}

Արժեքը սահմանող գործարքից հետո `meta get`-ը պետք է վերադարձնի `version: 1` պարունակող օբյեկտը։ Հեռացնելուց հետո ուղղակի որոնումն այլևս արժեք չպետք է վերադարձնի՝

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

Հաշվի առանձին ընթերցումը մետատվյալների բացակայող բանալին տարբերում է ցանցի կամ հաշվի ձախողումից։ Արտադրական կոդը սահմանելուց հետո պետք է ստուգի նաև JSON-ի ամբողջ արժեքը։

## Խնդիրների լուծում {#troubleshooting}

- Ստանդարտ մուտքը պետք է պարունակի մեկ վավեր JSON արժեք։ Տողերին անհրաժեշտ են JSON չակերտներ, իսկ օբյեկտներն ու զանգվածները պետք է ճիշտ ձևավորված լինեն։
- Մետատվյալների բանալիները `Name` արժեքներ են, և վերլուծությունից հետո դրանցում մեծատառերն ու փոքրատառերը տարբերվում են։ Պահպանեք բանալիների կայուն բառապաշար՝ սխեմայի յուրաքանչյուր փոփոխության համար տարբերակավորված նոր բանալիներ ստեղծելու փոխարեն։
- `--metadata`-ն գործարքի մետատվյալներն են. այն չի սահմանում մատյանի օբյեկտի մետատվյալները։ Վերջինիս համար օգտագործեք համապատասխան օբյեկտի `meta set` ենթահրամանը։
- Գրելուց անմիջապես հետո ստացված հին արժեքը կարող է նշանակել, որ ընթերցումը հասել է մեկ բլոկով հետ մնացած հանգույցի։ Նախքան նորից ուղարկելը կրկնեք հարցումը։
- Թույլտվության պատճառով մերժումը նշում է թիրախային օբյեկտը և լիազորության սահմանը։ Փորձարկեք տեղային ցանցում կամ խնդրեք ճշգրիտ թոքենը. մուտքի վերահսկումը շրջանցելու համար հավելվածի գաղտնի տվյալները մի տեղափոխեք մետատվյալների հանրային դաշտ։
- Մետատվյալներում երբեք մի պահեք գաղտնի բանալիներ, չմշակված անձնական նույնացուցիչներ, մուտքի թոքեններ կամ մեծ փաստաթղթեր։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Մետատվյալների հարցումների ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Python SDK-ի գործարքների կառուցիչները ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Մետատվյալներ](/hy/blockchain/metadata.md)
- [Մետատվյալների և մատյանում պահպանման տարբերակներ](/hy/guide/configure/metadata-and-store-assets.md)
- [Հրահանգների տեղեկատու](/hy/reference/instructions.md)
- [Թույլտվության թոքեններ](/hy/reference/permissions.md)
