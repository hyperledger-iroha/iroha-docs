---
translation_locale: es
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Liquidación entre CSD y RTGS {#csd-and-rtgs-settlement}

Un depositario central de valores (CSD) registra quién es el propietario de un valor. Un sistema de liquidación bruta en tiempo real (RTGS) mueve el dinero que lo paga. Si los dos sistemas actúan en momentos distintos, una de las partes asume un riesgo: puede entregar el valor y no recibir el dinero, o pagar y no recibir el valor.

Iroha elimina ese riesgo porque mueve ambas partes en un solo paso. Este enfoque se probó en una prueba de concepto con el Banco Asiático de Desarrollo y Fujitsu que conectó sistemas CSD y RTGS. En esta página se describe cómo construir una conexión de este tipo con Iroha 3.

## Modelar los dos sistemas {#model-the-two-systems}

| Papel en el mercado | En el libro mayor |
| --- | --- |
| Valor | Una definición de activo que pertenece al depositario. Usa un [bono](/es/blockchain/financial-instruments.md#bonds) si el libro mayor también debe pagar cupones. |
| Dinero | Una definición de activo que pertenece al banco central o a su agente |
| Participante | Una cuenta que tiene ambos activos |
| Identificador, como un ISIN | Metadatos en la definición de activo del valor |
| Reglas sobre quién puede tener o enviar | [Permisos](/es/blockchain/permissions.md) y [controles de transferencia](/es/blockchain/financial-instruments.md#asset-transfer-controls) |

## Liquidar una operación {#settle-a-trade}

La entrega contra pago (DvP) usa una sola instrucción, `DvpIsi`, con dos tramos:

<FlowScene name="settlement">

1. El comprador y el vendedor acuerdan las condiciones. Ambos calculan el mismo hash a partir de ellas.
2. El comprador concede `CanExecuteSettlement` para ese hash.
3. El vendedor firma y envía la liquidación.
4. El título y el efectivo cambian de propietario en el mismo paso. Si falla un tramo, no se mueve ninguno.

</FlowScene>

Consulta [Liquidación](/es/blockchain/financial-instruments.md#settlement) para ver un ejemplo completo en Rust. Desde la línea de comandos, el vendedor liquida con:

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

El ID de liquidación une tu referencia y la cuenta del propietario con un `$`. Solo puede completarse una vez, por lo que un envío repetido no puede liquidar la operación dos veces. Las dos últimas opciones escriben una vista previa `sese.023` de la liquidación para los sistemas que usan mensajes ISO 20022. No cambian lo que hace el libro mayor.

Para intercambiar dos monedas, usa el pago contra pago (PvP) con `iroha app settlement pvp`.

## Mantener separados los dos sistemas {#keep-the-two-systems-apart}

Un depositario y un banco central a menudo no pueden compartir un mismo libro mayor. Asigna a cada uno su propio [espacio de datos](/es/blockchain/lanes-and-dataspaces.md) en SORA Nexus, con sus propias reglas y saldos. Una liquidación puede abarcar ambos de todos modos:

- [Liquidación privada atómica](/es/get-started/atomic-private-settlement.md) liquida tramos que están en distintos espacios de datos privados y mantiene privados los importes.
- [Carriles y espacios de datos](/es/blockchain/lanes-and-dataspaces.md) explica cómo una transacción puede modificar varios espacios de datos a la vez.

## Conectar los sistemas existentes {#connect-existing-systems}

Torii tiene un puente ISO 20022 con un perfil `securities-csd`. Acepta estos mensajes de valores:

| Mensaje | Propósito |
| --- | --- |
| `sese.023` | Instrucción de liquidación |
| `sese.024` | Estado de la liquidación |
| `sese.025` | Confirmación de la liquidación |
| `colr.012` | Sustitución de colateral |

El puente comprueba cada mensaje con los datos de referencia que proporciona el operador, como el instrumento financiero, el centro de negociación y las cuentas de liquidación. Registra el mensaje y su estado, pero no se conecta por sí mismo a una red CSD o RTGS. Un operador debe encargarse de esa conexión. Consulta [Puente ISO 20022](/es/reference/torii-endpoints.md#iso-20022-bridge).

## Antes de pasar a producción {#before-you-go-live}

- Prueba un tramo de pago fallido y comprueba que el valor no se movió.
- Prueba la falta de un consentimiento y un importe modificado. Ambos casos deben hacer que falle la liquidación.
- Concilia ambos activos con los registros del CSD y del sistema RTGS.
- Decide quién puede bloquear una cuenta y prueba ese control.
- Completa [Preparación para el lanzamiento](/es/guide/best-practices/release-readiness.md).
