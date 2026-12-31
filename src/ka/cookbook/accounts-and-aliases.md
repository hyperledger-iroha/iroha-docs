---
translation_locale: ka
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# ანგარიშები და ფსევდონიმები {#accounts-and-aliases}

## შედეგი {#outcome}

უსაფრთხოდ იმუშავეთ ანგარიშების კანონიკურ I105 ID-ებთან, რომლებიც დომენს არ შეიცავს, და მათზე ცალკე მიბმულ, ადამიანისთვის გასაგებ ფსევდონიმებთან, მაგალითად `treasury@payments.universal`. თქვენ დაათვალიერებთ Taira-ს ანგარიშებს, გამოიყვანთ საკუთარ კანონიკურ ID-ს და დაადგენთ, რომელ ანგარიშებს მიემართება ფსევდონიმები. ლოკალურ ქსელში მეორე ანგარიშსაც დაარეგისტრირებთ და თქვენსას ფსევდონიმს მიანიჭებთ.

## წინაპირობები {#prerequisites}

- `curl`, `jq`, Python 3.11 ან უფრო ახალი ვერსია და `iroha` CLI-ს მიმდინარე ვერსია.
- საკუთარი ანგარიშის დათვალიერებისას — `taira.client.toml` გვერდიდან [Taira-სთან დაკავშირება](./connect-to-taira.md).
- ანგარიში, რომელიც Taira-ს სატესტო მონეტების გამცემით ან ქსელის მმართველობის დადგენილი ჩართვის პროცესით არის შექმნილი; მანამდე კონკრეტული ანგარიშის წაკითხვა წარმატებული ვერ იქნება.
- ჩაწერის ნაბიჯებისთვის: ლოკალური ქსელი გვერდიდან [Iroha-ს გაშვება](/ka/get-started/launch-iroha.md) და ბინარული ფაილები `kagami` და `musubi`.

## ნაბიჯები {#steps}

### 1. კანონიკური ანგარიშების დათვალიერება Taira-ზე {#_1-inspect-canonical-accounts-on-taira}

