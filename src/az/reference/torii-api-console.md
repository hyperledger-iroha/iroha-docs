---
translation_locale: az
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API konsolu {#torii-api-console}

Marşrutları nəzərdən keçirmək, sınaq sorğuları göndərmək, curl əmrlərini kopyalamaq və müştəri kodu yaratmaq üçün işləyən Torii son nöqtəsinin cari OpenAPI sənədindən istifadə edin.

<ToriiApiConsole />

## Tələblər {#requirements}

- Torii son nöqtəsi `/openapi.json` faylını təqdim etməlidir.
- Brauzerdə sınaq üçün CORS bu sənədlərin mənbəyinə (origin) icazə verməlidir.
- Brauzer son nöqtəyə birbaşa qoşula bilməlidir.
- Kodun yaradılması üçün Node.js, pnpm və OpenAPI Generator üçün Java icra mühiti lazımdır.

Konsol standart olaraq `https://taira.sora.org` ünvanından istifadə edir. Torii-ni öz kompüterinizdə işlədirsinizsə, lokal inkişaf üçün adətən `http://127.0.0.1:8080` uyğundur.

## Əvvəlcə Taira-nı sınayın {#try-taira-first}

Müştəri kodunu yaratmazdan əvvəl açıq OpenAPI sənədinin kompüterinizdən əlçatan olduğunu yoxlayın:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Sonra konsola `https://taira.sora.org/openapi.json` yapışdırın və `GET /status`, `GET /v1/domains` və ya `GET /v1/assets/definitions` kimi yalnız oxuyan marşrutu sınayın. İmzalanmış tranzaksiya və şəxsi açar axınlarını məxfi dəyərləri işlədiyi mühitdən yükləyən SDK və ya CLI müştərisi üçün saxlayın.

## Yaradılan müştərilər {#generated-clients}

Generator əmri konsolun yüklədiyi eyni canlı OpenAPI sənədindən istifadə edir. Bu, JSON ilə işləyən operator, eksplorer, tətbiq və telemetriya marşrutları üçün faydalıdır.

İmzalanmış reyestr tranzaksiyaları, imzalanmış sorğular və birbaşa Norito ilə işləyən məzmunlar üçün rəsmi Iroha SDK üstünlük verilən seçimdir. OpenAPI müştəriləri sizin üçün imza yaratmır, hesab açarlarını idarə etmir və Norito tranzaksiya gövdələrini kodlaşdırmır.

OpenAPI Generator-un dəstəklədiyi bütün generatorlara baxmaq üçün icra edin:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
