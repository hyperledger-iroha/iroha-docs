---
translation_locale: es
translation_source: /reference/peer-config/all-parameters.md
translation_source_hash: fb201380cb5aad8ff02301397409bb8124b8a790ce448095d0d03060f447e570
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Todos los ajustes del nodo {#all-node-settings}

En esta página se enumeran todos los ajustes que acepta un nodo `iroha3d`. La lista se genera a partir del código fuente de la configuración de la revisión de Iroha que documenta este sitio, por lo que también contiene los ajustes que pocos nodos necesitan.

La mayoría de los nodos solo definen sus direcciones y claves. Si vas a escribir tu primer archivo de nodo, empieza mejor por estas páginas:

- [Configurar Iroha](./index.md) explica cómo escribir y combinar los archivos.
- [Parámetros de configuración](./params.md) explica los ajustes habituales con ejemplos.

## Cómo leer una entrada {#read-an-entry}

| Parte | Significado |
| ----------- | --------------------------------------------------------------------------------- |
| Ajuste | `torii.address` es la clave `address` de la tabla `[torii]` |
| `[]` | El nombre que lo precede es una lista de tablas. Escribe una tabla `[[name]]` por cada entrada |
| Tipo | La clase de valor. Si el conjunto de valores es fijo, la columna los enumera todos |
| Entorno | Una variable de entorno para el valor. Un nodo que inicias con `--config` la ignora |

La columna **Valor predeterminado** contiene un valor o una de estas palabras:

| Palabra | Significado |
| ---------- | --------------------------------------------------------------------------------------------- |
| `required` | Debes definir el ajuste. Dentro de una tabla opcional, esto se aplica solo cuando tu archivo contiene esa tabla |
| `none` | El ajuste es opcional y no tiene ningún valor hasta que lo defines |
| `as below` | La tabla toma sus valores predeterminados de sus propios ajustes, que aparecen a continuación en la lista |
| `derived` | El nodo calcula el valor predeterminado, por ejemplo a partir de otro ajuste o de una constante del protocolo |

Las descripciones están en inglés porque proceden del código fuente.

## Buscar un ajuste {#find-a-setting}

<ConfigReferenceTable />

Los mismos datos están disponibles como archivo para scripts: [`config-parameters.json`](https://docs.iroha.tech/config-parameters.json).

## Ajustes que no están en esta lista {#settings-outside-this-list}

Tres grupos de valores parecen ajustes del nodo, pero corresponden a otro lugar:

- **Las reglas que comparten todos los validadores**, como el tiempo de bloque y los límites de las transacciones, son parámetros en la cadena. Se definen primero en el [bloque génesis](/es/reference/genesis.md) y se cambian mediante [`SetParameter`](/es/blockchain/instructions.md#setparameter).
- **Los ajustes del cliente** están en otro archivo. Consulta [Configuración del cliente](/es/guide/configure/client-configuration.md).
- **Las opciones de un solo inicio**, como las de comprobación y las de recuperación, son opciones de la línea de comandos. Consulta la [`iroha3d` CLI](/es/reference/iroha3d-cli.md).

## Ajustes desconocidos, renombrados y eliminados {#unknown-renamed-and-removed-settings}

Iroha no ignora un ajuste que no conoce. Un nodo con un ajuste así no se inicia, y el error indica el nombre del ajuste:

```text
unknown parameter: `torii.adress`
```

La misma regla se aplica cuando una versión cambia el nombre de un ajuste o lo elimina. El nombre antiguo deja de funcionar en esa versión:

- No hay ningún período en el que funcionen ambos nombres.
- No hay ningún alias para el nombre antiguo ni ninguna advertencia antes del cambio.
- El nodo nunca se inicia dejando fuera una parte de tu configuración.

Por eso, ves el cambio al comprobar el archivo, antes de que el nodo funcione con un comportamiento distinto.

### Comprobar los archivos antes de una actualización {#check-your-files-before-an-upgrade}

1. Instala el nuevo `iroha3d` junto al actual. No sustituyas todavía el binario del nodo en ejecución.
2. Comprueba la configuración de cada nodo con el binario nuevo:

   ```bash
   ./iroha3d-new --config config.toml --check-config
   ```

3. Para cada error, busca el ajuste en la lista anterior. Después, corrige el nombre o elimina el ajuste.
4. Repite la comprobación hasta que muestre `Ready`.
5. Ejecuta [`--check-replay`](/es/reference/iroha3d-cli.md#arg-check-replay) en un nodo detenido para confirmar que el binario nuevo reproduce sus bloques.

Mantén la configuración bajo control de versiones. Así, cuando un nodo no se inicie, podrás ver qué ajuste cambió.
