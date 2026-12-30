---
translation_locale: hy
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex+claude-opus-5-5
---

# Միացում Taira-ին {#connect-to-taira}

## Արդյունք {#outcome}

Համոզվեք, որ Taira-ն հասանելի է, կլիենտի տեղային կազմաձևումից ստացեք հաշվի կանոնիկ I105 ID-ն, ստորագրողի հաշիվը համալրեք փորձարկման XOR-ով և ուղարկեք մեկ փորձնական գործարք, որի միջնորդավճարը հաշվարկված է։ Այս օրինակը երբեք գրելու գործողություն չի ուղարկում Minamoto։

## Նախապայմաններ {#prerequisites}

- `curl`, `jq`, ինչպես նաև `iroha` և `kagami` երկուական ֆայլերը [Iroha 3-ի տեղադրում](/hy/get-started/install-iroha.md) էջից։
- `taira.client.toml`, որը ստեղծված է Taira-ի շղթայով, ցանցի ID-ով, վերջնակետով, հաշվի պրոֆիլով և փորձարկման ցանցի հատուկ բանալիով։ Հետևեք [Taira կլիենտի կազմաձևման ստեղծում](/hy/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) բաժնին և ֆայլն ու դրա բանալին պահեք տարբերակների կառավարման համակարգից դուրս։

## Քայլեր {#steps}

### 1. Աշխատունակության և պատրաստության տարանջատում {#_1-separate-liveness-from-readiness}

`/livez`-ը և `/readyz`-ը պարզ տեքստով ստուգումներ են, իսկ `/status`-ը վերադարձնում է JSON։ Աշխատող հանգույցի `/readyz`-ը կարող է վերադարձնել `503`, երբ հանգույցը դեռ չի կարող մասնակցել կոնսենսուսին. սա սխալ չէ։

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez`-ն օգտագործեք միայն պարզելու համար, թե արդյոք գործընթացը պատասխանում է։ Երթևեկի ընդունման համար օգտագործեք `/readyz`-ը։ Դրա `503`-ը `service_unavailable` սխալի ծրար է՝ առանց արգելափակման մանրամասների, ուստի նախքան այն որպես խափանում դիտարկելը գործարկեք ստորև նկարագրված ախտորոշումը։

### 2. Հանրային ախտորոշման գործարկում {#_2-run-the-public-diagnostics}

Այս ստուգումը միայն ընթերցում է և չի բեռնում ստորագրողի կազմաձևումը՝

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Մի անցեք գրելու գործողության, երբ ախտորոշումը հաղորդում է DNS-ի, TLS-ի, շղթայի կամ վերջնակետի լուրջ ձախողում։ Հանրային հերթի գերբեռնվածությունը ժամանակավոր է. սպասեք և կրկնեք սահմանափակ թվով փորձերով։

### 3. Taira հաշվի ID-ի ստացում՝ առանց գաղտնիքը տպելու {#_3-derive-the-taira-account-id-without-printing-a-secret}

Կազմաձևումից կարդացեք միայն հանրային բանալին, ապա կոդավորեք այն Taira-ի I105 պրոֆիլով։ Հաշվի ID-ն դոմեն չի պարունակում։

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

Ելքը դոմեն չպարունակող կանոնիկ I105 հասցե է։ `wallet@payments.universal`-ի նման անուններն այլանուններ են և պետք է լուծվեն, նախքան հաշվի խիստ դաշտերում օգտագործելը։

### 4. Փորձարկման XOR-ի ստացում {#_4-claim-testnet-xor}

Taira-ն միջնորդավճարները գանձում է XOR-ով (`xor#universal`)։ Կարդացեք ֆոսեթի քաղաքականությունը, պատրաստեք ստորագրված հայտ և ուղարկեք այն։ Ֆոսեթը ստեղծում է ձեր հաշիվը, եթե այն գոյություն չունի, և վճարում է հայտի միջնորդավճարները։

Faucet-ի քաղաքականությունը նշում է վճարային ակտիվի ընթացիկ սահմանումը։ Պահպանեք դրա Base58 ID-ն՝ այլ ցանցից կամ հին գործարկումից ID պատճենելու փոխարեն։ Քաղաքականությունը չստորագրված հայտնաբերման տվյալներ է, ուստի ավտոմատացումը յուրաքանչյուր պատասխանին վստահելու փոխարեն պետք է ամրագրի իր ակնկալած թողարկողը, ակտիվի սահմանումը և գումարը։

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare`-ը լուծում է ֆոսեթի աշխատանքի ապացույցի (proof-of-work) խնդիրը և ստորագրված հայտը պահպանում նոր գրացուցակում։ `submit`-ն ուղարկում է այն և սպասում արդյունքին։ Այնուհետև կարդացեք մնացորդը՝

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create`-ը և դրան հաջորդող `musubi wallet fund`-ը նույն աշխատանքը կատարում են երկու հրամանով՝ Musubi-ի կառավարած բանալիով։

