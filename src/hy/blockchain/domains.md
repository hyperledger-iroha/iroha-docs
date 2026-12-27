---
translation_locale: hy
translation_source: /blockchain/domains.md
translation_source_hash: 8605a98701c7741baca2853dcf8c60075fa66e8d97cbd3c9a3e49bfc055f169f
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Դոմեյններ {#domains}

[`iroha` · `iroha3d` · `kagami`](/hy/reference/binaries.md)

Դոմեյնները անվանում են `World` տվյալների մոդելում գրանցված անունային տարածքներ: Ներկայիս Iroha 3 տվյալների մոդելում դոմեյնը որակավորվում է իր հիմնական տվյալների տարածքով, այնպես որ քանոնիկ նույնականացողը հետեւյալն է՝

```text
domain.dataspace
```

Օրինակ, `payments.universal` անվանում է `payments` տիրույթը `universal` տվյալների տարածքում:

Տվյալների նույն տարածքում երկու բանկ կարող են առանձին տիրույթներ ունենալ։ Նույնը կարող են անել նաև մասնաճյուղերը։ Պարգևատրման համատեղ ծրագիրը կարող է իր տիրույթի կառավարումը վստահել մեկ հաշվի։ Յուրաքանչյուր այլանվան համար առանձին որոշեք համապատասխան հաշիվը։ Միայն տեղական անունների համընկնումը չի ապացուցում, որ հաշիվները նույնն են։

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## Կազմակերպություն {#structure}

Գրանցված `Domain` պարունակում է:

- `id`: տվյալների տարածքի համար հավասար `DomainId`:
- `logo`: տիրույթի լոգոյի համար նախընտրական `SoraFS` URI
- `metadata`: առանցքային արժեքի կամայական մետադատա
- `owned_by`: տիրույթի սեփականատերը, սովորաբար այն հաշիվը, որը գրանցել է այն:

Դոմենի իրականացման համար օգտագործվող բուտստրափի օգտակար լիցքավորումը `NewDomain` է: Այն կրում է `id`, ընտրանքային `logo` եւ նախնական `metadata`։ Վազման ժամանակը լրացնում է `owned_by` լիազոր հաշվից: Սովորական հաճախորդները չեն ներկայացնում այս օգտակար լցքը անմիջապես:

## Գրանցում {#registration}

Սովորական տիրույթի ստեղծումը օգտագործում է հայտարարական alias տեղադրման հոսքը: Սա պահում է SNS վարձակալության պայմանագիրը, սեփականատերերի հնարավորությունները, փոխարժեքի պաշտպանությունը եւ տիրույթի շարքը մեկ ատոմային `EnsureAlias` գործարքում: `Register::Domain` մնում է գենեզիս / բուտստրափ մակերես, եւ `ledger domain` հրամանը չունի `register` ենթհրամանատարություն.

Ստեղծեք գաղտնի `AliasSetupPlanRequestV1` մտադրություն SDK կամ ինտերնետային ծառայության հետ, ապա ստիպեք CLI-ին այն պլանավորել կենդանի վիճակի դեմ եւ ներկայացրեք այդ հստակ ծրագիրը.

```bash
iroha --config ./defaults/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./defaults/client.toml \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./defaults/client.toml ledger domain list all
```

Intent-ը նույնականացնում է `payments.universal`-ը, դրա թվային տվյալների տարածքը, կանոնական I105 սեփականատիրոջը, lease-ի ձեռքբերման ժամկետը և ընթացիկ policy/payment quote guard-ը։ Planner endpoint-ը `POST /v1/aliases/setup/plan` է․ վերադարձված պլանը կապված է շղթայի, իրավասության, վիճակի և վերջնաժամկետի հետ։ Դոմենի հեռացման համար շարունակում է կիրառվել [`Unregister`](/hy/blockchain/instructions.md#un-register)-ը։

Դոմենի ստեղծումը կամ հեռացումը պահանջում է համապատասխան դոմենի կառավարման թույլտվությունը ակտիվ վավերացողի ներքո: Դոմենի մետադատները կարող են թարմացվել [`SetKeyValue` եւ `RemoveKeyValue`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue), երբ լիազոր հաշիվն իրավունք ունի փոփոխել այդ դոմենը:

## Փորձեք այն Taira {#try-it-on-taira}

Ցուցադրել այն տիրույթները, որոնք ներկայումս տեսանելի են հանրային Taira փորձարկման ցանցում.

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Համացանցային գոտու կատալոգը քարտեզագրեք տվյալների տարածքի անանուններին.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Օգտագործեք առաջին հրամանը, երբ հավելվածը պետք է ստուգի, թե արդյոք դոմեյն կա: Օգտագործիր գոտու կատալոգը, երբ դուք պետք է հաստատեք, թե արդյոք տվյալների տարածքը հանրային է, սահմանափակվում է կամ ուշանում է հիմնական գոտուից.

Դոմեյնային կարգավորումը վճարովի գրառում է: Նախքան փորձելը Taira, պահեք faucet օգնականը [Ստանալ թեստային ցանցի XOR Taira-ում](/hy/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) որպես `taira_faucet_claim.py`, ֆինանսավորեք ստորագրողը հանրային ջրհաղթի միջոցով եւ միացրեք վճարային մետադատա.

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"
printf '{"gas_asset_id":"%s"}\n' "$TAIRA_FEE_ASSET" > taira.tx-metadata.json

iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml \
  --metadata ./taira.tx-metadata.json \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Կառուցեք յուրահատուկ դոմեյն անվան մտադրությունը կրկնվող թեստային ցանցի գործարկումների վրա եւ օգտագործեք Taira- ի ընթացիկ քաղաքականությունն ու վճարային ակտիվների կոտրման պահապանը: Մի՛ վերօգտագործեք տեղական ցանցի կամ Minamoto համար արտադրված պլանը:

## Բաժանորդակցություն այլ կազմակերպությունների հետ {#relationship-to-other-entities}

Դոմեյնները խմբավորում են գլխավոր գրքի օբյեկտներ եւ տրամադրում են անունների տարածություն դոմեյնային տվյալների համար: Asset սահմանումները օգտագործում են դոմեյնի կողմից հավասարեցված նույնականացումներ, եւ հարցումները կարող են թվարկել տիրույթները կամ գտնել Հաշվետքերն ինքնուրույն դոմեյնազերծ են ներկայիս տվյալների մոդելում, բայց հաշիվները կարող են տիրույթներ ունենալ եւ պահել ակտիվներ, որոնց սահմանումները ապրում են տիրույթի ներքո:

Նայեք նաեւ.

- [Աշխարհ](/hy/blockchain/world.md)
- [Ակտիվներ](/hy/blockchain/assets.md)
- [Մետադատա](/hy/blockchain/metadata.md)
- [Անունավորման կանոններ](/hy/reference/naming.md)
