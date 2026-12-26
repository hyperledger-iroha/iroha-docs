---
translation_locale: hy
translation_source: /help/integration-issues.md
translation_source_hash: b3ecb5b9ce1023ac098f32f26548c34f1be91a36316dd9680f7f9633f4f3be65
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# Ինտեգրման խնդիրների լուծում {#troubleshooting-integration-issues}

[Գործարքս չի ավարտվում](./overview.md#transaction-stuck) · [Հաշվեկշիռս չի փոխվել](./overview.md#balance-unchanged) · [Taira-ի ծորակից միջոցներ ստանալը ձախողվել է](./overview.md#faucet-failed)

## Կլիենտը չի կարող միանալ {#client-cannot-connect}

Ստուգեք, որ կլիենտի կազմաձևումը մատնանշում է հանգույցի Torii հասցեն՝

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI-ով ստուգումների համար բացահայտորեն փոխանցեք նույն ֆայլը՝

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

Եթե հանգույցն աշխատում է Docker-ում կամ Kubernetes-ում, օգտագործեք սերվերի կամ ծառայության այն հասցեն, որը հասանելի է կլիենտի գործընթացից։ Կոնտեյների ներսում `127.0.0.1`-ը հոսթ մեքենան չէ։

::: details Արագ ստուգումներ · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez`-ն օգտագործեք միայն որոշելու համար, թե արդյոք գործընթացը պատասխանում է։ Տրաֆիկի ընդունման համար օգտագործեք `/readyz`-ը։ Այն պատասխանում է `Ready` կամ `503`՝ պատճառը նշող մեկ նախադասությամբ։

:::

Հանրային Taira-ում թեստերի համար սկսեք վերջնակետի չստորագրված ստուգումից՝

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Եթե այս հրամանները ձախողվում են `502`, TLS, DNS կամ ժամանակի սպառման սխալներով, շտկեք ցանցային հասանելիությունը կամ սպասեք փորձարկման հանրային ցանցի վերջնակետին, նախքան հաշվի բանալիները կամ գործարքների բովանդակությունը վրիպազերծելը։

**Ստուգում**

Ստուգումները կատարեք հավելվածի հոսթից։ Ուղղեք URL-ը, սպասեք `Ready` պատասխանին և կրկնեք ընթերցումը SDK-ով։

## Գործարքները մերժվում են {#transactions-are-rejected}

Գործարքների ձախողումների մեծ մասն առաջանում է ինքնության կամ լիազորման անհամապատասխանությունից՝

- կլիենտն օգտագործում է այլ ցանցի `chain` կամ `network_id`, օրինակ՝ նոր տեղային ցանց գեներացնելուց հետո
- հաշիվը գրանցված չէ գենեզիսում կամ նախորդ գործարքով
- հաշիվը չունի կատարիչի պահանջած թույլտվության թոքենը կամ դերը
- հաշիվը չի կարող վճարել գործարքի միջնորդավճարը
- դոմենի ID-ում բացակայում է տվյալների տարածքի նշումը, օրինակ՝ `domain.dataspace`

[Գործարքները մերժվում են](./overview.md#transaction-rejected)

## Հարցումները վերադարձնում են դատարկ արդյունքներ {#queries-return-empty-results}

Հարցման դատարկ արդյունքը միշտ չէ, որ նշանակում է, թե հարցումը ձախողվել է։ Ստուգեք, որ՝

- օբյեկտն ստեղծող գործարքն ամրագրվել է
- հարցման մեջ նշված դոմենի, ակտիվի սահմանման կամ հաշվի ID-ն կանոնիկ է
- էջավորումը կամ ֆիլտրերը չեն բացառում ակնկալվող տողը
- կլիենտը միացված է նախատեսված ցանցին, ոչ թե մեկ այլ տեղային ցանցի

Դոմենների ստուգումը սկսեք ամենալայն հարցումից՝

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

[Հաշվեկշիռս չի փոխվել](./overview.md#balance-unchanged)

## Իրադարձությունների կամ բլոկների հոսքերը վաղաժամ դադարում են {#event-or-block-streams-stop-early}

Բլոկների և իրադարձությունների հոսքերի օրինակները հիմնված են Torii-ի հոսքային վերջնակետերի վրա։ Համոզվեք, որ հանգույցը դեռ աշխատում է, ապա փորձարկեք ժամանակի սահմանաչափով՝

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout`-ն ավարտում է ամբողջ բաժանորդագրությունն այդ ժամանակից հետո, նույնիսկ եթե իրադարձությունները դեռ ստացվում են։ `ledger blocks`-ի համար անհրաժեշտ է `CanReadAllLedgerData` թույլտվությամբ հաշիվ։ Գեներացված տեղային ցանցի կլիենտն ունի այն։

[Իրադարձությունների կամ բլոկների հոսքերը վաղաժամ դադարում են](./overview.md#event-stream)

HTTP ինտեգրումների համար ձեր վերջնակետերի ուղիները համեմատեք [Torii-ի վերջնակետերի ընթացիկ տեղեկատուի](/hy/reference/torii-endpoints.md) հետ։
