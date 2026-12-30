---
translation_locale: uz
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Hisoblar va taxalluslar {#accounts-and-aliases}

## Natija {#outcome}

Domensiz kanonik I105 hisob identifikatorlari va ularga alohida bog‘lanadigan, odam o‘qiy oladigan `treasury@payments.universal` kabi taxalluslar bilan xavfsiz ishlang. Siz Taira hisoblarini ko‘rib chiqasiz, o‘z kanonik identifikatoringizni hosil qilasiz va taxalluslarni aniqlaysiz. Mahalliy tarmoqda esa ikkinchi hisobni ro‘yxatdan o‘tkazasiz va o‘z hisobingizga taxallus berasiz.

## Dastlabki talablar {#prerequisites}

- `curl`, `jq`, Python 3.11 yoki undan yangi versiya va joriy `iroha` CLI vositasi.
- O‘z hisobingizni ko‘zdan kechirish uchun [Taira tarmog‘iga ulanish](./connect-to-taira.md) sahifasida yaratiladigan `taira.client.toml` fayli.
- Hisobga xos o‘qish muvaffaqiyatli bo‘lishini kutishdan oldin Taira krani yoki tarmoqning boshqaruv tomonidan belgilangan ro‘yxatga olish yo‘li orqali yaratilgan hisob.
- Yozish qadamlari uchun [Iroha-ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasidagi mahalliy tarmoq hamda `kagami` va `musubi` bajariladigan fayllari.

## Qadamlar {#steps}

### 1. Taira tarmog‘idagi kanonik hisoblarni ko‘rib chiqish {#_1-inspect-canonical-accounts-on-taira}

Hisoblarning ommaviy ro‘yxati har doim kanonik I105 identifikatorlarini qaytaradi. Taxalluslar ixtiyoriy. Ularni `select` bilan so‘rang:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id` maydonidagi identifikator qat’iy hisob maydonlari uchun yaroqli. Unga domen qo‘shmang. Taxallus — foydalanuvchi uchun qidiruv kaliti, yana bir kanonik identifikator emas.

### 2. Taira I105 identifikatorini hosil qilish va normallashtirish {#_2-derive-and-normalize-your-taira-i105-id}

Mahalliy konfiguratsiyadan faqat ochiq kalitni o‘qing. Bir xil ochiq kalit turli ommaviy tarmoq profillari uchun turlicha kodlanadi, shuning uchun `taira` profilini ochiq ko‘rsating.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

Normallashtirilgan qiymat `TAIRA_ACCOUNT_ID` bilan bir xil bo‘lishi kerak. Identifikator ochiq kalitga kommitmentdir: u hisobni aniqlaydi, lekin kalitni oshkor qilmaydi.

### 3. Hisob va uning aktivlarini o‘qish {#_3-read-the-account-and-its-assets}

Hisob yaratilgandan keyin uni bevosita so‘rang va aktivlarning cheklangan bitta sahifasini oling. I105 qiymatini yo‘lda ishlatishdan oldin uni URL uchun kodlang.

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

Oxirgi sahifada `next_cursor` qiymati `null` bo‘ladi. Aks holda uni `cursor` sifatida qaytarib bering.

### 4. Hisobga bog‘langan taxalluslarni topish {#_4-look-up-aliases-bound-to-the-account}

Teskari yechuvchi aynan bitta kanonik hisob ID-sini qabul qiladi. Ochiq ma’lumotlar makoni yozuvlarini so‘rov imzosi sarlavhalarisiz o‘qish mumkin; cheklangan makonlar vakolatli imzolangan so‘rovni talab qiladi.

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

`total: 0` — to‘g‘ri natija: hisobda taxallus bo‘lishi shart emas. Bog‘lanish mavjud bo‘lsa, uning to‘liq nomli aniq taxallusi bo‘yicha hisobni aniqlang va qaytarilgan hisob identifikatorini solishtiring:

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

### 5. Mahalliy tarmoqda hisobni ro‘yxatdan o‘tkazish {#_5-register-an-account-on-a-local-network}

Kagami yangi kalitli mijoz konfiguratsiyalarini yarata oladi. Quyidagi buyruq `alice` uchun `./localnet/clients/alice.toml` faylida bitta konfiguratsiya yaratadi. Chiqish katalogi yangi yoki bo‘sh bo‘lishi kerak, shuning uchun keyinroq boshqa konfiguratsiyalar yaratganda boshqa `--out-dir` ko‘rsating:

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

`753` — yaratilgan mahalliy tarmoqning manzil prefiksi. Maxfiy kaliti yo‘qotilgan identifikatorni ro‘yxatdan o‘tkazish yaroqsiz hisob yaratadi, shuning uchun `alice.toml` faylini boshqa mahalliy kalitlaringiz bilan birga saqlang.

### 6. Mahalliy tarmoqda taxallusni bog‘lash {#_6-bind-an-alias-on-a-local-network}

Taxallus ham domen kabi ijaraga olinadigan nomdir. Avval uni joylashtirish uchun domen oling:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

So‘ngra mijoz hisobi uchun `treasury@docs.universal` taxallusini tavsiflang. Smeta himoyasi ijara haqini cheklaydi va siz qabul qiladigan narx siyosatini ko‘rsatadi:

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

`4097` — hisob taxalluslari narx siyosatining identifikatori. O‘zgarishni rejalashtiring, smetadagi ijara haqini ko‘ring va rejani bir daqiqa ichida qo‘llang:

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

Aniqlangan `account_id` — `OWNER` qiymatining o‘zi.

::: warning Ruxsat chegarasi

Taira krani so‘rov bergan hisobni yaratib bera oladi, ammo bu umumiy hisob ro‘yxatdan o‘tkazish yoki taxalluslarni boshqarish vakolatini bermaydi. Boshqa hisobni ro‘yxatdan o‘tkazish uchun `CanRegisterAccount` kerak bo‘lishi mumkin. Taxallus uchun faol ijara va uning domeni yoki ma’lumotlar makoni ustidan vakolat ham kerak.

:::

## Tekshirish {#verify}

Konfiguratsiyadagi ochiq kalit, I105 kodlanishi va taxallus bog‘lanishi bitta kanonik hisob identifikatoriga olib kelishini isbotlang:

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

Kanonik hisob identifikatorlarini saqlang. Imzolar, ruxsatlar va tranzaksiya ko‘rsatmalarida kanonik identifikatorlardan foydalaning. Taxallusni ilova chegarasida aniqlang. Amal uchun ishlatilgan kanonik hisob identifikatorini saqlab qo‘ying.

## Muammolarni bartaraf etish {#troubleshooting}

- Tahlil yoki prefiks xatosi odatda manzil boshqa tarmoq profili uchun kodlanganini bildiradi. Uni `--profile taira` bilan normallashtiring va mos kelmaydigan qiymatlarni rad eting.
- Hisob so‘roviga qaytgan `404` hisob hali mavjud emasligini bildiradi. Yozish so‘rovini yuborishdan oldin krandan mablag‘ olishni yakunlang.
- Taxallusni teskari aniqlash xizmati qaytargan `total: 0` ko‘rinadigan taxallus bog‘lanmaganini bildiradi; bu hisobni qidirishdagi muvaffaqiyatsizlik emas.
- Taxallus yo‘nalishining `401` yoki `403` javobi cheklangan ma’lumotlar makoni yoxud aynan yechish uchun ruxsat yetishmasligini bildiradi. Keng prefiksli qidiruvni zaxira usuli sifatida ishlatmang.
- O‘qiladigan `name@domain.dataspace` qiymati kanonik I105 identifikatori talab qilinadigan hamma joyda ham qabul qilinmaydi. Avval uning kanonik identifikatorini aniqlang.
- Hisobni mahalliy tarmoqda ro‘yxatdan o‘tkazish muvaffaqiyatli bo‘lib, Taira uni rad etsa, farq avtorizatsiyada. `CanRegisterAccount` ruxsatini oling; tekshiruvni chetlab o‘tish uchun hisob identifikatorini o‘zgartirmang.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi kanonik hisob manzili implementatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- Mahkamlangan commitdagi [Torii hisob so‘nggi nuqtalarining tezkor sinovlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) va [taxallus marshruti sinovlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [Hisoblar](/uz/blockchain/accounts.md)
- [Ma’lumotlar modelidagi taxalluslar](/uz/blockchain/data-model.md#aliases)
- [Nomlash qoidalari](/uz/reference/naming.md)
- [Ruxsat tokenlari](/uz/reference/permissions.md)
