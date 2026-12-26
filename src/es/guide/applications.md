---
translation_locale: es
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# Construir una aplicación {#build-an-application}

Ejecute seis aplicaciones pequeñas con Node.js 24. Cada una comienza con datos de ejemplo locales y verifica su resultado. Luego siga las recetas vinculadas para reemplazar los datos de ejemplo con operaciones del libro mayor. Comience cada ejercicio de escritura en una red local nueva.

[Iniciar una red local](/es/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">Descarga los ejemplos</a>

## Puntos de fidelidad {#loyalty-points}

Ejecute el primer ejemplo en el directorio de descarga. Emita 100 puntos, otorgue 25 a un cliente y canjee 10. El emisor se queda con 75 y el cliente con 15. El suministro restante es 90.

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[Regístrese y acuñe un activo de puntos](/es/cookbook/fungible-assets.md)

Utilice una cuenta de cliente separada. Después de la adjudicación, permita que el cliente autorice el canje. Compare ambos saldos y el suministro total después de la quema. Compruebe quién puede emitir puntos con una segunda cuenta que carece de permiso de emisión.

[Conceder permisos de alcance](/es/cookbook/permissions-and-roles.md)

## Entradas digitales {#digital-tickets}

Emita un boleto numerado y transfiéralo al huésped. En la puerta, verifique el propietario actual y registre la admisión una vez. El segundo escaneo debe fallar.

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[Registrarse y transferir un billete](/es/cookbook/nfts.md)

Mantener la decisión de admisión en una única operación atómica. Serializar escaneos en una puerta o hacer cumplir la regla en un contrato para múltiples puertas. Espere la admisión grabada antes de abrir la puerta.

[Construir y probar un contrato](/es/cookbook/smart-contracts.md)

## Mercado {#marketplace}

Reserve 12 tokens para un pedido. Entréguelos al vendedor después de la entrega o devuélvalos al comprador en caso de cancelación. Pruebe ambas sucursales y verifique que el depósito en garantía no pueda pagar dos veces.

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[Abrir e inspeccionar un depósito en garantía](/es/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

Guarde la referencia del pedido con el identificador de depósito en garantía. Después del lanzamiento, verifique el estado final y el saldo del vendedor. Un reembolso después de la liquidación es un pago separado vinculado al recibo original.

[Emitir un reembolso](/es/blockchain/payments.md)

## Aprobaciones del Tesoro {#treasury-approvals}

Cree tres firmantes con pesos de 1, 1 y 2. Requiere un total de 3. Los dos primeros no pueden autorizar un pago por sí solos. Repetir una firma no añade peso.

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[Registrar una póliza y aprobar una propuesta](/es/cookbook/multisig.md)

Financia la tesorería, reemplaza la instrucción de metadatos de ejemplo con una transferencia y revisa el hash de instrucción exacto antes de la aprobación. Verifique el saldo del destinatario una vez que se alcance el umbral.

## Pago de billetera {#wallet-checkout}

Empareje la billetera con una sesión de pago. Muestra el importe y el destino. El rechazo deberá dejar el pedido impago. Tras la aprobación, almacene el hash de la transacción con el pedido.

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[Conecte un navegador y una billetera](/es/cookbook/wallet-connect.md)

Intente rechazar primero. Luego envíe un pago aprobado y compare su recibo con el monto solicitado y el destino antes de completar el pedido.

## Monitor de pago {#payment-monitor}

Mira dos pagos. Desconéctese después del primero, reproduzca un duplicado y recupere el segundo de los registros almacenados. Cuente cada pago exitoso una vez.

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[Suscríbete a eventos en vivo](/es/cookbook/stream-events.md)

Abra la transmisión antes de enviarla. Conserva el último bloque procesado y el hash de transacción. Después de volver a conectarse, concilie todos los bloques que faltan e ignore los hashes duplicados. Confirme el resultado antes de acreditar un pedido.

[Verifique la transacción almacenada](/es/cookbook/submit-and-verify-transactions.md)
