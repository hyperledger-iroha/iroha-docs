---
translation_locale: es
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## Resultado {#outcome}

Examina el estado de los NFT en Taira y después registra, actualiza, transfiere y consulta un NFT único en una red local generada. El flujo de trabajo usa un ID de NFT `name$domain.dataspace` completamente cualificado e ID de propietario I105 canónicos.

## Requisitos previos {#prerequisites}

- `curl`, `jq` y los binarios actuales `iroha`, `kagami` y `musubi`.
- Acceso de solo lectura a Taira.
- Para las escrituras, una red local generada según [Iniciar Iroha](/es/get-started/launch-iroha.md), con `./localnet/client.toml` y Torii en `http://127.0.0.1:8080`.

## Pasos {#steps}

### 1. Examinar la colección pública de Taira {#_1-inspect-the-public-taira-collection}

Una página vacía es una lectura correcta: significa que no hay NFT visibles en la página solicitada.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

Los NFT son registros únicos, no saldos numéricos. Tienen un ID, un propietario y un mapa compacto de valores JSON. La colección llama a ese mapa `metadata`; el registro del NFT y la CLI `iroha` lo llaman `content`.

### 2. Preparar los ID de los propietarios locales {#_2-prepare-local-owner-ids}

Un NFT pertenece a un dominio, y el propietario del dominio puede registrar NFT en él. Adquiere un dominio para la cuenta del cliente local:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Deriva el ID de cuenta del cliente sin exponer su clave privada y después crea una segunda cuenta que recibe el NFT:

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

Si ya ejecutaste otra receta en esta red, omite los comandos `musubi`, `kagami` y `account register`, y define solo las variables.

El separador `$` forma parte de la forma de texto del NFT. Conserva el sufijo completo de dominio y espacio de datos `docs.universal`.

### 3. Registrar el NFT con contenido inicial {#_3-register-the-nft-with-initial-content}

La CLI lee el objeto JSON inicial de la entrada estándar. La autoridad actual se convierte en el propietario.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Actualizar el mapa de contenido {#_4-update-the-content-map}

Los valores de los metadatos son JSON. Definir una clave inserta o sustituye esa única entrada; no sustituye el registro completo del NFT.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Transferir la propiedad {#_5-transfer-ownership}

Proporciona ambos ID de cuenta I105 canónicos. Un alias debe resolverse antes de usarlo como `--from` o `--to`.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Límite de permisos

Los mismos comandos funcionan en Taira con `taira.client.toml` y un dominio que tu cuenta tenga arrendado allí. Una cuenta que no sea propietaria del dominio o del NFT necesita un permiso exacto: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` o `CanModifyNftMetadata`.

:::

### 6. Usar NFT en un contrato {#_6-use-nfts-in-a-contract}

Para los procesos que pertenecen a un contrato, Kotodama ofrece llamadas al host tipadas para NFT. Este ejemplo registra un NFT, lo transfiere, actualiza su contenido y lo elimina:

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

Los dos ID de cuenta fijos son valores de prueba. No son `CURRENT_OWNER` ni `NEW_OWNER` del recorrido con la CLI. En un contrato de aplicación, recibe las cuentas como argumentos y después compílalo, pruébalo, despliégalo y llámalo como se indica en [Contratos inteligentes](./smart-contracts.md). Un contrato actúa como su propia cuenta del libro mayor, por lo que esa cuenta necesita autoridad sobre el dominio y el NFT.

## Verificar {#verify}

Lee el NFT directamente y comprueba que ha cambiado su propietario y que conserva su contenido:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Para encontrar todos los NFT que son propiedad de una cuenta, filtra la colección:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Solución de problemas {#troubleshooting}

- Escribe siempre la forma completa `name$domain.dataspace` de un ID de NFT. En una shell, enciérralo entre comillas simples para que no se expanda `$`.
- Se rechaza el registro repetido del mismo ID de NFT. Usa una red local nueva o elige un ID nuevo y estable para un registro distinto.
- La entrada de metadatos debe ser JSON válido en la entrada estándar. Una cadena del shell sin comillas JSON no es un valor de metadatos.
- Una transferencia firmada por una cuenta que no sea el propietario actual necesita la propiedad del dominio del NFT o una concesión exacta de `CanTransferNft`; cambiar `--from` no cambia el firmante criptográfico.
- La transferencia solo cambia `owned_by`. Las actualizaciones de metadatos y la baja del registro siguen correspondiendo al propietario del dominio o a una cuenta que tenga `CanModifyNftMetadata` o `CanUnregisterNft` para ese NFT; el nuevo propietario puede volver a transferirlo.
- Taira puede devolver una colección de NFT vacía. No tomes `items: []` como prueba de que las instrucciones de NFT no están disponibles.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Pruebas de integración de NFT en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Pruebas de las llamadas al host de NFT de Kotodama en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Datos de prueba exactos del ciclo de vida de un NFT de Kotodama en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Pruebas de los ejemplos de documentación de Kotodama en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/es/blockchain/nfts.md)
- [Metadatos](/es/blockchain/metadata.md)
- [Instrucciones](/es/blockchain/instructions.md)
- [Tokens de permiso](/es/reference/permissions.md)
