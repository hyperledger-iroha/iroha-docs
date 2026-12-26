---
translation_locale: hy
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Ինտեգրման խնդիրների լուծում {#troubleshooting-integration-issues}

Այս բաժինը խորհուրդներ է տալիս Iroha 3-ի ինտեգրման խնդիրները լուծելու համար։ Եթե ձեր հանդիպած խնդիրն այստեղ նկարագրված չէ, կապվեք մեզ հետ [Telegram](https://t.me/hyperledgeriroha)-ով։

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

Հանրային Taira-ում թեստերի համար սկսեք վերջնակետի չստորագրված ստուգումից՝

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Եթե այս հրամանները ձախողվում են `502`, TLS, DNS կամ ժամանակի սպառման սխալներով, շտկեք ցանցային հասանելիությունը կամ սպասեք փորձարկման հանրային ցանցի վերջնակետին, նախքան հաշվի բանալիները կամ գործարքների բովանդակությունը վրիպազերծելը։

## Գործարքները մերժվում են {#transactions-are-rejected}

Գործարքների ձախողումների մեծ մասն առաջանում է ինքնության կամ լիազորման անհամապատասխանությունից՝

- կլիենտն օգտագործում է այլ ցանցի `chain` կամ `network_id`, օրինակ՝ նոր տեղային ցանց գեներացնելուց հետո
- հաշիվը գրանցված չէ գենեզիսում կամ նախորդ գործարքով
- հաշիվը չունի կատարիչի պահանջած թույլտվության թոքենը կամ դերը
- հաշիվը չի կարող վճարել գործարքի միջնորդավճարը
- դոմենի ID-ում բացակայում է տվյալների տարածքի նշումը, օրինակ՝ `domain.dataspace`

Ուղարկեք փորձնական գործարք։ Գործարք ուղարկող CLI-ի յուրաքանչյուր հրաման պահանջում է `--fee-payer`։ Վրիպազերծման ժամանակ օգտագործեք `--output-format text`, որպեսզի սխալներն ավելի հեշտ կարդացվեն՝

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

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

## Իրադարձությունների կամ բլոկների հոսքերը վաղաժամ դադարում են {#event-or-block-streams-stop-early}

Բլոկների և իրադարձությունների հոսքերի օրինակները հիմնված են Torii-ի հոսքային վերջնակետերի վրա։ Համոզվեք, որ հանգույցը դեռ աշխատում է, ապա փորձարկեք ժամանակի սահմանաչափով՝

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout`-ն ավարտում է ամբողջ բաժանորդագրությունն այդ ժամանակից հետո, նույնիսկ եթե իրադարձությունները դեռ ստացվում են։ `ledger blocks`-ի համար անհրաժեշտ է `CanReadAllLedgerData` թույլտվությամբ հաշիվ։ Գեներացված տեղային ցանցի կլիենտն ունի այն։

HTTP ինտեգրումների համար ձեր վերջնակետերի ուղիները համեմատեք [Torii-ի վերջնակետերի ընթացիկ տեղեկատուի](/hy/reference/torii-endpoints.md) հետ։