## Ստուգում {#verify}

Ուղարկեք լոգի հրահանգ, պահպանեք JSON անդորրագիրը և սպասեք Applied վերջնականությանը։ Հստակ նշված `--fee-payer authority` ընտրությունը ձեր ստորագրած տվյալների մասն է, և CLI-ն ստորագրելուց առաջ ստանում է միջնորդավճարի ճշգրիտ գնահատումը։ Եթե `--no-wait`-ը բաց եք թողնում, ուղարկումը սպասում է հաստատմանը. կարգավիճակի առանձին ընթերցումն ապացուցում է մշակման շղթայի վերջնական վիճակը։

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

Վերջին հրամանը հաջողվում է միայն այն բանից հետո, երբ գործարքը հասնում է `Applied` վերջնական վիճակին։ Հեշը պահեք թեստի վկայությունների մեջ. դրա հետ երբեք մի պահեք գաղտնի բանալին կամ կլիենտի ամբողջական կազմաձևումը։

## Խնդիրների լուծում {#troubleshooting}

- `/livez`-ը, `/health`-ը և `/readyz`-ը վերադարձնում են `406`, երբ պահանջվում է միայն JSON, քանի որ նրանք պատասխանում են `text/plain`-ով։ Ուղարկեք վերևում ցուցադրված `Accept` վերնագրերը։
- `/readyz`-ը կարող է վերադարձնել `503`, մինչդեռ `/livez`-ը և `/status`-ը աշխատում են։ Սպասեք հանգույցին. բանալիները նորից ստեղծելը չի փոխի դրա պատրաստվածությունը։
- Faucet-ի `502`-ը կամ ժամանակի սպառումը `submit`-ի ընթացքում հայտի արդյունքն անհայտ է թողնում: մեկ այլ հայտ պատրաստելու փոխարեն գործարկեք `taira account faucet resume` նույն կազմաձևմամբ և մատյանով։ Աշխատանքի ապացույցի հնացած խարիսխը ձախողում է `prepare`-ը; կրկին պատրաստեք մատյանի նոր գրացուցակում։
- Ցանցի ID-ի սխալը նշանակում է, որ Taira-ն զրոյացվել է կամ կազմաձևումը նախատեսված է այլ ցանցի համար։ `network_id`-ն համեմատեք օպերատորի հրապարակած արժեքի հետ։
- I105 նախածանցի սխալը նշանակում է, որ հանրային բանալին կոդավորվել է սխալ պրոֆիլով։ Կրկին գործարկեք `iroha tools address convert --profile taira`։
- Վճարային առաջարկի մերժումը սովորաբար նշանակում է, որ լիազոր հաշիվը ֆինանսավորված չէ կամ կազմաձևված `network_id`-ը Taira-ինը չէ։ Բացակայող `--fee-payer`-ը կամ `--metadata`-ում վճարի բանալին, օրինակ՝ `gas_asset_id`-ը, ձախողվում է տեղականորեն՝ մինչև առաջարկը։
- Նույնիսկ այս թեստի հաջողվելուց հետո գրանցումը, թողարկումը կամ անվանատարածքի կառավարումը կարող են մերժվել։ Այդ գործողությունները պահանջում են կատարման միջավայրի առանձին թույլտվություններ. եթե Taira-ում դրանք տրամադրված չեն, փորձարկեք գործողությունները գեներացված տեղային ցանցում։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Taira CLI-ի ախտորոշման և canary ստուգումների աղբյուրը](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) և [faucet-ի հրամանները](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs) ամրագրված commit-ում
- [Միջնորդավճարի բացահայտ ընտրության և CLI-ով ուղարկման սկզբնական կոդը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Taira-ի հաշվի և ֆոսեթի ուղեցույց](/hy/get-started/sora-nexus-dataspaces.md)
- [Կլիենտի կազմաձևում](/hy/guide/configure/client-configuration.md)
- [Գործարքներ](/hy/blockchain/transactions.md)
