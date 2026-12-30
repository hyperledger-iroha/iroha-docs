---
translation_locale: am
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# መለያዎችና ተለዋጭ ስሞች {#accounts-and-aliases}

## ውጤት {#outcome}

ጎራ የሌላቸውን መደበኛ የI105 መለያ ID እና እንደ `treasury@payments.universal` ያሉ ለሰው ለማንበብ የሚቀሉ፣ ለየብቻ የሚያያዙ ተለዋጭ ስሞችን በጥንቃቄ ይጠቀሙ። የTaira መለያዎችን ይመረምራሉ፣ የራስዎን መደበኛ ID ያመነጫሉ፣ ተለዋጭ ስሞች የሚወክሏቸውንም መለያዎች ያገኛሉ። በአካባቢ አውታረ መረብ ላይ ደግሞ ሁለተኛ መለያ ይመዘግባሉ፣ ለራስዎም መለያ ተለዋጭ ስም ይሰጣሉ።

## ቅድመ ሁኔታዎች {#prerequisites}

- `curl`፣ `jq`፣ Python 3.11 ወይም ከዚያ በኋላ የወጣ ስሪትና የአሁኑ `iroha` CLI።
- የራስዎን መለያ ሲመረምሩ በ[ከTaira ጋር መገናኘት](./connect-to-taira.md) የተዘጋጀው `taira.client.toml`።
- ስለ አንድ መለያ የሚያቀርቡት የንባብ ጥያቄ እንዲሳካ መለያው አስቀድሞ በTaira የሙከራ ቶከን ማከፋፈያ ወይም በመረቡ አስተዳደር በተወሰነው የመቀበያ ሂደት የተዘጋጀ መሆን አለበት።
- ወደ መዝገቡ ለመጻፍ በ[Iroha ማስጀመር](/am/get-started/launch-iroha.md) የተዘጋጀው የአካባቢ አውታረ መረብና የ`kagami` እና `musubi` ሁለትዮሽ ፋይሎች።

## ደረጃዎች {#steps}

### 1. በTaira ላይ መደበኛ መለያዎችን ይመርምሩ {#_1-inspect-canonical-accounts-on-taira}

ይፋዊው የመለያዎች ዝርዝር ሁልጊዜ መደበኛ I105 ID ይመልሳል። ተለዋጭ ስሞች አማራጭ ናቸው። በ`select` ይጠይቋቸው፦

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

ከ`.id` የተገኘ ID ጥብቅ መስፈርት ላላቸው የመለያ መስኮች ይሠራል። መጨረሻው ላይ ጎራ አይጨምሩ። ተለዋጭ ስም ተጠቃሚው መለያውን የሚፈልግበት ቁልፍ እንጂ ሌላ መደበኛ ማንነት አይደለም።

### 2. የእርስዎን የTaira I105 ID ያመንጩና ወደ መደበኛ ቅርጽ ይቀይሩ {#_2-derive-and-normalize-your-taira-i105-id}

ከአካባቢው ውቅር ይፋዊ ቁልፉን ብቻ ያንብቡ። አንድ ይፋዊ ቁልፍ እንደ ይፋዊ መረቡ መገለጫ በተለያየ መንገድ ኮድ ስለሚደረግ `taira`ን በግልጽ ይምረጡ።

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

ወደ ወጥ ቅርጽ የተቀየረው እሴት ከ`TAIRA_ACCOUNT_ID` ጋር ፍጹም ተመሳሳይ ሊሆን ይገባል። ID የይፋዊ ቁልፉ የምስጠራ ማሰሪያ እሴት ነው። መለያውን ይለያል፣ ቁልፉን ግን አይገልጥም።

### 3. መለያውንና ንብረቶቹን ያንብቡ {#_3-read-the-account-and-its-assets}