ანგარიშების საჯარო სია ყოველთვის კანონიკურ I105 ID-ებს აბრუნებს. ფსევდონიმები არასავალდებულოა. მათ მისაღებად გამოიყენეთ `select`:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id`-დან მიღებული ID გამოდგება ანგარიშის იმ ველებისთვის, რომლებიც მკაცრ ფორმატს მოითხოვს. მას დომენი არ დაუმატოთ. ფსევდონიმი მომხმარებლისთვის განკუთვნილი საძიებო გასაღებია და არა კიდევ ერთი კანონიკური იდენტობა.

### 2. თქვენი Taira I105 ID-ის გამოყვანა და ნორმალიზება {#_2-derive-and-normalize-your-taira-i105-id}

ლოკალური კონფიგურაციიდან მხოლოდ საჯარო გასაღები წაიკითხეთ. ერთი და იგივე საჯარო გასაღები სხვადასხვა საჯარო ქსელის პროფილისთვის სხვადასხვანაირად კოდირდება, ამიტომ `taira` აშკარად მიუთითეთ.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

ნორმალიზებული მნიშვნელობა `TAIRA_ACCOUNT_ID`-ს უნდა ემთხვეოდეს. ID საჯარო გასაღების კრიპტოგრაფიული კომიტმენტია: ის ანგარიშს ადგენს, მაგრამ გასაღებს არ ამჟღავნებს.

### 3. ანგარიშისა და მისი აქტივების წაკითხვა {#_3-read-the-account-and-its-assets}

ანგარიშის შექმნის შემდეგ მოითხოვეთ ის პირდაპირ და გამოიტანეთ აქტივების შეზღუდული გვერდი. I105 მნიშვნელობა მისამართის გზაში გამოყენებამდე URL კოდირებით გარდაქმენით.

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

ბოლო გვერდზე `next_cursor` არის `null`. სხვა შემთხვევაში ის უკან გადაეცით პარამეტრად `cursor`.

### 4. ანგარიშზე მიბმული ფსევდონიმების მოძიება {#_4-look-up-aliases-bound-to-the-account}

უკუ რეზოლვერი ერთ ზუსტ კანონიკურ ანგარიშის ID-ს იღებს. საჯარო მონაცემთა სივრცის სტრიქონები მოთხოვნის ხელმოწერის სათაურების გარეშე იკითხება; შეზღუდული მონაცემთა სივრცე ავტორიზებულ, ხელმოწერილ მოთხოვნას მოითხოვს.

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

`total: 0` ნორმალური პასუხია: ანგარიშს ფსევდონიმი აუცილებლად არ სჭირდება. თუ მიბმა არსებობს, მისი ზუსტი, სრულად დაზუსტებული ფსევდონიმით ანგარიში მოძებნეთ და დაბრუნებული ანგარიშის ID შეადარეთ:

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

### 5. ანგარიშის რეგისტრაცია ლოკალურ ქსელში {#_5-register-an-account-on-a-local-network}

Kagami-ს შეუძლია ახალი გასაღებების მქონე კლიენტის კონფიგურაციების შექმნა. ეს ბრძანება `alice`-ისთვის ქმნის კონფიგურაციას ფაილში `./localnet/clients/alice.toml`. გამოსატანი დირექტორია ახალი ან ცარიელი უნდა იყოს, ამიტომ მოგვიანებით სხვა კონფიგურაციების შესაქმნელად სხვა `--out-dir` მიუთითეთ:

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

`753` გენერირებული ლოკალური ქსელის მისამართის პრეფიქსია. თუ დაარეგისტრირებთ ID-ს, რომლის პირადი გასაღებიც გადაგდებულია, გამოუსადეგარ ანგარიშს მიიღებთ, ამიტომ `alice.toml` სხვა ლოკალურ გასაღებებთან ერთად შეინახეთ.

### 6. ფსევდონიმის მიბმა ლოკალურ ქსელში {#_6-bind-an-alias-on-a-local-network}

ფსევდონიმი, დომენის მსგავსად, იჯარით აღებული სახელია. ჯერ შეიძინეთ დომენი, რომელშიც ის განთავსდება:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

შემდეგ კლიენტის ანგარიშისთვის აღწერეთ ფსევდონიმი `treasury@docs.universal`. შეფასების შემზღუდველი იჯარის საფასურის ზედა ზღვარს აწესებს და ასახელებს ფასების პოლიტიკას, რომელსაც თქვენ ეთანხმებით:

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

`4097` ანგარიშის ფსევდონიმების ფასების პოლიტიკის ID-ია. დაგეგმეთ ცვლილება, ნახეთ იჯარის შეფასებული საფასური და გეგმა ერთი წუთის განმავლობაში გამოიყენეთ:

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

მიღებული `account_id` არის `OWNER`-ის მნიშვნელობა.

::: warning უფლებების საზღვარი

Taira-ს სატესტო მონეტების გამცემს შეუძლია მომთხოვნის ანგარიშის შექმნა, მაგრამ ეს ანგარიშების რეგისტრაციის ან ფსევდონიმების მართვის ზოგად უფლებამოსილებას არ იძლევა. სხვა ანგარიშის რეგისტრაციას შეიძლება `CanRegisterAccount` დასჭირდეს. ფსევდონიმს ასევე სჭირდება აქტიური იჯარა და უფლებამოსილება მის დომენზე ან მონაცემთა სივრცეზე.

:::

## შემოწმება {#verify}

დაამტკიცეთ, რომ კონფიგურაციის საჯარო გასაღები, I105 კოდირება და ფსევდონიმის მიბმა ანგარიშის ერთსა და იმავე კანონიკურ ID-მდე მიდის:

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

შეინახეთ ანგარიშების კანონიკური ID-ები. კანონიკური ID-ები გამოიყენეთ ხელმოწერებისთვის, უფლებებისა და ტრანზაქციის ინსტრუქციებისთვის. ფსევდონიმის შესაბამისი ანგარიში აპლიკაციის საზღვარზე დაადგინეთ. შეინახეთ ანგარიშის ის კანონიკური ID, რომელიც ოპერაციისთვის გამოიყენეთ.

## პრობლემების აღმოფხვრა {#troubleshooting}

- გარჩევის ან პრეფიქსის შეცდომა ჩვეულებრივ ნიშნავს, რომ მისამართი სხვა ქსელის პროფილისთვის კოდირდა. მოიყვანეთ ის კანონიკურ სახემდე `--profile taira`-ით და შეუსაბამობები უარყავით.
- ანგარიშის მოთხოვნაზე `404` ნიშნავს, რომ ანგარიში ჯერ არ არსებობს. ჩაწერის გაგზავნამდე სატესტო მონეტების მიღება დაასრულეთ.
- უკუძებნის პასუხი `total: 0` ნიშნავს, რომ ხილული ფსევდონიმი მიბმული არ არის; ეს ანგარიშის ძებნის შეცდომა არ არის.
- `401` ან `403` ალიასი მარშრუტიდან მიუთითებს შეზღუდული მონაცემთა სივრცეზე ან არასაკმარისი ზუსტი რეზოლუციის ნებართვა. არ გამოიყენოთ ფართო პრეფიქსების ძიება, როგორც უკუჩვენება.
- ადვილად წასაკითხი მნიშვნელობა `name@domain.dataspace` ყველგან არ მიიღება, სადაც კანონიკური I105 ID არის საჭირო. ჯერ დაადგინეთ, რომელ ID-ს შეესაბამება.
- თუ ანგარიშის ლოკალური რეგისტრაცია სრულდება, Taira კი მას უარყოფს, განსხვავება ავტორიზაციაშია. მიიღეთ `CanRegisterAccount`; შემოწმების გვერდის ასავლელად ანგარიშის ID ნუ შეცვლით.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [ანგარიშის კანონიკური მისამართის იმპლემენტაცია დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- [Torii-ის ანგარიშების წერტილის სწრაფი ტესტები](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) და [ალიასის მარშრუტების ტესტები](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs) დამაგრებულ რევიზიაზე
- [ანგარიშები](/ka/blockchain/accounts.md)
- [ფსევდონიმები მონაცემთა მოდელში](/ka/blockchain/data-model.md#aliases)
- [სახელდების წესები](/ka/reference/naming.md)
- [უფლებების ტოკენები](/ka/reference/permissions.md)
