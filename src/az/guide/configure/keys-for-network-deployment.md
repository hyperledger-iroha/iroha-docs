---
translation_locale: az
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: d92050e0023cd96d0f477afdef35bbfa854482e3e9f135011918de8c3d57a261
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Şəbəkənin yerləşdirilməsi üçün açarlar {#keys-for-network-deployment}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Hər şəbəkəyə müştərilər, validatorlar, qovşaq bağlantıları və genezisin imzalanması üçün ayrı-ayrı açar materialı lazımdır. Bu səhifə açarları, onların hər birinin harada saxlandığını və necə yaradıldığını göstərir.

## Açarlar harada istifadə olunur {#where-keys-are-used}

| Açar | Alqoritm | Şəxsi açarın yeri | Açıq açarın yeri |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Validatorun kimliyi | BLS-normal və ya ML-DSA-65 | `<data_dir>/secrets/validator.key` | Qovşaq faylındakı `public_key` və `network.toml` faylındakı `trusted_peers` |
| Nəqliyyat kimliyi | Ed25519 | `<data_dir>/secrets/transport.key` | Şəxsi açardan törədilir |
| Axın yayımı kimliyi | Ed25519 | `<data_dir>/secrets/streaming.key` | Şəxsi açardan törədilir |
| Genezisin imza açarı | ML-DSA-65 və ya Ed25519 | Yaradılmış şəbəkənin `secrets/genesis.private_key` faylı | `network.toml` faylındakı `[genesis].public_key` |
| Müştəri hesabının açarı | Şəbəkənin icazə verdiyi istənilən alqoritm | `client.toml` faylındakı `private_key_file` və ya `private_key` | `[account].public_key` və zəncirdə qeydiyyatdan keçmiş hesab |

Qovşaq faylında şəxsi açarlar olmur. `iroha3d` açar faylını yalnız o, tək sərt keçidi olan və ancaq sahibinin oxuya bildiyi adi fayl olduqda qəbul edir. O, çatışmayan nəqliyyat və ya axın yayımı açarını ilk işə düşmədə yaradır. `validator.key` faylını isə heç vaxt yaratmır və əvəz etmir.

Validatorların hər birinin `trusted_peers_pop` siyahısında sahiblik sübutu da var. O, operatorda validatorun şəxsi açarının olduğunu sübut edir. Hər iki konsensus rejimində belə sübut validatorların hər biri üçün lazımdır:

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

Sübutu olmayan etibarlı qovşaq müşahidəçidir. Siyahı boşdursa, validatorlar yoxdur.

## Lokal şəbəkələr {#local-networks}

Lokal və ya test yerləşdirmələri üçün bütün bu faylları Kagami-yə birlikdə yaratdırın:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

## Ayrı-ayrı maşınlardakı şəbəkələr {#networks-on-separate-machines}

Validatorların hər birinin açarlarını onları istifadə edəcək maşında yaradın. Hər serverdə:

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

Bu, üç qovşaq açarını `./node/secrets/` qovluğuna yazır və başlanğıc `./node/config.toml` faylını yaradır. Əmr mövcud açarları əvəz etməkdən imtina edir. Çıxışın son sətirləri arasında yalnız açıq dəyərləri olan `validator:` sətri var. Həmin sətri şəbəkəni yaradan şəxsə göndərin; o, sonra bunu işə salır:

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

Bu əmr `./network/secrets/` qovluğunda genezisin imza açarını və operator hesabının açarını yaradır. Həmin qovluğu heç vaxt paylaşmayın. Hər qovşağa lazım olan fayllarda şəxsi açarlar yoxdur. İlk işə salma da daxil olmaqla tam prosedur üçün [Qovşaqların idarə edilməsi](/az/guide/configure/peer-management.md#create-the-first-validators) səhifəsinə baxın.

Mövcud SORA Nexus şəbəkəsi üçün müşahidəçi hazırlamaq məqsədilə addım-addım axından istifadə edin:

```bash
kagami wizard
```

## Ayrı-ayrı açar cütlərinin yaradılması {#generate-individual-key-pairs}

Ayrıca açar materialı üçün `kagami keys` istifadə edin:

```bash
kagami keys --algorithm ed25519 \
  --out-dir ./client-key
```

`--algorithm` olmadıqda əmr ML-DSA-65 açarı yaradır.

Validatorların açar materialına sahiblik sübutunu da daxil edin. `--pop` `bls_normal` və `ml-dsa` ilə işləyir:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--seed-hex` seçimini yalnız təkrar yaradıla bilən inkişaf sınaq verilənləri üçün dəqiq 32 baytlıq onaltılıq məxfi dəyərlə istifadə edin. Real istismar yerləşdirməsində onu yazmayın ki, Kagami əməliyyat sisteminin təsadüfi ədədlərindən istifadə etsin, sonra şifrələnməmiş şəxsi açar ixracını təsdiqlənmiş kastodi sərhədinə keçirin. Əmr heç vaxt şəxsi açarları çap etmir.

## Qovşaqların uyğunluğu {#peer-consistency}

Bütün validatorlarda eyni imzalanmış genezis, etibarlı qovşaqların açıq açarları və validatorların sahiblik sübutları olmalıdır. Hər qovşağa eyni `network.toml` faylını vermək bunu təmin edir. Bir qovşaq açarının çatışmaması və ya uyğunsuzluğu şəbəkənin işə düşməsinə və ya konsensusa çatmasına mane ola bilər.

Şəbəkəyə ən azı dörd validatorun iştirakı lazımdır və bu say `3f + 1` olmalıdır: 4, 7, 10 və bu qayda ilə 31-ə qədər. Hər qovşağın öz şəxsi açarı olmalıdır, lakin bütün qovşaq konfiqurasiyalarına eyni etibarlı qovşaqlar dəsti lazımdır.

## Müştəri hesabları {#client-accounts}

`client.toml` faylındakı müştəri hesabı zəncirdə artıq mövcud olmalıdır. Onu genezis manifesti və ya sonrakı tranzaksiya qeydiyyatdan keçirə bilər. Genezisi imzalayan kimlikdən uzunmüddətli tətbiq hesabı kimi istifadə etməyin; genezis imtiyazları yalnız genezis dövrəsində qüvvədədir və real istismar müştəriləri öz hesablarından və rollarından istifadə etməlidir.
