---
translation_locale: mn
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Хувийн өгөгдлийн орон зайн хураамжийг спонсорлох {#sponsor-fees-for-a-private-dataspace}

Хураамжийн спонсорлолт хэрэглэгчдэд XOR эзэмшихгүйгээр гүйлгээ илгээх боломж олгоно. Хэрэглэгч гүйлгээнд өөрөө гарын үсэг зурсан хэвээр байна. Гарын үсэг зурсан хураамжийн хэсэг спонсорын программыг нэрлэх ба бүртгэл хураамжийг спонсорын тэр программд байршуулсан үлдэгдлээс суутгана.

Спонсорын программ бол нэг дансны эзэмшдэг, гинжин дэх бичлэг юм. Түүнд дараах зүйлс байна:

1. дүрэм болон зарцуулалтын хязгаарын тогтмол багц болох хувилбар
2. зөвхөн энэ программд зориулж тусгаарласан үлдэгдэл болох сан
3. программаас хураамжаа төлүүлэх эрхтэй, элссэн хэрэглэгчид

Клиент яг нэг программ, нэг хувилбарыг сонгоно:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

Спонсор төлж чадахгүй бол гүйлгээг татгалзана. Бүртгэл түүний оронд хэрэглэгчээс хэзээ ч хураамж авахгүй.

Энэ хуудсанд түгээмэл хоёр загварыг үзүүлнэ:

- **Хэрэглэгчийн үнэгүй бичилт**: спонсор XOR-ыг төлж, хэрэглэгч юу ч төлөхгүй.
- **Дотоод токеноор төлөх хураамж**: хэрэглэгч спонсорт аппликейшний токеноор төлж, спонсор сүлжээнд XOR-оор төлнө.

::: warning Спонсорлолт зөвхөн глобал бүртгэлд ажиллана
Өөрийн бүртгэлийн үндсийг ажиллуулдаг хувийн өгөгдлийн орон зай SORA Nexus-д холбогдсон хэвээр байх боловч зөвхөн дотроо оршдог хураамжийн валютыг өөрөө тогтоож, спонсорын программыг татгалздаг. Түүний хэрэглэгчид тэр валютыг эзэмшиж байх ёстой.
:::

Ивээн тэтгэлгийг эхлээд Taira эсвэл хувийн туршилтын сүлжээнд туршиж үзнэ үү. Шинэ хувийн өгөгдлийн орон зай нь SORA Nexus дээрх операторын болон засаглалын өөрчлөлт бөгөөд клиентийн тохиргоогоор үүсдэггүй.

## Жишээ утгууд {#example-values}

Доорх командууд эдгээр орлуулах утгыг ашиглана:

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

Байршуулалтад тань мөн тэдгээр дансны идэвхтэй алиас байхгүй бол каноник I105 дансны ID ашиглана уу.

## 1. Өгөгдлийн орон зайг бэлтгэх {#_1-prepare-the-dataspace}

[SORA Nexus-ийн өгөгдлийн орон зайд холбогдох](/mn/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace) хуудсанд тайлбарласан хувийн өгөгдлийн орон зайн каталог, чиглүүлэлтийн ажлаас эхэлнэ үү. Операторт зориулсан тохиргооны хэсэг иймэрхүү харагдана:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

Эгнээ `public` эсвэл `restricted` байна. Өгөгдлийн орон зайн ID нь `manifest_hash`-аас гардаг. Чиглүүлэх дүрэм яг нэг данс, зааврын нэр, эсвэл хоёуланг нь тааруулна.

Өгөгдлийн орон зайн каталогийн бичлэг бие даан гарын үсэгтэй үндэс үүсгэхгүй. Өөрийн үндэстэй өгөгдлийн орон зай SORA Nexus-д холбогдсон хэвээр байх боловч өөрийн батлагдсан шимтгэлийн валют, бодлоготой; нийтэд нээлттэй ивээн тэтгэгчийн сангууд түүний хувийн үндсийн шимтгэлд эрх олгож чадахгүй. Ивээн тэтгэлэг төлөвлөхөөс өмнө гүйцэтгэлийн үндсийг тодорхойлно.

Хэрэглэгчийн гүйлгээ рүү шилжихээс өмнө дараахыг шалгана уу:

- хувийн эгнээ зангилааны `/status` хариунд харагдаж байна
- хэрэглэгчийн дансуудыг хувийн анхны бүртгэлийн урсгал тань хүлээн авсан
- спонсорын данс оршин байна
- сүлжээний хураамжийн бодлогод спонсорын хариуцан хадгалах дансыг нэрлэсэн байна (5-р алхам)

## 2. Өгөгдлийн орон зайд хөрөнгө бүртгэх {#_2-register-assets-in-the-dataspace}

Хэрэглэгчдийн хувийн өгөгдлийн орон зай дотор эзэмших хөрөнгийн тодорхойлолтуудыг аппликейшний логикт холбохоос өмнө бүртгэнэ үү. Дотоод токеноор төлөх хураамжийн загварт энэ хичээл `usage#billing.team`-г ашиглана:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

Эхлээд хөрөнгийн нэрийн орон зайг эзэмших домэйн болон SNS түрээсийг бэлтгэнэ үү. `$BILLING_DOMAIN`-д зориулж `team` өгөгдлийн орон зайн тоон ID, каноник эзэмшигч, түрээсийн хугацаа, одоогийн урьдчилсан тооцооллын хамгаалалтын нөхцөлийг агуулсан, нууц утгагүй `AliasSetupPlanRequestV1` зорилгын тодорхойлолт үүсгэнэ үү:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

Дараа нь хөрөнгийн тодорхойлолтыг бүртгэнэ үү. Каноник `--id` нь сүлжээний түвшний хөрөнгийн тодорхойлолтын ID юм. Хөгжүүлэгч болон эцсийн хэрэглэгчид өгөгдлийн орон зайн кодод алиасыг ашиглах хэрэгтэй:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

Анхны бүртгэлийн үеэр хэрэглэгчид дотоод токен шинээр гаргаж эсвэл шилжүүлж өгнө үү:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

Хэрэглэгчийн үлдэгдлийг шалгана уу:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

Өгөгдлийн орон зай дахь аппликейшний хөрөнгөд мөн энэ загварыг ашиглана уу. Токен бүрд нэг хөрөнгийн тодорхойлолт бүртгэж, тус бүрд өгөгдлийн орон зайн алиас өгөөд, SDK кодод хөрөнгийн тодорхойлолтын каноник ID-г шууд бичихийн оронд алиасыг нь ашиглана уу.

## 3. Хэрэглэгчийн алиас бүртгэх {#_3-register-user-aliases}

Дансууд каноник I105 дансны ID хэвээр байна. Хэрэглэгчид харагдах нэр нь дансны алиас бөгөөд алиас `alice@team` эсвэл `alice@members.team` шиг нууц мэдээлэл агуулаагүй нэр байх хэрэгтэй. Утасны дугаар эсвэл имэйл хаягийг алиас болгож бүү ашигла. Тэдгээр нь дараагийн хэсэгт тайлбарлах хувийн танигчийн урсгалд хамаарна.

Алиасын тохиргоо домэйны тохиргоотой ижил тунхаглалт төлөвлөгчийг ашиглана. SDK эсвэл анхны бүртгэлийн үйлчилгээгээр нууц утгагүй `AliasSetupPlanRequestV1` зорилгын тодорхойлолт үүсгүүлнэ үү. Түүний дансны алиасын бичлэг `$USER`-ийг заах, үндсэн үүргийг сонгох, өгөгдлийн орон зайн тоон ID-г бэхлэх, түрээсийн одоогийн урьдчилсан тооцооллын хамгаалалтын нөхцөлийг агуулах ёстой. Дараа нь үүнийг нэг атомар гүйлгээ болгон төлөвлөж, хэрэгжүүлнэ үү:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

Хэрэглэгч XOR төлөх ёсгүй бол спонсорлолтыг дэмждэг, зөвшөөрөгдсөн анхны бүртгэлийн үйлчилгээгээр тохиргооны гүйлгээг бүтээлгэж, илгээлгэнэ үү. Түрээс авах болон алиас холбох үйлдлийг аппликейшний тусдаа гүйлгээнүүдэд бүү хуваа.

Алиасыг холбосны дараа CLI-аар шалгана уу:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

Шинэ данс үүсгэхдээ тогтвортой `uaid` болон шаардлагатай бол анхны `label`-тэй `NewAccount` бүтээдэг анхны бүртгэлийн үйлчилгээг илүүд үзнэ үү. Энгийн `account register --id` команд зөвхөн дансны каноник ID-г бүртгэдэг.

## 4. Утасны дугаар, имэйл хаягийг нууц байлгах {#_4-keep-phone-numbers-and-email-addresses-private}

Дансны алиас нь нийтийн нэр тул хувийн утасны дугаар эсвэл имэйл хаяг агуулж болохгүй. Хувийн холбоо барих мэдээллийг гүйлгээний метадата, лог, дэлхийн төлөвт бүү оруул.

Хэрэглэгчдийг утасны дугаар эсвэл имэйл хаягаар нь олох шаардлагатай бол [RAM-LFE танигчийн нэхэмжлэл](/mn/blockchain/ram-lfe.md#claim-an-identifier)-ийг ашиглана уу. Энэ нь бүртгэлд зөвхөн битүү танигч хадгалдаг ч бодлогын эзэмшигч болон үйлчилж буй зангилаа анхны утгыг хардаг. Шифрлэсэн оролт дээрх нэхэмжлэлийг ашиглах боломжгүй. Хураамжийн спонсорлолт энэ алхмаас хамаарахгүй.

## 5. Хураамжийн бодлогыг шалгах {#_5-check-the-fee-policy}

Хураамж нь зангилааны тохиргоо биш, гинжний төлөв юм. Генезис `root_fees_v1` нэртэй нэг захиалгат параметрийг тохируулна:

| Талбар | Утга учир |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | Хураамжийн валют. Глобал бүртгэлд энэ нь сүлжээний XOR |
| `fee_sink_account_id` | Эргэлтээс устгахын оронд шилжүүлдэг хураамжийг хүлээн авах данс |
| `sponsor_vault_custody_account_id` | Бүх спонсорын программын үлдэгдлийг хадгалдаг данс |
| `successful_claim_fee_exempt_authorities` | Амжилттай нийтийн XOR нэхэмжлэлд хураамж төлөхгүй данснууд |
| `base_fee` | Энгийн гүйлгээ бүрийн хураамж |
| `per_byte_fee` | Гарын үсэгтэй гүйлгээний байт бүрийн хураамж |
| `per_instruction_fee` | Нэйтив заавар бүрийн хураамж |
| `per_gas_unit_fee` | Гүйцэтгэлийн хэмжсэн газын нэгж бүрийн хураамж |

SORA Nexus-ийн генезисийн загвар `per_instruction_fee`-г `0.001`, `per_gas_unit_fee`-г `0.00005`, бусад хоёр тарифыг `0` болгож тохируулдаг. Засаглал тариф болон хураамж хүлээн авах дансыг өөрчилж болно; өөрчлөлт дараагийн блокоос үйлчилнэ. Валют болон спонсорын хариуцан хадгалах дансыг генезисийн дараа өөрчлөх боломжгүй.

Сүлжээний хураамжийг эргэлтээс устгадаг. Амжилттай гүйлгээ хийсэн ажлынхаа төлбөрийг төлөх ба гарын үсэг зурсан хязгаараасаа хэзээ ч илүү төлөхгүй. Гүйцэтгэлийн явцад татгалзсан гүйлгээ мөн хийсэн ажлынхаа төлбөрийг төлнө. Хүлээн авах шатанд татгалзсан гүйлгээ юу ч төлөхгүй.

## 6. Спонсорыг үүсгэж, санхүүжүүлэх {#_6-create-and-fund-the-sponsor}

Шаардлагатай бол спонсорын хос түлхүүр үүсгэнэ үү:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

Нийтийн түлхүүрийг сүлжээнийхээ дансны формат руу хөрвүүлнэ үү:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

Спонсорын дансыг хувийн анхны бүртгэлийн урсгалаараа бүртгэнэ үү:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

Төв сан, нэхэмжлэлийн данс эсвэл өөр санхүүжүүлсэн данснаас спонсорт XOR илгээнэ үү:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Ивээн тэтгэгчийн сангийн хөрөнгө `Global` үлдэгдлийн бодлого ашиглах ёстой. Зөвхөн ивээн тэтгэгчийн ердийн дансыг санхүүжүүлэх нь тусгаарласан хөтөлбөрийн санг санхүүжүүлэхгүй; нэг хөтөлбөр нөгөөгийн үлдэгдлийг зарцуулж болохгүй.

Taira дээр бэлтгэл хийхдээ [Taira дээр туршилтын XOR авах](/mn/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) хэсэгт үзүүлсэн нийтийн токен түгээгчийг ашиглана уу.

### Хувилбарыг бичих {#write-the-revision}

Дүрэм болон хязгаарыг `revision.json` нэрээр хадгална уу. Энэ хувилбар аппликейшний токены шилжүүлэг болон лог мессежийн хураамжийг, зөвхөн элссэн хэрэглэгчдийн өмнөөс төлнө:

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- Дүрэм яг тодорхой үйлдлүүдийг жагсаана. Орлуулагч тэмдэг байхгүй бөгөөд таарсан хориглох дүрэм зөвшөөрөх дүрмээс давуу үйлчилнэ. Сонгогч нь байршуулсан гэрээг кодын хэш болон орох цэгүүдийнх нь хамт, IVM программын яг тодорхой хэшийг, эсвэл олон гарын үсгийн үйлдлүүдийг нэрлэж болно.
- `per_transaction` нь нэг гүйлгээний хамгийн их зардал юм. Бусад хязгаар нь нэг блок, бүхэл программ, мөн `epoch_length_blocks` урттай эпох дахь нэг хэрэглэгчид үйлчилнэ. Дөрвүүлээ тэгээс их байх ёстой.
- `reserve_floor` нь спонсорлолтод ашиглаж болохгүй үлдэгдэл юм.
- Хувилбарыг засах боломжгүй. Дүрэм эсвэл хязгаарыг өөрчлөхийн тулд 2-р хувилбарыг бэлтгэнэ үү.

### Программыг үүсгэх, санхүүжүүлэх, идэвхжүүлэх {#create-fund-and-activate-the-program}

Спонсор дараах таван зааварт энэ дарааллаар гарын үсэг зурна. CLI-д эдгээрт зориулсан тусгай команд байхгүй тул энэ жишээ Python SDK-г ашиглана:

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` нь сангаас татан авалт хүлээн авч чадах цорын ганц данс юм. Энэ данс бүртгэгдсэн байх ёстой бөгөөд дараа нь өөрчлөх боломжгүй. `activate_at_height` нь хувилбар хүчинтэй болж чадах хамгийн эхний блок юм. Программ дор хаяж нэг элссэн хэрэглэгчтэй эсвэл өгөгдлийн орон зайн анхдагч программ байхаас гадна санд нь дор хаяж `reserve_floor` дээр `per_transaction`-г нэмсэн үлдэгдэл байхгүй бол идэвхжүүлэлтийг татгалзана.

Спонсор энэ ажлыг өөр дансанд шилжүүлж болно. `CanManageFeeSponsorProgram` нь өөр дансанд нэг спонсорын бүх программыг удирдах боломж олгоно. `CanEnrollFeeSponsorProgram` нь дансанд нэг программд хэрэглэгч элсүүлэх, элсэлтээс хасах боломж олгоно. Мөнгийг зөвхөн спонсор өөрөө татан авч чадна.

## 7. Хэрэглэгч элсүүлэх {#_7-enroll-a-user}

Нэмэлт хэрэглэгчийн данс бүрийг программд элсүүлнэ үү, жишээ нь анхны бүртгэлийн үйлчилгээнээсээ:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

Дансны ID-г данс үүсэхээс өмнө элсүүлж болно. Дүрэм тухайн зааврыг зөвшөөрдөг бол дансны анхны спонсорлосон гүйлгээ түүнийг бүртгэж чадна. Элсэлт ямар нэг заавар гүйцэтгэх зөвшөөрөл олгохгүй.

Гүйлгээ нь өгөгдлийн орон зай руу чиглүүлэгддэг бүх хүнийг хамруулахын тулд хувилбарын эрхийн горимыг `enrolled_or_route_default` болгож, операторуудаар өгөгдлийн орон зайн каталогт программыг нэрлүүлнэ үү:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

Хориглох дүрэм зөвшөөрөх дүрмээс давуу. Өгөгдлийн орон зайн `fee_sponsor_program_id` нь идэвхтэй хувилбар зөвшөөрсөн үед л анхдагч маршрутаар хамрагдах эрх өгнө; гүйлгээ өөрийн яг хөтөлбөр, хувилбарыг заасан хэвээр байх ёстой. Өмнөх хувилбарын дуусаагүй хуваарилалтын хугацаа дуусах хүртэл идэвхжүүлэлтийг хойшлуулж болно.

Анхны бүртгэлийн үйлчилгээний хувьд дараахыг логд бичнэ үү:

- хэрэглэгчийн данс
- спонсорын программ ба хувилбар
- өгөгдлийн орон зай эсвэл аппликейшн
- зөвшөөрлийн хүсэлтийн дугаар эсвэл засаглалын шийдвэр

## 8. Спонсорлосон гүйлгээ илгээх {#_8-submit-a-sponsored-transaction}

Программыг хураамжийн глобал сонголтуудаар сонгоно уу:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

Илгээлт бүр ижил дарааллаар явагдана. CLI болон SDK-ийн туслах функцүүд үүнийг автоматаар гүйцэтгэнэ:

1. Программ, хувилбарыг заасан, гарын үсэг зураагүй яг тэр гүйлгээг бүтээнэ үү.
2. `POST /v1/fees/quote` хүсэлтэд хэрэглэгчийн түлхүүрээр гарын үсэг зурна уу. Зангилаа хураамжууд, программын үлдсэн багтаамж, хураамж бүрийн дээд хэмжээг хариулна.
3. Тэдгээр дээд хэмжээг гүйлгээнд оруулж, гарын үсэг зураад илгээнэ үү.

Урьдчилсан тооцоолол мөнгө нөөцөлдөггүй. Зангилаа гүйлгээг хүлээн авахдаа дахин шалгаад, гарын үсэг зурсан дээд хэмжээг блок эцэслэгдэх хүртэл нөөцөлнө.

| SDK | Спонсорыг сонгох | Тооцоолж, гарын үсэг зурах | Программыг унших |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

Хураамжийн тохиргоог гүйлгээний метадатад бүү оруул. `fee_sponsor`, `gas_asset_id`, `gas_limit` түлхүүрүүдийг татгалздаг.

## 1-р загвар: Хэрэглэгч хураамж төлөхгүй {#pattern-1-users-pay-no-fees}

Аппликейшн эсвэл оператор сүлжээний бүх хураамжийг өөрөө хариуцдаг бол үүнийг ашиглана уу.

Хөгжүүлэгчийн хяналтын жагсаалт:

1. Хэрэглэгчийн гүйлгээний ердийн агуулгыг өөрчлөхгүй үлдээнэ үү.
2. Спонсорын программ, хувилбарыг хураамж төлөгчөөр сонгоно уу.
3. Урьдчилан тооцоолж, дараа нь хэрэглэгчээр гарын үсэг зурна уу.
4. Хувийн өгөгдлийн орон зайн маршрутаар илгээнэ үү.

Хэрэглэгчийн дансанд XOR үлдэгдэл шаардлагагүй. Программын санд `reserve_floor`-оос дээш, хураамжийг төлөхөд хүрэлцэх XOR байх ёстой.

## 2-р загвар: Хэрэглэгч дотоод токеноор төлөх {#pattern-2-users-pay-a-local-token}

Хэрэглэгчид XOR эзэмших ёсгүй ч өгөгдлийн орон зайд аппликейшний дотоод хураамж, кредитийн зарцуулалт эсвэл квотын токен хэрэгтэй бол үүнийг ашиглана уу.

Энэ загварт дотоод токен нь аппликейшний төлбөр юм. Сүлжээний хураамжийн хөрөнгө биш. Сүлжээний хураамжийг спонсор XOR-оор төлсөн хэвээр байна.

Жишээ нь, хувийн өгөгдлийн орон зайд дотоод токен ашиглах:

```text
usage#billing.team
```

Анхны бүртгэл, захиалга сунгалт эсвэл квот хуваарилалтын үеэр хэрэглэгчдэд `usage#billing.team` олгоно уу. Дараа нь хэрэглэгчийн гүйлгээг атомар болгоно уу:

1. дотоод токеныг хэрэглэгчээс спонсорт шилжүүлэх
2. аппликейшний хүссэн үйлдлийг гүйцэтгэх
3. XOR-ыг спонсор төлөхийн тулд спонсорын программыг сонгоно уу

CLI-ийн хамгийн энгийн хурдан шалгалт нь зөвхөн XOR-оор спонсорлосон дотоод токены шилжүүлэг юм:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

Бодит аппликейшнд дотоод токены төлбөрийг амжилт нь баталгаагүй тусдаа гүйлгээгээр бүү илгээ. Төлбөр болон бизнесийн зааврыг хоёуланг нь агуулсан, гарын үсэгтэй нэг гүйлгээ бүтээнэ үү, эсвэл бизнесийн үйлдлийг хэрэгжүүлэхээс өмнө дотоод токеныг авдаг гэрээний орох цэг гаргана уу.

Хөрвүүлэлтийн бодлогыг аппликейшн эсвэл гэрээндээ хадгална уу:

- аль үйлдэл дотоод токены хэдэн нэгжийн үнэтэй болох
- дотоод токены орлого спонсорын XOR цэнэглэлттэй хэрхэн уялдах
- хэрэглэгчийн үлдэгдэл хэт бага үед юу болох
- программын сан эсвэл төсөв дуусахад юу болох

Токены шилжүүлгийг оролцуулаад гүйлгээ дэх заавар бүр программын хувилбарын зөвшөөрөх дүрэмд таарах ёстой.

## Амжилтгүй болсон спонсорлосон гүйлгээг оношлох {#debug-failed-sponsored-transactions}

Татгалзал нь тогтвортой код, дахин оролдох нь тус болох эсэх, бүртгэлийн өндөр, программ ба хувилбарыг агуулна:

| Код | Юуг шалгах |
| --- | --- |
| `program_not_found`, `revision_not_found` | Хүсэлт дэх программын ID эсвэл хувилбарын дугаар. |
| `program_not_active`, `revision_not_active` | Программ бэлтгэлийн шатанд, түр зогссон эсвэл хаагдаж байна, эсвэл өөр хувилбар идэвхтэй байна. |
| `beneficiary_not_eligible` | Хэрэглэгч элсээгүй, маршрутад таарах анхдагч программ байхгүй. |
| `operation_not_allowed`, `operation_denied` | Ямар ч зөвшөөрөх дүрэм зааварт таарахгүй, эсвэл хориглох дүрэм таарч байна. |
| `fee_asset_not_covered` | Хувилбарт хураамжийн валютын төсөв байхгүй. |
| `program_transaction_limit_exceeded` | Хураамж `per_transaction`-оос их байна. |
| `program_block_budget_exhausted` | Дараагийн блокийг хүлээнэ үү. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | Дараагийн эпохыг хүлээх эсвэл илүү өндөр хязгаартай хувилбар идэвхжүүлнэ үү. |
| `vault_insufficient` | Программыг санхүүжүүлнэ үү. Үлдэгдэл `reserve_floor`-оос дээш байх ёстой. |
| `invalid_gas_limit`, `signed_limit_exceeded` | Шинэ үнийн саналтай харьцуулсан гүйцэтгэлийн зардлын хязгаар болон гарын үсэгтэй дээд хэмжээ. |
| `invalid_program_configuration` | Өгөгдлийн орон зай өөрийн бүртгэлийн үндсийг ажиллуулдаг, эсвэл программын бичлэг хүчингүй. |

Үр дүн нь тодорхойгүй илгээлтийг шалгахдаа анхны гүйлгээний хэш болон шимтгэл няцаасан мэдээллийг хадгална. Орлуулах гүйлгээ үүсгэхийн өмнө төлөвийг нь батална.

2-р загварыг дебаг хийхдээ санг цэнэглэхэд ашигладаг спонсорын чөлөөт XOR болон хэрэглэгчийн токены үлдэгдлийг мөн шалгана уу:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## Спонсорыг ажиллуулах {#operate-the-sponsor}

Спонсорыг төв сангийн данс гэж үзнэ үү:

- туршилтын, бэлтгэл, үндсэн сүлжээнд спонсорын тусдаа түлхүүр ашиглах
- сангийн үлдэгдэл `reserve_floor`-д хүрэхээс өмнө анхааруулга өгөх
- `per_beneficiary_epoch`-ийг бага байлгаж, хэмжсэн ачаалалд тохирсон хязгаар тогтоох
- спонсорлосон бичилтийн давтамжийг аппликейшн эсвэл гарцдаа хязгаарлах
- хэрэглэгч өгөгдлийн орон зайгаас гарахад элсэлтээс хасах
- хэрэглэгчийн гүйлгээний хэш, дотоод токены төлбөр, гүйлгээ бүрийн үр дүн дэх хураамжийн баримтыг тулган нийцүүлэх

Нэг хэрэглэгчийг `UnenrollFeeSponsorBeneficiary`-ээр зогсооно уу. Программыг бүхэлд нь `PauseFeeSponsorProgram`-ээр зогсооно уу:

| Заавар | Үйлчлэл |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | Шинэ спонсорлолтыг татгалзана. Сангаас татан авах боломжтой |
| `BeginCloseFeeSponsorProgram` | Түр зогссон программыг хааж эхэлнэ |
| `WithdrawFeeSponsorProgram` | Түр зогссон эсвэл хаагдаж буй программын сангийн үлдэгдлийг олголтын данс руу илгээнэ |
| `CloseFeeSponsorProgram` | Программыг бүрмөсөн хаана. Нэрийг нь дахин ашиглах боломжгүй |

Python SDK-д тус бүрд нь зориулсан бүтээгч функц бий, жишээ нь `Instruction.pause_fee_sponsor_program`.

## Холбоотой хуудсууд {#related-pages}

- [SORA Nexus-ийн өгөгдлийн орон зайд холбогдох](/mn/get-started/sora-nexus-dataspaces.md)
- [Iroha 3-ыг CLI-аар ажиллуулах](/mn/get-started/operate-iroha-via-cli.md)
- [Хөрөнгө](/mn/blockchain/assets.md)
- [Зөвшөөрөл](/mn/blockchain/permissions.md)
- [Зөвшөөрлийн токен](/mn/reference/permissions.md)
- [Шимтгэлийн бодлого, хөтөлбөрийн амьдралын мөчлөг болон үнийн саналын протокол](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [Төрөлжсөн ивээн тэтгэх хөтөлбөрийн зааврууд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
