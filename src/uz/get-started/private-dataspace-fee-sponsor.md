---
translation_locale: uz
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Maxfiy ma’lumotlar makoni uchun komissiyalarga homiylik qilish {#sponsor-fees-for-a-private-dataspace}

Komissiya homiyligi foydalanuvchilarga XOR saqlamasdan tranzaksiya yuborish imkonini beradi. Tranzaksiyani baribir foydalanuvchi imzolaydi. Imzolangan komissiya bo‘limida homiylik dasturi ko‘rsatiladi va reyestr komissiyani homiy shu dasturga qo‘ygan balansdan oladi.

Homiylik dasturi — bitta hisobga tegishli zanjirdagi yozuv. Unda quyidagilar bor:

1. tahrir — qoidalar va sarflash cheklovlarining o‘zgarmas to‘plami
2. xazina — faqat shu dastur uchun ajratilgan balans
3. dasturga qo‘shilgan foydalanuvchilar — komissiyalarni dastur hisobidan to‘lashi mumkin bo‘lganlar

Mijoz aynan bitta dastur va tahrirni tanlaydi:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

Homiy to‘lay olmasa, tranzaksiya rad etiladi. Reyestr hech qachon komissiyani uning o‘rniga foydalanuvchidan olmaydi.

Bu sahifada ikkita keng tarqalgan yondashuv ko‘rsatilgan:

- **Foydalanuvchi uchun bepul yozish**: homiy XOR to‘laydi, foydalanuvchi esa hech narsa to‘lamaydi.
- **Mahalliy tokendagi komissiyalar**: foydalanuvchi homiyga ilova tokenida to‘laydi, homiy esa tarmoqqa XOR bilan to‘laydi.

::: warning Homiylik faqat global reyestrda ishlaydi
O‘zining reyestr ildizini yuritadigan maxfiy ma’lumotlar makoni baribir SORA Nexus tarmog‘iga ulangan, lekin u faqat shu makon ichida mavjud bo‘lgan o‘z komissiya valyutasini belgilaydi va homiylik dasturlarini rad etadi. Uning foydalanuvchilarida shu valyuta bo‘lishi kerak.
:::

Homiylikni avval Taira yoki yopiq sinov tarmog‘ida sinab ko‘ring. Yangi maxfiy ma’lumotlar makoni SORA Nexus tarmog‘idagi operator va boshqaruv darajasidagi o‘zgarishdir; u mijoz konfiguratsiyasi bilan yaratilmaydi.

## Namunaviy qiymatlar {#example-values}

Quyidagi buyruqlarda ushbu shartli qiymatlar ishlatiladi:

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

Joylashtirgan tizimingizda aynan shu hisoblar uchun faol hisob taxalluslari bo‘lmasa, kanonik I105 hisob identifikatorlaridan foydalaning.

## 1. Ma’lumotlar makonini tayyorlash {#_1-prepare-the-dataspace}

[SORA Nexus ma’lumotlar makonlariga ulanish](/uz/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace) sahifasida tasvirlangan maxfiy ma’lumotlar makoni katalogi va marshrutlash ishlaridan boshlang. Operator uchun mo‘ljallangan parcha quyidagicha ko‘rinadi:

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

Yo‘lak `public` yoki `restricted` bo‘ladi. Ma’lumotlar makoni identifikatori `manifest_hash` dan hosil qilinadi. Marshrutlash qoidasi aynan bitta hisobga, ko‘rsatma nomiga yoki ikkalasiga mos keladi.

Ma’lumotlar makoni katalog yozuvi mustaqil imzolangan ildizni yaratmaydi. O‘z ildiziga ega ma’lumotlar makoni SORA Nexus tarmog‘iga ulangan holda qoladi, lekin uning o‘z commit qilingan komissiya valyutasi va siyosati bor; ochiq homiy omborlari uning xususiy ildiz komissiyalariga vakolat bera olmaydi. Homiylikni loyihalashdan oldin bajarish ildizini belgilang.

Foydalanuvchi tranzaksiyalariga o‘tishdan oldin quyidagilarni tekshiring:

- maxfiy yo‘lak tugunning `/status` javobida ko‘rinadi
- foydalanuvchi hisoblari maxfiy ro‘yxatga olish jarayoningiz orqali qabul qilinadi
- homiy hisobi mavjud
- tarmoqning komissiya siyosatida homiy mablag‘larini saqlash hisobi ko‘rsatilgan (5-qadam)

## 2. Ma’lumotlar makonida aktivlarni ro‘yxatdan o‘tkazish {#_2-register-assets-in-the-dataspace}

Foydalanuvchilar maxfiy ma’lumotlar makonida saqlaydigan aktivlarning ta’riflarini ilova mantiqiga ulashdan oldin ro‘yxatdan o‘tkazing. Mahalliy tokendagi komissiya yondashuvi uchun bu qo‘llanmada `usage#billing.team` ishlatiladi:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

Avval aktiv nomlar fazosiga egalik qiladigan domen va SNS ijarasini sozlang. `$BILLING_DOMAIN` uchun sirlarni o‘z ichiga olmagan `AliasSetupPlanRequestV1` niyatini yarating; unda `team` ma’lumotlar makonining raqamli identifikatori, kanonik ega, ijara muddati va narx smetasining joriy himoya qiymati bo‘lsin:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

So‘ngra aktiv ta’rifini ro‘yxatdan o‘tkazing. Kanonik `--id` tarmoq darajasidagi aktiv ta’rifi identifikatoridir. Ishlab chiquvchilar va yakuniy foydalanuvchilar ma’lumotlar makoni kodida taxallusdan foydalanishi kerak:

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

Ro‘yxatga olish vaqtida foydalanuvchi uchun mahalliy token zarb qiling yoki unga o‘tkazing:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

Foydalanuvchi balansini tekshiring:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

Ma’lumotlar makonidagi ilova aktivlari uchun ham shu yondashuvdan foydalaning. Har bir token uchun bitta aktiv ta’rifini ro‘yxatdan o‘tkazing, har biriga ma’lumotlar makoni taxallusini bering va SDK kodida kanonik aktiv ta’rifi identifikatorlarini qat’iy yozib qo‘yish o‘rniga taxallusga murojaat qiling.

## 3. Foydalanuvchi taxalluslarini ro‘yxatdan o‘tkazish {#_3-register-user-aliases}

Hisoblar baribir kanonik I105 hisob identifikatorlaridir. Foydalanuvchiga ko‘rinadigan nomlar hisob taxalluslari bo‘lib, ular `alice@team` yoki `alice@members.team` kabi nozik ma’lumotni oshkor qilmaydigan nomlar bo‘lishi kerak. Telefon raqamlari yoki elektron pochta manzillarini taxallus sifatida ishlatmang. Ularning o‘rni keyingi bo‘limdagi maxfiy identifikatorlar jarayonida.

Taxallusni sozlash domenni sozlashdagi kabi deklarativ rejalashtiruvchidan foydalanadi. SDK yoki ro‘yxatga olish xizmati sirlarni o‘z ichiga olmagan `AliasSetupPlanRequestV1` niyatini yaratsin; undagi hisob taxallusi yozuvi `$USER` ga yo‘naltirilgan bo‘lishi, asosiy rolni tanlashi, ma’lumotlar makonining raqamli identifikatorini mahkamlashi va ijara narxi smetasining joriy himoya qiymatini o‘z ichiga olishi kerak. So‘ngra uni bitta atomik tranzaksiya sifatida rejalashtiring va qo‘llang:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

Agar foydalanuvchi XOR to‘lamasligi kerak bo‘lsa, sozlash tranzaksiyasini tuzish va yuborish uchun homiylikni qo‘llab-quvvatlaydigan tasdiqlangan ro‘yxatga olish xizmatidan foydalaning. Ijarani olish va taxallusni bog‘lashni alohida ilova tranzaksiyalariga bo‘lmang.

Taxallus bog‘langach, uni CLI orqali tekshiring:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

Yangi hisob yaratishda `NewAccount` ni barqaror `uaid` va zarur bo‘lsa, boshlang‘ich `label` bilan tuzadigan ro‘yxatga olish xizmatini afzal ko‘ring. Oddiy `account register --id` buyrug‘i faqat kanonik hisob identifikatorini ro‘yxatdan o‘tkazadi.

## 4. Telefon raqamlari va elektron pochta manzillarini sir saqlash {#_4-keep-phone-numbers-and-email-addresses-private}

Hisob taxallusi ochiq nomdir va unda shaxsiy telefon raqami yoki elektron pochta manzili bo‘lmasligi kerak. Shaxsiy aloqa ma’lumotlarini tranzaksiya metama’lumotlari, jurnallar va global holatga kiritmang.

Agar foydalanuvchilarni telefon raqami yoki elektron pochta manzili bo‘yicha topish kerak bo‘lsa, [RAM-LFE orqali identifikatorni biriktirishdan](/uz/blockchain/ram-lfe.md#claim-an-identifier) foydalaning. U reyestrda faqat yashirin identifikatorni saqlaydi, lekin siyosat egasi va xizmat ko‘rsatayotgan tugun asl qiymatni ko‘radi. Shifrlangan kirish asosida biriktirish mavjud emas. Komissiya homiyligi bu qadamga bog‘liq emas.

## 5. Komissiya siyosatini tekshirish {#_5-check-the-fee-policy}

Komissiyalar tugun konfiguratsiyasi emas, balki zanjir holatidir. Genezis `root_fees_v1` nomli bitta maxsus parametrni belgilaydi:

| Maydon | Ma’nosi |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | Komissiya valyutasi. Global reyestrda bu tarmoqning XOR tokeni |
| `fee_sink_account_id` | Yo‘q qilinmasdan o‘tkaziladigan komissiyalarni oladigan hisob |
| `sponsor_vault_custody_account_id` | Barcha homiylik dasturlarining balanslarini saqlaydigan hisob |
| `successful_claim_fee_exempt_authorities` | Ochiq XOR talabi muvaffaqiyatli bo‘lganda komissiya to‘lamaydigan hisoblar |
| `base_fee` | Har bir oddiy tranzaksiya uchun to‘lov |
| `per_byte_fee` | Imzolangan tranzaksiyaning har bir bayti uchun to‘lov |
| `per_instruction_fee` | Har bir nativ ko‘rsatma uchun to‘lov |
| `per_gas_unit_fee` | Bajarilishda o‘lchangan har bir gaz birligi uchun to‘lov |

SORA Nexus genezis shabloni `per_instruction_fee` ni `0.001`, `per_gas_unit_fee` ni `0.00005`, qolgan ikki stavkani esa `0` qilib belgilaydi. Boshqaruv stavkalarni va komissiya oluvchi hisobni o‘zgartirishi mumkin; o‘zgarish keyingi blokdan kuchga kiradi. Valyuta va homiy mablag‘larini saqlash hisobini genezisdan keyin o‘zgartirib bo‘lmaydi.

Tarmoq komissiyasi yo‘q qilinadi. Muvaffaqiyatli tranzaksiya bajargan ishi uchun to‘laydi, lekin hech qachon o‘zi imzolagan cheklovdan ortiq to‘lamaydi. Bajarilish paytida rad etilgan tranzaksiya ham bajargan ishi uchun to‘laydi. Qabul bosqichida rad etilgan tranzaksiya hech narsa to‘lamaydi.

## 6. Homiyni yaratish va mablag‘ bilan ta’minlash {#_6-create-and-fund-the-sponsor}

Zarur bo‘lsa, homiy uchun kalitlar juftini yarating:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

Ochiq kalitni tarmog‘ingizning hisob formatiga o‘giring:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

Homiy hisobini maxfiy ro‘yxatga olish jarayoningiz orqali ro‘yxatdan o‘tkazing:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

Homiyga g‘azna, talab hisobi yoki mablag‘i bor boshqa hisobdan XOR yuboring:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Homiy ombori aktivlari `Global` balans siyosatidan foydalanishi kerak. Faqat homiyning oddiy hisobini moliyalashtirish ajratilgan dastur omborini moliyalashtirmaydi; bir dastur boshqa dastur balansini sarflay olmaydi.

Taira tarmog‘idagi mashqlar uchun [Taira tarmog‘ida sinov XOR olish](/uz/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) sahifasida ko‘rsatilganidek ommaviy krandan foydalaning.

### Tahrirni yozish {#write-the-revision}

Qoidalar va cheklovlarni `revision.json` faylida saqlang. Bu tahrir ilova tokenini o‘tkazish va jurnal xabarlari uchun, shuningdek faqat dasturga qo‘shilgan foydalanuvchilar uchun to‘laydi:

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

- Qoidada aniq amallar sanab o‘tiladi. Barcha amallarni qamraydigan umumiy belgi yo‘q va mos kelgan taqiqlovchi qoida ruxsat beruvchi qoidadan ustun turadi. Selektorlar joylashtirilgan shartnomani uning kod xeshi va kirish nuqtalari bilan, aniq IVM dasturi xeshini yoki ko‘p imzoli amallarni ham ko‘rsatishi mumkin.
- `per_transaction` — bitta tranzaksiya uchun to‘lanishi mumkin bo‘lgan eng ko‘p summa. Qolgan cheklovlar blokka, butun dasturga va `epoch_length_blocks` uzunlikdagi epoxada bitta foydalanuvchiga tegishli. To‘rttalasi ham noldan katta bo‘lishi kerak.
- `reserve_floor` — homiylik ishlatishi mumkin bo‘lmagan balans.
- Tahrirni o‘zgartirib bo‘lmaydi. Qoida yoki cheklovni o‘zgartirish uchun 2-tahrirni tayyorlab qo‘ying.

### Dasturni yaratish, mablag‘ bilan ta’minlash va faollashtirish {#create-fund-and-activate-the-program}

Homiy quyidagi beshta ko‘rsatmani shu tartibda imzolaydi. CLI vositasida ular uchun alohida buyruq yo‘q, shuning uchun bu misolda Python SDK ishlatiladi:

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

`payout_account_id` — xazinadan yechib olingan mablag‘ni qabul qila oladigan yagona hisob. U ro‘yxatdan o‘tgan bo‘lishi kerak va keyin uni o‘zgartirib bo‘lmaydi. `activate_at_height` — tahrir kuchga kirishi mumkin bo‘lgan eng erta blok. Dasturda kamida bitta qo‘shilgan foydalanuvchi bo‘lishi yoki u ma’lumotlar makonining standart dasturi bo‘lishi, shuningdek xazinasida kamida `reserve_floor` va `per_transaction` yig‘indisi turishi shart; aks holda faollashtirish rad etiladi.

Homiy bu ishni boshqaga topshirishi mumkin. `CanManageFeeSponsorProgram` boshqa hisobga bitta homiyning barcha dasturlarini boshqarish imkonini beradi. `CanEnrollFeeSponsorProgram` hisobga bitta dasturga foydalanuvchilarni qo‘shish va undan chiqarish imkonini beradi. Mablag‘ni faqat homiyning o‘zi yechib olishi mumkin.

## 7. Foydalanuvchini dasturga qo‘shish {#_7-enroll-a-user}

Har bir keyingi foydalanuvchi hisobini dasturga qo‘shing, masalan, ro‘yxatga olish xizmatingiz orqali:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

Hisob identifikatorini hisob paydo bo‘lishidan oldin ham qo‘shish mumkin. Shunda, agar qoida bu ko‘rsatmaga ruxsat bersa, uning homiy to‘lagan birinchi tranzaksiyasi hisobni ro‘yxatdan o‘tkazishi mumkin. Dasturga qo‘shilish hech qanday ko‘rsatmani bajarishga ruxsat bermaydi.

Tranzaksiyalari ma’lumotlar makoningizga yo‘naltiriladigan barcha foydalanuvchilarni qamrab olish uchun tahrirning moslik rejimini `enrolled_or_route_default` qilib belgilang va operatorlar dasturni ma’lumotlar makonlari katalogida ko‘rsatsin:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

Taqiq qoidasi ruxsat qoidasidan ustun. Ma’lumotlar makonining `fee_sponsor_program_id` maydoni faqat faol reviziya ruxsat etsa marshrutning standart mosligini beradi; tranzaksiya baribir aniq dastur va reviziyasini ko‘rsatishi kerak. Oldingi reviziyaning hali ochiq ajratmalari muddati tugaguncha faollashish kechiktirilishi mumkin.

Ro‘yxatga olish xizmatlari uchun quyidagilarni jurnalga yozing:

- foydalanuvchi hisobi
- homiylik dasturi va tahriri
- ma’lumotlar makoni yoki ilova
- tasdiqlash arizasi yoki boshqaruv qarori

## 8. Homiy to‘laydigan tranzaksiyani yuborish {#_8-submit-a-sponsored-transaction}

Dasturni global komissiya parametrlari bilan tanlang:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

Har bir yuborish bir xil ketma-ketlikda bo‘ladi. CLI va SDK yordamchilari buni siz uchun bajaradi:

1. Dastur va tahrir ko‘rsatilgan aniq imzolanmagan tranzaksiyani tuzing.
2. `POST /v1/fees/quote` so‘rovini foydalanuvchining kaliti bilan imzolang. Tugun to‘lovlar, dasturning qolgan sig‘imi va har bir to‘lovning eng yuqori miqdori bilan javob beradi.
3. Shu eng yuqori miqdorlarni tranzaksiyaga kiriting, uni imzolang va yuboring.

Smeta pulni band qilmaydi. Tugun tranzaksiyani qabul qilayotganda yana tekshiradi va shundan keyin blok yakuniy bo‘lguncha imzolangan eng yuqori miqdorni band qiladi.

| SDK | Homiyni tanlash | Smeta olish va imzolash | Dasturni o‘qish |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

Komissiya sozlamalarini tranzaksiya metama’lumotlariga joylamang. `fee_sponsor`, `gas_asset_id` va `gas_limit` kalitlari rad etiladi.

## 1-shablon: foydalanuvchilar komissiya to‘lamaydi {#pattern-1-users-pay-no-fees}

Barcha tarmoq komissiyalarini ilova yoki operator o‘z zimmasiga olganda shu usuldan foydalaning.

Ishlab chiquvchi uchun nazorat ro‘yxati:

1. Foydalanuvchining odatdagi tranzaksiya foydali yukini o‘zgartirmang.
2. Komissiya to‘lovchi sifatida homiylik dasturi va tahririni tanlang.
3. Smeta oling, so‘ng foydalanuvchi sifatida imzolang.
4. Maxfiy ma’lumotlar makoni marshruti orqali yuboring.

Foydalanuvchi hisobiga XOR balansi kerak emas. Dastur xazinasida komissiyalarni qoplash uchun `reserve_floor` dan yuqori yetarli XOR turishi kerak.

## 2-shablon: foydalanuvchilar mahalliy tokenda to‘laydi {#pattern-2-users-pay-a-local-token}

Foydalanuvchilar XOR saqlamasligi kerak, lekin ma’lumotlar makoniga ilovaning ichki komissiyasi, kredit sarfi yoki kvota tokeni zarur bo‘lganda shu usuldan foydalaning.

Bu yondashuvda mahalliy token ilova uchun to‘lovdir. U tarmoq komissiyasi aktivi emas. Tarmoq komissiyasini baribir homiy XOR bilan to‘laydi.

Masalan, maxfiy ma’lumotlar makonida mahalliy tokendan foydalaning:

```text
usage#billing.team
```

Ro‘yxatga olish, obunani uzaytirish yoki kvota ajratish vaqtida foydalanuvchilarga `usage#billing.team` tokenlarini bering. So‘ngra foydalanuvchi tranzaksiyasini atomik qiling:

1. mahalliy tokenlarni foydalanuvchidan homiyga o‘tkazish
2. so‘ralgan ilova amalini bajarish
3. XOR-ni homiy to‘lashi uchun homiylik dasturini tanlash

CLI orqali eng sodda tezkor sinov — homiy XOR bilan ta’minlaydigan mahalliy token o‘tkazmasining o‘zi:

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

Haqiqiy ilovada mahalliy tokendagi to‘lovni bajarilishi kafolatlanmagan alohida tranzaksiya sifatida yubormang. To‘lovni ham, biznes ko‘rsatmasini ham o‘z ichiga olgan bitta imzolangan tranzaksiya tuzing yoki biznes amalini qo‘llashdan oldin mahalliy tokenni yig‘ib oladigan shartnoma kirish nuqtasini taqdim eting.

Konvertatsiya siyosatini ilova yoki shartnomangizda saqlang:

- qaysi amal necha birlik mahalliy token turadi
- mahalliy token tushumi homiyning XOR balansini to‘ldirishga qanday mos keladi
- foydalanuvchi balansi yetarli bo‘lmaganda nima sodir bo‘ladi
- dastur xazinasi yoki byudjeti tugaganda nima bo‘lishi

Tranzaksiyadagi har bir ko‘rsatma, jumladan token o‘tkazmasi ham, dastur tahriridagi ruxsat beruvchi qoidaga mos kelishi kerak.

## Homiy to‘laydigan tranzaksiyalardagi xatolarni aniqlash {#debug-failed-sponsored-transactions}

Rad javobida barqaror kod, qayta urinish yordam berishi yoki bermasligi, reyestr balandligi hamda dastur va tahrir bo‘ladi:

| Kod | Nimani tekshirish kerak |
| --- | --- |
| `program_not_found`, `revision_not_found` | So‘rovdagi dastur identifikatori yoki tahrir raqami. |
| `program_not_active`, `revision_not_active` | Dastur tayyorlab qo‘yilgan, to‘xtatib turilgan yoki yopilmoqda, yoxud boshqa tahrir faol. |
| `beneficiary_not_eligible` | Foydalanuvchi dasturga qo‘shilmagan va marshrutda mos standart dastur yo‘q. |
| `operation_not_allowed`, `operation_denied` | Ko‘rsatmaga hech bir ruxsat beruvchi qoida mos kelmaydi yoki taqiqlovchi qoida mos keladi. |
| `fee_asset_not_covered` | Tahrirda bu komissiya valyutasi uchun byudjet yo‘q. |
| `program_transaction_limit_exceeded` | Komissiya `per_transaction` dan yuqori. |
| `program_block_budget_exhausted` | Keyingi blokni kuting. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | Keyingi epoxani kuting yoki cheklovi yuqoriroq tahrirni faollashtiring. |
| `vault_insufficient` | Dasturga mablag‘ kiriting. Balans `reserve_floor` dan yuqori turishi kerak. |
| `invalid_gas_limit`, `signed_limit_exceeded` | Yangi komissiya hisobiga nisbatan gas chegarasi va imzolangan maksimumlar. |
| `invalid_program_configuration` | Ma’lumotlar makoni o‘z reyestr ildizini yuritadi yoki dastur yozuvi yaroqsiz. |

Natijasi noaniq yuborishni tekshirganda asl tranzaksiya xeshi va komissiya rad etilishi tafsilotlarini saqlang. O‘rniga yangi tranzaksiya yaratishdan oldin holatini tasdiqlang.

2-shablon bo‘yicha nosozlikni qidirayotganda xazinani to‘ldirishda ishlatiladigan homiyning erkin XOR balansini va foydalanuvchining token balansini ham tekshiring:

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

## Homiyni boshqarish {#operate-the-sponsor}

Homiyga g‘azna hisobi sifatida qarang:

- sinov tarmog‘i, oraliq muhit va asosiy tarmoq uchun homiyning alohida kalitlarini saqlang
- xazina balansi `reserve_floor` ga yetishidan oldin ogohlantirish bering
- o‘lchangan trafikka mos cheklovlarni belgilang, `per_beneficiary_epoch` past bo‘lsin
- homiylik qilinadigan yozish amallarining tezligini ilova yoki shlyuzda cheklang
- foydalanuvchilar ma’lumotlar makonini tark etganda ularni dasturdan chiqaring
- foydalanuvchi tranzaksiyalari xeshlari, mahalliy tokendagi to‘lovlar va har bir tranzaksiya natijasidagi komissiya kvitansiyasini solishtiring

Bitta foydalanuvchini `UnenrollFeeSponsorBeneficiary` bilan to‘xtating. Butun dasturni `PauseFeeSponsorProgram` bilan to‘xtating:

| Ko‘rsatma | Ta’siri |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | Yangi homiylikni rad etadi. Xazinadagi mablag‘ni yechib olish mumkin |
| `BeginCloseFeeSponsorProgram` | To‘xtatib turilgan dasturni yopishni boshlaydi |
| `WithdrawFeeSponsorProgram` | To‘xtatib turilgan yoki yopilayotgan dasturning xazina balansini to‘lov oluvchi hisobga yuboradi |
| `CloseFeeSponsorProgram` | Dasturni butunlay yopadi. Uning nomidan qayta foydalanib bo‘lmaydi |

Python SDK ularning har biri uchun tuzuvchi funksiyaga ega, masalan `Instruction.pause_fee_sponsor_program`.

## Tegishli sahifalar {#related-pages}

- [SORA Nexus ma’lumotlar makonlariga ulanish](/uz/get-started/sora-nexus-dataspaces.md)
- [Iroha 3 bilan CLI orqali ishlash](/uz/get-started/operate-iroha-via-cli.md)
- [Aktivlar](/uz/blockchain/assets.md)
- [Ruxsatlar](/uz/blockchain/permissions.md)
- [Ruxsat tokenlari](/uz/reference/permissions.md)
- [Komissiya siyosati, dastur hayotiy davri va hisoblash protokoli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [Homiy dasturining tiplangan ko‘rsatmalari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
