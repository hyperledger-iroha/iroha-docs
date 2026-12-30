---
translation_locale: mn
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+claude-opus-5-5
---

# Taira-д холбогдох {#connect-to-taira}

## Үр дүн {#outcome}

Taira-д хүрч байгааг батлаад, дотоод клиентийн тохиргооноос каноник I105 дансны ID-г гаргаж, гарын үсэг зурагчийг туршилтын XOR-оор санхүүжүүлж, хураамжийг нь урьдчилан тооцоолсон нэг туршилтын гүйлгээ илгээнэ үү. Энэ жор Minamoto руу бичилт хэзээ ч илгээдэггүй.

## Урьдчилсан шаардлага {#prerequisites}

- `curl`, `jq`, мөн [Iroha 3 суулгах](/mn/get-started/install-iroha.md) хуудаснаас авсан `iroha`, `kagami` программууд.
- Taira гинж, сүлжээний ID, төгсгөлийн цэг, дансны профайл, зориулалтын туршилтын сүлжээний түлхүүрээр үүсгэсэн `taira.client.toml`. [Taira клиентийн тохиргоо үүсгэх](/mn/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) хэсгийг дагаж, файл болон түлхүүрийг эх кодын хяналтаас гадуур байлгана уу.

## Алхмууд {#steps}

### 1. Ажиллаж байгаа эсэхийг бэлэн эсэхээс нь ялгах {#_1-separate-liveness-from-readiness}

`/livez` ба `/readyz` нь энгийн текст шалгалт, `/status` нь JSON буцаана. Ажиллаж буй зангилаа зөвшилцөлд хараахан оролцож чадахгүй үедээ `/readyz`-аас `503` буцаах нь хэвийн.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez`-ийг зөвхөн процесс хариу өгч байгаа эсэхийг шийдэхэд ашигла. Траффик хүлээн авах эсэхийг `/readyz`-ээр шийд. Түүний `503` нь саадын дэлгэрэнгүй мэдээлэлгүй `service_unavailable` алдааны хариу бүтэц тул тасалдал гэж үзэхээсээ өмнө доорх оношилгоог ажиллуул.

### 2. Нийтийн оношилгоог ажиллуулах {#_2-run-the-public-diagnostics}

Энэ шалгалт зөвхөн унших зориулалттай бөгөөд гарын үсэг зурагчийн тохиргоог ачаалдаггүй:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Оношилгоо DNS, TLS, гинж эсвэл төгсгөлийн цэгийн ноцтой гэмтэл мэдээлбэл бичилт рүү бүү үргэлжлүүл. Нийтийн дараалал дүүрэх нь түр зуурын; хүлээгээд, хязгаартай бодлогоор дахин оролдоно уу.

### 3. Нууц түлхүүрийг хэвлэхгүйгээр Taira дансны ID-г гаргах {#_3-derive-the-taira-account-id-without-printing-a-secret}

Тохиргооноос зөвхөн нийтийн түлхүүрийг уншиж, Taira I105 профайлаар кодолно уу. Дансны ID домэйн агуулдаггүй.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

Гаралт нь домэйнгүй каноник I105 хаяг юм. `wallet@payments.universal` зэрэг нэр нь алиас бөгөөд дансны хатуу талбарт ашиглахаас өмнө тодорхойлуулах ёстой.

### 4. Туршилтын XOR нэхэмжлэх {#_4-claim-testnet-xor}

Taira хураамжийг XOR (`xor#universal`)-оор авдаг. Токен түгээгчийн бодлогыг уншиж, гарын үсэгтэй нэхэмжлэл бэлтгээд, илгээнэ үү. Токен түгээгч данс байхгүй бол үүсгэж, нэхэмжлэлийн хураамжийг төлнө.

Faucet-ийн бодлого одоогийн төлбөрийн хөрөнгийн тодорхойлолтыг заадаг. Өөр сүлжээ эсвэл хуучин ажиллуулалтаас ID хуулахын оронд түүний Base58 ID-г хадгал. Бодлого нь гарын үсэггүй илрүүлэлтийн өгөгдөл тул автоматжуулалт хариу бүрт итгэхийн оронд хүлээж буй гаргагч, хөрөнгийн тодорхойлолт болон дүнгээ тогтоож бэхлэх ёстой.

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

