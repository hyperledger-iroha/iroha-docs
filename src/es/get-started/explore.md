---
translation_locale: es
translation_source: /get-started/explore.md
translation_source_hash: 5bd2a84b2c92ede793b818a5c673c2c15a99201f2070f3dee7c28a63efe9b85c
translation_status: machine-validated
translation_engine: google-translate
---

# Explorar Taira {#explore-taira}

Inspeccione la red pública de prueba desde su navegador. Comience con el ejemplo sin conexión o solicite una instantánea de Taira. No necesita billetera, tokens ni instalación.

## leer un bloque {#read-a-block}

La altura cuenta bloques. La cola cuenta las transacciones que esperan ingresar a un bloque. Una red inactiva puede permanecer a la misma altura.

`peers` — El número de otros nodos conectados a este nodo.

<TairaExplorer />

## leer un recibo {#read-a-receipt}

Haga coincidir el hash del recibo con el hash de su billetera. El número de bloque le indica dónde se registró la transacción. Un bloque puede contener transacciones rechazadas, así que verifique también el resultado individual.

- `authority` — La cuenta que autorizó la transacción.
- `status` — El resultado registrado en el bloque. Compare las dos transacciones en el bloque de ejemplo. Solo una se completó con éxito.

La búsqueda envía solo un hash de transacción pública al Taira. Nunca ingrese una clave privada. Si falta un recibo, verifique la red y verifique el mismo hash nuevamente más tarde.

## Pruébalo tú mismo {#try-it-yourself}

[Practica un pago con billetera](/es/get-started/using-iroha.md)

[Leer datos públicos con código](/es/cookbook/query-ledger-state.md)

[Crear y financiar una cuenta de prueba](/es/cookbook/connect-to-taira.md)
