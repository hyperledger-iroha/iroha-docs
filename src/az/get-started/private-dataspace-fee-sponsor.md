---
translation_locale: az
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Özəl məlumat məkanı üçün komissiyaların sponsorluğu {#sponsor-fees-for-a-private-dataspace}

Komissiya sponsorluğu istifadəçilərə XOR saxlamadan tranzaksiya göndərməyə imkan verir. Tranzaksiyanı yenə də istifadəçi imzalayır. İmzalanmış komissiya bölməsi sponsor proqramını göstərir və reyestr komissiyanı sponsorun həmin proqrama qoyduğu balansdan tutur.

Sponsor proqramı bir hesaba məxsus zəncirdaxili qeyddir. Onun tərkibi belədir:

1. redaksiya, yəni qaydaların və xərcləmə limitlərinin sabit toplusu
2. seyf, yəni yalnız bu proqram üçün ayrılmış balans
3. komissiyaları proqramın hesabına yaza bilən qoşulmuş istifadəçilər

Müştəri bir dəqiq proqram və redaksiya seçir:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

Sponsor ödəyə bilmirsə, tranzaksiya rədd edilir. Reyestr heç vaxt bunun əvəzinə istifadəçidən komissiya tutmur.

Bu səhifə iki geniş yayılmış üsulu göstərir:

- **İstifadəçi üçün pulsuz yazma**: XOR komissiyasını sponsor ödəyir, istifadəçi isə heç nə ödəmir.
- **Lokal tokenlə komissiya**: istifadəçi sponsora tətbiq tokeni ilə, sponsor isə şəbəkəyə XOR ilə ödəyir.

::: warning Sponsorluq yalnız qlobal reyestrdə işləyir
Öz reyestr kökünü işlədən özəl məlumat məkanı yenə də SORA Nexus şəbəkəsinə bağlıdır, lakin yalnız həmin məlumat məkanının daxilində mövcud olan öz komissiya valyutasını təyin edir və sponsor proqramlarını rədd edir. Onun istifadəçilərində həmin valyuta olmalıdır.
:::

Sponsorluğu əvvəlcə Taira-da və ya özəl test şəbəkəsində sınaqdan keçirin. Yeni özəl məlumat məkanı SORA Nexus şəbəkəsində operator və idarəetmə dəyişikliyidir; o, müştəri konfiqurasiyası ilə yaradılmır.

## Nümunə dəyərlər {#example-values}

Aşağıdakı əmrlər bu şərti dəyərlərdən istifadə edir:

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

Yerləşdirmənizdə eyni hesabların aktiv ləqəbləri yoxdursa, kanonik I105 hesab ID-lərindən istifadə edin.

## 1. Məlumat məkanının hazırlanması {#_1-prepare-the-dataspace}

[SORA Nexus məlumat məkanlarına qoşulma](/az/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace) səhifəsində təsvir edilən özəl məlumat məkanı kataloqu və marşrutlaşdırma işindən başlayın. Operatora yönəlmiş fraqment belə görünür:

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

Zolaq `public` və ya `restricted` olur. Məlumat məkanının ID-si `manifest_hash` dəyərindən törədilir. Marşrutlaşdırma qaydası bir dəqiq hesaba, təlimat adına və ya hər ikisinə uyğun gəlir.

Məlumat məkanı kataloqundakı qeyd müstəqil imzalanmış kök yaratmır. Öz kökü olan məlumat məkanı SORA Nexus şəbəkəsinə bağlı qalır, lakin onun öz təsdiqlənmiş haqq valyutası və siyasəti var; açıq sponsor anbarları onun özəl kök haqlarına səlahiyyət verə bilməz. Sponsorluğu layihələndirməzdən əvvəl icra kökünü müəyyən edin.

İstifadəçi tranzaksiyalarına keçməzdən əvvəl bunları yoxlayın:

- özəl zolaq qovşağın `/status` cavabında görünür
- istifadəçi hesabları özəl ilkin qoşulma axınınızla qəbul edilir
- sponsor hesabı mövcuddur
- şəbəkənin komissiya siyasətində sponsorun kastodi hesabı göstərilir (5-ci addım)

## 2. Məlumat məkanında aktivlərin qeydiyyatı {#_2-register-assets-in-the-dataspace}

İstifadəçilərin özəl məlumat məkanında saxlayacağı aktiv təriflərini tətbiq məntiqinə qoşmazdan əvvəl qeydiyyatdan keçirin. Lokal tokenlə komissiya üsulu üçün dərslik `usage#billing.team` ləqəbindən istifadə edir:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

Əvvəlcə aktivin ad məkanına sahib olan domeni və SNS icarəsini qurun. `$BILLING_DOMAIN` üçün məxfi dəyər saxlamayan `AliasSetupPlanRequestV1` niyyətini yaradın; ona `team` məlumat məkanının rəqəmli ID-sini, kanonik sahibi, icarə müddətini və cari qiymət qorumasını daxil edin:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

Sonra aktiv tərifini qeydiyyatdan keçirin. Kanonik `--id` şəbəkə səviyyəsində aktiv tərifinin ID-sidir. Tərtibatçılar və son istifadəçilər məlumat məkanının kodunda ləqəbdən istifadə etməlidir:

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

İlkin qoşulma zamanı lokal tokeni istifadəçiyə emissiya edin və ya köçürün:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

İstifadəçinin balansını yoxlayın:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

Məlumat məkanındakı tətbiq aktivləri üçün eyni üsuldan istifadə edin. Hər token üçün bir aktiv tərifi qeydiyyatdan keçirin, hər birinə məlumat məkanı ləqəbi verin və SDK kodunda kanonik aktiv tərifi ID-lərini sabit yazmaq əvəzinə ləqəbə istinad edin.

## 3. İstifadəçi ləqəblərinin qeydiyyatı {#_3-register-user-aliases}

Hesablar yenə də kanonik I105 hesab ID-ləridir. İstifadəçilərə görünən adlar hesab ləqəbləridir və ləqəblər `alice@team` və ya `alice@members.team` kimi həssas məlumat daşımayan adlar olmalıdır. Telefon nömrələrindən və ya e-poçt ünvanlarından ləqəb kimi istifadə etməyin. Onların yeri növbəti bölmədəki məxfi identifikator axınıdır.

Ləqəbin qurulması domenin qurulması ilə eyni deklarativ planlaşdırıcıdan istifadə edir. SDK və ya ilkin qoşulma xidməti məxfi dəyər saxlamayan `AliasSetupPlanRequestV1` niyyətini yaratsın; onun hesab ləqəbi qeydi `$USER` hesabını hədəfləməli, əsas rolu seçməli, məlumat məkanının rəqəmli ID-sini sabitləməli və icarənin cari qiymət qorumasını daşımalıdır. Sonra onu planlaşdırın və bir atomik tranzaksiya kimi tətbiq edin:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

İstifadəçi XOR ödəməməlidirsə, qurma tranzaksiyasını hazırlamaq və göndərmək üçün sponsorluğu dəstəkləyən təsdiq edilmiş ilkin qoşulma xidmətindən istifadə edin. İcarənin alınmasını və ləqəbin bağlanmasını müstəqil tətbiq tranzaksiyalarına bölməyin.

Ləqəb bağlandıqdan sonra onu CLI ilə yoxlayın:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

Yeni hesab yaratmaq üçün sabit `uaid` və lazım gəldikdə ilkin `label` ilə `NewAccount` quran ilkin qoşulma xidmətinə üstünlük verin. Sadə `account register --id` əmri yalnız kanonik hesab ID-sini qeydiyyatdan keçirir.

## 4. Telefon nömrələrinin və e-poçt ünvanlarının məxfi saxlanması {#_4-keep-phone-numbers-and-email-addresses-private}

Hesab ləqəbi ictimai addır, ona görə də tərkibində şəxsi telefon nömrəsi və ya e-poçt ünvanı olmamalıdır. Şəxsi əlaqə məlumatlarını tranzaksiya metaməlumatından, loqlardan və qlobal vəziyyətdən kənarda saxlayın.

İstifadəçilər telefon nömrəsi və ya e-poçt ünvanı ilə tapılmalıdırsa, [RAM-LFE identifikator iddiasından](/az/blockchain/ram-lfe.md#claim-an-identifier) istifadə edin. O, reyestrdə yalnız qeyri-şəffaf identifikator saxlayır, lakin siyasətin sahibi və xidmət göstərən qovşaq xam dəyəri görür. Şifrələnmiş giriş üzrə iddialar mövcud deyil. Komissiya sponsorluğu bu addımdan asılı deyil.

## 5. Komissiya siyasətinin yoxlanması {#_5-check-the-fee-policy}

Komissiyalar qovşaq konfiqurasiyası deyil, zəncirin vəziyyətidir. Genezis `root_fees_v1` adlı bir xüsusi parametr təyin edir:

| Sahə | Mənası |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | Komissiya valyutası. Qlobal reyestrdə bu, şəbəkənin XOR aktividir |
| `fee_sink_account_id` | Məhv edilmək əvəzinə köçürülən komissiyaları alan hesab |
| `sponsor_vault_custody_account_id` | Bütün sponsor proqramlarının balanslarını saxlayan hesab |
| `successful_claim_fee_exempt_authorities` | Uğurlu açıq XOR tələbi üçün komissiya ödəməyən hesablar |
| `base_fee` | Hər adi tranzaksiya üçün ödəniş |
| `per_byte_fee` | İmzalanmış tranzaksiyanın hər baytı üçün ödəniş |
| `per_instruction_fee` | Hər daxili təlimat üçün ödəniş |
| `per_gas_unit_fee` | İcranın ölçülmüş hər gas vahidi üçün ödəniş |

SORA Nexus genezis şablonu `per_instruction_fee` üçün `0.001`, `per_gas_unit_fee` üçün `0.00005`, digər iki tarif üçün isə `0` təyin edir. İdarəetmə tarifləri və komissiya alan hesabı dəyişə bilər; dəyişiklik növbəti blokdan qüvvəyə minir. Valyuta və sponsorun kastodi hesabı genezisdən sonra dəyişə bilməz.

Şəbəkə komissiyası məhv edilir. Uğurlu tranzaksiya gördüyü iş üçün ödəyir və heç vaxt imzaladığı limitdən artıq ödəmir. İcra zamanı rədd edilən tranzaksiya da gördüyü iş üçün ödəyir. Qəbul mərhələsində rədd edilən tranzaksiya heç nə ödəmir.

## 6. Sponsorun yaradılması və maliyyələşdirilməsi {#_6-create-and-fund-the-sponsor}

Lazım gələrsə, sponsorun açar cütünü yaradın:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

Açıq açarı şəbəkənizin hesab formatına çevirin:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

Sponsor hesabını özəl ilkin qoşulma axınınızla qeydiyyatdan keçirin:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

Sponsora xəzinədən, tələb hesabından və ya balansı doldurulmuş başqa hesabdan XOR göndərin:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Sponsor anbarının aktivləri `Global` balans siyasətindən istifadə etməlidir. Təkcə sponsorun adi hesabını maliyyələşdirmək ayrılmış proqram anbarını maliyyələşdirmir və bir proqram başqa proqramın balansını istifadə edə bilməz.

Taira üzərindəki sınaqlar üçün [Taira-da test XOR-unun alınması](/az/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) səhifəsində göstərildiyi kimi ictimai faucet xidmətindən istifadə edin.

### Redaksiyanın yazılması {#write-the-revision}

Qaydaları və limitləri `revision.json` kimi saxlayın. Bu redaksiya tətbiq tokeninin köçürmələri və loq mesajları üçün, özü də yalnız qoşulmuş istifadəçilərin yerinə ödəyir:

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

- Qayda dəqiq əməliyyatları sadalayır. Ümumiləşdirici işarə yoxdur və uyğun gələn qadağa qaydası icazə qaydasından üstündür. Selektorlar kod heşi və giriş nöqtələri ilə yerləşdirilmiş müqaviləni, dəqiq IVM proqram heşini və ya çoximzalı əməliyyatları da göstərə bilər.
- `per_transaction` bir tranzaksiyanın ən çoxu nə qədər xərc çəkə biləcəyini göstərir. Digər limitlər bloka, bütün proqrama və `epoch_length_blocks` uzunluğundakı epoxada bir istifadəçiyə aiddir. Dördü də sıfırdan böyük olmalıdır.
- `reserve_floor` sponsorluğun istifadə edə bilməyəcəyi balansdır.
- Redaksiya sonradan dəyişdirilə bilməz. Qaydanı və ya limiti dəyişmək üçün 2-ci redaksiyanı hazırlayın.

### Proqramın yaradılması, maliyyələşdirilməsi və aktivləşdirilməsi {#create-fund-and-activate-the-program}

Sponsor bu beş təlimatı məhz bu ardıcıllıqla imzalayır. CLI-də onlar üçün ayrıca əmr yoxdur, ona görə də bu nümunə Python SDK-dan istifadə edir:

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

`payout_account_id` seyfdən çıxarışı ala bilən yeganə hesabdır. O, qeydiyyatdan keçmiş olmalıdır və sonradan dəyişə bilməz. `activate_at_height` redaksiyanın qüvvəyə minə biləcəyi ən erkən blokdur. Proqramın ən azı bir qoşulmuş istifadəçisi yoxdursa və o, məlumat məkanının standart proqramı deyilsə, yaxud seyfində ən azı `reserve_floor` və `per_transaction` cəmi qədər vəsait yoxdursa, aktivləşdirmə rədd edilir.

Sponsor bu işi başqasına həvalə edə bilər. `CanManageFeeSponsorProgram` başqa hesaba bir sponsorun bütün proqramlarını idarə etməyə imkan verir. `CanEnrollFeeSponsorProgram` hesaba bir proqrama istifadəçi qoşmağa və oradan çıxarmağa icazə verir. Vəsaiti yalnız sponsorun özü çıxara bilər.

## 7. İstifadəçinin qoşulması {#_7-enroll-a-user}

Hər növbəti istifadəçi hesabını proqrama qoşun, məsələn, öz ilkin qoşulma xidmətinizdən:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

Hesab ID-sini hesab hələ mövcud olmamışdan əvvəl də qoşa bilərsiniz. Qayda həmin təlimata icazə verirsə, onun ilk sponsorlu tranzaksiyası hesabı qeydiyyatdan keçirə bilər. Proqrama qoşulmaq hər hansı təlimatı icra etmək icazəsi vermir.

Tranzaksiyaları məlumat məkanınıza yönləndirilən hər kəsi əhatə etmək üçün redaksiyanın uyğunluq rejimini `enrolled_or_route_default` olaraq təyin edin və operatorlardan proqramı məlumat məkanları kataloqunda göstərmələrini istəyin:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

Qadağa qaydası icazə qaydasından üstündür. Məlumat məkanının `fee_sponsor_program_id` sahəsi yalnız aktiv versiya buna icazə verirsə standart marşrut uyğunluğu yaradır; əməliyyat yenə də öz dəqiq proqramını və versiyasını göstərməlidir. Əvvəlki versiyanın açıq ayırmalarının vaxtı bitənədək aktivləşmə təxirə salına bilər.

İlkin qoşulma xidmətləri üçün bunları loqa yazın:

- istifadəçi hesabı
- sponsor proqramı və redaksiyası
- məlumat məkanı və ya tətbiq
- razılıq bileti və ya idarəetmə qərarı

## 8. Sponsorlu tranzaksiyanın göndərilməsi {#_8-submit-a-sponsored-transaction}

Proqramı qlobal komissiya seçimləri ilə seçin:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

Hər göndərmə eyni ardıcıllıqla aparılır. CLI və SDK köməkçiləri bunu sizin üçün edir:

1. Proqram və redaksiya ilə dəqiq imzalanmamış tranzaksiyanı qurun.
2. `POST /v1/fees/quote` sorğusunu istifadəçinin açarı ilə imzalayın. Qovşaq ödənişləri, proqramın qalan tutumunu və hər ödəniş üçün maksimumu qaytarır.
3. Həmin maksimumları tranzaksiyaya yazın, onu imzalayın və göndərin.

Komissiya təxmini vəsaiti rezerv etmir. Qovşaq tranzaksiyanı qəbul edərkən yenidən yoxlayır, sonra blok yekunlaşana qədər imzalanmış maksimumu rezerv edir.

| SDK | Sponsoru seçmək | Təxmin almaq və imzalamaq | Proqramı oxumaq |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

Komissiya ayarlarını tranzaksiya metaməlumatına yazmayın. `fee_sponsor`, `gas_asset_id` və `gas_limit` açarları rədd edilir.

## Variant 1: istifadəçilər komissiya ödəmir {#pattern-1-users-pay-no-fees}

Bütün şəbəkə komissiyalarını tətbiq və ya operator öz üzərinə götürdükdə bu üsuldan istifadə edin.

Tərtibatçı üçün yoxlama siyahısı:

1. İstifadəçinin adi tranzaksiya məzmununu dəyişməyin.
2. Komissiyanı ödəyən kimi sponsor proqramını və redaksiyanı seçin.
3. Komissiya təxminini alın, sonra istifadəçi kimi imzalayın.
4. Özəl məlumat məkanının marşrutu ilə göndərin.

İstifadəçi hesabında XOR balansı olması lazım deyil. Komissiyaları ödəmək üçün proqramın seyfində `reserve_floor` səviyyəsindən yuxarı kifayət qədər XOR qalmalıdır.

## Variant 2: istifadəçilər lokal tokenlə ödəyir {#pattern-2-users-pay-a-local-token}

İstifadəçilər XOR saxlamamalı olduqda, lakin məlumat məkanı yenə də daxili tətbiq haqqı, kredit xərclənməsi və ya kvota tokeni istədikdə bu üsuldan istifadə edin.

Bu üsulda lokal token tətbiqə edilən ödənişdir. O, şəbəkənin komissiya aktivi deyil. Şəbəkə komissiyasını yenə də sponsor XOR ilə ödəyir.

Məsələn, özəl məlumat məkanında lokal tokendən istifadə edin:

```text
usage#billing.team
```

İlkin qoşulma, abunənin yenilənməsi və ya kvotanın ayrılması zamanı istifadəçilərin balansını `usage#billing.team` ilə doldurun. Sonra istifadəçi tranzaksiyasını atomik edin:

1. lokal tokenləri istifadəçidən sponsora köçürün
2. istənilən tətbiq əməliyyatını yerinə yetirin
3. XOR ödənişini sponsorun etməsi üçün sponsor proqramını seçin

CLI ilə minimal ilkin yoxlama sadəcə XOR komissiyasını sponsorun ödədiyi lokal token köçürməsidir:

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

Real tətbiqdə lokal token ödənişini nəticəsinə zəmanət verilməyən ayrıca tranzaksiya kimi göndərməyin. Həm ödənişi, həm də biznes təlimatını ehtiva edən bir imzalanmış tranzaksiya qurun və ya biznes əməliyyatını tətbiq etməzdən əvvəl lokal tokeni tutan müqavilə giriş nöqtəsi təqdim edin.

Çevirmə siyasətini tətbiqinizdə və ya müqavilənizdə saxlayın:

- hansı əməliyyatın neçə lokal token vahidinə başa gəldiyi
- lokal token daxilolmalarının sponsorun XOR balansının artırılması ilə necə əlaqələndirildiyi
- istifadəçinin balansı çox aşağı olduqda nə baş verdiyi
- proqramın seyfi və ya büdcəsi tükəndikdə nə baş verir

Tranzaksiyadakı hər təlimat, o cümlədən token köçürməsi, proqram redaksiyasının icazə qaydasına uyğun gəlməlidir.

## Uğursuz sponsorlu tranzaksiyaların sazlanması {#debug-failed-sponsored-transactions}

Rədd cavabında sabit kod, təkrar cəhdin kömək edib-etməyəcəyi, reyestrin hündürlüyü, proqram və redaksiya göstərilir:

| Kod | Nəyi yoxlamalı |
| --- | --- |
| `program_not_found`, `revision_not_found` | Sorğudakı proqram ID-sini və ya redaksiya nömrəsini. |
| `program_not_active`, `revision_not_active` | Proqram hazırlanma mərhələsindədir, dayandırılıb və ya bağlanır, yaxud başqa redaksiya aktivdir. |
| `beneficiary_not_eligible` | İstifadəçi proqrama qoşulmayıb və marşrutun uyğun standart proqramı yoxdur. |
| `operation_not_allowed`, `operation_denied` | Heç bir icazə qaydası təlimata uyğun gəlmir və ya qadağa qaydası uyğun gəlir. |
| `fee_asset_not_covered` | Redaksiyada bu komissiya valyutası üçün büdcə yoxdur. |
| `program_transaction_limit_exceeded` | Komissiya `per_transaction` limitindən yüksəkdir. |
| `program_block_budget_exhausted` | Növbəti bloku gözləyin. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | Növbəti epoxanı gözləyin və ya daha yüksək limitli redaksiyanı aktivləşdirin. |
| `vault_insufficient` | Proqramı maliyyələşdirin. Balans `reserve_floor` səviyyəsindən yuxarı qalmalıdır. |
| `invalid_gas_limit`, `signed_limit_exceeded` | Yeni qiymət təklifinə qarşı qaz həddi və imzalanmış maksimumlar. |
| `invalid_program_configuration` | Məlumat məkanı öz reyestr kökünü işlədir və ya proqram qeydi etibarsızdır. |

Nəticəsi qeyri-müəyyən göndərişi araşdırarkən ilkin əməliyyat həşini və haqqın rədd edilmə detallarını saxlayın. Əvəzedici əməliyyat qurmadan əvvəl onun vəziyyətini təsdiqləyin.

2-ci sxemi sazlayarkən sponsorun seyfi doldurmaq üçün istifadə etdiyiniz sərbəst XOR vəsaitini və istifadəçinin token balansını da yoxlayın:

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

## Sponsorun idarə edilməsi {#operate-the-sponsor}

Sponsora xəzinə hesabı kimi yanaşın:

- test şəbəkəsi, hazırlıq mühiti və əsas şəbəkə üçün ayrı-ayrı sponsor açarları saxlayın
- seyfin balansı `reserve_floor` səviyyəsinə çatmazdan əvvəl xəbərdarlıq göndərin
- ölçülmüş trafikə uyğun, `per_beneficiary_epoch` dəyəri aşağı olan limitlər təyin edin
- tətbiqinizdə və ya şlüzünüzdə sponsorlu yazma əməliyyatlarının tezliyini məhdudlaşdırın
- istifadəçilər məlumat məkanını tərk edəndə onları proqramdan çıxarın
- istifadəçi tranzaksiyalarının heşlərini, lokal token ödənişlərini və hər tranzaksiya nəticəsindəki komissiya qəbzini tutuşdurun

Bir istifadəçini `UnenrollFeeSponsorBeneficiary` ilə dayandırın. Bütün proqramı `PauseFeeSponsorProgram` ilə dayandırın:

| Təlimat | Təsiri |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | Yeni sponsorluğu rədd edir. Seyfdən vəsait çıxarmaq olar |
| `BeginCloseFeeSponsorProgram` | Dayandırılmış proqramın bağlanmasına başlayır |
| `WithdrawFeeSponsorProgram` | Dayandırılmış və ya bağlanan proqramın seyfindəki balansı ödəniş hesabına göndərir |
| `CloseFeeSponsorProgram` | Proqramı həmişəlik bağlayır. Onun adı bir daha istifadə edilə bilməz |

Python SDK-da bunların hər biri üçün qurucu var, məsələn, `Instruction.pause_fee_sponsor_program`.

## Əlaqəli səhifələr {#related-pages}

- [SORA Nexus məlumat məkanlarına qoşulma](/az/get-started/sora-nexus-dataspaces.md)
- [Iroha 3-ün CLI ilə idarə edilməsi](/az/get-started/operate-iroha-via-cli.md)
- [Aktivlər](/az/blockchain/assets.md)
- [İcazələr](/az/blockchain/permissions.md)
- [İcazə tokenləri](/az/reference/permissions.md)
- [Haqq siyasəti, proqramın həyat dövrü və qiymət təklifi protokolu](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [Tipləşdirilmiş sponsor proqramı təlimatları](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
