---
translation_locale: hy
translation_source: /cookbook/fungible-assets.md
translation_source_hash: d881427c381f087e11c71aa4b28a30b9c7c3671903b5e7edacf4ade308d17f60
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Փոխարինելի ակտիվներ {#fungible-assets}

## Արդյունք {#outcome}

Ստեղծեք ձեր սեփական թոքենը։ Ուսումնասիրեք Taira-ի ակտիվների իրական սահմանումները, ապա գեներացված տեղային ցանցում գրանցեք, թողարկեք, փոխանցեք և ոչնչացրեք ակտիվ և ստուգեք մնացորդները։ Օրինակն օգտագործում է ակտիվների սահմանումների՝ առանց նախածանցի կանոնիկ Base58 ID-ներ, դոմենի անունը ներառող այլանուններ, հաշիվների՝ դոմեն չպարունակող I105 ID-ներ և միջնորդավճարի հստակ նշված վճարում։

## Նախապայմաններ {#prerequisites}

- `curl`, `jq`, Node.js 24, ինչպես նաև `iroha`, `kagami` և `musubi` ընթացիկ երկուական ֆայլերը։
- Միայն ընթերցման մուտք Taira։
- Գրելու քայլերի համար՝ գեներացված տեղային ցանց [Iroha-ի գործարկում](/hy/get-started/launch-iroha.md) էջից՝ `./localnet/client.toml`-ով և `http://127.0.0.1:8080` հասցեի Torii-ով։

## Քայլեր {#steps}

### 1. Taira-ի սահմանումների զննում առանց ստորագրողի {#_1-inspect-taira-definitions-without-a-signer}

Ակտիվի սահմանումը պարունակում է անթափանց Base58 ID, ցուցադրվող անուն, թողարկման քաղաքականություն, թվային ճշտություն (scale), ոչ պարտադիր այլանուն, սեփականատեր և ընդհանուր քանակ։ Կոնկրետ մնացորդը ներառում է նաև այն պահող հաշիվը և տվյալների տարածքի ոչ պարտադիր շրջանակը։

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript տարբերակը գործարկեք `node taira-assets.mjs`-ով։ Ակտիվների հանրային ID-ները պարզ Base58 արժեքներ են. `cookbook_credit#docs.universal`-ի նման ընթեռնելի արժեքն այլանուն է, որը լուծվում է այդ ID-ներից մեկին։

### 2. Տեղային լիազորող հաշվի և ստացող հաշվի նախապատրաստում {#_2-prepare-the-local-authority-and-destination}

Ակտիվի յուրաքանչյուր սահմանում պատկանում է դոմենի, որի սեփականատերը սահմանումն ստեղծողն է։ Տեղային կլիենտի հաշվի համար դոմեն ձեռք բերեք՝

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Կլիենտի հաշվի ID-ն ստացեք դրա հանրային բանալուց, ապա ստեղծեք երկրորդ հաշիվ, որը կստանա ակտիվը։ Գաղտնի բանալի չի տպվում։

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Եթե այս ցանցում արդեն գործարկել եք մեկ այլ օրինակ, բաց թողեք `musubi`, `kagami` և `account register` հրամանները և սահմանեք միայն փոփոխականները։

### 3. Թվային ակտիվի սահմանման գրանցում {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal`-ի նման այլանունը թույլ է տալիս Base58 ID-ի փոխարեն օգտագործել ընթեռնելի անուն։ Դոմենի սեփականատերը կարող է ինքն իրեն տրամադրել այդ դոմենում ակտիվների այլանունները կառավարելու թույլտվություն՝

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI-ն `payload`-ն ընդունում է միայն որպես [կանոնիկ JSON](/hy/blockchain/metadata.md#json-input-for-the-cli)՝ առանց բացատների։

Գրանցեք սահմանումը։ `2` ճշտությունը թույլ է տալիս ստորակետից հետո երկու նիշ. եթե `--mint-once`-ը բաց եք թողնում, պահպանվում է լռելյայն `Infinitely` քաղաքականությունը։

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

Այս ID-ն մասնավոր ցանցի համար բերված օրինակ է։ Taira-ում սահմանմանն անհրաժեշտ են իր սեփական ID-ն և դոմեն, որը ձեր հաշիվը վարձակալում է այնտեղ։ Rust-ում `AssetDefinitionId::derive_from_components(domain, name)`-ը ձեր դոմենից և ակտիվի անունից ստանում է վավեր ID։

### 4. Թողարկում, փոխանցում և ոչնչացում {#_4-mint-transfer-and-burn}

Գրելու բոլոր հրամանները որպես միջնորդավճար վճարող բացահայտորեն ընտրում են լիազորող հաշիվը։ CLI-ն ստորագրելուց առաջ հաշվարկում է հենց այդ գործարքի միջնորդավճարը և լռելյայն սպասում է։

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

Ոչնչացումից հետո սկզբնական հաշվի մնացորդը պետք է լինի `64.50`, ստացողինը՝ `25.50`, իսկ ընդհանուր քանակը՝ `90.00`։

::: warning Թույլտվությունների սահման

Սահմանում գրանցելու համար պետք է լինել դրա դոմենի սեփականատերը։ Սահմանման սեփականատերը կարող է թողարկել ակտիվը և `CanMintAssetWithDefinition`-ով այլ հաշվի թույլ տալ թողարկել այն։ Փոխանցման և ոչնչացման համար անհրաժեշտ է լիազորություն սկզբնական մնացորդի նկատմամբ։

:::

## Ստուգում {#verify}

Կարդացեք երկու կոնկրետ մնացորդները, ապա՝ սահմանումը։ Հաջողության չափանիշը գործողությունից հետո վիճակի այս հարցումներն են. միայն ուղարկման անդորրագիրը բավարար չէ։ Վերջին հրամանը ցուցակագրում է բոլոր պահողներին՝

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Հավելվածի ստուգումները պետք է թվային արժեքները համեմատեն որպես ֆիքսված ստորակետով տասնորդական թվեր, ոչ թե լողացող ստորակետով երկուական թվեր, և պետք է ստուգեն ոչ միայն հաշիվը, այլև սահմանման ID-ն։

## Խնդիրների լուծում {#troubleshooting}

- `#` պարունակող ID-ն այլանուն է կամ կոնկրետ մնացորդի գրառում, ոչ թե ակտիվի սահմանման կանոնիկ ID։ `--definition`-ի հետ օգտագործեք պարզ Base58 արժեքը կամ կապված այլանունը փոխանցեք `--definition-alias`-ով։
- `Scale` սխալները նշանակում են, որ քանակը ստորակետից հետո ունի ավելի շատ նիշ, քան թույլ է տալիս սահմանումը։
- `Mintability` մերժումը նշանակում է, որ `Once`, `Not` կամ `Limited(n)` քաղաքականությունն սպառել կամ արգելել է թողարկումը։ Պատմությունը մի վերաշարադրեք. օգտագործեք սահմանման հարցման վերադարձրած քաղաքականությունը։
- Լռելյայն՝ չգրանցված հաշվի ID-ին կատարված փոխանցումն ստեղծում է այդ հաշիվը։ Ցանցը կարող է անջատել այս հնարավորությունը, ուստի 2-րդ քայլը նախ գրանցում է ստացողի հաշիվը։
- `Can't register asset definition` նշանակում է, որ ստորագրողը `--domain`-ում նշված դոմենի սեփականատերը չէ։ `CanManageAssetDefinitionAlias`-ի մասին սխալը նշանակում է, որ այլանվան թույլտվությունը տրամադրված չէ։
- Միջնորդավճարի պատճառով մերժումը տեղի է ունենում մինչև հրահանգի կատարումը։ Ընտրեք վճարողին և ստուգեք նրա XOR մնացորդը։
- Եթե ֆիքսված տեղային սահմանումն արդեն գոյություն ունի նախորդ գործարկումից, գործարկեք նոր գեներացված տեղային ցանց կամ շարունակեք դրա առկա վիճակով։ Base58 ID-ն երբեք մի փոխարինեք սխալ ձևաչափով պատահական տողով։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Ակտիվի կենսացիկլի ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/asset.rs)
- [Rust-ով ակտիվներ ստեղծելու օրինակները ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Ակտիվներ](/hy/blockchain/assets.md)
- [Հրահանգներ](/hy/blockchain/instructions.md)
- [Թույլտվության թոքեններ](/hy/reference/permissions.md)
- [JavaScript և TypeScript](/hy/guide/tutorials/javascript.md)
