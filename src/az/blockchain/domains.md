---
translation_locale: az
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Domenlər {#domains}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Domenlər `World` strukturunda qeydiyyatdan keçirilmiş adlandırılmış ad məkanlarıdır. Domen adına onun ana məlumat məkanı əlavə olunur, ona görə də kanonik identifikator belədir:

```text
domain.dataspace
```

Məsələn, `payments.universal` adı `universal` məlumat məkanındakı `payments` domenini bildirir.

Bir məlumat məkanında iki bank ayrı-ayrı domenlərə sahib ola bilər. Filialların da öz domenləri ola bilər. Ortaq mükafat proqramının domenini idarə etməyi bir hesaba həvalə etmək olar. Hər bir təxəllüsün hansı hesabı göstərdiyini ayrıca müəyyənləşdirin. Yerli adların üst-üstə düşməsi hesabların eyni olduğunu sübut etmir.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## Struktur {#structure}

Qeydiyyatdan keçmiş `Domain` obyektinin tərkibi belədir:

- `id`: məlumat məkanı ilə tam müəyyənləşdirilmiş `DomainId`
- `logo`: domen loqotipi üçün istəyə bağlı `SoraFS` URI-si
- `metadata`: ixtiyari açar-dəyər metaməlumatı
- `owned_by`: domenin sahibi olan hesab, adətən onu qeydiyyatdan keçirmiş hesab

Domeni yaratmaq üçün istifadə olunan ilkin məzmun `NewDomain` strukturudur. O, `id`, istəyə bağlı `logo` və ilkin `metadata` sahələrini daşıyır. İcra mühiti `owned_by` sahəsini səlahiyyətli hesaba əsasən doldurur. Adi müştərilər bu məzmunu birbaşa göndərmir.

## Qeydiyyat {#registration}

Domen adətən ləqəb quraşdırmasının deklarativ axını ilə yaradılır. Bu, SNS icarəsini, sahibin imkanlarını, qiymət qorumasını və domen sətrini bir atomik `EnsureAlias` tranzaksiyasında saxlayır. `Register::Domain` yalnız genezis blokunda işləyir və `ledger domain` əmrinin `register` alt əmri yoxdur.

SDK və ya ilkin qoşulma xidməti ilə məxfi dəyər saxlamayan `AliasSetupPlanRequestV1` niyyətini yaradın, sonra CLI ilə onu canlı vəziyyət üzrə planlaşdırın və məhz həmin planı göndərin:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

Niyyət `payments.universal` domenini, onun ədədi məlumat məkanını, kanonik I105 sahibini, icarəyə götürmə müddətini və siyasət və ödəniş üzrə cari qiymət qorumasını müəyyən edir. Planlaşdırıcının son nöqtəsi `POST /v1/aliases/setup/plan` marşrutudur; onun qaytardığı plan şəbəkəyə, səlahiyyətli hesaba, vəziyyətə və son müddətə bağlıdır. Domenin silinməsi üçün yenə də [`Unregister`](/az/blockchain/instructions.md#un-register) istifadə olunur.

Domenin sahibi domeni silə, başqa hesaba köçürə, onun daxilində aktiv təriflərini və NFT qeydiyyatdan keçirə bilər. Digər hesablara `CanUnregisterDomain` kimi [icazə tokeni](/az/reference/permissions.md) lazımdır. Domen metaməlumatını sahib və ya `CanModifyDomainMetadata` icazəsi olan hesab [`SetKeyValue` və `RemoveKeyValue`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) ilə yeniləyə bilər.

## Taira-da sınayın {#try-it-on-taira}

İctimai Taira test şəbəkəsində hazırda görünən domenlərin siyahısını alın:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Açıq zolaq kataloqunu məlumat məkanı ləqəbləri ilə uyğunlaşdırın:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Tətbiq domenin mövcudluğunu yoxlamalıdırsa, birinci əmrdən istifadə edin. Məlumat məkanı ilə əlaqəli zolaqları, o cümlədən hər zolağın açıq və ya məhdud görünməsini və əsas zolağa nəzərən sinxronizasiya vəziyyətini araşdırmaq üçün zolaq kataloqundan istifadə edin.

Domenin qurulması komissiya ödənilən yazma əməliyyatıdır. Onu Taira-da sınamazdan əvvəl [Taira-da test XOR-unun alınması](/az/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) səhifəsində təsvir edildiyi kimi imzalayanın balansını faucet xidməti ilə doldurun:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Test şəbəkəsində təkrar icralarda niyyəti hər dəfə unikal domen adı üçün qurun və Taira-nın cari siyasətindən və komissiya aktivinin qiymət qorumasından istifadə edin. Lokal şəbəkə və ya Minamoto üçün hazırlanmış plandan təkrar istifadə etməyin.

## Digər obyektlərlə əlaqə {#relationship-to-other-entities}

Domenlər reyestr obyektlərini qruplaşdırır və domenə aid məlumat üçün ad məkanı təqdim edir. Aktiv tərifi domenə aid ola bilər, NFT və RWA identifikatorlarının tərkibində domen olur, sorğular isə domenləri sadalaya və ya domenə aid obyektləri tapa bilər. Hesab identifikatorlarının tərkibində domen yoxdur, lakin hesablar domenlərə sahib ola və tərifləri domenlərdə yerləşən aktivləri saxlaya bilər.

Həmçinin bax:

- [Qlobal vəziyyət](/az/blockchain/world.md)
- [Aktivlər](/az/blockchain/assets.md)
- [Metaməlumat](/az/blockchain/metadata.md)
- [Adlandırma qaydaları](/az/reference/naming.md)
