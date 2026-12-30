---
translation_locale: hy
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# Խնդիրների լուծում {#troubleshooting}

Օգտագործեք նույն ցանցի URL-ը և կլիենտի կազմաձևումը։ Փոխարինեք `<…>`-ի մեջ գրված արժեքները։

[Իմ վճարումը տեղ հասա՞վ։](/hy/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3-ի գործարկում](/hy/get-started/launch-iroha.md) · [Գործողությունների ուղեցույցներ](/hy/guide/best-practices/operations.md#runbooks) · [Աջակցության ստացում](./index.md#community)

<DiagnosticGuide />

## Գործարքս չի ավարտվում {#transaction-stuck}

Եթե ուղարկման ժամանակը սպառվում է հեշը վերադարձնելուց հետո, նոր գործարք կառուցելուց առաջ հարցում արեք այդ հեշով։ Կուրորեն կրկին ուղարկելն ստեղծում է գնահատված և ստորագրված նոր բովանդակություն։

::: details Արագ ստուգումներ · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

Վերջին հրամանը հաջողվում է միայն այն բանից հետո, երբ գործարքը հասնում է `Applied` վերջնական վիճակին։ Հեշը պահեք թեստի վկայությունների մեջ. դրա հետ երբեք մի պահեք գաղտնի բանալին կամ կլիենտի ամբողջական կազմաձևումը։

:::

HTTP `202`-ը կամ հերթում գտնվելու կարգավիճակն ապացուցում է միայն ընդունումը։ Շարունակեք պարբերաբար հարցնել տիպավորված կարգավիճակը, մինչև այն դառնա Applied, Rejected կամ Expired, կամ մինչև սպառվի սահմանափակ սպասման ժամանակը։

[Գործարքների ուղարկում և ստուգում](/hy/cookbook/submit-and-verify-transactions.md#verify)

## Գործարքները մերժվում են {#transaction-rejected}

`Rejected` նշանակում է, որ կատարումը ձախողվել է։ Նախքան հրահանգը, թույլտվությունները, միջնորդավճարի վճարման եղանակը կամ այն վիճակը, որից կախված է հրահանգը, փոխելը կարդացեք մերժման պատճառը։

::: details Արագ ստուգումներ · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Միջնորդավճարի գնահատումը կարող է մերժվել մինչև ստորագրումը։ Ստուգեք `--fee-payer authority`-ն, լիազորող հաշվի XOR մնացորդը և ցանցի ID-ն։

:::

**Ստուգում**

Վերացրեք նշված պատճառը։ Եթե նոր փորձը թույլատրված է, նոր հեշով ստուգեք `Applied` կարգավիճակը։

[Գործարքները մերժվում են](./integration-issues.md#transactions-are-rejected)

## Հաշվեկշիռս չի փոխվել {#balance-unchanged}

Ստուգեք ցանցը, ստացողին և ակտիվը։ `Applied` կարգավիճակից հետո մնացորդը համեմատեք ակնկալվող գումարի հետ։ Օրինակում կարդում ենք XOR-ի մնացորդը։

::: details Արագ ստուգումներ · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Applied-ից անմիջապես հետո էքսփլորերի `404`-ը կարող է նշանակել, որ հանգույցը, որին դիմել եք, մեկ բլոկով հետ է մնացել։ Կրկնեք ընթերցումը. գործարքը նորից մի ուղարկեք։

[Հարցումները վերադարձնում են դատարկ արդյունքներ](./integration-issues.md#queries-return-empty-results)

## SDK-ն չի միանում {#sdk-connection}

Ստուգումները կատարեք հավելվածի հոսթից։ Ուղղեք URL-ը, սպասեք `Ready` պատասխանին և կրկնեք ընթերցումը SDK-ով։

::: details Արագ ստուգումներ · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez`-ն օգտագործեք միայն որոշելու համար, թե արդյոք գործընթացը պատասխանում է։ Տրաֆիկի ընդունման համար օգտագործեք `/readyz`-ը։ Այն պատասխանում է `Ready` կամ `503`՝ `service_unavailable` սխալով, որը պատճառը չի նշում։ Եթե ստանում եք `503`, ստուգեք `/status`-ը և հանգույցի լոգը։

:::

Եթե հանգույցն աշխատում է Docker-ում կամ Kubernetes-ում, օգտագործեք սերվերի կամ ծառայության այն հասցեն, որը հասանելի է կլիենտի գործընթացից։ Կոնտեյների ներսում `127.0.0.1`-ը հոսթ մեքենան չէ։

[Կլիենտը չի կարող միանալ](./integration-issues.md#client-cannot-connect)

## Taira-ի ծորակից միջոցներ ստանալը ձախողվել է {#faucet-failed}

Ֆոսեթի `503`-ը՝ `account_faucet_disabled` կոդով, նշանակում է, որ այս տեղակայումը ֆոսեթ չունի։ `502`-ի կամ ժամանակի սպառման դեպքում սպասեք, մինչև ծառայությունը վերականգնվի։ Եթե `submit`-ն ընդհատվել է, նախքան նոր հայտ պատրաստելը շարունակեք առկա հայտը՝ գործարկելով `taira account faucet resume --journal ./taira-faucet-journal`։

::: details Արագ ստուգումներ · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

Քաղաքականության մեջ նշված են թողարկողը, ակտիվը և քանակը։ `prepare` և `submit` հրամանները կատարելուց հետո ստուգեք, որ պահանջված քանակը արտացոլված է մնացորդում։

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Փորձարկման XOR-ի ստացում](/hy/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Իրադարձությունների կամ բլոկների հոսքերը վաղաժամ դադարում են {#event-stream}

`stream_error` իրադարձությունը ցույց է տալիս, որ սերվերը հայտնաբերել է ուշացում կամ հոսքն ավարտող մեկ այլ պայման։ Torii-ն այդ իրադարձությունն ուղարկում է մեկ անգամ և փակում հոսքը։

::: details Արագ ստուգումներ · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Պահանջեք իրադարձությունների հոսք՝ սխալների պատասխանների համար JSON-ը նշելով որպես պահուստային տարբերակ։ Անջատեք curl-ի բուֆերացումը։ Հրամանն ավարտվում է 15 վայրկյանից. հանգիստ ժամանակահատվածում միայն կապի ակտիվության (heartbeat) մեկնաբանություններ ստանալը նորմալ է։

:::

Մի ուղարկեք `Last-Event-ID`։ Torii-ի SSE վերջնակետը հոսք է, որն ընթացիկ իրադարձություններն ուղարկում է բոլոր միացածներին, ոչ թե անցյալ իրադարձությունները կրկին ուղարկող լոգ, և մերժում է դրանք կրկին ուղարկելու հարցումները։

Բացեք նոր հոսք և բացը լրացնելու համար հարցում կատարեք մատյանի ընթացիկ վիճակի մասին։ Հաջորդ իրադարձությունը համեմատեք նույն օբյեկտի ուղղակի ընթերցման արդյունքի հետ։

[Իրադարձությունների հոսքի ստացում](/hy/cookbook/stream-events.md#verify)

## Հանգույցս բլոկներ չի ստեղծում {#no-blocks}

`blocks`-ը մատյանի բարձրությունն է, `peers`-ը ցույց է տալիս միացված հանգույցների քանակը, իսկ `queue_size`-ը՝ սպասող գործարքների քանակը։ Վալիդատորները դատարկ բլոկներ չեն ստեղծում, ուստի անգործ ցանցում նույնը մնացող բարձրությունը նորմալ է։

::: details Արագ ստուգումներ · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Եթե հերթում աշխատանք կա, բայց բարձրությունն ամենուր անփոփոխ է, ստուգեք քվորումը և վերականգնեք կապը։ Եթե բլոկների ամրագրումը չի վերսկսվում, դիմեք հերթապահ խմբին։

[Կանգնած կոնսենսուս](/hy/guide/best-practices/operations.md#stalled-consensus) · [Հերթի գերհագեցում](/hy/guide/best-practices/operations.md#queue-saturation) · [Նոր ցանցը բլոկներ չի ստեղծում](./deployment-issues.md#new-network-creates-no-blocks)

## Բանալիների ստուգում {#check-the-keys}

`iroha3d --config <file> --check-config`-ը հաղորդում է, եթե գաղտնի բանալին չի համապատասխանում `public_key`-ին։

::: details Արագ ստուգումներ · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Ստուգել վերջնական կազմաձևումը և գենեզիսի հասանելի նյութերը, ապա ավարտել աշխատանքը՝ առանց ցանցային սոկետներ զբաղեցնելու։ Դեմոնը տպում է `Ready`, երբ կազմաձևումը և գենեզիսը վավեր են, կամ `Pending`, երբ կազմաձևումը վավեր է, բայց գենեզիսի բլոկը տեղում հասանելի չէ։ Ինչպես իրական գործարկման դեպքում, SoraNet-ի տրանսպորտի կամ հոսքային փոխանցման բացակայող ինքնությունը նախ ստեղծվում է։

:::

- [`public_key`](/hy/reference/peer-config/params.md#param-public-key)-ը և հանգույցի `secrets/validator.key`-ում գտնվող բանալին
- [`trusted_peers`](/hy/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/hy/reference/peer-config/params.md#param-trusted-peers-pop)-ը, որը պետք է պարունակի յուրաքանչյուր վալիդատորի տիրապետման ապացույցը

[Կազմաձևման խնդիրների լուծում](./configuration-issues.md)
