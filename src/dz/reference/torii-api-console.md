---
translation_locale: dz
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: gpt-6.3-astra

aside: false
pageClass: torii-api-console-page
---

# Torii API ཀོན་སོལ {#torii-api-console}

གཡོག་བཀོལ་ཏེ་ཡོད་མི་ Torii མཐུད་ས་ལས་ད་ལྟོའི་ OpenAPI ཡིག་ཆ་ལག་ལེན་འཐབ་སྟེ་ འགྲུལ་ལམ་ཚུ་ཞིབ་དཔྱད་འབད་ བརྟག་དཔྱད་ཞུ་བ་གཏང་ curl བརྡ་བཀོད་ཚུ་འདྲ་བཤུས་རྐྱབ་ དེ་ལས་ཞབས་ཏོག་ལེན་མིའི་ཀོཌི་བཟོ།

<ToriiApiConsole />

## དགོས་མཁོ {#requirements}

- Torii མཐུད་ས་ལས་ `/openapi.json` ཐོབ་དགོ།
- བརྡ་འཚོལ་པ་ནང་བརྟག་དཔྱད་འབད་ནི་ལུ་ CORS གིས་ཡིག་ཆ་འདི་གི་འབྱུང་ས་ལུ་གནང་བ་བྱིན་དགོ།
- བརྡ་འཚོལ་པ་གིས་མཐུད་ས་ལུ་ཐད་ཀར་མཐུད་ཚུགས་དགོ།
- ཀོཌི་བཟོ་ནི་ལུ་ Node.js དང་ pnpm དེ་ལས་ OpenAPI Generator གྱི་དོན་ལུ་ Java གཡོག་བཀོལ་མ་ལག་ཅིག་དགོ།

ཀོན་སོལ་གྱི་སྔོན་སྒྲིག་འདི་ `https://taira.sora.org` ཨིན། རང་གི་གློག་རིག་གུ་ Torii གཡོག་བཀོལཝ་ད་ས་གནས་ཀྱི་གོང་འཕེལ་ལུ་སྤྱིར་བཏང་ `http://127.0.0.1:8080` གིས་ལཱ་འབདཝ་ཨིན།

## དང་པ་ Taira གུ་འབད་བལྟ། {#try-taira-first}

ཞབས་ཏོག་ལེན་མི་མ་བཟོ་བའི་ཧེ་མ་ རང་གི་གློག་རིག་ལས་མི་མང་གི་ OpenAPI ཡིག་ཆ་ཐོབ་ཚུགས་མི་ཚུགས་བལྟ:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

དེ་ལས་ `https://taira.sora.org/openapi.json` ཀོན་སོལ་ནང་སྦྱར་ཏེ་ `GET /status`, `GET /v1/domains` ཡང་ན་ `GET /v1/assets/definitions` བཟུམ་གྱི་ལྷག་ནི་རྐྱངམ་ཅིག་གི་འགྲུལ་ལམ་ཅིག་འབད་བལྟ། མིང་རྟགས་བཀོད་མི་ཚོང་འབྲེལ་དང་སྒེར་གྱི་ལྡེ་མིག་གི་བྱ་རིམ་ཚུ་ རང་གི་གཡོག་བཀོལ་མཐའ་འཁོར་ལས་གསང་བ་ལེན་མི་ SDK ཡང་ན་ CLI ཞབས་ཏོག་ལེན་མི་ལུ་ཟུར་བཞག་འབད།

## བཟོ་བཏོན་འབད་མི་ཞབས་ཏོག་ལེན་མི {#generated-clients}

བཟོ་ཆས་ཀྱི་བརྡ་བཀོད་ཀྱིས་ཀོན་སོལ་གྱིས་མངོན་གསལ་འབད་མི་ད་ལྟོའི་ OpenAPI ཡིག་ཆ་དེ་རང་ལག་ལེན་འཐབ་ཨིན། འདི་ JSON ལག་ལེན་འཐབ་མི་བཀོལ་སྤྱོད་པ་ འཚོལ་ཞིབ་ཆས་ གློག་རིམ་དང་རྒྱང་འཇལ་གནད་སྡུད་ཀྱི་འགྲུལ་ལམ་ཚུ་ལུ་ཕན་ཐོགས།

མིང་རྟགས་བཀོད་མི་རྩིས་དེབ་ཀྱི་ཚོང་འབྲེལ་དང་འདྲི་དཔྱད་ དེ་ལས་ Norito རང་ལུགས་ཀྱི་ནང་དོན་གནད་སྡུད་ལུ་གཞུང་འབྲེལ་ Iroha SDK ལུ་གཙོ་རིམ་བྱིན། OpenAPI ཞབས་ཏོག་ལེན་མི་ཚུ་གིས་ཁྱོད་ཀྱི་ཚབ་ལུ་མིང་རྟགས་བསྡུ་སྒྲིག་ རྩིས་ཐོའི་ལྡེ་མིག་འཛིན་སྐྱོང་ཡང་ན་ Norito ཚོང་འབྲེལ་ནང་དོན་ཨེན་ཀོཌི་འབད་ནི་ཚུ་མི་འབད།

OpenAPI Generator གྱིས་རྒྱབ་སྐྱོར་འབད་མི་བཟོ་ཆས་ག་ར་བལྟ་ནི་ལུ་འདི་གཡོག་བཀོལ:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
