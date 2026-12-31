---
translation_locale: fr
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Console de l’API Torii {#torii-api-console}

Utilisez le document OpenAPI à jour d’un point de terminaison Torii en service pour examiner les routes, envoyer des requêtes de test, copier des commandes curl et générer du code client.

<ToriiApiConsole />

## Exigences {#requirements}

- Le point de terminaison Torii doit exposer `/openapi.json`.
- Les tests dans un navigateur exigent que CORS autorise l’origine de cette documentation.
- Le navigateur doit pouvoir joindre directement le point de terminaison.
- La génération de code nécessite Node.js, pnpm et un environnement d’exécution Java pour OpenAPI Generator.

La console utilise `https://taira.sora.org` par défaut. Pour le développement local, `http://127.0.0.1:8080` convient généralement lorsque vous exécutez Torii sur votre machine.

## Essayer d’abord Taira {#try-taira-first}

Avant de générer un client, vérifiez que le document OpenAPI public est joignable depuis votre machine :

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Collez ensuite `https://taira.sora.org/openapi.json` dans la console et essayez une route en lecture seule telle que `GET /status`, `GET /v1/domains` ou `GET /v1/assets/definitions`. Réservez les parcours qui utilisent des transactions signées et des clés privées à un client SDK ou CLI qui charge les secrets depuis votre environnement d’exécution.

## Clients générés {#generated-clients}

La commande de génération utilise le même document OpenAPI en direct que celui que charge la console. C’est utile pour les routes JSON d’opérateur, d’explorateur, d’application et de télémétrie.

Pour les transactions signées du registre, les requêtes signées et les charges utiles natives Norito, préférez les SDK officiels d’Iroha. Les clients OpenAPI n’assemblent pas les signatures, ne gèrent pas les clés de compte et n’encodent pas à votre place les corps de transaction Norito.

Pour examiner tous les générateurs pris en charge par OpenAPI Generator, exécutez :

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
