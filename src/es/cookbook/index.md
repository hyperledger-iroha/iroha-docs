---
translation_locale: es
translation_source: /cookbook/index.md
translation_source_hash: 1fc8744cf7d610659380c2922cd158e0a41ab88ee955976d9eb3c0a04bd593f5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Recetas de aplicaciones de Iroha 3 {#iroha-3-application-cookbook}

Desarrolla con Iroha 3 mediante recetas pequeñas y verificables. Las lecturas usan la red de pruebas pública Taira. La mayoría de las escrituras se ejecutan en una red local que generas en tu propia máquina, donde la cuenta del cliente tiene fondos y la mayoría de los permisos necesarios. Los comandos usan ID de cuenta I105, selección explícita de la comisión y el comportamiento incluido en el commit [`a75648058b70af6a961af0570ed8142520aeca8b`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b) de Iroha.

Empieza por [Iniciar Iroha](/es/get-started/launch-iroha.md) para obtener una red local y su `./localnet/client.toml`. Para enviar transacciones a la red de pruebas, sigue [Conectarse a Taira](./connect-to-taira.md), que crea `taira.client.toml`.

## Niveles de acceso {#access-levels}

- **Lectura pública** — se ejecuta en Taira sin un firmante.
- **Escritura en Taira** — necesita una cuenta de Taira con fondos del faucet.
- **Red local** — se ejecuta en una red local generada. Los mismos comandos funcionan en Taira cuando tu cuenta tiene el dominio, el permiso o el saldo que indica la receta; el éxito local no confiere autoridad en Taira.

Ninguna receta envía una escritura a Minamoto.

## Primeros pasos y envío {#start-and-submit}

| Receta | Nivel de acceso | Qué obtienes al terminar |
| --------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------ |
| [Conectarse a Taira](./connect-to-taira.md) | Escritura en Taira | Una cuenta I105 con fondos y una transacción de prueba aplicada |
| [Enviar y verificar transacciones](./submit-and-verify-transactions.md) | Escritura en Taira | Una transacción cotizada, el resultado final del procesamiento y el recibo guardado |

## Estado del libro mayor {#ledger-state}

| Receta | Nivel de acceso | Qué obtienes al terminar |
| ------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| [Cuentas y alias](./accounts-and-aliases.md) | Lectura pública y después red local | Una cuenta I105 y un alias legible que se puede resolver |
| [Activos fungibles](./fungible-assets.md) | Lectura pública y después red local | Una definición registrada, un saldo acuñado y una transferencia verificada |
| [NFT](./nfts.md) | Lectura pública y después red local | Un NFT registrado, la propiedad transferida y una consulta del estado posterior |
| [Metadatos](./metadata.md) | Lectura pública y después escritura en Taira | Una escritura de metadatos seguida de una lectura exacta |
| [Consultar el estado del libro mayor](./query-ledger-state.md) | Lectura pública | Resultados paginados y filtrados sin ninguna escritura |

## Acceso y automatización {#access-and-automation}

| Receta | Nivel de acceso | Qué obtienes al terminar |
| --------------------------------------------------- | ------------- | --------------------------------------------------------------------- |
| [Permisos y roles](./permissions-and-roles.md) | Red local | Un permiso de alcance limitado que usa otra cuenta y que después se reúne en un rol |
| [Recibir eventos en tiempo real](./stream-events.md) | Lectura pública | Un consumidor SSE que se reconecta y concilia los datos tras una desconexión |
| [Disparadores](./triggers.md) | Red local | Un disparador por llamada, el recibo de ejecución y el evento de finalización |
| [Multifirma](./multisig.md) | Red local | Una cuenta multifirma ponderada y una propuesta aprobada por quórum |

## Patrones de aplicaciones {#application-patterns}

| Receta | Nivel de acceso | Qué obtienes al terminar |
| --------------------------------------- | ------------------------------- | --------------------------------------------------------------- |
| [Contratos inteligentes](./smart-contracts.md) | Red local y después escritura en Taira | Un contrato de Kotodama probado, su despliegue y una llamada a contrato |
| [Wallet Connect](./wallet-connect.md) | Red local | Una transferencia de activo aprobada en la billetera y el hash de su transacción |
| [Depósito en garantía nativo](./native-escrow.md) | Red local | Un bloqueo nativo o un depósito en garantía de mercado con el estado final consultado |

## Interfaces con ejemplos verificados {#verified-example-surfaces}

Las marcas siguientes describen los ejemplos de cada receta, no todos los SDK que pueden acceder a la función.

| Receta | HTTP / curl | CLI | Rust | JavaScript | Python | Kotodama |
| --------------------- | :---------: | :-: | :--: | :--------: | :----: | :------: |
| Conectarse a Taira | ✓ | ✓ | — | — | — | — |
| Enviar y verificar | ✓ | ✓ | — | — | — | — |
| Cuentas y alias | ✓ | ✓ | — | — | — | — |
| Activos fungibles | ✓ | ✓ | — | ✓ | — | — |
| NFT | ✓ | ✓ | — | — | — | ✓ |
| Metadatos | ✓ | ✓ | — | — | — | — |
| Consultar el estado del libro mayor | ✓ | ✓ | ✓ | ✓ | — | — |
| Permisos y roles | — | ✓ | ✓ | — | — | — |
| Recibir eventos en tiempo real | ✓ | ✓ | — | ✓ | — | — |
| Disparadores | — | ✓ | ✓ | — | — | — |
| Multifirma | — | ✓ | ✓ | — | — | — |
| Contratos inteligentes | — | ✓ | — | — | — | ✓ |
| Wallet Connect | — | ✓ | ✓ | ✓ | — | — |
| Depósito en garantía nativo | — | — | ✓ | ✓ | ✓ | ✓ |

Cada receta enlaza con las guías de arquitectura, operaciones, SDK y API para producción. La receta en sí muestra un único camino que funciona. También incluye las comprobaciones necesarias para demostrar el resultado.