መለያው ከተዘጋጀ በኋላ በቀጥታ ስለ መለያው የንባብ ጥያቄ ያቅርቡና የውጤት ብዛቱ በተገደበ አንድ ገጽ ላይ ንብረቶቹን ይዘርዝሩ። የI105 እሴቱን በዱካ ውስጥ ከመጠቀምዎ በፊት ወደ URL ኮድ ይቀይሩት።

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

በመጨረሻው ገጽ ላይ `next_cursor` እሴቱ `null` ነው። በሌሎች ገጾች የተመለሰውን እሴት እንደ `cursor` መልሰው ያስተላልፉ።

### 4. ከመለያው ጋር የተያያዙ ተለዋጭ ስሞችን ይፈልጉ {#_4-look-up-aliases-bound-to-the-account}

የተገላቢጦሽ ፈቺው አንድ ትክክለኛ ነጠላ ፕሮቶኮል-መደበኛ መለያ መታወቂያ ይቀበላል። የህዝብ ዳታ ቦታ ረድፎች ያለ ጥያቄ-ፊርማ ራስጌዎች ሊነበቡ ይችላሉ; የተከለከሉ የውሂብ ቦታዎች የተፈቀደ የተፈረመ ጥያቄ ያስፈልጋቸዋል።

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

`total: 0` ትክክለኛ ውጤት ነው። መለያው ተለዋጭ ስም እንዲኖረው አያስፈልግም። ተለዋጭ ስም ከመለያው ጋር ተያይዞ ከሆነ ትክክለኛውን ሙሉ ተለዋጭ ስም ተጠቅመው መለያውን ይፈልጉና የተመለሰውን የመለያ ID ያነጻጽሩ፦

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

### 5. በአካባቢ አውታረ መረብ ላይ መለያ ይመዝግቡ {#_5-register-an-account-on-a-local-network}

Kagami አዲስ ቁልፎች ያሏቸው የደንበኛ ውቅሮችን መፍጠር ይችላል። ይህ ትእዛዝ ለ`alice` በ`./localnet/clients/alice.toml` ውስጥ አንድ ውቅር ይፈጥራል። ውጤቱ የሚቀመጥበት ማውጫ አዲስ ወይም ባዶ መሆን ስላለበት በኋላ ተጨማሪ ውቅሮች ሲፈጥሩ ሌላ `--out-dir` ይጠቀሙ፦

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

`753` የተፈጠረው የአካባቢ አውታረ መረብ የአድራሻ ቅድመ ቅጥያ ነው። የግል ቁልፉ የተጣለ ID ቢመዘግቡ ጥቅም ላይ ሊውል የማይችል መለያ ይፈጠራል። ስለዚህ `alice.toml` በአካባቢዎ ካሉት ሌሎች ቁልፎች ጋር ያስቀምጡ።

### 6. በአካባቢ አውታረ መረብ ላይ ተለዋጭ ስም ያያይዙ {#_6-bind-an-alias-on-a-local-network}

ተለዋጭ ስም እንደ ጎራ በኪራይ የሚያዝ ስም ነው። መጀመሪያ ስሙን የሚይዝ ጎራ ያግኙ፦

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

ከዚያ ለደንበኛው መለያ `treasury@docs.universal` የሚለውን ተለዋጭ ስም ይግለጹ። የዋጋ ግምት መቆጣጠሪያው ከፍተኛውን ኪራይ ይወስናል፣ የሚቀበሉትንም የዋጋ ፖሊሲ በስም ይለያል፦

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

`4097` የመለያ ተለዋጭ ስም የዋጋ ፖሊሲ ID ነው። ለውጡን ያቅዱ፣ የተገመተውን ኪራይ ይመልከቱና ዕቅዱን በአንድ ደቂቃ ውስጥ ይተግብሩ፦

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

በተለዋጭ ስሙ የተገኘው `account_id` የ`OWNER` እሴት ነው።

::: warning የፈቃድ ወሰን

