---
translation_locale: es
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Añadir llamadas de Kaigi a una aplicación {#add-kaigi-calls-to-an-application}

Kaigi registra una llamada en Iroha: quién es el anfitrión, quién participa, cuánto duró el servicio y cuándo terminó. Úsalo para controlar quién puede unirse a una reunión, demostrar la pertenencia e informar del uso. El libro mayor nunca transporta audio ni video.

Una llamada tiene uno de dos modos de privacidad. En una llamada `Transparent`, basta una firma para cada acción. El modo `ZkRosterV1` exige además una prueba para cada acción del ciclo de vida y cada registro de uso. La firma de una billetera autentica la transacción, y la prueba demuestra que el firmante conoce el secreto que corresponde a este miembro y a esta llamada.

Los firmantes de las transacciones, las cuentas originales de los participantes, los compromisos de la lista de miembros, el momento de cada acción, la duración y el gas facturado siguen siendo visibles en el libro mayor. Estas pruebas no hacen anónimo el envío de transacciones, no ocultan la pertenencia ni los importes de facturación, y no atestan que haya existido un flujo de audio o video concreto.

## Cómo funciona una llamada {#how-a-call-works}

<FlowScene name="kaigiCall">

1. El anfitrión crea la llamada en el libro mayor.
2. El anfitrión invita a un participante.
3. El participante se une.
4. El anfitrión informa de cuánto ha durado la llamada.
5. El participante sale.
6. El anfitrión finaliza la llamada.

</FlowScene>

| Paso | Quién firma | Instrucción | Resultado |
| --- | --- | --- | --- |
| Crear | Anfitrión | `CreateKaigi` | La llamada existe durante 24 horas como máximo |
| Invitar | Anfitrión | `JoinKaigi` que nombra al participante | Un permiso para unirse |
| Unirse | Participante | `JoinKaigi` | El participante es miembro |
| Informar del uso | Anfitrión | `RecordKaigiUsage` | La duración y el gas se suman a los totales |
| Salir | Participante | `LeaveKaigi` | El participante deja de ser miembro |
| Retirar | Anfitrión | `LeaveKaigi` que nombra al participante | Se retira al miembro o la invitación |
| Finalizar | Anfitrión | `EndKaigi` | La llamada queda cerrada |

Una sala `Authenticated`, la opción predeterminada, necesita la invitación. En una sala `Public` puede unirse cualquiera, y una cuenta retirada queda vetada hasta que el anfitrión la invite. Pasadas 24 horas, cualquier cuenta registrada puede finalizar la llamada.

El anfitrión debe ser propietario del dominio de la llamada o tener `CanModifyDomainMetadata` para ese dominio.

## Probar una llamada privada con la CLI {#try-a-private-call-with-the-cli}

En una [red local](/es/guide/tutorials/index.md#prepare-a-local-network) generada, las llamadas privadas funcionan sin más preparación, y su cuenta de cliente puede ser anfitriona de llamadas en `universal.universal`. Crea primero la configuración del cliente del participante y envíale algo de XOR. Un paso privado lleva una prueba de conocimiento cero y cuesta unos 20 XOR en una red local, por lo que 100 XOR bastan para una llamada:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

El anfitrión crea la llamada e invita al participante:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

El participante se une y sale con su propia configuración del cliente y su propio archivo de secreto:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

El anfitrión informa del uso y finaliza la llamada. El tiempo declarado no puede ser mayor que lo que ha durado la llamada:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

La CLI crea el archivo de secreto la primera vez que se usa. Consérvalo: necesitas el mismo secreto para salir de la llamada o finalizarla. `app kaigi show` muestra la llamada, y `app kaigi standing` muestra tu propia pertenencia.

`scripts/kaigi_demo.sh`, en el repositorio de Iroha, ejecuta una llamada privada completa en una red temporal.

## Preparar la integración {#prepare-the-integration}

El resto de esta página usa el SDK de JavaScript. Python, Swift, Kotlin, Java, C# y Rust tienen las mismas funciones de pruebas e instrucciones. En Rust, empieza por el módulo `iroha::kaigi`. En los demás, empieza por `KaigiPrivateCallsV1`, `KaigiBlindingV1` y `KaigiSessionCallsV1`.

Usa el SDK de JavaScript y el complemento nativo de la misma revisión del código fuente que el nodo. Primero [compila el paquete](/es/guide/tutorials/javascript.md) con su complemento nativo.

`buildKaigiAuthorizationProofV1` y `buildKaigiUsageProofV1` requieren el módulo nativo de Node. El código del navegador debe llamar a un componente local de confianza de la aplicación que se encargue de generar las pruebas y de firmar. El punto de entrada del navegador no genera estas pruebas.

Una red que acepta llamadas privadas tiene dos claves de verificación: una para las acciones del ciclo de vida y otra para el uso. El parámetro en la cadena `zk_validity_policy_v1` las indica en `proofs.kaigi_authorization_vk` y `proofs.kaigi_usage_vk`. Instala ambas claves en el bloque génesis. No forman parte de la configuración del nodo.

## Leer el contexto autoritativo {#read-the-authoritative-context}

Una prueba solo es válida para el estado exacto de la llamada. Lee ese estado desde Torii justo antes de crear la prueba:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` es la forma de texto `<domain>:<call-name>`, como `universal.universal:standup`. La solicitud va firmada, y la respuesta abarca solo la cuenta que la firma. El método devuelve `null` si la llamada no se conoce.

| Campo | Uso |
| --- | --- |
| `admission_granted` | Indica si la llamada permite que esta cuenta se una |
| `original_account_id` | El `subjectId` de la prueba |
| `sequence` | El `participationSequence` de la prueba |
| `active_commitment_hex` | Tu compromiso almacenado, necesario para salir o finalizar |
| `roster_root_hex` | El `preRosterRoot` de las pruebas de finalización y de uso del anfitrión |

`host_account_id` solo está presente para el anfitrión y los miembros. Quien se une por primera vez toma de la invitación el ID de cuenta del anfitrión.

Cada acción vincula una parte distinta del estado:

| Acción | Estado vinculado | Cuándo queda obsoleta la prueba |
| --- | --- | --- |
| `hostCreate` | Secuencia cero y la raíz de la lista de miembros vacía `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | Otra llamada toma el nombre |
| `join` | La secuencia del participante, sin compromiso almacenado | Cambia tu propia situación |
| `leave` | La secuencia del participante y su compromiso almacenado | Cambia tu propia situación |
| `hostEnd` | Secuencia cero, el compromiso almacenado del anfitrión y la raíz de la lista de miembros | Cambia la raíz de la lista de miembros |

Un participante empieza en la secuencia uno. Al salir se consume esa secuencia, y al volver a unirse se usa la siguiente. El cambio de clave de la cuenta conserva el sujeto y la secuencia originales. La cuenta sucesora activa firma la transacción y pasa su primer ID de cuenta como `originalAccountId`.

## Generar y adjuntar una prueba de unión {#generate-and-attach-a-join-proof}

La función siguiente construye la instrucción para unirse. La capa de billetera firma la transacción con el pago de su comisión, la envía y espera la finalidad.

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` es el secreto del miembro. `generateKaigiBlindingV1()` crea uno. Guárdalo en el almacenamiento protegido de la billetera, porque se necesita el mismo secreto para salir de la llamada. La función de prueba borra el array que recibe, por lo que el ejemplo pasa una copia.

El compromiso, el anulador y la autorización que se devuelven son bytes canónicos de escalares de Pasta. Los envoltorios de compromiso contienen solo `commitment`; los envoltorios de anulador contienen solo `digest`. JSON representa cada escalar como un array exacto de 32 bytes. Conserva todos los bits y rechaza los valores no canónicos. No conviertas las salidas escalares mediante el tipo `Hash` del libro mayor, no reduzcas bytes arbitrarios módulo el campo ni añadas indicios de identidad a estos envoltorios.

## Completar el ciclo de vida {#complete-the-lifecycle}

Las instrucciones privadas `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` y `EndKaigi` exigen cada una el conjunto completo de cuatro elementos: compromiso, anulador, raíz de la lista de miembros y prueba. Usa la acción correspondiente en `buildKaigiAuthorizationProofV1` y adjunta los artefactos devueltos al constructor de instrucciones correspondiente:

- La creación usa `privacyMode: { mode: "ZkRosterV1" }`.
- La salida también necesita `activeCommitment`, los bytes de `active_commitment_hex`.
- La finalización por el anfitrión también necesita `hostCommitment`, los bytes del `active_commitment_hex` del anfitrión, y `preRosterRoot`. No basta con firmar una instrucción de finalización sin su prueba.

Una invitación y una retirada hechas por el anfitrión no llevan prueba.

Si la llamada cambió después de que generaras una prueba, la red rechaza la transacción y cobra igualmente su comisión. `kaigiStaleStateV1(error)` devuelve un valor cuando una prueba del anfitrión está obsoleta: vuelve a leer el contexto y genera una prueba nueva. Si el resultado de un envío es incierto, recupera la finalidad y el estado resultante de la transacción original antes de decidir si hace falta otra acción.

`torii.streamKaigiCallEvents(callId)` informa de `roster_updated`, `ended`, `relay_manifest_updated` y `usage_updated`. Úsalo para actualizar tu visión de la llamada.

## Registrar el uso con la apertura del anfitrión {#record-usage-with-the-host-opening}

El uso privado requiere una prueba aparte del circuito de uso. Esta vincula la misma apertura almacenada del anfitrión con la red, la llamada, el anfitrión original, la raíz actual, el índice de segmento que administra el libro mayor, una duración positiva, el gas facturado y el compromiso de uso. Lee del estado autenticado el compromiso almacenado del anfitrión y el siguiente índice de segmento. Usa valores `bigint` exactos para la duración pública y el importe de gas:

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

El anfitrión proporciona la apertura original protegida mediante `context.blinding`; la función consume y borra esa vista mutable en cada llamada. El generador nativo rechaza una apertura que no corresponda a `context.hostCommitment` y verifica la prueba completa antes de devolverla. Envíala con la identidad de firma activa del anfitrión y las mismas métricas públicas. La admisión en el libro mayor determina si la raíz actual, el segmento, la política del verificador y las reglas de facturación permiten el registro.

El uso declarado es una estadística del anfitrión. No mueve dinero.

## Llamadas tipadas: claves de medios y pago {#typed-calls-media-keys-and-payment}

Una red puede adoptar la adición `iroha.kaigi.sessions.v1` mediante una decisión de gobernanza. No está activa de forma predeterminada. Las llamadas creadas a partir de ese momento son llamadas tipadas. En una llamada tipada, `getKaigiCall` devuelve `instance_hex`. Una llamada tipada añade:

| Función | Qué hace |
| --- | --- |
| Clave de medios | Cada miembro registra el hash de una clave distinta para los medios cifrados |
| Tarifa | El anfitrión fija un precio único por minuto, que no puede cambiar |
| Depósito | Un miembro paga por adelantado; es lo máximo que puede perder |
| Vale | El miembro firma cuántos milisegundos de servicio ha recibido |
| Reclamación | El anfitrión cobra el tiempo reconocido, hasta el tiempo transcurrido en la llamada |
| Devolución | El resto del depósito vuelve al miembro |
| Eliminación | Una llamada cerrada se puede leer durante siete días; después, cualquiera puede eliminarla |

Un miembro abre un depósito exactamente con la tarifa y la instancia que indica Torii, y después firma vales para él:

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

Muestra la tarifa a la persona antes de enviar el depósito. `call.tariff` no está presente hasta que el anfitrión fija un precio. `cumulativeMs` es el tiempo total de servicio desde el depósito, por lo que cada vale nuevo sustituye al anterior. Envía el vale al anfitrión; este lo presenta con `buildClaimKaigiUsageInstruction`.

## Transportar audio y video {#carry-audio-and-video}

Tu aplicación proporciona el códec de audio y video. La conexión de medios cifrada depende del SDK:

- El SDK de Rust la incluye. `iroha::kaigi::live::KaigiLive` sigue a los miembros de una llamada tipada, crea y sustituye claves, y cifra cada trama. Con la característica `kaigi-soranet`, los medios viajan por un nodo de retransmisión de SoraNet hasta un concentrador del crate `iroha_kaigi_route`. El concentrador nunca tiene una clave de medios.
- Los demás SDK no la incluyen. Crean las instrucciones y las pruebas del libro mayor, y tu aplicación aporta la conexión de medios y de señalización.

El intercambio de claves usa X25519, que no protege frente a una futura computadora cuántica.

El registro de nodos de retransmisión (`RegisterKaigiRelay`, `SetKaigiRelayManifest` y `ReportKaigiRelayHealth`) guarda los operadores y las rutas de entre tres y ocho nodos de retransmisión. El SDK no envía medios por una ruta de este tipo.

## Límites y cualificación para el despliegue {#limits-and-deployment-qualification}

Una llamada en una red sin la adición de llamadas tipadas tiene estos límites:

| Recurso | Máximo |
| --- | --- |
| Participantes simultáneos | `4096` |
| Sujetos privados conservados | `4096` |
| Anuladores de acciones | `8194` |
| Compromisos de uso | `4096` |
| Registro codificado | `1 MiB` |
| Duración | 24 horas |

Además, el registro codificado debe caber en el límite de metadatos configurado. La admisión reserva espacio y anuladores para la salida de cada miembro activo y para la finalización por el anfitrión. El historial conservado no se descarta para permitir más acciones. El nombre de una llamada de este tipo no puede volver a usarse nunca.

Una llamada tipada también admite 4096 miembros a la vez y dura 24 horas como máximo. No mantiene ninguna lista de anuladores y conserva hasta 65 536 entradas de miembros.

Cada circuito tiene exactamente una columna de entradas públicas:

| Circuito | Esquema | Tamaño del dominio | Filas |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Los nodos comparan cada fila pública con el contexto autoritativo y aplican la política del verificador aprobada por la gobernanza.

Las llamadas privadas de Kaigi no están cualificadas para producción. Las pruebas aún necesitan una auditoría criptográfica independiente, y el ciclo de vida completo necesita una ejecución de despliegue con cuatro validadores.
