---
translation_locale: az
translation_source: /guide/security/generating-cryptographic-keys.md
translation_source_hash: bfb533793974c711a7283ca957cab05d3c0357f09174d12cae214f0ef7ecacdb
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Kriptoqrafik açarların yaradılması {#generating-cryptographic-keys}

Iroha 3 üçün müştəri, qovşaq və validatorların açar materialını yaratmaqdan ötrü `kagami keys` əmrindən istifadə edin. Bütöv qovşağı hazırlamaq üçün isə onun əvəzinə `kagami node init` əmrindən istifadə edin. O, validatorun açarını, nəqliyyat və axın yayımı açarlarını başlanğıc konfiqurasiya ilə birlikdə yaradır. [Şəbəkənin yerləşdirilməsi üçün açarlar](/az/guide/configure/keys-for-network-deployment.md) səhifəsinə baxın.

## Əsas istifadə {#basic-usage}

Iroha mənbə kodunun işçi nüsxəsindən:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

Üst qovluq artıq mövcud olmalı, hədəf qovluq isə mövcud olmamalıdır. Kagami onu elə yaradır ki, yalnız siz aça bilərsiniz. `kagami` əmri `public.key` və `private.key` fayllarını `0600` rejimi ilə yazır və açar materialını ekrana çıxarmır. `--pop` ilə o, `pop.hex` faylını da yazır.

Kagami yalnız sahibin girişinə icazə verən bu fayl sistemi qaydalarını tətbiq edə bilmədiyi platformalarda `--out-dir` rədd edilir. Şəxsi açar faylı aparatla qorunan və ya ixrac edilə bilməyən real istismar imzalayanı deyil, şifrələnməmiş ixracdır. Onu təsdiqlənmiş kastodi sərhədinə idxal edin və ixrac faylını yerləşdirmənin proseduruna uyğun silin.

## Alqoritmlər {#algorithms}

`--algorithm` göstərilmədikdə Kagami ML-DSA-65 açarı yaradır. Ən çox seçilənlər bunlardır:

| `--algorithm` | Adı | Nə üçün istifadə olunur |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa` | ML-DSA-65 | Kvant kompüterlərinin hücumlarına davam gətirməli olan hesablar və validatorlar. Açarlar və imzalar xeyli böyükdür |
| `ed25519` | Ed25519 | Müştəri hesabları, həmçinin hər qovşağın nəqliyyat və axın yayımı kimlikləri |
| `secp256k1` | secp256k1 | Bu əyriyə ehtiyacı olan müştəri hesabları, məsələn, mövcud pulqabılardan yenidən istifadə etmək üçün |
| `bls_normal` | BLS-normal | Validatorlar. Bu, `kagami node init` əmrinin standart dəyəridir |

Kagami `ml-dsa-87`, `aigis-sig2-sm3`, `bls_small` və GOST R 34.10-2012 parametr dəstlərini də təklif edir. O, SM2 açarları yaratmır.

Açar yalnız onun alqoritminə icazə verən şəbəkədə işləyir. Hesablar üçün icazə verilən alqoritmlərin siyahısı genezisdə təyin edilən `crypto_admission_policy_v1` zəncir parametridir. Onu istənilən qovşaqdan oxuyun. Cavabda alqoritmlər `allowed_signing` sahəsində sadalanır:

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

Yığmanızın dəstəklədiyi dəqiq alqoritmləri bununla yoxlayın:

```bash
cargo run --bin kagami -- keys --help
```

## Tərtibat üçün deterministik açarlar {#deterministic-development-keys}

Təkrar yaradıla bilən sınaq verilənləri üçün 64 onaltılıq simvol kimi kodlaşdırılmış 32 baytlıq ilkin dəyər (seed) ötürün. İstəyə bağlı `0x` prefiksi qəbul edilir:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

İlkin dəyər (seed) şəxsi açar materialıdır. Deterministik ilkin dəyərlərdən yalnız lokal inkişaf və testlər üçün istifadə edin. Əməliyyat sisteminin təsadüfi ədədlərindən real istismar açarı yaratmaq üçün `--seed-hex` seçimini yazmayın.

## BLS konsensus açarları və sahiblik sübutları {#bls-consensus-keys-and-proofs-of-possession}

Validatorlar BLS-normal və ya ML-DSA-65 açarlarından istifadə edir və bir şəbəkənin bütün validatorları eyni alqoritmlə işləyir. Sahiblik sübutu (PoP) operatorda şəxsi açarın olduğunu göstərir. BLS-normal açarını və onun PoP dəyərini bu əmrlə yaradın:

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` yalnız `bls_normal` və `ml-dsa` ilə etibarlıdır; o, kastodi qovluğuna `pop.hex` faylını əlavə edir. İmzalanmış genezis səs verən hər validatorun uyğun PoP dəyərini tələb edir. Qovşaq konfiqurasiyasında `trusted_peers_pop` validatorları və onların PoPs siyahısını göstərir. Bu siyahıda olmayan etibarlı qovşaqlar müşahidəçidir. Boş siyahı heç bir validatoru müəyyən etmir; qovşaq etibarsız, təkrarlanan və ya etibarlı olmayan qovşağa aid PoP dəyərini rədd edir.

## Açarların yazıldığı çıxış qovluğu {#custody-output}

`kagami keys` `--out-dir` tələb edir və heç vaxt şəxsi açar materialını standart çıxışa yazmır. Yaradılmış qovluqdan `public.key`, `private.key` və istəyə bağlı `pop.hex` fayllarını oxuyun. Hər faylda bir kanonik dəyər və ondan sonra yeni sətir simvolu var; bu, fayllara əsaslanan aydın avtomatlaşdırmanı asanlaşdırır:

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

Kagami-nin tam yardım mətnini Markdown formatında almaq üçün:

```bash
cargo run --bin kagami -- advanced markdown-help
```
