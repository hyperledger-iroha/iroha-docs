---
translation_locale: es
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Convenciones de nombres {#naming-conventions}

Las cuentas, los dominios, los activos y otros objetos siguen las mismas reglas de nombres. En esta página se enumeran los caracteres que puede contener un nombre y se muestra cómo se combinan los nombres para formar alias e identificadores.

## Reglas para un nombre {#rules-for-a-name}

Un nombre debe:

- contener al menos 1 byte y como máximo 255 bytes de UTF-8
- no contener espacios en blanco, caracteres de control ni caracteres que cambien la dirección del texto
- no contener ninguno de los caracteres reservados `@`, `#` y `$`
- estar ya en la forma compuesta de Unicode, NFC. Iroha rechaza `e` seguida de un acento combinante y acepta el carácter único `é`. No convierte el texto por ti.

Los nombres distinguen entre mayúsculas y minúsculas.

Las etiquetas de dominio y de espacio de datos tienen reglas más estrictas, porque siguen las reglas de los nombres de host de internet. Cada etiqueta tiene de 1 a 63 caracteres, usa minúsculas y solo contiene letras ASCII, dígitos y guiones. Convierte antes los nombres internacionales a su forma `xn--`.

## Separadores {#separators}

Los separadores unen nombres para formar un identificador más largo:

| Separador | Uso | Forma | Ejemplo |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | Dominio en un espacio de datos | `domain.dataspace` | `wonderland.universal` |
| `@` | Alias de cuenta | `name@dataspace` o `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | Alias de definición de activo | `name#dataspace` o `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | Saldo de un activo en una cuenta | `definition#account`, al que se añade `#dataspace:<id>` si el saldo es de un espacio de datos | Consulta [Activos](/es/blockchain/assets.md) |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | Lote de un activo del mundo real | `hash$domain.dataspace` | Consulta [RWA](/es/blockchain/rwas.md) |
| `::` | Alias de contrato | `name::dataspace` o `name::domain.dataspace` | `router::dex.universal` |

Un alias es una etiqueta legible que apunta a un objeto. La etiqueta puede pasar a otro objeto, pero el ID canónico no puede cambiar:

- Un ID de cuenta es una [dirección I105](./i105.md), no un nombre.
- Un ID de definición de activo es una cadena Base58.

Guarda el ID canónico cuando un pago o un permiso dependa de él, y vuelve a resolver el alias cada vez que lo recibas de una persona.

## Pruébalo en Taira {#try-it-on-taira}

Resuelve un alias público de activo en su ID canónico de definición de activo:

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

Compáralo con la lista de definiciones de activo:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

El primer comando devuelve un error si Taira no tiene ningún activo con ese alias. Elige un alias de la segunda lista e inténtalo de nuevo.
