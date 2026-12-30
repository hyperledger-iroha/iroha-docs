---
translation_locale: hy
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# Iroha-ի հատուկ հրահանգներ {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/hy/reference/binaries.md)

Երբ խոսում էինք այն մասին, թե [ինչպես է աշխատում Iroha-ն](/hy/blockchain/iroha-explained), ասացինք, որ Iroha-ի հատուկ հրահանգները (ISI-ներ) փոխում են գլոբալ վիճակը։ Խելացի պայմանագրերն այն փոխում են նույն հրահանգներով։ Եթե կարդացել եք այս ձեռնարկի՝ առանձին լեզուներին նվիրված ուղեցույցները, ապա արդեն տեսել եք մի քանի հրահանգ՝ `Register<Account>` և `Mint<Quantity, Asset>`։

Այս էջը բացատրում է այն հրահանգները, որոնք օգտագործում են հավելվածների մեծ մասը։ [Հրահանգների տեղեկատուն](/hy/reference/instructions.md) թվարկում է բոլոր հրահանգները և նշում, թե դրանցից որոնք է ցանցն ընդունում լռելյայն։

| Հրահանգ | Նկարագրություն |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Գրանցում և գրանցման չեղարկում](#un-register) | ID տալ բլոկչեյնի նոր օբյեկտին։ |
| [Mint/Burn](#mint-burn) | Թողարկել/ոչնչացնել թվային ակտիվներ կամ տրիգերի կրկնություններ։ |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Թարմացնել բլոկչեյնի օբյեկտների մետատվյալները։ |
| [SetParameter](#setparameter) | Սահմանել ամբողջ շղթայի պարամետր։ |
| [Grant/Revoke](#grant-revoke) | Տալ կամ հեռացնել թույլտվություններ և դերեր։ |
| [Transfer](#transfer) | Փոխանցել սեփականությունը կամ ակտիվի արժեքը։ |
| [Ներկառուցված էսքրոու և ակտիվների արգելափակումներ](#native-escrow-and-asset-locks) | Արգելափակել թվային ակտիվներն արձանագրության պահառության մեջ։ |
| [Ֆինանսական հրահանգներ](#financial-instructions) | Առևտրային գործարքների վերջնահաշվարկ, պարտատոմսերի և ռեպոների սպասարկում, սահմանաչափերի սահմանում։ |
| [Ատոմար գաղտնի վերջնահաշվարկ](#atomic-private-settlement) | Կառավարել կոնֆիդենցիալ պուլերն ու ատոմար փաթեթները։ |
| [ExecuteTrigger](#executetrigger) | Գործարկել տրիգերներ։ |
| [Log/Custom/Upgrade](#other-instructions) | Կատարման միջավայրի վարքագծի գրանցում լոգում, ընդլայնում կամ թարմացում։ |

Սկսենք Iroha-ի հատուկ հրահանգների ամփոփումից՝ որ օբյեկտների համար կարելի է կանչել յուրաքանչյուր հրահանգը և ինչ հրահանգներ են հասանելի յուրաքանչյուր օբյեկտի համար։

## Ամփոփում {#summary}

Յուրաքանչյուր հրահանգի համար կա այն օբյեկտների ցանկը, որոնց վրա այն կարելի է կիրառել։ Օրինակ՝ փոխանցման տարբերակներն ընդգրկում են մատյանի՝ սեփականատեր ունեցող օբյեկտները և թվային ակտիվները, իսկ թողարկումը՝ թվային ակտիվները և տրիգերների կրկնությունները։

Որոշ հրահանգների համար պետք է նշել նպատակակետ։ Օրինակ՝ ակտիվներ փոխանցելիս միշտ պետք է նշեք, թե որ հաշվին եք դրանք փոխանցում։ Մինչդեռ որևէ բան գրանցելիս ձեզ անհրաժեշտ է միայն այն օբյեկտը, որն ուզում եք գրանցել։

| Հրահանգ | Օբյեկտներ | Նպատակակետ |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | դոմենների, տվյալների տարածքների այլանունների և հաշիվների այլանունների սովորական կարգավորում | |
| [Գրանցում և գրանցման չեղարկում](#un-register) | հաշիվներ, ակտիվների սահմանումներ, NFT-ներ, դերեր, տրիգերներ, հանգույցներ. դոմենների հեռացում | |
| [Mint/Burn](#mint-burn) | թվային ակտիվներ, տրիգերների կրկնություններ | հաշիվներ կամ տրիգերներ |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | [մետատվյալներ](./metadata.md) ունեցող օբյեկտներ՝ դոմեններ, հաշիվներ, ակտիվների սահմանումներ, NFT-ներ, RWA-ներ, տրիգերներ | |
| [SetParameter](#setparameter) | շղթայի պարամետրեր | |
| [Grant/Revoke](#grant-revoke) | [դերեր, թույլտվության թոքեններ](/hy/blockchain/permissions.md) | հաշիվներ կամ դերեր |
| [Transfer](#transfer) | դոմեններ, ակտիվների սահմանումներ, թվային ակտիվներ, NFT-ներ | հաշիվներ |
| [Ներկառուցված էսքրոու և ակտիվների արգելափակումներ](#native-escrow-and-asset-locks) | թվային ակտիվների էսքրոուներ, ակտիվների արգելափակումներ, պայմանական էսքրոուներ | գնորդներ, նպատակակետեր կամ վեճի լուծման բաշխումներ |
| [Ֆինանսական հրահանգներ](#financial-instructions) | վերջնահաշվարկի մասեր, պարտատոմսեր, ռեպո համաձայնագրեր, ակտիվների փոխանցման վերահսկում | հաշիվներ |
| [Ատոմար գաղտնի վերջնահաշվարկ](#atomic-private-settlement) | երթուղիով սահմանափակված կոնֆիդենցիալ պուլեր, քաղաքականությունների փոխարինումներ, վերջնականացված փաթեթներ և ընդհատման նշիչներ | |
| [ExecuteTrigger](#executetrigger) | տրիգերներ | |
| [Log/Custom/Upgrade](#other-instructions) | լոգեր, կատարիչին հատուկ բովանդակություն, կատարիչի թարմացումներ | |

ISI-ներին կարելի է նայել նաև այլ կերպ՝ ըստ մատյանի այն օբյեկտի, որին դրանք վերաբերում են՝

| Թիրախ | Հրահանգներ |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Հաշիվ | հաշիվների գրանցում/գրանցումից հանում, ակտիվների ստացում, հաշվի մետատվյալների թարմացում, թույլտվությունների և դերերի տրամադրում/հետկանչ |
| Դոմեն | դոմենի կարգավորման ապահովում, դոմենների գրանցումից հանում, դոմենի սեփականության փոխանցում, դոմենի մետատվյալների թարմացում |
| Ակտիվի սահմանում | սահմանումների գրանցում/գրանցումից հանում, սեփականության փոխանցում, մետատվյալների թարմացում |
| Ակտիվ | թվային քանակի թողարկում/ոչնչացում, թվային քանակի փոխանցում |
| Էսքրոու | ներկառուցված պահառության գրառումների բացում, ընդունում, վճարումն ուղարկված նշելը, ապաարգելափակում, չեղարկում, վիճարկում, լուծում, հավաստում, մասնակի ելքագրում կամ ժամկետի լրացում |
| NFT | NFT-ների գրանցում/գրանցումից հանում, սեփականության փոխանցում, մետատվյալների թարմացում |
| RWA | լոտերի գրանցում, քանակի փոխանցում, պահում/ազատում, սառեցում/ապասառեցում, մարում, միավորում, մետատվյալների և կառավարման կարգավորումների թարմացում |
| Տրիգեր | գրանցում/գրանցումից հանում, տրիգերի կրկնությունների թողարկում/ոչնչացում, տրիգերի գործարկում, տրիգերի մետատվյալների թարմացում |
| World | հանգույցների և դերերի գրանցում/գրանցումից հանում, պարամետրերի սահմանում, կատարիչի թարմացում |

## CLI-ի օրինակներ {#cli-examples}

Այս էջի օրինակներն օգտագործում են `iroha` երկուական ֆայլը և [տեղային ցանցի](/hy/get-started/launch-iroha.md) կլիենտի կազմաձևումը՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Գործարք ուղարկող յուրաքանչյուր հրամանի անհրաժեշտ է `--fee-payer`։ `authority` արժեքը նշանակում է, որ միջնորդավճարը վճարում է ստորագրող հաշիվը։ Ստորև բերված տեղապահները փոխարինեք ձեր ցանցի արժեքներով՝

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Օրինակները Taira փորձարկման հանրային ցանցում գործարկելու համար օգտագործեք Taira-ի կլիենտի կազմաձևում և նախ ստացեք փորձարկման XOR։ Տե՛ս [Փորձարկման XOR-ի ստացում Taira-ում](/hy/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)։

## EnsureAlias {#ensurealias}

`EnsureAlias`-ը ստեղծում է դոմեններ և դրանց Sora Name Service (SNS) վարձակալությունները։ Այն դեկլարատիվ եղանակով կապում է ճշգրիտ տվյալների տարածքը, սեփականատիրոջը, վարձակալության ժամկետը և գնահատման պահապան արժեքը, ապա ատոմար ստեղծում կամ վերականգնում է ամբողջ պահանջվող վիճակը։ Օգտագործեք նույնականացում պահանջող `POST /v1/aliases/setup/plan` վերջնակետը կամ CLI-ի համապատասխան գործընթացը՝

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

Մտադրությունն ու պլանը գաղտնի տվյալներ չեն պարունակում, սակայն կիրառման քայլը կազմաձևված հաշվով ստորագրում և ուղարկում է սովորական գործարք։ Պլանը կապված է իր ցանցին, լիազորող հաշվին, ընթացիկ վիճակի խարսխին և վերջնաժամկետին. երբեք մի օգտագործեք այն այլ ցանցում։

## Գրանցում և գրանցման չեղարկում {#un-register}

Գրանցումը և գրանցումից հանումն այն հրահանգներն են, որոնք օգտագործվում են բլոկչեյնի նոր օբյեկտին ID տալու համար։

Այն ամենը, ինչ կարելի է գրանցել, և՛ `Registrable` է, և՛ `Identifiable`, բայց ոչ ամեն `Identifiable` օբյեկտ է նաև `Registrable`։ Օբյեկտների մեծ մասը գրանցվում է ուղղակիորեն, բայց որոշ դեպքերում բլոկչեյնում դրանց ներկայացումը զգալիորեն ավելի շատ տվյալներ է պարունակում։ Անվտանգության և արտադրողականության նկատառումներով տվյալների այդպիսի կառուցվածքների համար օգտագործում ենք կառուցիչներ (օրինակ՝ `NewAccount`), իսկ հանգույցի գրանցման համար կա տիրապետման ապացույցով հատուկ հրահանգ։ Որպես կանոն, այն ամենը, ինչ կարելի է գրանցել, կարելի է նաև հանել գրանցումից, բայց սա խիստ կանոն չէ։

Կարող եք գրանցել հաշիվներ, ակտիվների սահմանումներ, NFT-ներ, հանգույցներ, դերեր և տրիգերներ։ Դոմենի կարգավորումն օգտագործում է `EnsureAlias`-ը. `Register::Domain` հում բովանդակությունը վերապահված է գենեզիսին/սկզբնական գործարկմանը։ Հանգույցի գրանցումն օգտագործում է `RegisterPeerWithPop`-ը, որը պարունակում է հանգույցի բանալու տիրապետման ապացույցը։ Օբյեկտների անունների սահմանափակումների մասին տե՛ս մեր [անվանման կանոնները](/hy/reference/naming.md)։

RWA լոտերը ստեղծվում են հատուկ `RegisterRwa` հրահանգով։ `UnregisterRwa` հրահանգ չկա. ներկայացված քանակությունը շրջանառությունից հանելու համար օգտագործեք `RedeemRwa`։ Լռելյայն կատարիչը մերժում է RWA հրահանգները, ուստի ցանցը պետք է տեղադրի դրանք ընդունող կատարիչ։ Տե՛ս [Իրական աշխարհի ակտիվներ](/hy/blockchain/rwas.md)։

::: info

Ցանկացած գրանցված հաշիվ կարող է գրանցել մեկ այլ հաշիվ։ Iroha-ն կարող է նաև հաշիվ ստեղծել, երբ այն առաջին անգամ ակտիվ է ստանում։ Ցանցի՝ հաշիվների ընդունման քաղաքականությունը որոշում է, թե արդյոք դա արվում է, քանի հաշիվ կարող է ստեղծել մեկ գործարքը և ինչ միջնորդավճար է կիրառվում։ Տե՛ս [Հաշիվներ](/hy/blockchain/accounts.md)։

:::

::: info

Սկզբնական վստահելի հանգույցների կազմում չընդգրկված հանգույց ավելացնելու համար գրանցեք այն։

:::

Բլոկչեյնի օբյեկտներ գրանցելու համար օգտագործեք համապատասխան լեզվի ուղեցույցը՝

| Լեզու | Ուղեցույց |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | Դոմենները կարգավորելու և հաշիվներ ու ակտիվներ գրանցելու համար օգտագործեք [Iroha CLI](/hy/get-started/operate-iroha-via-cli.md)-ն։ |
| Rust | Օգտագործեք [Rust-ի ձեռնարկը](/hy/guide/tutorials/rust.md)։ |
| Kotlin/Java | Օգտագործեք [Kotlin/Java-ի ձեռնարկը](/hy/guide/tutorials/kotlin-java.md)։ |
| Python | Օգտագործեք [Python-ի ձեռնարկը](/hy/guide/tutorials/python.md)։ |
| JavaScript/TypeScript | Օգտագործեք [JavaScript/TypeScript-ի ձեռնարկը](/hy/guide/tutorials/javascript.md)։ |

Պլանավորեք և կիրառեք դոմենի սովորական կարգավորումը, ապա դոմենը հանեք գրանցումից, երբ այն այլևս պետք չէ՝

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Գրանցեք հաշիվներ և հանեք դրանք գրանցումից։ `BOB`-ին գրանցումից հանելու համար ստորագրողին անհրաժեշտ է այդ հաշվի `CanUnregisterAccount` թույլտվությունը, որը կարող է տրամադրել `BOB`-ը. տե՛ս [Գրանցում և թույլտվություններ](/hy/blockchain/accounts.md#registration-and-permissions)՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Գրանցեք ակտիվների սահմանումներ և հանեք դրանք գրանցումից։ Դոմենում սահմանում կարող է գրանցել միայն դրա սեփականատերը՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

Գրանցեք NFT-ներ և հանեք դրանք գրանցումից։ NFT-ի գրանցումը դրա բովանդակության JSON-ը կարդում է ստանդարտ մուտքից՝

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Գրանցեք դերեր և հանեք դրանք գրանցումից՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Գրանցեք տրիգերներ և հանեք դրանք գրանցումից։ Տրիգերի գրանցման համար անհրաժեշտ է կա՛մ կոմպիլացված IVM բայթկոդ, կա՛մ հրահանգների սերիականացված ցանկ։ Այս օրինակը CLI-ով կազմում է `Log` հրահանգ և այն անմիջապես փոխանցում տրիգերի գրանցմանը։ Տրիգերը գործարկվում է ամեն ժամ, ընդհանուր 24 անգամ՝

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Գրանցեք հանգույցներ և հանեք դրանք գրանցումից։ Ստորագրողին անհրաժեշտ է `CanManagePeers`, որը կարող է տրամադրել միայն գենեզիսը. գեներացված տեղային ցանցը չի ներառում այն։ Եթե BLS բանալին և PoP-ը դեռ չունեք, գեներացրեք դրանք `kagami`-ով՝

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Թողարկում/ոչնչացում {#mint-burn}

Թողարկումը և ոչնչացումը կարող են վերաբերել թվային ակտիվներին և կրկնությունների սահմանափակ քանակ ունեցող տրիգերներին։ Ակտիվի սահմանումը որոշում է, թե քանի անգամ կարող է թողարկվել դրա ակտիվը՝ առանց սահմանափակման, մեկ անգամ, ֆիքսված քանակով կամ ոչ մի անգամ։

Ակտիվի սահմանման սեփականատերը կարող է թողարկել ցանկացած հաշվի համար, ինչպես նաև [թողարկման թույլտվություն](/hy/reference/permissions.md) ունեցող հաշիվը։ Ոչնչացնել կարող են մնացորդն ունեցող հաշիվը, սահմանման սեփականատերը կամ ոչնչացման թույլտվություն ունեցող հաշիվը։ Ակտիվների քանակները բացասական չեն լինում, ուստի երբեք չեք կարող ունենալ ակտիվի `$-1.0` կամ ոչնչացնել բացասական քանակ և դրանով թողարկում ստանալ։

Բլոկչեյնի ակտիվներ թողարկելու համար օգտագործեք համապատասխան լեզվի ուղեցույցը՝

- [CLI](/hy/get-started/operate-iroha-via-cli.md)
- [Rust](/hy/guide/tutorials/rust.md)
- [Kotlin/Java](/hy/guide/tutorials/kotlin-java.md)
- [Python](/hy/guide/tutorials/python.md)
- [JavaScript/TypeScript](/hy/guide/tutorials/javascript.md)

Ակտիվների ոչնչացման օրինակներ՝

- [CLI](/hy/get-started/operate-iroha-via-cli.md)
- [Rust](/hy/guide/tutorials/rust.md)

Թողարկեք և ոչնչացրեք թվային ակտիվներ՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Թողարկեք և ոչնչացրեք տրիգերի կրկնություններ՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Փոխանցում {#transfer}

Փոխանցումները սեփականությունը կամ արժեքը տեղափոխում են հաշիվների միջև։ Փոխանցման ընդհանուր տարբերակներն ընդգրկում են դոմենները, ակտիվների սահմանումները, թվային ակտիվները և NFT-ները։ RWA-ի քանակի տեղափոխման համար օգտագործվում են `TransferRwa` և `ForceTransferRwa` հատուկ հրահանգները, որոնք նկարագրված են [Իրական աշխարհի ակտիվներ](/hy/blockchain/rwas.md) էջում։

Հաշիվը կարող է փոխանցել իր սեփական մնացորդները։ Այլ հաշվի մնացորդը տեղափոխելու համար նրան անհրաժեշտ է [փոխանցման թույլտվություն](/hy/reference/permissions.md)։ Ակտիվների փոխանցման օրինակները տե՛ս [CLI](/hy/get-started/operate-iroha-via-cli.md) կամ [Rust](/hy/guide/tutorials/rust.md) էջերում։

Փոխանցեք թվային ակտիվներ՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Փոխանցեք դոմենի, ակտիվի սահմանման և NFT-ի սեփականությունը՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Ներկառուցված էսքրոու և ակտիվների արգելափակումներ {#native-escrow-and-asset-locks}

Ներկառուցված էսքրոուի հրահանգները թվային ակտիվներն արգելափակում են արձանագրության՝ մատյանի կողմից կառավարվող պահառության մեջ։ Դրանք օգտագործվում են առևտրային հարթակների տիպի վերջնահաշվարկի, ակտիվների ընդհանուր արգելափակումների և պայմանական վճարումների համար։

Առևտրային հարթակների էսքրոուն օգտագործում է `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` և `ResolveEscrowDispute` հրահանգները։ Ակտիվների ընդհանուր արգելափակումներն օգտագործում են `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` և `ExpireAssetLock`։ Պայմանական էսքրոուն օգտագործում է `OpenConditionalEscrow`, `AttestEscrowCondition` և `ExpireConditionalEscrow`։

CLI-ն այս ISI-ների համար տիպավորված հրամաններ չունի։ Օգտագործեք SDK-ի տիպավորված կառուցիչներ կամ սերիականացված հրահանգներ, իսկ կենսացիկլի մանրամասների, թույլտվությունների, հարցումների, իրադարձությունների և Rust-ի օրինակների համար տե՛ս [Ակտիվների ներկառուցված էսքրոու](/hy/blockchain/escrow.md)։

## Ֆինանսական հրահանգներ {#financial-instructions}

Iroha-ն ունի ներկառուցված հրահանգներ տարածված ֆինանսական գործընթացների համար՝

- `DvpIsi`-ն, `PvpIsi`-ն և `SettleAtomic`-ը մեկ քայլով փոխանակում են մի քանի մնացորդ. տեղափոխվում են կա՛մ բոլոր մասերը, կա՛մ ոչ մեկը։
- `RepoIsi`-ն և դրան ուղեկցող հրահանգները բացում, ստուգում և փակում են ռեպո համաձայնագրեր։
- `RegisterBond`-ը և դրան ուղեկցող հրահանգները թողարկում են պարտատոմս և վճարում դրա արժեկտրոններն ու մարման գումարը։
- `SetAssetTransferAvailability`-ը, `SetAssetTransferControl`-ը և `SetAssetHoldingLimit`-ը թույլ են տալիս ակտիվի թողարկողին դադարեցնել հաշվի փոխանցումները, սահմանափակել դրա ելքային գումարը մեկ օրվա, շաբաթվա կամ ամսվա համար կամ սահմանափակել դրա մնացորդը։

Դրանցից յուրաքանչյուրի կենսացիկլի և լիազորման համար տե՛ս [Ֆինանսական գործիքներ](/hy/blockchain/financial-instruments.md)։

## Ատոմար գաղտնի վերջնահաշվարկ {#atomic-private-settlement}

Կառավարվող ատոմար գաղտնի վերջնահաշվարկի հրահանգների ընտանիքն առանձին է թափանցիկ Native AMX-ից։ `ActivatePrivateSettlementPoolV1`-ը կառավարման՝ գաղտնի տվյալներից մաքրված պրոյեկցիայից և սկզբնաղբյուրի կանոնիկ կրիպտոգրաֆիկ հանձնառություններից ստեղծում է մեկ երթուղով սահմանափակված կոնֆիդենցիալ պուլ։ `RegisterAtomicPrivateSettlementPrepareV1`-ը արգելափակում է նախապատրաստված փաթեթի օգտագործած վիճակը, նախքան կոմիտեները կքվեարկեն այն ամրագրելու համար։ `FinalizeAtomicPrivateSettlementV1`-ը ատոմար կիրառում է կոմիտեների հավաստագրած մեկ ամբողջական փաթեթ, մինչդեռ `AbortAtomicPrivateSettlementV1`-ը հրապարակում է միայն հովանավորի լիազորած՝ ավարտի հանրային նշիչը։

`RotatePrivateSettlementPoolPolicyV1`-ը հասանելի է միայն գաղտնիության կառավարմանը։ Այն պահանջում է կառավարման ճշգրիտ ընթացիկ դայջեստը, պահպանում է երթուղին, պուլը, ակտիվի կապման հանձնառությունը, վիճակի ճակատը, կրկնումից պաշտպանող հավաքածուները և վերջնականացված անդորրագրերը, հանրային վերանայման համարն ավելացնում է մեկով և օգտագործում է աուդիտորի բանալիների ավելի նոր էպոխա։ Փոխարինումն ակտիվանում է բլոկում իր ընդգրկման բարձրության վրա և չի կարող նույն բարձրության վրա լինել նույն երթուղու/պուլի անդորրագրի հետ։ Հանրային վերանայումների շարքի շնորհիվ փոխարինումից առաջ վերջնականացված անդորրագրերը վավեր են մնում վերագործարկումից հետո, իսկ այդպիսի անդորրագրի ճշգրիտ կրկնումը մերժվում է առանց վիճակը փոխելու։ Փոխարինումը մերժվում է, քանի դեռ պուլում գրանցված է նախապատրաստված փաթեթ։ Օպերատորները պետք է պահպանեն վերծանման հին բանալիները պահված կապսուլների համար կամ, նախքան դրանք ոչնչացնելը, կառավարմամբ հաստատեն և փորձարկեն կապսուլների վերագաղտնագրումը։

Այս ուղին ոչինչ չի անում, քանի դեռ կառավարումը յուրաքանչյուր տվյալների տարածքում չի ակտիվացրել վերջնահաշվարկի պուլ, և որակավորված չէ արտադրական կիրառման համար։ Կազմաձևման, լիազորությունների, աուդիտի, վերականգնման և թողարկման պահանջները տե՛ս [Տվյալների տարածքների միջև ատոմար գաղտնի վերջնահաշվարկի կատարում](/hy/get-started/atomic-private-settlement) էջում։

## Տրամադրում/հետկանչ {#grant-revoke}

Տրամադրման և հետկանչի հրահանգներն օգտագործվում են հաշիվների [թույլտվությունների և դերերի](permissions.md) համար։

`Grant`-ը հաշվին տալիս է կա՛մ մեկ թույլտվություն, կա՛մ թույլտվությունների խումբ («դեր»)։ Տրամադրումն ուժի մեջ է, մինչև այն վերացվի `Revoke` հրահանգով կամ մինչև թույլտվության մեջ նշված օբյեկտը հանվի գրանցումից։ Թույլտվությունները տրամադրեք զգուշությամբ։

Հաշվին դեր տրամադրեք և հետ կանչեք այն՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Տրամադրեք և հետ կանչեք թույլտվության թոքեններ։ Թույլտվությունների հրամանները թույլտվության օբյեկտը կարդում են ստանդարտ մուտքից՝

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Դերին թույլտվություններ տրամադրեք և հետ կանչեք դրանք՝

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Այս հրահանգները թարմացնում են օբյեկտի [մետատվյալները](/hy/blockchain/metadata.md)։ Մետատվյալների գրառում ավելացնելու կամ փոխարինելու համար օգտագործեք `SetKeyValue`-ն, իսկ ջնջելու համար՝ `RemoveKeyValue`-ն։

Մետատվյալների `set` հրամանները JSON արժեքը կարդում են ստանդարտ մուտքից՝

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

Նույն սխեման հասանելի է հաշիվների, ակտիվների սահմանումների, NFT-ների, RWA-ների և տրիգերների համար՝

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter`-ը փոխում է ամբողջ շղթայի պարամետրերը, որոնք տրամադրում են տվյալների ակտիվ մոդելը և կատարիչը։

Պարամետրը սահմանեք՝ ստանդարտ մուտքով փոխանցելով մեկ պարամետրի JSON օբյեկտ։ Օբյեկտում նշվում են պարամետրերի խումբը և դրա մեկ պարամետրը։ Այս օրինակը բլոկը սահմանափակում է 512 գործարքով՝

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Այս հրահանգն օգտագործվում է [տրիգերները](./triggers.md) գործարկելու համար։

Այս եղանակով կարելի է կատարել միայն կանչով գործարկվող տրիգեր, որն ունի `ExecuteTrigger` ֆիլտր։ Որպես արգումենտներ կարող եք փոխանցել JSON օբյեկտ՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Այլ հրահանգներ {#other-instructions}

Iroha-ն նաև տրամադրում է ավելի ցածր մակարդակի հրահանգներ կատարման միջավայրի և կատարիչի ինտեգրման համար՝

- `Log`՝ կատարման ընթացքում լոգում գրառում է ավելացնում
- `CustomInstruction`՝ փոխադրում է կատարիչին հատուկ JSON բովանդակություն։ Լռելյայն կատարիչն ընդունում է միայն բազմաստորագրային իր սեփական բովանդակությունը։
- `Upgrade`՝ տեղադրում է IVM բայթկոդի կոմպիլացված [կատարիչ](/hy/blockchain/permissions.md#runtime-validators)։ Հաշվին անհրաժեշտ է `CanUpgradeExecutor`։

Ուղարկեք `Log` հրահանգ ping օժանդակ հրամանով՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Ձեր տեղադրած կատարիչի համար հատուկ հրահանգն ուղարկեք որպես սերիականացված `InstructionBox`։ Բովանդակության կառուցվածքը հատուկ է կատարիչին, ուստի հրահանգը գեներացրեք համապատասխան SDK-ով կամ կատարիչի գործիքներով՝

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Կատարիչը թարմացրեք կոմպիլացված IVM բայթկոդի ֆայլից՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