`prepare` токен түгээгчийн ажлын нотолгооны бодлогыг бодож, гарын үсэгтэй нэхэмжлэлийг шинэ хавтсанд хадгална. `submit` түүнийг илгээж, үр дүнг хүлээнэ. Дараа нь үлдэгдлийг уншина уу:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create`, дараа нь `musubi wallet fund` нь Musubi-ийн удирддаг түлхүүрээр ижил ажлыг хоёр командаар гүйцэтгэнэ.

## Шалгах {#verify}

Логийн заавар илгээж, JSON баримтыг хадгалаад, Applied эцэслэлтийг хүлээнэ үү. Тодорхой заасан `--fee-payer authority` сонголт нь гарын үсэг зурах зүйлийн нэг хэсэг бөгөөд CLI гарын үсэг зурахаасаа өмнө яг тодорхой хураамжийн урьдчилсан тооцооллыг авна. `--no-wait`-ийг орхивол илгээлт баталгаажуулалтыг хүлээнэ; тусад нь хийсэн статусын уншилт дамжлагын эцсийн төлөвийг нотолно.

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

Сүүлийн команд гүйлгээ `Applied` төгсгөлийн төлөвт хүрсний дараа л амжилттай болно. Хэшийг туршилтын нотлох баримтад хадгална уу; хувийн түлхүүр эсвэл клиентийн бүтэн тохиргоог хэзээ ч хамт бүү хадгал.

## Асуудал шийдвэрлэх {#troubleshooting}

- `/livez`, `/health` болон `/readyz` нь зөвхөн JSON хүссэн үед `406` буцаадаг, учир нь тэдгээр `text/plain`-ээр хариулдаг. Дээр үзүүлсэн `Accept` толгойнуудыг илгээ.
- `/livez` ба `/status` ажиллаж байхад `/readyz` `503` буцааж болно. Зангилааг хүлээнэ үү; түлхүүрийг дахин үүсгэх нь түүний бэлэн байдлыг өөрчлөхгүй.
- `submit`-ийн үеэр гарсан faucet-ийн `502` эсвэл хугацаа хэтрэлт нь нэхэмжлэлийн үр дүнг тодорхойгүй үлдээдэг: өөр нэхэмжлэл бэлтгэхийн оронд ижил тохиргоо болон журналаар `taira account faucet resume`-г ажиллуул. Хуучирсан ажлын нотолгооны (proof-of-work) зангуу `prepare`-ийг амжилтгүй болгодог; шинэ журналын хавтсанд дахин бэлтгэ.
- Сүлжээний ID-ийн алдаа нь Taira дахин эхлүүлэгдсэн эсвэл тохиргоо өөр сүлжээнийх болохыг илтгэнэ. `network_id`-г операторын нийтэлсэн утгатай харьцуулна уу.
- I105 угтварын алдаа нь нийтийн түлхүүрийг буруу профайлаар кодолсон гэсэн үг. `iroha tools address convert --profile taira`-г дахин ажиллуулна уу.
- Төлбөрийн үнийн саналын татгалзал нь ихэвчлэн эрх бүхий данс санхүүжээгүй, эсвэл тохируулсан `network_id` нь Taira-ийнх биш гэсэн үг. `--fee-payer` дутуу байх, эсвэл `--metadata` дотор `gas_asset_id` зэрэг төлбөрийн түлхүүр байх нь үнийн саналаас өмнө локалаар амжилтгүй болдог.
- Энэ туршилт амжилттай болсны дараа ч бүртгэх, шинээр гаргах, нэрийн орон зай удирдах үйлдлээс татгалзаж болно. Тэдгээр үйлдэлд рантаймын тусдаа зөвшөөрөл шаардлагатай; Taira-ийн эрх олгогдоогүй бол үүсгэсэн дотоод сүлжээнд урьдчилан туршина уу.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- Тогтоосон commit дахь [Taira CLI-ийн оношилгоо болон канарын эх код](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) болон [faucet-ийн командууд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs)
- [Бэхэлсэн коммит дахь хураамжийг тодорхой сонгох ба CLI-аар илгээх эх код](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Taira данс ба токен түгээгчийн гарын авлага](/mn/get-started/sora-nexus-dataspaces.md)
- [Клиентийн тохиргоо](/mn/guide/configure/client-configuration.md)
- [Гүйлгээ](/mn/blockchain/transactions.md)