የTaira የሙከራ ቶከን ማከፋፈያ የጠያቂውን መለያ ሊፈጥርለት ይችላል። ይህ ግን መለያዎችን የመመዝገብ ወይም ተለዋጭ ስሞችን የማስተዳደር አጠቃላይ ሥልጣን አይሰጥም። ሌላ መለያ ለመመዝገብ `CanRegisterAccount` ሊያስፈልግ ይችላል። ለተለዋጭ ስምም የጸና የኪራይ ውልና በጎራው ወይም በውሂብ ቦታው ላይ ሥልጣን ያስፈልጋል።

:::

## ማረጋገጥ {#verify}

በውቅሩ ውስጥ ያለው ይፋዊ ቁልፍ፣ የI105 ኮድ አደራረግና የተለዋጭ ስሙ ትስስር ሁሉም አንድ መደበኛ የመለያ ID እንደሚሰጡ ያረጋግጡ፦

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

መደበኛ የመለያ ID ያስቀምጡ። ለፊርማዎች፣ ለፈቃዶችና ለግብይት ትእዛዞች መደበኛ ID ይጠቀሙ። በመተግበሪያው ወሰን ላይ ተለዋጭ ስሙ የሚያመለክተውን መለያ ይፈልጉ። ለክዋኔው የተጠቀሙበትን መደበኛ የመለያ ID ያቆዩ።

## ችግሮችን መፍታት {#troubleshooting}

- የትንተና ወይም የቅድመ ቅጥያ ስህተት ብዙውን ጊዜ አድራሻው ለሌላ የመረብ መገለጫ ኮድ እንደተደረገ ያሳያል። በ`--profile taira` ወደ ወጥ ቅርጽ ይቀይሩትና የማይዛመዱትን ውድቅ ያድርጉ።
- ለመለያ `404` ከተመለሰ መለያው ገና አልተፈጠረም ማለት ነው። የመጻፍ ጥያቄ ከመላክዎ በፊት ከማከፋፈያው ገንዘብ የመጠየቅ ሂደቱን ያጠናቅቁ።
- ተገላቢጦሽ ስም ፈቺው `total: 0` ከመለሰ ከመለያው ጋር የተያያዘ ለእርስዎ የሚታይ ተለዋጭ ስም የለም ማለት ነው። የመለያው ፍለጋ አልተሳካም ማለት አይደለም።
- `401` ወይም `403` ከተለዋጭ ስም መንገድ የተገደበ የውሂብ ቦታ ወይም በቂ ያልሆነ ትክክለኛ የመፍታት ፍቃድ ያሳያል። ሰፊ ቅድመ ቅጥያ ፍለጋን እንደ ተተኪ አማራጭ አይጠቀሙ።
- ሰው በቀላሉ ሊያነበው የሚችለው `name@domain.dataspace` የሚል እሴት መደበኛ I105 ID በሚያስፈልግባቸው አንዳንድ ቦታዎች ተቀባይነት የለውም። መጀመሪያ ስሙ የሚያመለክተውን መለያ ያግኙ።
- በአካባቢ መረብ ላይ የመለያ ምዝገባው ተሳክቶ Taira ግን ውድቅ ካደረገው ልዩነቱ በፈቃድ አሰጣጥ ላይ ነው። `CanRegisterAccount` ፈቃድ ያግኙ። የትክክለኛነት ፍተሻውን ለማለፍ የመለያውን ID አይቀይሩ።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው መደበኛ የመለያ አድራሻ አተገባበር](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- በተሰካው የምንጭ-ኮድ ክለሳ ላይ ያሉት [የ Torii መለያ API የመጨረሻ ነጥብ ፈጣን የማረጋገጫ ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) እና [የተለዋጭ ስም መንገድ ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [መለያዎች](/am/blockchain/accounts.md)
- [በውሂብ ሞዴሉ ውስጥ ያሉ ተለዋጭ ስሞች](/am/blockchain/data-model.md#aliases)
- [የስያሜ ደንቦች](/am/reference/naming.md)
- [የፈቃድ ቶከኖች](/am/reference/permissions.md)
