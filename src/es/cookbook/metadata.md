---
translation_locale: es
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Metadatos {#metadata}

## Resultado {#outcome}

Lee metadatos en Taira, define y verifica un valor de metadatos de una cuenta con una transacción que paga la comisión de forma explícita, y vuelve a eliminar el valor. Los metadatos son un pequeño mapa de valores JSON que se almacena en una cuenta, un dominio, una definición de activo, un NFT o un disparador.

## Requisitos previos {#prerequisites}

- `curl`, `jq`, Python 3.11 o posterior y la CLI `iroha` actual.
- Un `taira.client.toml` con fondos de [Conectarse a Taira](./connect-to-taira.md).
- Autoridad sobre los metadatos de la cuenta de destino. El ejemplo se dirige a la propia autoridad configurada; otra cuenta requiere un permiso exacto.

## Pasos {#steps}

### 1. Leer metadatos sin un firmante {#_1-read-metadata-without-a-signer}

Los metadatos son un mapa validado de `Name` a JSON. Los mapas vacíos y una salida filtrada vacía son resultados válidos.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Usa los metadatos para campos pequeños descriptivos o de indexación. Guarda las cargas útiles grandes fuera del libro mayor y almacena en su lugar un resumen criptográfico, una URI o una referencia de SoraFS.

### 2. Derivar la cuenta objetivo {#_2-derive-the-target-account}

Lee solo la clave pública de la configuración de Taira y conviértela a la forma I105 canónica sin dominio.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Establecer un valor JSON {#_3-set-one-json-value}

El JSON leído de la entrada estándar se convierte en el valor `cookbook_profile` de la cuenta. Debe ser [JSON canónico](/es/blockchain/metadata.md#json-input-for-the-cli): claves ordenadas, sin espacios y sin salto de línea al final. La opción global `--metadata <PATH>` es distinta: adjunta un mapa a la propia transacción, no a la cuenta.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

El CLI cotiza la tarifa exacta, en el activo de tarifa de Taira, antes de firmar; luego envía la transacción y espera la finalización aplicada antes de terminar.

::: warning Límite de permisos

El ejecutor de la red decide quién puede modificar cada objeto. Actualizar otra cuenta normalmente requiere `CanModifyAccountMetadata`; los dominios, las definiciones de activo, los NFT y los disparadores tienen sus propios permisos de metadatos específicos. Para ensayar en local, ejecuta los mismos comandos con `./localnet/client.toml` y el ID I105 canónico de esa cuenta.

:::

### 4. Eliminar la clave {#_4-remove-the-key}

Lee primero el valor confirmado y después envía una transacción de eliminación aparte.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

En las aplicaciones de Python, los constructores tipados correspondientes son `Instruction.set_account_key_value` e `Instruction.remove_account_key_value`; envíalos con la función auxiliar con espera del [tutorial de Python](/es/guide/tutorials/python.md#shared-setup).

## Verificar {#verify}

Después de la transacción que define el valor, `meta get` debe devolver el objeto con `version: 1`. Después de la eliminación, una búsqueda directa ya no debe devolver ningún valor:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

La lectura de la cuenta por separado permite distinguir una clave de metadatos ausente de un fallo de la red o de la cuenta. El código de producción también debería verificar el valor JSON completo después de definirlo.

## Solución de problemas {#troubleshooting}

- La entrada estándar debe contener un único valor JSON válido. Las cadenas necesitan comillas JSON; los objetos y los arrays deben estar bien formados.
- Las claves de metadatos son valores `Name` y distinguen mayúsculas y minúsculas después del análisis. Mantén un vocabulario de claves estable en lugar de crear claves con versión para cada cambio de esquema.
- `--metadata` corresponde a los metadatos de la transacción; no define los metadatos de un objeto del libro mayor. Para estos últimos, usa el subcomando `meta set` de la entidad.
- Un valor antiguo justo después de una escritura puede significar que la lectura llegó a un nodo con un bloque de retraso. Reintenta la consulta antes de volver a enviar.
- Un rechazo por permisos identifica el objeto de destino y el límite de autoridad. Ensaya en local o solicita el token exacto; no traslades datos privados de la aplicación a un campo de metadatos público para evitar el control de acceso.
- No guardes nunca en los metadatos claves privadas, identificadores personales en claro, tokens de acceso ni documentos grandes.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Pruebas de integración de consultas de metadatos en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Constructores de transacciones del SDK de Python en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Metadatos](/es/blockchain/metadata.md)
- [Opciones de almacenamiento: metadatos y libro mayor](/es/guide/configure/metadata-and-store-assets.md)
- [Referencia de instrucciones](/es/reference/instructions.md)
- [Tokens de permiso](/es/reference/permissions.md)
