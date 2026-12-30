---
translation_locale: es
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Configuración y gestión {#configuration-and-management}

La configuración de Iroha tiene tres capas autoritativas:

- el **génesis firmado**, que fija la identidad de la cadena, los primeros validadores y los ajustes de consenso que deben compartir todos los nodos
- **la configuración local de nodos y clientes**, que se guarda en archivos TOML y se lee al iniciar el proceso
- **la configuración en la cadena**, que se cambia con transacciones mediante [`SetParameter`](/es/blockchain/instructions.md#setparameter)

Usa la configuración local para la identidad del nodo, las direcciones, los registros, el almacenamiento y las claves de firma de los clientes. Usa la configuración en la cadena para los valores que la red debe acordar y reproducir de forma determinista.

El comportamiento en producción debe proceder de estas capas de configuración. `iroha3d` no lee valores de configuración de las variables de entorno cuando pasas `--config`. Los programas cliente sí aceptan algunas [variables de entorno](/es/guide/configure/client-configuration.md#environment-overrides) que sustituyen valores.

## Qué contiene un archivo de nodo {#what-goes-in-a-node-file}

Un archivo de nodo solo necesita los valores que difieren entre nodos. `kagami node init` escribe uno completo:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

- `extends` carga primero otro archivo TOML. Prevalecen los valores del archivo actual.
- `data_dir` es el directorio del nodo. Las claves privadas se leen de `<data_dir>/secrets/`, y el estado del libro mayor se almacena en `<data_dir>/state/`.
- `network.toml` es el mismo archivo en todos los nodos. `kagami network create` lo escribe con el ID de la cadena, la lista de validadores, los ajustes del génesis y todos los ajustes que fija el génesis firmado.

Todo lo demás tiene un valor predeterminado. Las claves desconocidas se rechazan, así que un ajuste mal escrito detiene el nodo en lugar de ignorarse.

<FlowScene name="configLayers">

1. El nodo parte de los valores predeterminados integrados en `iroha3d`.
2. `network.toml` añade los valores que comparten todos los nodos.
3. `config.toml` añade los valores de este nodo y prevalece sobre los dos anteriores.
4. El nodo compara el resultado con el génesis firmado.
5. Si coinciden, el nodo se inicia. Si no coinciden, se niega a iniciar e indica la diferencia.

</FlowScene>

## Ajustes fijados por el génesis {#settings-fixed-by-genesis}

El génesis firmado fija `chain` y los ajustes de consenso de las secciones `nexus`, `gov` y `oracle`. Si el archivo de un nodo establece uno de ellos con un valor distinto, el nodo se niega a iniciar. La cadencia de bloques y el modo de consenso también proceden del génesis; no hay ningún ajuste de nodo para ellos.

Comprueba un archivo antes de iniciar el nodo:

```bash
iroha3d --config node/config.toml --check-config
```

Cuando `nexus-amx-context.v1.bin` está junto al archivo de génesis firmado, el informe indica cada campo de `nexus` que difiere y muestra ambos valores:

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## Cambiar los ajustes {#changing-settings}

| Para cambiar | Haz esto |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Direcciones, almacenamiento, registros, colas | Edita el archivo del nodo, ejecuta `--check-config` y reinicia ese nodo |
| Parámetros en la cadena | Envía [`SetParameter`](/es/blockchain/instructions.md#setparameter) desde una cuenta con `CanSetParameters` |
| ID de la cadena, validadores del génesis, cadencia de bloques | Crea una red nueva con un nuevo génesis firmado |

Los principales puntos de partida para la configuración son:

- [Génesis](/es/guide/configure/genesis.md)
- [Configuración del cliente](/es/guide/configure/client-configuration.md)
- [Claves para el despliegue de la red](/es/guide/configure/keys-for-network-deployment.md)
- [Gestión de nodos](/es/guide/configure/peer-management.md)
- [Ejecutar en hardware físico](/es/guide/advanced/running-iroha-on-bare-metal.md)
- [Referencia de configuración del nodo](/es/reference/peer-config/index.md)
