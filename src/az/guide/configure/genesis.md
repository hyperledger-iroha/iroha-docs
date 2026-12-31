---
translation_locale: az
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Genezis {#genesis}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Genezis zəncirin ilkin vəziyyətini müəyyən edir. Redaktə edilə bilən mənbə JSON manifestidir, Iroha 3 qovşağı isə imzalanmış Norito faylını oxuyur. Həmin imzalanmış fayldakı blokun heşi şəbəkə ID-sidir, ona görə də genezis faylları fərqli olan iki şəbəkə eyni zəncir ID-sindən istifadə etsə belə, fərqli şəbəkələrdir.

::: details Defolt genezis mənbə şablonu (defaults/genesis.template.json)

<<< @/snippets/genesis.json

:::

## Fayllar {#files}

Əsas repozitoriyada `defaults/genesis.template.json` yolunda natamam mənbə şablonu var. `.template.json` faylı yoxlana, imzalana və ya qovşaq tərəfindən istifadə edilə bilməz. Kagami ilə yaradılan şəbəkələr tam manifesti və imzalanmış faylı çıxış qovluğuna yazır:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Həm `kagami localnet generate`, həm də `kagami network create` bu faylları yazır:

| Fayl | Tərkibi | Kimə lazımdır |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | Redaktə edilə bilən manifest | Şəbəkəni yaradan şəxsə |
| `genesis.signed.nrt` | İmzalanmış genezis bloku | Hər qovşağa |
| `genesis.expected_hash` | Bir sətirdə şəbəkə ID-si | Hər qovşağa və hər müştəriyə |
| `genesis.public_key` | Genezis imzasını yoxlayan açar | `[genesis]` vasitəsilə hər qovşağa |
| `nexus-amx-context.v1.bin` | İmzanın əhatə etdiyi SORA Nexus ayarları | Oxunaqlı xəta mesajları üçün hər qovşağa |
| `genesis.private_key` | İmza açarı, `network create` üçün `secrets/` qovluğunda | Yalnız yaradana; onu oflayn saxlayın |

Həmin qovluqda yaradılan `README.md` seçilmiş profil üçün dəqiq faylları və işə salma əmrlərini göstərir.

## Qovşağın konfiqurasiyası {#peer-configuration}

Qovşaqlar imzalanmış genezis faylını `[genesis]` bölməsində göstərir. `kagami network create` ilə yaradılmış şəbəkədə bu bölmə ortaq `network.toml` faylındadır:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

Dəyəri birbaşa faylın özündə yazmaq üçün `expected_hash = "hash:..."` istifadə edin. Genezis faylı səhv olan qovşaq işə düşməkdən imtina edir.

Şəbəkədəki bütün qovşaqlarda imzalanmış genezis faylı, onun gözlənilən heşi və genezisin açıq açarı eyni olmalıdır.

## Genezis nəyi sabitləyir {#what-genesis-fixes}

Genezis bir dəfə, 1-ci blok kimi icra olunur. Onun tərkibi belədir:

- zəncir ID-si və konsensus rejimi: `permissioned` və ya `npos`
- hər açar üçün sahiblik sübutu ilə birlikdə ilk validatorlar
- sonradan dəyişə bilməyən blok ritmi
- ilk hesablar, aktivlər, icazələr və zəncirdaxili parametrlər
- hər qovşağın `nexus`, `gov` və `oracle` konfiqurasiyasındakı konsensus ayarlarına kommitment

Validatorların siyahısında 4-dən 31-ə qədər olmaqla dəqiq `3f + 1` qovşaq olmalıdır. Qovşağın öz faylını imzalanmış genezislə necə yoxladığı [Konfiqurasiya və idarəetmə](/az/guide/configure/overview.md) səhifəsində göstərilir.

## Genezisin imzalanması {#signing-genesis}

Manifesti əl ilə redaktə edirsinizsə, qovşaqları işə salmazdan əvvəl onu yoxlayın və imzalayın:

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` validatorlardan birinin yalnız sahibinin oxuya bildiyi qovşaq faylını göstərir. İmzanın qovşaqlarınızın istifadə etdiyi ayarları əhatə etməsi üçün onu ötürün. Faylda `extends` istifadə edilməməlidir. Yeni qovluğa yazın, çünki Kagami başqa ID saxlayan `genesis.expected_hash` faylını əvəz etməkdən imtina edir. Hər üç çıxış faylını bütün qovşaqlara kopyalayın, `genesis.expected_hash` faylını isə müştərilərə verin. Hər imza yaradılma vaxtını daşıyır, ona görə də eyni manifesti yenidən imzalamaq yeni şəbəkə ID-si yaradır.

`GENESIS_PRIVATE_KEY_FILE` sahibinə məxsus, `0600` rejimli, bir sərt keçidi olan adi fayl olmalı, onun içində bir kanonik şəxsi açar multihash dəyəri və sonda yeni sətir simvolu olmalıdır. Kagami simvolik keçidləri rədd edir və heç vaxt genezisin xam şəxsi açarını əmr sətrində qəbul etmir.

Hər iki konsensus rejimində manifest validatorları hər açar üçün sahiblik sübutu ilə birlikdə sadalamalıdır. `kagami localnet generate` və `kagami network create` bu təfərrüatları avtomatik həll edir.

## Genezisin yenidən təsdiqlənməsi {#recommitting-genesis}

Qovşaq genezisi yalnız yaddaşı boş olduqda təsdiqləyir. Yeni genezisi sınamaq üçün qovşaqları dayandırın və yeni qovluqda yeni lokal şəbəkə yaradın. Təkcə vəziyyət qovluğunu silməyin: yaradılmış validatorun açarının yeni olduğunu bəyan etməsi yalnız bir dəfə mümkündür və bundan sonra o, boş tarixçə ilə işə düşməkdən imtina edir.

İşləyən şəbəkədə genezisi əvəz etmək olmaz. Başqa imzalanmış genezis başqa şəbəkə deməkdir və onun qovşaqları köhnə şəbəkənin bloklarını və bağlantılarını rədd edir.
