---
translation_locale: uz
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API konsoli {#torii-api-console}

Marshrutlarni ko‘zdan kechirish, sinov so‘rovlarini yuborish, curl buyruqlarini nusxalash va mijoz kodini yaratish uchun ishlayotgan Torii so‘nggi nuqtasidagi jonli OpenAPI hujjatidan foydalaning.

<ToriiApiConsole />

## Talablar {#requirements}

- Torii so‘nggi nuqtasi `/openapi.json` ni taqdim etishi shart.
- Brauzerda sinash uchun CORS shu hujjatlar sayti manbasiga ruxsat berishi kerak.
- Brauzer so‘nggi nuqtaga bevosita yetib bora olishi shart.
- Kod yaratish uchun Node.js, pnpm va OpenAPI Generator uchun Java bajarish muhiti kerak.

Konsol standart holatda `https://taira.sora.org` dan foydalanadi. Torii xizmatini o‘z kompyuteringizda ishga tushirganingizda mahalliy ishlab chiqish odatda `http://127.0.0.1:8080` bilan ishlaydi.

## Avval Taira tarmog‘ini sinab ko‘rish {#try-taira-first}

Mijoz yaratishdan oldin kompyuteringizdan ommaviy OpenAPI hujjatiga yetib borish mumkinligini tekshiring:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Keyin konsolga `https://taira.sora.org/openapi.json` ni joylang va `GET /status`, `GET /v1/domains` yoki `GET /v1/assets/definitions` kabi faqat o‘qiydigan marshrutni sinab ko‘ring. Imzolangan tranzaksiyalar va maxfiy kalit bilan bog‘liq jarayonlarni sirlarni bajarish muhitingizdan yuklaydigan SDK yoki CLI mijozida bajaring.

## Yaratilgan mijozlar {#generated-clients}

Generator buyrug‘i konsol yuklaydigan o‘sha jonli OpenAPI hujjatidan foydalanadi. Bu JSON formatidagi operator, eksplorer, ilova va telemetriya marshrutlari uchun foydali.

Imzolangan reyestr tranzaksiyalari, imzolangan so‘rovlar va bevosita Norito formatidagi foydali yuklar uchun rasmiy Iroha SDK to‘plamlarini afzal ko‘ring. OpenAPI mijozlari siz uchun imzo tuzmaydi, hisob kalitlarini boshqarmaydi va Norito tranzaksiya tanalarini kodlamaydi.

OpenAPI Generator qo‘llab-quvvatlaydigan barcha generatorlarni ko‘rish uchun quyidagini ishga tushiring:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
