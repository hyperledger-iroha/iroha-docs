---
translation_locale: hy
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Դոմեններ {#domains}

[`iroha` · `iroha3d` · `kagami`](/hy/reference/binaries.md)

Դոմենները `World`-ում գրանցված՝ սեփական անուն ունեցող անվանատարածքներ են։ Դոմենի լրիվ անունը ներառում է դրա մայր տվյալների տարածքը, ուստի կանոնիկ նույնացուցիչն է՝

```text
domain.dataspace
```

Օրինակ՝ `payments.universal`-ը նշանակում է `universal` տվյալների տարածքում գտնվող `payments` տիրույթը։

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

## Կառուցվածք {#structure}

Գրանցված `Domain`-ը պարունակում է՝

- `id`՝ տվյալների տարածքով ամբողջությամբ որոշված `DomainId`
- `logo`՝ դոմենի պատկերանշանի ոչ պարտադիր `SoraFS` URI
- `metadata`՝ կամայական բանալի-արժեք մետատվյալներ
- `owned_by`՝ դոմենին տիրապետող հաշիվը, սովորաբար այն հաշիվը, որը գրանցել է դոմենը

Դոմենը ստեղծելու համար օգտագործվող սկզբնական բովանդակությունը `NewDomain`-ն է։ Այն պարունակում է `id`-ն, ոչ պարտադիր `logo`-ն և սկզբնական `metadata`-ն։ Կատարման միջավայրը `owned_by`-ը լրացնում է լիազորող հաշվից։ Սովորական կլիենտներն այս բովանդակությունն ուղղակիորեն չեն ուղարկում։

## Գրանցում {#registration}

Դոմենների սովորական ստեղծումն օգտագործում է այլանունների դեկլարատիվ կարգավորման ընթացքը։ Դրա շնորհիվ SNS վարձակալությունը, սեփականատիրոջ հնարավորությունները, գնահատման պահապան արժեքը և դոմենի տողը պահվում են մեկ ատոմար `EnsureAlias` գործարքում։ `Register::Domain`-ն աշխատում է միայն գենեզիսի բլոկում, իսկ `ledger domain` հրամանը `register` ենթահրաման չունի։

SDK-ով կամ սկզբնական միացման ծառայությամբ ստեղծեք գաղտնի տվյալներ չպարունակող `AliasSetupPlanRequestV1` մտադրություն, ապա թող CLI-ն այն պլանավորի ընթացիկ վիճակի հիման վրա և ուղարկի հենց այդ պլանը՝

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

Մտադրությունը նույնականացնում է `payments.universal`-ը, դրա թվային տվյալների տարածքը, կանոնիկ I105 սեփականատիրոջը, վարձակալության ձեռքբերման ժամկետը և քաղաքականության/վճարման գնահատման ընթացիկ պահապան արժեքը։ Պլանավորողի վերջնակետը `POST /v1/aliases/setup/plan`-ն է. դրա վերադարձրած պլանը կապված է ցանցին, լիազորող հաշվին, վիճակին և վերջնաժամկետին։ Դոմենի հեռացումը շարունակում է օգտագործել [`Unregister`](/hy/blockchain/instructions.md#un-register)։

Դոմենի սեփականատերը կարող է հեռացնել դոմենը, փոխանցել այն մեկ այլ հաշվի և դրանում գրանցել ակտիվների սահմանումներ և NFT-ներ։ Այլ հաշիվներին անհրաժեշտ է [թույլտվության թոքեն](/hy/reference/permissions.md), օրինակ՝ `CanUnregisterDomain`։ Դոմենի մետատվյալները [`SetKeyValue`-ով և `RemoveKeyValue`-ով](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue) կարող է թարմացնել սեփականատերը կամ `CanModifyDomainMetadata` ունեցող հաշիվը։

## Փորձարկում Taira-ում {#try-it-on-taira}

Ցուցադրեք Taira փորձարկման հանրային ցանցում ներկայումս տեսանելի դոմենների ցանկը՝

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Հանրային գոտիների կատալոգը համապատասխանեցրեք տվյալների տարածքների այլանուններին՝

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Առաջին հրամանն օգտագործեք, երբ հավելվածը պետք է ստուգի տիրույթի գոյությունը։ Գոտիների կատալոգով ուսումնասիրեք տվյալների տարածքին կապված գոտիները, ներառյալ յուրաքանչյուրի հանրային կամ սահմանափակ տեսանելիությունը և հիմնական գոտու նկատմամբ համաժամացման վիճակը։

Դոմենի կարգավորումը միջնորդավճար պահանջող գրառման գործողություն է։ Նախքան այն Taira-ում փորձելը ստորագրողի հաշիվը ֆինանսավորեք ֆոսեթի միջոցով, ինչպես նկարագրված է [Փորձարկման XOR-ի ստացում Taira-ում](/hy/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) էջում՝

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Փորձարկման ցանցում կրկնվող գործարկումների համար մտադրությունը կազմեք դոմենի եզակի անունով և օգտագործեք Taira-ի ընթացիկ քաղաքականությունն ու միջնորդավճարի ակտիվի գնահատման պահապան արժեքը։ Տեղային ցանցի կամ Minamoto-ի համար ստեղծված պլանը կրկին մի օգտագործեք։

## Կապը մյուս օբյեկտների հետ {#relationship-to-other-entities}

Դոմենները խմբավորում են մատյանի օբյեկտները և անվանատարածք են տրամադրում դոմենին պատկանող տվյալների համար։ Ակտիվի սահմանումը կարող է պատկանել դոմենի, NFT և RWA նույնացուցիչները պարունակում են դոմեն, իսկ հարցումները կարող են թվարկել դոմենները կամ գտնել դոմենին պատկանող օբյեկտներ։ Հաշիվների նույնացուցիչները դոմեն չեն պարունակում, սակայն հաշիվները կարող են տիրապետել դոմենների և պահել ակտիվներ, որոնց սահմանումները գտնվում են դոմեններում։

Տե՛ս նաև՝

- [World օբյեկտը](/hy/blockchain/world.md)
- [Ակտիվներ](/hy/blockchain/assets.md)
- [Մետատվյալներ](/hy/blockchain/metadata.md)
- [Անվանման կանոններ](/hy/reference/naming.md)
