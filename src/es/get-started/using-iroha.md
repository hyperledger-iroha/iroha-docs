---
translation_locale: es
translation_source: /get-started/using-iroha.md
translation_source_hash: abb5c1f8a927357f23c3430de14602a5aa526caa23c0f526f3b98d3480ae6549
translation_status: machine-validated
translation_engine: google-translate
---

# Usando Iroha {#using-iroha}

Iroha registra quién posee un activo y qué transferencias se realizaron correctamente. Una billetera le permite revisar solicitudes y autorizarlas con su cuenta. Puedes practicar aquí sin crear una cuenta ni mover fondos.

## Elige una red {#choose-a-network}

Utilice Taira para practicar con la prueba XOR. Minamoto utiliza XOR real. Cada red tiene saldos separados. Verifique la red en ambas billeteras antes de enviar algo.

En una billetera que admita Taira, cree una cuenta de prueba separada. Si la billetera ofrece un faucet, úselo para solicitar XOR de prueba. Verifique la red y el monto antes de firmar. Espere a que aparezca el saldo.

[Reclamar XOR de la red de pruebas · CLI](/es/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Recibir un pago {#receive-a-payment}

Abra la cuenta receptora en su billetera y comparta su dirección pública I105. Copie la dirección completa exactamente, incluidas las letras mayúsculas y los caracteres japoneses. Nunca compartas una clave privada o una frase de recuperación.

Un alias es un nombre legible para una cuenta. Pídale al remitente que compare la dirección que resuelve su billetera con la suya.

<AddressInspector />

Los colores separan el prefijo de red, el identificador de cuenta y la suma de verificación. Este diagrama sólo muestra las piezas. Utilice su billetera para validar la dirección y confirmar el destinatario por separado.

## Conecte una billetera y envíe {#connect-a-wallet-and-send}

1. Abra una aplicación confiable. Verifique su nombre y los permisos solicitados antes de aceptar una conexión.
2. Elija el activo y el importe. Compare la dirección completa del destinatario y la red en la billetera con el destino previsto.
3. Consulta quién paga la tarifa y el cargo máximo. Rechace cualquier solicitud inesperada. Aprobar una conexión y aprobar un pago son decisiones independientes.
4. Apruebe una vez y guarde el hash de la transacción. Desconecta la aplicación cuando termines.

Se paga una tarifa por procesar la solicitud. Si envía 1 XOR y paga una tarifa de 0.01 XOR, gasta 1.01 XOR y el destinatario recibe 1 XOR.

## Practica una transferencia {#practice-a-transfer}

Elija un resultado y recorra una transferencia simulada de un token de prueba. Los saldos y tarifas son ejemplos. Ninguna solicitud sale de esta página.

<PaymentPractice />

## ¿Llegó mi pago? {#did-my-payment-arrive}

Busque el hash original en la red correcta. Verifique el resultado de la transacción y el saldo del activo exacto en la cuenta receptora. Si la billetera pierde su conexión, verifique ese mismo hash antes de volver a enviar.

[Verificar una transacción de prueba](/es/get-started/explore.md#read-a-block)

[Obtenga ayuda con un pago fallido](/es/help/overview.md)

[Descubra cómo funcionan las cuentas y los alias](/es/blockchain/accounts.md)
