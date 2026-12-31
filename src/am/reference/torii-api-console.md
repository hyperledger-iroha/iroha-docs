---
translation_locale: am
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra

aside: false
pageClass: torii-api-console-page
---

# የTorii API ኮንሶል {#torii-api-console}

መስመሮችን ለመፈተሽ፣ የሙከራ ጥያቄዎችን ለመላክ፣ የcurl ትእዛዞችን ለመቅዳትና የደንበኛ ኮድ ለማመንጨት በሥራ ላይ ካለ የTorii ግንኙነት ነጥብ በቀጥታ የሚገኘውን የOpenAPI ሰነድ ይጠቀሙ።

<ToriiApiConsole />

## መስፈርቶች {#requirements}

- የTorii ግንኙነት ነጥብ `/openapi.json` ማቅረብ አለበት።
- በአሳሽ ለመሞከር CORS ይህ ሰነድ የሚቀርብበትን የመነሻ አድራሻ መፍቀድ አለበት።
- አሳሹ ከግንኙነት ነጥቡ ጋር በቀጥታ መገናኘት መቻል አለበት።
- ኮድ ለማመንጨት Node.js፣ pnpm እና OpenAPI Generator-ን ለማስኬድ የJava ራንታይም ያስፈልጋሉ።

ኮንሶሉ በነባሪ `https://taira.sora.org` ይጠቀማል። Torii በራስዎ ኮምፒውተር ላይ ሲያስኪዱ ለሶፍትዌር ልማት በተለምዶ `http://127.0.0.1:8080` መጠቀም ይችላሉ።

## መጀመሪያ Taira ላይ ይሞክሩ {#try-taira-first}

ደንበኛ ከማመንጨትዎ በፊት ይፋዊውን የOpenAPI ሰነድ ከኮምፒውተርዎ ማግኘት እንደሚችሉ ያረጋግጡ፦

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

ከዚያ `https://taira.sora.org/openapi.json` በኮንሶሉ ውስጥ ይለጥፉና እንደ `GET /status`፣ `GET /v1/domains` ወይም `GET /v1/assets/definitions` ያለ ለንባብ ብቻ የሚያገለግል መስመር ይሞክሩ። የተፈረሙ ግብይቶችንና የግል ቁልፎችን የሚያካትቱ ሂደቶችን ሚስጥራዊ እሴቶችን ፕሮግራሙ ከሚሠራበት አካባቢ በሚጭን የSDK ወይም የCLI ደንበኛ ብቻ ያስኪዱ።

## የመነጩ የደንበኛ ፕሮግራሞች {#generated-clients}

የአመንጪው ትእዛዝ ኮንሶሉ በቀጥታ የሚጭነውን ያንኑ የOpenAPI ሰነድ ይጠቀማል። ይህም JSON ለሚጠቀሙ የኦፕሬተር፣ የመዝገብ አሳሽ፣ የመተግበሪያና የቴሌሜትሪ መስመሮች ይጠቅማል።

ለተፈረሙ የመዝገብ ግብይቶች፣ ለተፈረሙ የንባብ ጥያቄዎችና በNorito ቅርጽ ለሚዘጋጁ ይዘቶች ይፋዊዎቹን የIroha SDK መጠቀም ይመረጣል። የOpenAPI ደንበኞች ፊርማዎችን አያጣምሩልዎትም፣ የመለያ ቁልፎችን አያስተዳድሩልዎትም፣ የግብይት አካላትንም በNorito ወደ ኮድ አይቀይሩልዎትም።

OpenAPI Generator የሚደግፋቸውን አመንጪዎች በሙሉ ለመመርመር ይህን ያስኪዱ፦

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
