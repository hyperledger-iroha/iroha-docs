---
translation_locale: az
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Hesablar və ləqəblər {#accounts-and-aliases}

## Nəticə {#outcome}

Domensiz kanonik I105 hesab ID-ləri və `treasury@payments.universal` kimi ayrıca bağlanan oxunaqlı ləqəblərlə təhlükəsiz işləyin. Siz Taira hesablarına baxacaq, öz kanonik ID-nizi törədəcək və ləqəblərin hansı hesaba yönəldiyini müəyyən edəcəksiniz. Lokal şəbəkədə ikinci hesabı da qeydiyyatdan keçirəcək və öz hesabınıza ləqəb verəcəksiniz.

## İlkin şərtlər {#prerequisites}

- `curl`, `jq`, Python 3.11 və ya daha yeni versiya və cari `iroha` CLI.
- Öz hesabınıza baxdıqda [Taira-ya qoşulma](./connect-to-taira.md) səhifəsindən `taira.client.toml` faylı.
- Konkret hesab üzrə oxumanın uğurlu olması üçün əvvəlcədən Taira faucet xidməti və ya şəbəkənin idarəetmə ilə təsdiqlənən ilkin qoşulma yolu ilə yaradılmış hesab.
- Yazma addımları üçün [Iroha-nın işə salınması](/az/get-started/launch-iroha.md) səhifəsindəki lokal şəbəkə, həmçinin `kagami` və `musubi` icra faylları.

## Addımlar {#steps}

### 1. Taira-da kanonik hesabları yoxlayın {#_1-inspect-canonical-accounts-on-taira}

Hesabların açıq siyahısı həmişə kanonik I105 ID-lərini qaytarır. Ləqəblər istəyə bağlıdır. Onları `select` ilə istəyin:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id` sahəsindən alınan ID ciddi hesab sahələri üçün etibarlıdır. Ona domen əlavə etməyin. Ləqəb başqa bir kanonik kimlik deyil, istifadəçiyə göstərilən axtarış açarıdır.

### 2. Taira I105 ID-nizi törədin və normallaşdırın {#_2-derive-and-normalize-your-taira-i105-id}

Lokal konfiqurasiyadan yalnız açıq açarı oxuyun. Eyni açıq açar fərqli ictimai şəbəkə profilləri üçün fərqli kodlaşdırılır, ona görə də `taira` profilini açıq şəkildə seçin.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

Normallaşdırılmış dəyər `TAIRA_ACCOUNT_ID` ilə eyni olmalıdır. ID açıq açarın kommitmentidir: o, hesabı müəyyən edir, lakin açarı açıqlamır.

### 3. Hesabı və onun aktivlərini oxuyun {#_3-read-the-account-and-its-assets}

Hesab yaradıldıqdan sonra onu birbaşa sorğulayın və aktivlərin ölçüsü məhdud səhifəsini alın. I105 dəyərini yolda istifadə etməzdən əvvəl URL üçün kodlaşdırın.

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

Son səhifədə `next_cursor` dəyəri `null` olur. Əks halda onu `cursor` kimi geri ötürün.

### 4. Hesaba bağlı ləqəbləri tapın {#_4-look-up-aliases-bound-to-the-account}

Tərs rezolver bir dəqiq tək protokol-standart hesab ID-sini qəbul edir. İctimai məlumat sahələrinin sətirləri sorğu-imza başlıqları olmadan oxuna bilər; məhdud məlumat sahələri isə səlahiyyətli imzalı sorğu tələb edir.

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

`total: 0` düzgün nəticədir: hesaba ləqəb lazım deyil. Bağlama mövcuddursa, onun tam dəqiqləşdirilmiş ləqəbinin göstərdiyi hesabı tapın və qaytarılan hesab ID-sini müqayisə edin:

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

### 5. Lokal şəbəkədə hesabı qeydiyyatdan keçirin {#_5-register-an-account-on-a-local-network}

Kagami yeni açarları olan müştəri konfiqurasiyaları yarada bilər. Bu əmr `./localnet/clients/alice.toml` faylında `alice` üçün konfiqurasiya yaradır. Çıxış qovluğu yeni və ya boş olmalıdır, ona görə də sonradan başqa konfiqurasiyalar yaradanda fərqli `--out-dir` göstərin:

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

`753` yaradılmış lokal şəbəkənin ünvan prefiksidir. Şəxsi açarı atılmış ID-ni qeydiyyatdan keçirmək istifadəyə yararsız hesab yaradır, ona görə də `alice.toml` faylını digər lokal açarlarınızla birlikdə saxlayın.

### 6. Lokal şəbəkədə ləqəbi bağlayın {#_6-bind-an-alias-on-a-local-network}

Ləqəb domen kimi icarəyə götürülən addır. Əvvəlcə onu saxlamaq üçün domen əldə edin:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Sonra müştəri hesabı üçün `treasury@docs.universal` ləqəbini təsvir edin. Qiymət qoruması icarə haqqına yuxarı hədd qoyur və qəbul etdiyiniz qiymət siyasətini göstərir:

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

`4097` hesab ləqəblərinin qiymət siyasətinin ID-sidir. Dəyişikliyi planlaşdırın, təxmin edilmiş icarə haqqına baxın və planı bir dəqiqə ərzində tətbiq edin:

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

Tapılan `account_id` sahəsi `OWNER` dəyərinə bərabərdir.

::: warning İcazə sərhədi

Taira faucet xidməti müraciət edən hesabı yarada bilər, lakin bu, ümumi hesab qeydiyyatı və ya ləqəb idarəetməsi səlahiyyəti vermir. Başqa hesabı qeydiyyatdan keçirmək üçün `CanRegisterAccount` tələb oluna bilər. Ləqəb üçün həm də aktiv icarə və onun domeni və ya məlumat məkanı üzərində səlahiyyət lazımdır.

:::

## Yoxlama {#verify}

Konfiqurasiyadakı açıq açarın, I105 kodlaşdırmasının və ləqəb bağlamasının eyni kanonik hesab ID-sini verdiyini təsdiqləyin:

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

Kanonik hesab ID-lərini saxlayın. İmzalar, icazələr və tranzaksiya təlimatları üçün kanonik ID-lərdən istifadə edin. Ləqəbi tətbiqin sərhədində hesab ID-sinə çevirin. Əməliyyat üçün istifadə edilən kanonik hesab ID-sini saxlayın.

## Problemlərin həlli {#troubleshooting}

- Təhlil və ya prefiks xətası adətən ünvanın başqa şəbəkə profili üçün kodlaşdırıldığını bildirir. `--profile taira` ilə normallaşdırın və uyğunsuzluqları rədd edin.
- Hesab üçün `404` hesabın hələ mövcud olmadığını bildirir. Yazma əməliyyatı göndərməzdən əvvəl faucet xidmətinə müraciəti tamamlayın.
- Tərs həlledicinin `total: 0` cavabı görünən ləqəbin bağlanmadığını bildirir; bu, hesabın tapılmaması xətası deyil.
- `401` və ya `403` bir təxəllüs marşrutundan məhdudlaşdırılmış verilənlər məkanını və ya kifayət qədər dəqiq həll icazəsinin olmadığını göstərir. Geri çəkilmə kimi geniş prefiks axtarışından istifadə etməyin.
- Oxunaqlı `name@domain.dataspace` dəyəri kanonik I105 ID-si tələb olunan hər yerdə qəbul edilmir. Əvvəlcə onu hesab ID-sinə çevirin.
- Hesabın lokal qeydiyyatı uğurlu olur, lakin Taira onu rədd edirsə, fərq avtorizasiyadadır. `CanRegisterAccount` icazəsini alın; yoxlamadan yan keçmək üçün hesab ID-sini dəyişməyin.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə kanonik hesab ünvanının reallaşdırması](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- Sabitlənmiş mənbə kodu reviziyasında [Torii hesab son nöqtəsinin ilkin yoxlama testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) və [alias marşrutu testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [Hesablar](/az/blockchain/accounts.md)
- [Məlumat modelində ləqəblər](/az/blockchain/data-model.md#aliases)
- [Adlandırma qaydaları](/az/reference/naming.md)
- [İcazə tokenləri](/az/reference/permissions.md)
