---
translation_locale: mn
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Данс ба алиас {#accounts-and-aliases}

## Үр дүн {#outcome}

Домэйнгүй каноник I105 дансны ID болон `treasury@payments.universal` зэрэг тусад нь холбосон, хүн уншихад хялбар алиастай аюулгүй ажиллана уу. Энэ жорд Taira-ийн дансуудыг харж, өөрийн каноник ID-г гаргаж, алиасыг тодорхойлно. Дотоод сүлжээнд хоёр дахь данс бүртгэж, өөрийн дансанд алиас бас өгнө.

## Урьдчилсан шаардлага {#prerequisites}

- `curl`, `jq`, Python 3.11 ба түүнээс хойших хувилбар, одоогийн `iroha` CLI.
- Өөрийн дансыг шалгах бол [Taira-д холбогдох](./connect-to-taira.md) хуудсаас авсан `taira.client.toml`.
- Тодорхой дансны уншилт амжилттай болохын өмнө Taira-ийн токен түгээгчээр эсвэл сүлжээний засаглалын удирддаг анхны бүртгэлийн замаар үүсгэсэн данс.
- Бичих алхмуудад [Iroha-г эхлүүлэх](/mn/get-started/launch-iroha.md) хуудсаар үүсгэсэн дотоод сүлжээ болон `kagami`, `musubi` программууд.

## Алхмууд {#steps}

### 1. Taira дээрх каноник дансыг шалгах {#_1-inspect-canonical-accounts-on-taira}

Нийтийн дансны жагсаалт үргэлж каноник I105 ID буцаана. Алиас заавал биш. Тэдгээрийг `select`-ээр хүснэ үү:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id`-аас авсан ID нь дансны хатуу шаардлагатай талбарт хүчинтэй. Түүнд домэйн бүү залга. Алиас нь хэрэглэгчид харагдах хайлтын түлхүүр болохоос өөр нэг каноник таних мэдээлэл биш.

### 2. Taira I105 ID-гаа гаргаж, хэвийн хэлбэрт оруулах {#_2-derive-and-normalize-your-taira-i105-id}

Дотоод тохиргооноос зөвхөн нийтийн түлхүүрийг уншина уу. Нэг нийтийн түлхүүр нийтийн сүлжээний профайл бүрд өөрөөр кодлогддог тул `taira`-г тодорхой сонгоно уу.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

Хэвийн хэлбэрт оруулсан утга `TAIRA_ACCOUNT_ID`-тай яг ижил байх хэрэгтэй. ID нь нийтийн түлхүүрийн коммитмент юм: дансыг таниулдаг боловч түлхүүрийг илчилдэггүй.

### 3. Данс болон түүний хөрөнгийг унших {#_3-read-the-account-and-its-assets}

Данс үүссэний дараа түүнийг шууд лавлаж, хөрөнгийн хязгаартай нэг хуудсыг жагсаана уу. I105 утгыг замд ашиглахаас өмнө URL кодчилол хийнэ үү.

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

Сүүлийн хуудсанд `next_cursor` нь `null` байна. Бусад тохиолдолд түүнийг `cursor` болгон буцааж дамжуулна уу.

### 4. Дансанд холбогдсон алиасыг хайх {#_4-look-up-aliases-bound-to-the-account}

Эсрэг шийдвэрлэгч нь нэг яг нэг протокол-стандарт дансны ID-г хүлээн авдаг. Нийтийн өгөгдлийн сангийн мөрүүдийг хүсэлт гарын үсгийн толгойгүйгээр уншиж болно; хязгаарлагдмал өгөгдлийн сангуудад зөвшөөрсөн гарын үсэг бүхий хүсэлт шаардлагатай.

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

`total: 0` нь хүчинтэй хариу: дансанд алиас заавал хэрэггүй. Холболт байвал яг тэр бүрэн тодотгосон алиасыг тодорхойлуулж, буцаж ирсэн дансны ID-г харьцуулна уу:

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

### 5. Дотоод сүлжээнд данс бүртгэх {#_5-register-an-account-on-a-local-network}

Kagami шинэ түлхүүртэй клиентийн тохиргоо үүсгэж чадна. Энэ нь `alice`-д зориулж `./localnet/clients/alice.toml`-ийг үүсгэнэ. Гаралтын хавтас шинэ эсвэл хоосон байх ёстой тул дараа нь нэмэлт тохиргоо үүсгэхдээ өөр `--out-dir` ашиглана уу:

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

`753` нь үүсгэсэн дотоод сүлжээний хаягийн угтвар юм. Хувийн түлхүүр нь хаягдсан ID-г бүртгэвэл ашиглах боломжгүй данс үүсэх тул `alice.toml`-ийг дотоод сүлжээний бусад түлхүүрийн хамт хадгална уу.

### 6. Дотоод сүлжээнд алиас холбох {#_6-bind-an-alias-on-a-local-network}

Алиас нь домэйн шиг түрээсэлдэг нэр юм. Эхлээд түүнийг агуулах домэйн авна уу:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Дараа нь клиентийн дансанд зориулсан `treasury@docs.universal` алиасыг тодорхойлно уу. Урьдчилсан тооцооллын хамгаалалт түрээсийн төлбөрийн дээд хязгаарыг тогтоож, хүлээн зөвшөөрөх үнийн бодлогыг нэрлэнэ:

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

`4097` нь дансны алиасын үнийн бодлогын ID юм. Өөрчлөлтийг төлөвлөж, урьдчилан тооцоолсон түрээсийн төлбөрийг хараад, төлөвлөгөөг нэг минутын дотор хэрэгжүүлнэ үү:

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

Тодорхойлсон `account_id` нь `OWNER`-ийн утга байна.

::: warning Зөвшөөрлийн хил хязгаар

Taira-ийн токен түгээгч нэхэмжлэгчийн дансыг үүсгэж чаддаг боловч энэ нь данс бүртгэх, алиас удирдах ерөнхий эрх олгодоггүй. Өөр данс бүртгэхэд `CanRegisterAccount` шаардагдаж болно. Алиаст мөн идэвхтэй түрээс, домэйн эсвэл өгөгдлийн орон зайнх нь эрх хэрэгтэй.

:::

## Шалгах {#verify}

Тохиргооны нийтийн түлхүүр, I105 кодчилол, алиасын холболт бүгд нэг каноник дансны ID-д нийлж байгааг баталгаажуулна уу:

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

Каноник дансны ID-г хадгална уу. Гарын үсэг, зөвшөөрөл, гүйлгээний зааварт каноник ID ашиглана уу. Алиасыг аппликейшний хил дээр тодорхойлуулна уу. Үйлдэлд ашигласан каноник дансны ID-г хадгалж үлдээнэ үү.

## Асуудал шийдвэрлэх {#troubleshooting}

- Задлалт эсвэл угтварын алдаа нь ихэвчлэн хаягийг өөр сүлжээний профайлд зориулж кодолсныг илтгэнэ. `--profile taira`-аар хэвийн хэлбэрт оруулж, таарахгүй утгаас татгалзана уу.
- Дансны `404` нь данс хараахан байхгүйг илтгэнэ. Бичилт илгээхээс өмнө токен түгээгчийн нэхэмжлэлийг гүйцэтгэнэ үү.
- Буцаан тодорхойлогчийн `total: 0` нь харагдах алиас холбогдоогүй гэсэн үг; данс хайлт амжилтгүй болсон гэсэн үг биш.
- `401` эсвэл `403` нэрийн маршрут нь хязгаарлагдмал өгөгдлийн орон зай эсвэл хангалтгүй нарийвчилсан шийдвэрлэх эрхийг зааж байна. Уртын өргөн хайлтыг нөөц арга болгон хэрэглэхгүй байх.
- Уншихад ойлгомжтой `name@domain.dataspace` утгыг каноник I105 ID шаарддаг газар бүрд хүлээн авдаггүй. Эхлээд түүнийг тодорхойлуулна уу.
- Дансны бүртгэл дотоод сүлжээнд амжилттай болоод Taira татгалзвал ялгаа нь эрх олголтод байна. `CanRegisterAccount`-ыг авна уу; шалгалтыг тойрохын тулд дансны ID-г бүү өөрчил.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь каноник дансны хаягийн хэрэгжүүлэлт](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- Тогтоосон commit дахь [дансны төгсгөл цэгийн Torii-ийн хурдан шалгах тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) болон [alias-ийн маршрутын тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [Данс](/mn/blockchain/accounts.md)
- [Өгөгдлийн загварын алиас](/mn/blockchain/data-model.md#aliases)
- [Нэрлэх дүрэм](/mn/reference/naming.md)
- [Зөвшөөрлийн токен](/mn/reference/permissions.md)
