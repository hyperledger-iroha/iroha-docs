---
translation_locale: uz
translation_source: /guide/security/generating-cryptographic-keys.md
translation_source_hash: bfb533793974c711a7283ca957cab05d3c0357f09174d12cae214f0ef7ecacdb
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Kriptografik kalitlarni yaratish {#generating-cryptographic-keys}

Iroha 3 uchun mijoz, tugun va validator kalitlarini yaratishda `kagami keys` buyrug‘idan foydalaning. Butun tugunni tayyorlash uchun esa `kagami node init` buyrug‘ini ishlating. U validator, transport va oqim kalitlarini boshlang‘ich konfiguratsiya bilan birga yaratadi. [Tarmoqni joylashtirish uchun kalitlar](/uz/guide/configure/keys-for-network-deployment.md) bo‘limiga qarang.

## Asosiy foydalanish {#basic-usage}

Iroha manba kodining ishchi nusxasida:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

Ota katalog oldindan mavjud bo‘lishi, maqsadli katalog esa mavjud bo‘lmasligi kerak. Kagami uni faqat siz ocha oladigan qilib yaratadi. `kagami` buyrug‘i `public.key` va `private.key` fayllarini `0600` rejimida yozadi va kalit ma’lumotlarini ekranga chiqarmaydi. `--pop` berilsa, u `pop.hex` faylini ham yozadi.

Kagami fayl tizimida faqat egasiga ruxsat beradigan bu qoidalarni ta’minlay olmaydigan platformalarda `--out-dir` xavfsiz tomonga og‘ib rad etiladi. Maxfiy kalit fayli — shifrlanmagan eksport; u apparat imzolovchi yoki kalitini eksport qilib bo‘lmaydigan ishlab chiqarish imzolovchisi emas. Uni kalitlarni saqlash uchun tasdiqlangan himoyalangan muhitga import qiling, keyin eksport faylini joylashtirishda belgilangan tartib bo‘yicha o‘chiring.

## Algoritmlar {#algorithms}

`--algorithm` berilmasa, Kagami ML-DSA-65 kalitini yaratadi. Eng ko‘p ishlatiladigan variantlar:

| `--algorithm` | Nomi | Nima uchun ishlatiladi |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa` | ML-DSA-65 | Kvant kompyuterlari hujumiga bardosh berishi kerak bo‘lgan hisoblar va validatorlar. Kalitlari va imzolari ancha katta |
| `ed25519` | Ed25519 | Mijoz hisoblari hamda har bir tugunning transport va oqim identifikatorlari |
| `secp256k1` | secp256k1 | Shu egri chiziqqa muhtoj mijoz hisoblari, masalan, mavjud hamyonlardan qayta foydalanish uchun |
| `bls_normal` | BLS-normal | Validatorlar. Bu `kagami node init` buyrug‘ining standart qiymati |

Kagami `ml-dsa-87`, `aigis-sig2-sm3`, `bls_small` va GOST R 34.10-2012 parametrlar to‘plamlarini ham taklif qiladi. U SM2 kalitlarini yaratmaydi.

Kalit faqat uning algoritmiga ruxsat bergan tarmoqda ishlaydi. Hisoblar uchun ruxsat etilgan algoritmlar ro‘yxati genezisda belgilanadigan `crypto_admission_policy_v1` zanjir parametridir. Uni istalgan tugundan o‘qing. Javobda algoritmlar `allowed_signing` maydonida sanab o‘tiladi:

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

Yig‘mangiz qo‘llab-quvvatlaydigan algoritmlarni aniq bilish uchun quyidagini bajaring:

```bash
cargo run --bin kagami -- keys --help
```

## Ishlab chiqish uchun deterministik kalitlar {#deterministic-development-keys}

Qayta hosil qilinadigan sinov ma’lumotlari uchun 64 ta o‘n oltilik belgi bilan kodlangan 32 baytli boshlang‘ich qiymatni bering. Ixtiyoriy `0x` prefiksi ham qabul qilinadi:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

Boshlang‘ich qiymat maxfiy kalit materialidir. Deterministik boshlang‘ich qiymatlardan faqat mahalliy ishlab chiqish va testlar uchun foydalaning. Ishlab chiqarish kalitini operatsion tizimning tasodifiylik manbasidan yaratish uchun `--seed-hex` ni ko‘rsatmang.

## BLS konsensus kalitlari va egalik isbotlari {#bls-consensus-keys-and-proofs-of-possession}

Validatorlar BLS-normal yoki ML-DSA-65 kalitlaridan foydalanadi va bitta tarmoqning barcha validatorlari bir xil algoritmni ishlatadi. Kalitga egalik isboti (PoP) maxfiy kalit operatorda ekanini ko‘rsatadi. BLS-normal kaliti va uning PoP isbotini quyidagicha yarating:

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` faqat `bls_normal` va `ml-dsa` bilan ishlaydi; u kalitlar saqlanadigan katalogga `pop.hex` faylini qo‘shadi. Imzolangan genezis ovoz beruvchi har bir validator uchun mos PoP talab qiladi. Tugun konfiguratsiyasida `trusted_peers_pop` validatorlarni va ularning PoPs isbotlarini sanab o‘tadi. Shu ro‘yxatda yo‘q ishonchli tugunlar kuzatuvchi hisoblanadi. Bo‘sh ro‘yxat hech qanday validatorni belgilamaydi. Tugun yaroqsiz, takrorlangan yoki ishonchli bo‘lmagan tugunga tegishli PoP isbotini rad etadi.

## Kalit fayllarini chiqarish {#custody-output}

`kagami keys` uchun `--out-dir` majburiy va u maxfiy kalit materialini hech qachon standart chiqishga yozmaydi. Yaratilgan katalogdan `public.key`, `private.key` va ixtiyoriy `pop.hex` fayllarini o‘qing. Har bir faylda bitta kanonik qiymat va undan keyin yangi satr belgisi bo‘ladi, shuning uchun fayllarga asoslangan aniq avtomatlashtirish oson:

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

Kagami yordam matnini Markdown formatida to‘liq olish uchun:

```bash
cargo run --bin kagami -- advanced markdown-help
```
