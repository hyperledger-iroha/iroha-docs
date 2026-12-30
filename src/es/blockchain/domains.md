---
translation_locale: es
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Dominios {#domains}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

Los dominios son espacios de nombres registrados en `World`. Un dominio se califica con el espacio de datos al que pertenece, así que el identificador canónico es:

```text
domain.dataspace
```

Por ejemplo, `payments.universal` nombra el dominio `payments` dentro del espacio de datos `universal`.

En un mismo espacio de datos, dos bancos pueden tener dominios separados, al igual que sus sucursales. Un programa conjunto de recompensas puede poner su dominio a cargo de una sola cuenta. Resuelva cada alias por separado. La coincidencia de nombres locales no demuestra que se trate de la misma cuenta.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## Estructura {#structure}

Un `Domain` registrado contiene:

- `id`: el `DomainId` calificado por espacio de datos
- `logo`: una URI de `SoraFS` opcional para el logotipo del dominio
- `metadata`: metadatos arbitrarios de clave y valor
- `owned_by`: la cuenta propietaria del dominio, normalmente la que lo registró

La carga útil inicial que se usa para materializar un dominio es `NewDomain`. Incluye el `id`, el `logo` opcional y los `metadata` iniciales. El entorno de ejecución rellena `owned_by` a partir de la autoridad. Los clientes ordinarios no envían esta carga útil directamente.

## Registro {#registration}

Los dominios ordinarios se crean con el flujo declarativo de configuración de alias. Así, el arrendamiento de SNS, las capacidades del propietario, la protección de la cotización y la fila del dominio quedan en una única transacción atómica `EnsureAlias`. `Register::Domain` solo funciona en el bloque génesis, y el comando `ledger domain` no tiene un subcomando `register`.

Crea una intención `AliasSetupPlanRequestV1` sin secretos con un SDK o un servicio de incorporación. Después haz que la CLI la planifique con el estado actual y envíe ese plan exacto:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

La intención identifica `payments.universal`, su espacio de datos numérico, el propietario I105 canónico, el plazo de adquisición del arrendamiento y la protección actual de la política y de la cotización de pago. El endpoint del planificador es `POST /v1/aliases/setup/plan`; el plan que devuelve está vinculado a la red, la autoridad, el estado y una fecha límite. Para eliminar un dominio se sigue usando [`Unregister`](/es/blockchain/instructions.md#un-register).

El propietario del dominio puede eliminarlo, transferirlo a otra cuenta y registrar en él definiciones de activos y NFT. Las demás cuentas necesitan un [token de permiso](/es/reference/permissions.md), como `CanUnregisterDomain`. Los metadatos del dominio puede actualizarlos con [`SetKeyValue` y `RemoveKeyValue`](/es/blockchain/instructions.md#setkeyvalue-removekeyvalue) el propietario o una cuenta que tenga `CanModifyDomainMetadata`.

## Pruébalo en Taira {#try-it-on-taira}

Muestra los dominios visibles actualmente en la red de pruebas pública Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Relacione el catálogo público de carriles con los alias de espacios de datos:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Utilice el primer comando cuando una aplicación necesite comprobar si existe un dominio. Utilice el catálogo de carriles para inspeccionar los carriles asociados a un espacio de datos, incluida la visibilidad pública o restringida de cada carril y su estado de sincronización respecto al carril principal.

Configurar un dominio es una escritura que paga comisión. Antes de probarlo en Taira, añade fondos al firmante mediante el faucet como se describe en [Obtener XOR de la red de pruebas en Taira](/es/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira):

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

En ejecuciones repetidas en la red de pruebas, construye la intención para un nombre de dominio único y usa la política actual de Taira y la protección de la cotización del activo de comisiones. No reutilices un plan generado para una red local ni para Minamoto.

## Relación con otras entidades {#relationship-to-other-entities}

Los dominios agrupan objetos del libro mayor y ofrecen un espacio de nombres para los datos asociados a un dominio. Una definición de activo puede pertenecer a un dominio, los identificadores de NFT y RWA contienen un dominio, y las consultas pueden listar dominios o encontrar objetos asociados a un dominio. Los identificadores de cuenta no contienen un dominio, pero las cuentas pueden poseer dominios y tener activos cuyas definiciones se encuentran en dominios.

Consulta también:

- [Mundo](/es/blockchain/world.md)
- [Activos](/es/blockchain/assets.md)
- [Metadatos](/es/blockchain/metadata.md)
- [Convenciones de nombres](/es/reference/naming.md)
