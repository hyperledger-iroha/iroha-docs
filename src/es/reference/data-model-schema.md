---
translation_locale: es
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Esquema del modelo de datos {#data-model-schema}

El esquema del modelo de datos enumera todos los tipos que Iroha usa en transacciones, consultas, eventos y estado almacenado. Úsalo para generar tipos para un cliente o para comparar dos compilaciones.

## Obtener el esquema completo {#get-the-full-schema}

Kagami escribe como JSON el esquema de su propia compilación:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

Compila `kagami` desde la misma revisión del código fuente que el nodo al que se dirige tu integración, y guarda el archivo junto a la compilación que describe. El repositorio también contiene el archivo de esta revisión como [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json).

El archivo es un único objeto JSON. Cada clave es un nombre de tipo, y cada valor describe cómo se construye el tipo a partir de otros. Por ejemplo, busca los nombres que contienen `Transfer` y después muestra una definición:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Añade `--genesis-out <FILE>` para escribir también el esquema del manifiesto de génesis.

## Comprobar un nodo en ejecución {#check-a-running-node}

Torii sirve un resumen en `GET /v1/schema`. Contiene el número de tipos de cada clase y los primeros 64 nombres de tipo en orden alfabético. No contiene definiciones de tipos.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Si los recuentos son distintos, los dos nodos ejecutan modelos de datos diferentes. Que sean iguales no demuestra que los modelos sean los mismos, así que para eso usa revisiones del código fuente coincidentes.

La ruta forma parte de la compilación predeterminada de `iroha3d`. Una compilación sin la característica `schema-endpoint` de Cargo devuelve `404`.

## Referencias relacionadas {#related-references}

El esquema describe tipos, no rutas HTTP. Para las solicitudes y respuestas, usa la [consola de la API de Torii](./torii-api-console.md). Para la forma binaria de estos tipos, consulta [Norito](./norito.md).
