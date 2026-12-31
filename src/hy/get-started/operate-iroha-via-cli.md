---
translation_locale: hy
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha 3-ի կառավարում CLI-ով {#operate-iroha-3-via-cli}

`iroha` երկուական ֆայլը Iroha 3-ի հրամանի տողի կլիենտն է։ Օգտագործեք այն մատյանի վիճակի հարցումների, գործարքներ ուղարկելու և օպերատորի վերջնակետերը զննելու համար։

## 1. Նախապայմաններ {#_1-prerequisites}

Նախ գործարկեք տեղային ցանց՝

- [Iroha 3-ի գործարկում](./launch-iroha.md)

Ստորև բերված օրինակները ենթադրում են, որ `iroha`-ն ձեր `PATH`-ում է, և օգտագործում են կլիենտի գեներացված կազմաձևումը [Iroha 3-ի գործարկում](./launch-iroha.md) էջում ստեղծված տեղային ցանցից՝

```bash
./localnet/client.toml
```

## 2. CLI-ի հիմնական կարգավորում {#_2-basic-cli-setup}

Ցույց տվեք վերին մակարդակի օգնությունը՝

```bash
iroha --help
```

Յուրաքանչյուր խումբ և հրաման ունի իր օգնության տեքստը, օրինակ՝ `iroha ledger asset --help`։ CLI-ն բաժանված է վերին մակարդակի հրամանների հետևյալ խմբերի՝

| Խումբ | Ինչի համար է |
| --- | --- |
| `account` | հաշիվներ, դրանց մետատվյալները, դերերը, թույլտվությունները և պատմությունը |
| `ledger` | դոմեններ, ակտիվներ, NFT-ներ, դերեր, պարամետրեր, բազմաստորագրային հաշիվներ, բլոկներ և իրադարձություններ |
| `tx` | գործարքների կարգավիճակ, խմբաքանակներ և գործարքների օժանդակ հրամաններ |
| `explorer` | էքսփլորերի հոսքեր՝ ֆիլտրերով և էջավորմամբ |
| `trigger` | տրիգերների գրանցում, զննում և գործարկում |
| `contract` | պայմանագրերի կոդ, այլանուններ, կանչեր, view ֆունկցիաներ և տեղային վրիպազերծում |
| `app` | հավելվածների API-ի օժանդակ հրամաններ, օրինակ՝ այլանունների կարգավորում և կառավարում |
| `dataspace` | տվյալների տարածքի սահմանման պլանավորում, կիրառում և ստուգում |
| `ops` | օպերատորի ախտորոշում |
| `taira` | Taira փորձարկման ցանցը՝ ախտորոշում, ֆոսեթ և սկզբնական միացում |
| `tools` | հասցեների փոխակերպում, բանալիների օժանդակ հրամաններ և մշակողի այլ ուտիլիտներ |
| `offline`, `soracloud`, `sccp` | անցանց կոդավորիչներ և հաշվետվություններ, SoraCloud հավելվածային ծառայություններ, ինչպես նաև SORA-ի միջշղթայական փոխանցումներ և ապացույցներ |

Գլոբալ ընտրանքները գրվում են խմբի անունից առաջ՝

| Ընտրանք | Ազդեցություն |
| --- | --- |
| `--config <PATH>` | ընտրում է կլիենտի կազմաձևման ֆայլը |
| `--fee-payer authority` | գործարքի միջնորդավճարը վճարում է ստորագրող հաշիվը. յուրաքանչյուր ուղարկվող գործարքի համար պետք է բացահայտ նշվի միջնորդավճար վճարողը |
| `--output-format text` կամ `json` | ընտրում է ելքի ձևաչափը. լռելյայն տերմինալում տեքստ է, իսկ ելքը մեկ այլ ծրագրի փոխանցելիս՝ JSON |
| `--machine` | խիստ ավտոմատացման ռեժիմ՝ JSON ելք և առանց կազմաձևման պահուստային տարբերակի |

Որպեսզի դրա փոխարեն վճարի հովանավորը, օգտագործեք `--fee-payer sponsor`՝ հովանավորի `--fee-program`-ի և `--fee-program-revision`-ի հետ։

## 3. Ծանոթացում Taira հանրային փորձարկման ցանցին {#_3-try-the-public-taira-testnet}

Նախքան տեղային հանգույց գործարկելը կամ ստորագրող ստեղծելը կարող եք փորձել Taira-ի՝ միայն ընթերցում կատարող ստուգումները։ Այս հրամաններն օգտագործում են Torii-ի հանրային JSON երթուղիները և փորձարկման XOR չեն ծախսում։

Ստուգեք Taira-ի կարգավիճակը՝

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Թվարկեք այն տիրույթները, որոնք տեսանելի են չնույնականացված ընթերցողին.

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Ցուցադրեք ակտիվների մի քանի սահմանում և դրանց ընթացիկ ծավալը՝

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Եթե ունեք `iroha` երկուական ֆայլի ներկայիս տարբերակը, գործարկեք Taira-ի ախտորոշման օժանդակ հրամանը՝

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml`-ը ստեղծեք միայն այն ժամանակ, երբ պատրաստ լինեք փորձարկել ստորագրվող հրամանները։ Կազմաձևման ֆայլի համար տե՛ս [Միացում SORA Nexus-ի տվյալների տարածքներին](/hy/get-started/sora-nexus-dataspaces.md), իսկ ֆոսեթի համար՝ [Փորձարկման XOR-ի ստացում Taira-ում](/hy/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)։ Գրառման հրամաններ Taira-ում մի գործարկեք, քանի դեռ ֆոսեթը չի ֆինանսավորել հաշիվը։

Երբ մնացորդը երևա, ուղարկեք փոքր գործարք՝

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Մատյանի հիմնական հրամաններ {#_4-basic-ledger-commands}

Ցուցադրեք բոլոր դոմենների ցանկը՝

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Ցանկ վերադարձնող հրամաններն ունեն ընդհանուր ընտրանքներ՝ `--filter`, `--sort`, `--select`, `--limit` և `--cursor`։ Օրինակ՝ ցուցադրեք ակտիվների սահմանումները միայն երկու դաշտով՝

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Կարդացեք կլիենտային հաշվի XOR մնացորդը՝

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Ուղարկեք ping պարզ գործարք՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Գործարք ուղարկող հրամանը հաշվարկում է միջնորդավճարը, ստորագրում, ուղարկում և սպասում, մինչև գործարքը կիրառվի։ Անդորրագիրը պարունակում է դրա `hash`-ը։ Օգտագործեք այն՝ գործարքը նորից գտնելու համար՝

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Կարդացեք վերջին բլոկներից մեկը կամ բաժանորդագրվեք բլոկների իրադարձություններին՝

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events`-ը յուրաքանչյուր իրադարձություն տպում է որպես Base64-ով կոդավորված Norito։ Իրադարձությունները JSON-ով կարդալու համար օգտագործեք [իրադարձությունների հոսքի երթուղին](/hy/cookbook/stream-events.md)։

### Դոմենի ստեղծում {#create-a-domain}

Դոմենը վարձակալվող անուն է, ուստի `ledger domain`-ը չունի `register` հրաման։ Musubi դրամապանակը հաշվարկում է մեկ տարվա վարձավճարը, վճարում այն և դոմենը գրանցում ձեր հաշվի անունով՝

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import`-ը ստորագրողի տվյալները պատճենում է Musubi-ի դրամապանակի գաղտնի պահոց՝ `local` անունով։ Առանց `--wallet`-ի երկու հրամաններն էլ օգտագործում են `default` անունով դրամապանակը։

`iroha` կլիենտը նույնը կարող է անել JSON մտադրության հիման վրա, որը նախ դուք եք ստուգում։ Մտադրությունը նկարագրված է [SNS գրանցողի API-ում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md)։ Պլանը կիրառեք մեկ րոպեի ընթացքում կամ նորից ստեղծեք այն՝

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

Մտադրությունն ամրակայում է տվյալների տարածքի ID-ն, սեփականատիրոջ կանոնիկ հաշիվը, վարձակալության ժամկետը և գնահատման ընթացիկ պահապան արժեքը։ Պահապան արժեքները ձեռքով մի պատճենեք այլ ցանցից։

## 5. Օպերատորի հրամաններ {#_5-operator-commands}

Կոնսենսուսի օպերատորական հրամանները պահանջում են բանալի, որն ընդունում են վալիդատորները։ Այն մի պահեք `client.toml`-ում և բացահայտ փոխանցեք միայն սեփականատիրոջը հասանելի ֆայլը։ Ուղին պետք է լինի բացարձակ։ Գեներացված տեղային ցանցը ներառում է այդպիսի բանալի՝

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Հերթի, մշակման շղթայի, ընտրությունների և գոտիների ախտորոշում, որը հավաստի աղբյուր չէ՝

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Կոնսենսուսի գոտիները և այս հանգույցի վիճակը դրանցից յուրաքանչյուրում՝

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Վալիդատորների խախտումների գրանցված վկայությունները՝

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

Օպերատորական որոշ հրամաններ, օրինակ՝ `ops sumeragi params`-ը, պահանջում են նաև հանգույց՝ `developer` կամ `full` [տելեմետրիայի պրոֆիլով](/hy/reference/torii-endpoints.md#telemetry-profiles)։ Գեներացված տեղային ցանցն օգտագործում է `extended`։ Շղթայում պահվող պարամետրերն առանց օպերատորի բանալու կարդալու համար օգտագործեք՝

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Հաջորդ քայլեր {#_6-where-to-go-next}

- [Գործնական օրինակների ժողովածու](/hy/cookbook/)
- [SDK-ի ձեռնարկներ](/hy/guide/tutorials/)
- [Torii-ի վերջնակետեր](/hy/reference/torii-endpoints.md)
- [Աշխատանք Iroha-ի երկուական ֆայլերի հետ](/hy/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

Հրամանների ամբողջական տեղեկատուն Markdown ֆայլում գրելու համար գործարկեք՝

```bash
iroha tools markdown-help > ./iroha-cli.md
```
