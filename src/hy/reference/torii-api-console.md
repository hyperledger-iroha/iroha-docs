---
translation_locale: hy
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API-ի վահանակ {#torii-api-console}

Torii-ի գործող վերջնակետի ընթացիկ OpenAPI փաստաթուղթն օգտագործեք երթուղիները զննելու, փորձնական հարցումներ ուղարկելու, curl հրամանները պատճենելու և կլիենտի կոդ գեներացնելու համար։

<ToriiApiConsole />

## Պահանջներ {#requirements}

- Torii-ի վերջնակետը պետք է հասանելի դարձնի `/openapi.json`-ը։
- Դիտարկիչով փորձարկելու համար CORS-ը պետք է թույլատրի փաստաթղթերի այս կայքի ծագման հասցեն (origin)։
- Դիտարկիչը պետք է կարողանա ուղղակիորեն հասնել վերջնակետին։
- Կոդի գեներացման համար անհրաժեշտ են Node.js, pnpm և Java կատարման միջավայր՝ OpenAPI Generator-ի համար։

Վահանակը լռելյայն օգտագործում է `https://taira.sora.org`-ը։ Տեղային մշակման դեպքում, երբ Torii-ն աշխատում է ձեր համակարգչում, սովորաբար հարմար է `http://127.0.0.1:8080`-ը։

## Նախ փորձեք Taira-ն {#try-taira-first}

Կլիենտ գեներացնելուց առաջ ստուգեք, որ OpenAPI-ի հանրային փաստաթուղթը հասանելի է ձեր համակարգչից՝

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Այնուհետև `https://taira.sora.org/openapi.json`-ը տեղադրեք վահանակում և փորձեք միայն ընթերցման երթուղի, օրինակ՝ `GET /status`, `GET /v1/domains` կամ `GET /v1/assets/definitions`։ Ստորագրված գործարքների և գաղտնի բանալիների հետ աշխատանքը թողեք SDK կամ CLI կլիենտի համար, որը գաղտնի տվյալները բեռնում է ձեր ծրագրի միջավայրից։

## Գեներացված կլիենտներ {#generated-clients}

Գեներատորի հրամանն օգտագործում է ընթացիկ OpenAPI-ի նույն փաստաթուղթը, որը բեռնում է վահանակը։ Սա օգտակար է օպերատորի, էքսփլորերի, հավելվածների և տելեմետրիայի JSON երթուղիների համար։

Մատյանի ստորագրված գործարքների, ստորագրված հարցումների և Norito-ով կոդավորված բովանդակությունների համար նախընտրեք Iroha-ի պաշտոնական SDK-ները։ OpenAPI կլիենտները ձեր փոխարեն ստորագրություններ չեն կազմում, հաշիվների բանալիներ չեն կառավարում և գործարքների Norito մարմիններ չեն կոդավորում։

OpenAPI Generator-ի աջակցած բոլոր գեներատորները տեսնելու համար գործարկեք՝

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
