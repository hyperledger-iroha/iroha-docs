---
translation_locale: mn
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API консол {#torii-api-console}

Ажиллаж буй Torii төгсгөлийн цэгийн бодит OpenAPI баримт бичгийг ашиглан маршрутуудыг үзэж, туршилтын хүсэлт илгээж, curl командуудыг хуулж, клиент код үүсгэнэ үү.

<ToriiApiConsole />

## Шаардлага {#requirements}

- Torii төгсгөлийн цэг `/openapi.json`-г нээлттэй болгосон байх ёстой.
- Хөтчөөр туршихад CORS энэ баримт бичгийн эх үүсвэрийг (origin) зөвшөөрсөн байх шаардлагатай.
- Хөтөч төгсгөлийн цэгт шууд хандаж чаддаг байх ёстой.
- Код үүсгэхэд Node.js, pnpm, мөн OpenAPI Generator-т зориулсан Java-ийн ажиллах орчин шаардлагатай.

Консол анхдагчаар `https://taira.sora.org`-ийг ашиглана. Torii-г өөрийн компьютер дээр ажиллуулбал дотоод хөгжүүлэлтэд ихэвчлэн `http://127.0.0.1:8080` тохирно.

## Эхлээд Taira дээр туршиж үзэх {#try-taira-first}

Клиент үүсгэхээс өмнө нийтийн OpenAPI баримт бичигт өөрийн компьютерээс хүрч чадаж байгааг шалгана уу:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Дараа нь `https://taira.sora.org/openapi.json`-ийг консолд буулгаж, `GET /status`, `GET /v1/domains`, `GET /v1/assets/definitions` зэрэг зөвхөн унших маршрутыг туршина уу. Гарын үсэгтэй гүйлгээ, хувийн түлхүүртэй урсгалыг нууц утгыг таны ажиллах орчноос ачаалдаг SDK эсвэл CLI клиентэд үлдээнэ үү.

## Үүсгэсэн клиентүүд {#generated-clients}

Код үүсгэх команд нь консолын ачаалдагтай ижил бодит OpenAPI баримт бичгийг ашиглана. Энэ нь операторын, эксплорерын, аппликейшний, телеметрийн JSON маршрутуудад хэрэгтэй.

Гарын үсэгтэй бүртгэлийн гүйлгээ, гарын үсэгтэй лавлах хүсэлт, Norito хэлбэрийн агуулгад Iroha-ийн албан ёсны SDK-ийг илүүд үзнэ үү. OpenAPI клиент гарын үсэг бүрдүүлэх, дансны түлхүүр удирдах, Norito гүйлгээний бие кодлохыг таны өмнөөс хийдэггүй.

OpenAPI Generator-ийн дэмждэг бүх үүсгэгчийг үзэхийн тулд дараахыг ажиллуулна уу:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
