---
translation_locale: es
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Consola de la API de Torii {#torii-api-console}

Usa el documento OpenAPI de un endpoint de Torii en funcionamiento para examinar rutas, enviar solicitudes de prueba, copiar comandos curl y generar código de cliente.

<ToriiApiConsole />

## Requisitos {#requirements}

- El endpoint de Torii debe exponer `/openapi.json`.
- Las pruebas en el navegador requieren que CORS permita el origen de esta documentación.
- El navegador debe poder acceder directamente al endpoint.
- La generación de código requiere Node.js, pnpm y un entorno de ejecución de Java para OpenAPI Generator.

La consola usa `https://taira.sora.org` de forma predeterminada. El desarrollo local suele funcionar con `http://127.0.0.1:8080` cuando ejecutas Torii en tu equipo.

## Probar primero con Taira {#try-taira-first}

Antes de generar un cliente, comprueba que puedes acceder al documento OpenAPI público desde tu equipo:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

Después pega `https://taira.sora.org/openapi.json` en la consola y prueba una ruta de solo lectura como `GET /status`, `GET /v1/domains` o `GET /v1/assets/definitions`. Deja los flujos con transacciones firmadas y claves privadas para un cliente de SDK o de CLI que cargue los secretos desde tu entorno de ejecución.

## Clientes generados {#generated-clients}

El comando del generador usa el mismo documento OpenAPI en vivo que carga la consola. Resulta útil para las rutas JSON de operador, explorador, aplicación y telemetría.

Para transacciones firmadas del libro mayor, consultas firmadas y cargas útiles nativas de Norito, da preferencia a los SDK oficiales de Iroha. Los clientes OpenAPI no preparan firmas, no administran claves de cuenta ni codifican por ti los cuerpos de transacción Norito.

Para examinar todos los generadores que admite OpenAPI Generator, ejecuta:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
