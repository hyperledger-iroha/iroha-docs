---
translation_locale: hy
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Հաշիվներ և այլանուններ {#accounts-and-aliases}

## Արդյունք {#outcome}

Ապահով աշխատեք հաշիվների՝ դոմեն չպարունակող կանոնիկ I105 ID-ների և դրանց առանձին կապված ընթեռնելի այլանունների հետ, օրինակ՝ `treasury@payments.universal`։ Դուք կուսումնասիրեք Taira-ի հաշիվները, կստանաք ձեր սեփական կանոնիկ ID-ն և կլուծեք այլանունները։ Տեղային ցանցում նաև կգրանցեք երկրորդ հաշիվ և ձեր հաշվին այլանուն կտաք։

## Նախապայմաններ {#prerequisites}

- `curl`, `jq`, Python 3.11 կամ ավելի նոր տարբերակ և ընթացիկ `iroha` CLI։
- `taira.client.toml`՝ [Միացում Taira-ին](./connect-to-taira.md) էջից, երբ զննում եք ձեր սեփական հաշիվը։
- Taira-ի ֆոսեթի կամ ցանցի՝ կառավարմամբ սահմանված սկզբնական միացման ընթացքի միջոցով ստեղծված հաշիվ՝ նախքան հաշվին հատուկ ընթերցման հաջողություն ակնկալելը։
- Գրելու քայլերի համար՝ [Iroha-ի գործարկում](/hy/get-started/launch-iroha.md) էջում ստեղծված տեղային ցանցը, ինչպես նաև `kagami` և `musubi` երկուական ֆայլերը։

## Քայլեր {#steps}

### 1. Կանոնիկ հաշիվների զննում Taira-ում {#_1-inspect-canonical-accounts-on-taira}

Հաշիվների հանրային ցանկը միշտ վերադարձնում է կանոնիկ I105 ID-ներ։ Այլանունները պարտադիր չեն։ Դրանք ստանալու համար օգտագործեք `select`-ը՝

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id`-ից ստացված ID-ն վավեր է հաշվի խիստ դաշտերի համար։ Դրան դոմեն մի կցեք։ Այլանունը օգտատիրոջը տեսանելի որոնման բանալի է, ոչ թե ևս մեկ կանոնիկ ինքնություն։

### 2. Ձեր Taira I105 ID-ի ստացում և նորմալացում {#_2-derive-and-normalize-your-taira-i105-id}

Տեղային կազմաձևումից կարդացեք միայն հանրային բանալին։ Նույն հանրային բանալին հանրային ցանցերի տարբեր պրոֆիլների համար տարբեր կերպ է կոդավորվում, ուստի `taira`-ն ընտրեք բացահայտորեն։

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

Նորմալացված արժեքը պետք է նույնական լինի `TAIRA_ACCOUNT_ID`-ին։ ID-ն հանրային բանալու կրիպտոգրաֆիկ հանձնառություն է. այն նույնականացնում է հաշիվը, բայց չի բացահայտում բանալին։

### 3. Հաշվի և դրա ակտիվների ընթերցում {#_3-read-the-account-and-its-assets}

Հաշիվն ստեղծվելուց հետո ուղղակի հարցում արեք դրա վերաբերյալ և ստացեք ակտիվների սահմանափակ էջ։ Նախքան ուղու մեջ օգտագործելը I105 արժեքը URL-կոդավորեք։

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

Վերջին էջում `next_cursor`-ը `null` է։ Մյուս դեպքերում այն հետ փոխանցեք որպես `cursor`։

### 4. Հաշվին կապված այլանունների որոնում {#_4-look-up-aliases-bound-to-the-account}

Վերադարձ լուծիչը ընդունում է մեկ ճշգրիտ կանոնիկ հաշիվ ID. Հանրային տվյալների տարածքի շարքերը կարող են ընթերցվել առանց պահանջի ստորագրության գլխավորությունների. սահմանափակված տվյալների տարածքները պահանջում են թույլատրված ստորագրված խնդրանք։

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0`-ն վավեր է. հաշվի համար այլանունը պարտադիր չէ։ Երբ կապակցումը գոյություն ունի, լուծեք դրա ճշգրիտ լրիվ որակավորված այլանունը և համեմատեք վերադարձված հաշվի ID-ն՝

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. Հաշվի գրանցում տեղային ցանցում {#_5-register-an-account-on-a-local-network}

Kagami-ն կարող է ստեղծել կլիենտի կազմաձևումներ՝ նոր բանալիներով։ Այս հրամանը `alice`-ի համար ստեղծում է մեկ կազմաձևում՝ `./localnet/clients/alice.toml`-ում։ Ելքային գրացուցակը պետք է լինի նոր կամ դատարկ, ուստի հետագայում այլ կազմաձևումներ ստեղծելիս օգտագործեք այլ `--out-dir`՝

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753`-ը գեներացված տեղային ցանցի հասցեի նախածանցն է։ Եթե գրանցեք ID, որի գաղտնի բանալին չի պահպանվել, կստեղծվի անօգտագործելի հաշիվ, ուստի `alice.toml`-ը պահեք ձեր մյուս տեղային բանալիների հետ։

### 6. Այլանվան կապում տեղային ցանցում {#_6-bind-an-alias-on-a-local-network}

Այլանունը, ինչպես դոմենը, վարձակալվող անուն է։ Նախ ձեռք բերեք դոմեն, որում այն կգտնվի՝

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Այնուհետև կլիենտի հաշվի համար նկարագրեք `treasury@docs.universal` այլանունը։ Գնահատման պահապան արժեքը սահմանափակում է վարձավճարի առավելագույնը և նշում ձեր ընդունած գնային քաղաքականությունը՝

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097`-ը հաշիվների այլանունների գնային քաղաքականության ID-ն է։ Պլանավորեք փոփոխությունը, ծանոթացեք հաշվարկված վարձավճարին և մեկ րոպեի ընթացքում կիրառեք պլանը՝

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

Լուծված `account_id`-ն `OWNER`-ի արժեքն է։

::: warning Թույլտվությունների սահման

Taira-ի ֆոսեթը կարող է ստեղծել այն պահանջողի հաշիվը, բայց դա հաշիվներ գրանցելու կամ այլանուններ կառավարելու ընդհանուր լիազորություն չի տալիս։ Այլ հաշիվ գրանցելու համար կարող է պահանջվել `CanRegisterAccount`։ Այլանվան համար անհրաժեշտ են նաև գործող վարձակալություն և լիազորություն դրա դոմենի կամ տվյալների տարածքի նկատմամբ։

:::

## Ստուգում {#verify}

Ապացուցեք, որ կազմաձևման հանրային բանալին, I105 կոդավորումը և այլանվան կապակցումը հանգեցնում են հաշվի մեկ կանոնիկ ID-ի՝

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

Պահպանեք հաշիվների կանոնիկ ID-ները։ Կանոնիկ ID-ներն օգտագործեք ստորագրությունների, թույլտվությունների և գործարքի հրահանգների համար։ Այլանունը լուծեք հավելվածի սահմանին։ Պահպանեք գործողության համար օգտագործված հաշվի կանոնիկ ID-ն։

## Խնդիրների լուծում {#troubleshooting}

- Վերլուծության կամ նախածանցի սխալը սովորաբար նշանակում է, որ հասցեն կոդավորված է այլ ցանցի պրոֆիլի համար։ Նորմալացրեք `--profile taira`-ով և մերժեք անհամապատասխանությունները։
- Հաշվի համար ստացված `404`-ը նշանակում է, որ հաշիվը դեռ գոյություն չունի։ Նախքան գրելու գործողություն ուղարկելը ավարտեք ֆոսեթից միջոցների ստացումը։
- Հակադարձ լուծիչի `total: 0`-ն նշանակում է, որ տեսանելի այլանուն կապված չէ. դա հաշվի որոնման ձախողում չէ։
- `401` կամ `403` alias երթուղից ցույց է տալիս սահմանափակ տվյալների տարածք կամ բավարար ճշգրիտ լուծման թույլտվություն: Չօգտագործեք լայն նախապայման որոնումը որպես հետընթաց:
- Ընթեռնելի `name@domain.dataspace` արժեքն ընդունելի չէ ամենուր, որտեղ պահանջվում է կանոնիկ I105 ID։ Նախ լուծեք այն։
- Եթե հաշվի գրանցումը տեղային ցանցում հաջողվում է, բայց Taira-ն մերժում է այն, տարբերությունը լիազորման մեջ է։ Ստացեք `CanRegisterAccount`. վավերացումը շրջանցելու համար մի փոխեք հաշվի ID-ն։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Հաշվի կանոնիկ հասցեի իրականացումը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- [Torii-ի հաշիվների վերջնակետի արագ ստուգման թեստերը](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) և [կեղծանունների երթուղիների թեստերը](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs) ամրագրված commit-ում
- [Հաշիվներ](/hy/blockchain/accounts.md)
- [Տվյալների մոդելի այլանուններ](/hy/blockchain/data-model.md#aliases)
- [Անվանման կանոններ](/hy/reference/naming.md)
- [Թույլտվության թոքեններ](/hy/reference/permissions.md)
