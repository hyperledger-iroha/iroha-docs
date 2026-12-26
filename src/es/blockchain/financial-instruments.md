---
translation_locale: es
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Instrumentos financieros {#financial-instruments}

Iroha tiene instrucciones integradas para flujos de trabajo financieros habituales. Puedes intercambiar dos activos de forma segura, emitir un bono, tomar efectivo prestado con un colateral, cobrar una suscripción o limitar lo que puede enviar una cuenta. El libro mayor hace cumplir las reglas, así que no necesitas un contrato inteligente para ellas.

| Instrumento | Qué hace | Con el ejecutor predeterminado |
| --- | --- | --- |
| [Liquidación](#settlement) | Mueve varios saldos juntos o no mueve ninguno | Disponible |
| [Bonos](#bonds) | Emite deuda y paga los cupones y la amortización | Disponible |
| [Acuerdos de recompra](#repurchase-agreements) | Presta efectivo con un colateral hasta una fecha fija | Disponible |
| [Controles de transferencia de activos](#asset-transfer-controls) | Bloquea o limita el uso de un activo por parte de una cuenta | Disponible |
| [Límites diarios minoristas](#retail-daily-limits) | Limita el gasto diario de una persona en todas sus cuentas | Disponible |
| [Suscripciones](#subscriptions) | Cobra a una cuenta de forma programada | Disponible |
| [Ofertas de NFT](#nft-offers) | Vende un NFT a un precio fijo | Se rechaza |
| [Registros DeFi](#defi-records) | Guarda registros de bóvedas, mercados e intenciones | Se rechaza |
| [Intercambios privados](#private-swaps) | Intercambia dos monedas privadas a un precio de pool | Requiere activación |

«Se rechaza» significa que la red debe instalar un [ejecutor](/es/blockchain/permissions.md#runtime-validators) que admita las instrucciones. «Requiere activación» significa que una red debe seleccionar la función en el génesis o habilitarla mediante la gobernanza. Para bloquear fondos con una sola parte o hasta que se cumpla una condición, consulta [Depósito en garantía nativo de activos](/es/blockchain/escrow.md).

## Liquidación {#settlement}

Una liquidación intercambia saldos en un solo paso atómico. O se completan todos los movimientos, o no se completa ninguno. Ninguna parte tiene que enviar primero y confiar en la otra.

| Instrucción | Úsala para |
| --- | --- |
| `DvpIsi` | Entrega contra pago (DvP): un activo, como un bono, a cambio de efectivo |
| `PvpIsi` | Pago contra pago (PvP): una moneda a cambio de otra |
| `SettleAtomic` | Hasta 255 transferencias y 16 [depósitos en garantía condicionales](/es/blockchain/escrow.md#conditional-escrow) en un solo paso |

### Consentimiento {#consent}

Una cuenta firma la liquidación. En una DvP o una PvP, es el remitente del primer tramo. Todas las demás cuentas que pagan algo deben aceptar antes las condiciones exactas. Lo hacen con el permiso `CanExecuteSettlement`, que indica:

- el saldo que la liquidación puede debitar
- el ID de la liquidación
- un hash de la liquidación completa

Si cambia cualquier importe, cuenta o activo, cambia el hash y el permiso deja de corresponder. Un ID de liquidación contiene una cuenta propietaria y una referencia, y solo puede completarse una vez.

### Liquidar una operación {#settle-a-trade}

<FlowScene name="settlement">

1. El comprador y el vendedor acuerdan las condiciones. Ambos calculan el mismo hash a partir de ellas.
2. El comprador concede `CanExecuteSettlement` para ese hash.
3. El vendedor firma y envía la liquidación.
4. El título y el efectivo cambian de propietario en el mismo paso. Si falla un tramo, no se mueve ninguno.

</FlowScene>

En este ejemplo, un vendedor entrega 10 unidades de un título y recibe 1000 unidades de efectivo. El comprador da su consentimiento y después el vendedor liquida:

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

El plan predeterminado ejecuta primero el tramo de entrega. La atomicidad es siempre de todo o nada. La CLI tiene `iroha app settlement dvp` e `iroha app settlement pvp`. Para leer el recibo más tarde, usa la [consulta](/es/reference/queries.md) `FindSettlementReceiptById`.

### Corredores FX {#fx-corridors}

Un corredor FX permite que las cuentas intercambien dos monedas a un tipo de cambio procedente de una fuente de precios en la cadena. Un operador define una política con `SetFxCorridorPolicy`, aporta fondos a un depósito en garantía con `FundFxCorridorEscrow`, y las cuentas liquidan con `SettleFxCorridor`. El ejecutor predeterminado admite estas instrucciones, pero rechaza las instrucciones de oráculo que publican el tipo de cambio. Por tanto, una red necesita un ejecutor que admita instrucciones de oráculo antes de poder usar un corredor.

## Bonos {#bonds}

Un bono es un activo numérico con un calendario de pagos. La definición de activo es el valor emitido, y cada unidad entera es un título. `RegisterBond` añade las condiciones: emisor, agente de pago, activo de pago, valor nominal, tasa del cupón, fechas de emisión y de vencimiento, y hasta 400 flujos de efectivo.

Para preparar el bono, el emisor registra una definición de activo con cero decimales y saldos globales, y acuña todo el suministro en su propia cuenta. Después del registro, nadie puede acuñar más unidades.

Cada cupón y la amortización final pasan por los mismos pasos:

| Paso | Instrucción | Quién | Cuándo |
| --- | --- | --- | --- |
| Registrar a los titulares | `RecordBondCashflow` | Cualquier cuenta | Desde la fecha de registro. Cada llamada cubre hasta 512 entradas; repítela hasta que el estado sea `Recorded`. |
| Aportar el dinero | `FundBondCashflow` | Agente de pago o emisor | Después del registro. El importe debe ser igual al total adeudado. |
| Pagar a un titular | `ClaimBondCashflow` | El titular, o el agente de pago en nombre de un titular | Desde la fecha de pago. |
| Cerrar | `CloseBondCashflow` | Agente de pago | Desde la fecha de pago. Un titular que no haya reclamado todavía puede hacerlo más tarde. |

Las unidades no se pueden mover desde la fecha de registro hasta que se registra a los titulares. Las unidades en depósito en garantía cuentan para la cuenta que abrió el depósito. Las unidades que tiene el emisor no generan nada. Una reclamación de amortización quema las unidades del titular.

Otras instrucciones gestionan los casos excepcionales:

- `CallBond` permite que el emisor amortice por anticipado, si las condiciones lo permiten.
- `DeclareBondDefault` permite que el agente de pago registre un impago después del período de gracia.
- `ReplaceBondPayingAgent` permite que el emisor elija otro agente de pago.
- `RetireBondTreasuryUnits` permite que el emisor destruya unidades que tiene en su poder.

Las condiciones también pueden incluir identificadores, como un ISIN, y un hash del documento legal. La convención de cómputo de días es una etiqueta: el libro mayor paga los importes del calendario y no calcula intereses.

Lee los bonos con `FindBondById` y `FindBonds`, o mediante `GET /v1/bonds`, `GET /v1/bonds/{bond_id}` y `GET /v1/bonds/{bond_id}/entitlements`.

## Acuerdos de recompra {#repurchase-agreements}

En un acuerdo de recompra (repo), una cuenta toma efectivo prestado y entrega un activo como colateral. Al vencimiento, devuelve el efectivo con intereses y recupera el colateral. El colateral puede quedar en poder del prestamista o de una tercera cuenta, el custodio.

| Instrucción | Quién | Efecto |
| --- | --- | --- |
| `RepoIsi` | Prestatario (el *iniciador*) | Mueve juntos el efectivo y el colateral, y registra el acuerdo |
| `RepoMarginCallIsi` | Cualquier participante | Registra una comprobación de margen. No mueve fondos. |
| `ReverseRepoIsi` | Cualquier participante a partir del vencimiento, o el prestatario antes si las condiciones lo permiten | Reembolsa el efectivo con intereses y devuelve el colateral |

El prestatario necesita dos permisos `CanExecuteSettlement` antes de empezar: uno del prestamista para el efectivo y otro de la cuenta que tendrá el colateral, para su liberación posterior.

Los intereses usan el número real de días sobre un año de 360 días, hasta el vencimiento, y se redondean hacia abajo. El recorte de valoración (haircut), la frecuencia de margen y el reembolso anticipado forman parte del acuerdo. Un ID de acuerdo solo se puede usar una vez, y el colateral no se puede cambiar durante el plazo.

Los comandos de la CLI son `iroha app repo initiate`, `unwind`, `margin`, `list` y `get`. Las aplicaciones pueden leer `GET /v1/repo/agreements`.

## Controles de transferencia de activos {#asset-transfer-controls}

El propietario de una definición de activo puede restringir cómo usa el activo una cuenta:

| Instrucción | Efecto | Token para otra cuenta |
| --- | --- | --- |
| `SetAssetTransferAvailability` | Activa o desactiva las transferencias entrantes y salientes | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | Bloquea o permite las transferencias salientes | Ninguno |
| `SetAssetTransferControl` | Limita el importe saliente por día, semana o mes | `CanSetAssetTransferDailyLimit`, solo para un límite diario |
| `SetAssetHoldingLimit` | Limita el saldo que puede tener la cuenta | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` sustituye todos los límites de la cuenta, así que envía la lista completa cada vez. Los períodos siguen la hora UTC: el día empieza a medianoche y la semana, el lunes.

`SetAssetTransferAvailability` incluye un número de revisión que empieza en 0. Si hubo antes otro cambio, la revisión difiere y la instrucción falla. Este ajuste no afecta a la acuñación ni a la quema.

Consulta [Tokens de permiso](/es/reference/permissions.md) para conocer las cargas útiles de los tokens.

## Límites diarios minoristas {#retail-daily-limits}

Un límite diario para una sola cuenta no detiene a una persona que tiene varias. Un límite diario minorista se aplica a la persona: todas sus cuentas comparten un mismo importe por día UTC.

1. `ActivateRetailDailyLimitV1` registra una nueva definición de activo con su límite, el emisor de identidades y la cuenta que emite el dinero. El límite empieza a aplicarse el siguiente día UTC.
2. El emisor de identidades firma una declaración de que una cuenta pertenece a una persona. `BindRetailIdentityV1` la registra. El vínculo no se puede cambiar después.
3. `RetailMonetaryMovementV1` acuña en la reserva, abona fondos a una cuenta minorista, los recupera o quema la reserva.

El activo debe usar saldos restringidos al espacio de datos y dos decimales, y solo funciona en el espacio de datos privado que indica su política.

Un activo también puede tener una política para todas las cuentas de una persona sin las reglas minoristas. Consulta `SetAssetUidPolicyV1` en la [referencia de instrucciones](/es/reference/instructions.md#assets).

## Suscripciones {#subscriptions}

Una suscripción cobra a un suscriptor de forma programada. Se construye con objetos ordinarios del libro mayor:

- Un *plan* son metadatos de una definición de activo, con la clave `subscription_plan`.
- Una *suscripción* es un NFT con la clave `subscription` en su contenido.
- Un [disparador de tiempo](/es/blockchain/triggers.md#time-triggers) ejecuta la facturación y escribe el resultado en la clave `subscription_invoice`.

Este plan cobra 120 unidades al comienzo de cada mes:

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

La periodicidad también puede ser un `fixed_period`. Para precios basados en el uso, define `pricing.kind` como `usage` con un `unit_price`, una `unit_key` y una `asset_definition`. El proveedor registra entonces el uso durante el período.

Una suscripción está en estado `active`, `paused`, `past_due`, `canceled` o `suspended`. Tras un cobro fallido, Iroha vuelve a intentarlo después de `retry_backoff_ms`. Cuando el número de fallos llega a `max_failures`, suspende la suscripción.

Las aplicaciones usan estas rutas de Torii:

| Ruta | Propósito |
| --- | --- |
| `/v1/subscriptions/plans` | Crear o listar planes |
| `/v1/subscriptions` | Crear o listar suscripciones |
| `/v1/subscriptions/{subscription_id}` | Leer una suscripción |
| `/v1/subscriptions/{subscription_id}/pause`, `/resume`, `/cancel`, `/keep`, `/usage`, `/charge-now` | Modificar o cobrar una suscripción |

Un `POST` devuelve una transacción sin firmar. Fírmala en el cliente y envíala. Torii nunca acepta una clave privada. Los comandos de la CLI están en `iroha app subscriptions`.

## Ofertas de NFT {#nft-offers}

Una oferta de NFT vende un [NFT](/es/blockchain/nfts.md) a un precio fijo. El ejecutor predeterminado rechaza estas instrucciones.

| Instrucción | Quién | Efecto |
| --- | --- | --- |
| `OfferNftV1` | Propietario del NFT | Mueve el NFT a la custodia del protocolo y publica el precio, una altura de vencimiento y, opcionalmente, un comprador reservado. |
| `BuyNftV1` | Comprador | Paga el precio y recibe el NFT en un solo paso. Las condiciones deben coincidir exactamente con la oferta. |
| `CancelNftOfferV1` | El vendedor, o cualquiera cuando la oferta ha vencido | Devuelve el NFT al vendedor. |

El contenido del NFT no puede cambiar mientras está en oferta. Iroha no tiene ninguna instrucción de subasta. `GET /v1/nft-offers/capabilities` informa `qualified: false`, lo que significa que esta versión no considera que la función esté lista para producción.

## Registros DeFi {#defi-records}

`DeFiInstructionBox` guarda en los metadatos de la cuenta registros de bóvedas de préstamo, mercados con margen, intenciones de negociación y productos similares. Los registros no mueven, bloquean ni acuñan activos, y el ejecutor predeterminado rechaza la instrucción. Iroha no tiene un pool de intercambio público integrado. Para crear uno, escribe un [contrato inteligente](/es/blockchain/smart-contracts.md).

## Intercambios privados {#private-swaps}

Un intercambio privado cambia dos monedas cuando cada una debe permanecer en el espacio de datos privado de su emisor. El propietario del pool aporta ambas monedas y fija el precio. El pagador paga en un espacio de datos y el destinatario recibe la otra moneda en el segundo. Los observadores ven que un intercambio usó un pool determinado y qué escalones de precio cruzó, pero no los importes ni las reservas del pool.

La función está desactivada de forma predeterminada. Una red nueva puede seleccionarla en su bloque génesis, y una red en funcionamiento puede habilitarla mediante la gobernanza. Consulta la [especificación de los intercambios privados](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md).

## Documentos relacionados {#related-docs}

- [Activos](/es/blockchain/assets.md)
- [Depósito en garantía nativo de activos](/es/blockchain/escrow.md)
- [Referencia de instrucciones](/es/reference/instructions.md#financial-instruments)
- [Referencia de consultas](/es/reference/queries.md)
- [Tokens de permiso](/es/reference/permissions.md)
