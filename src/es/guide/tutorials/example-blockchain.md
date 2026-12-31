---
translation_locale: es
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Red de ejemplo: un club y sus miembros {#example-network-a-members-club}

En este tutorial se crea una aplicación pequeña y completa en una red local. Un club tiene miembros que pagan cuotas, una tesorería que controlan dos personas y su propia regla sobre quién puede convertirse en miembro.

Usarás juntas estas partes de Iroha:

| Necesidad del club | Parte de Iroha |
| --- | --- |
| Alguien pone en marcha el club | [Una cuenta de administrador](#_1-start-the-network) |
| Ninguna persona puede gastar el dinero por sí sola | [Una tesorería multifirma](#_3-create-the-treasury) |
| Los miembros pagan cada mes sin recordatorio | [Un contrato con un disparador de tiempo](#_4-collect-the-dues) |
| Los miembros hacen intercambios entre sí sin tener que confiar unos en otros | [Un intercambio atómico](#_5-exchange-two-assets) |
| El club tiene su propia regla de acceso | [Un permiso de contrato](#_6-add-your-own-access-rule) |

Este vídeo muestra los pasos 1 a 5 en dos minutos y medio. No tiene sonido y su texto está en inglés:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Necesitas los binarios `iroha`, `iroha3d`, `kagami` y `musubi`, además de `jq`. Consulta [Instalar Iroha](/es/get-started/install-iroha.md). Ejecuta todos los comandos en una misma terminal y en un mismo directorio nuevo.

## 1. Iniciar la red {#_1-start-the-network}

Kagami crea cuatro validadores y una cuenta que ya tiene fondos. Esta cuenta es la administradora del club:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Si un equipo lento necesita más tiempo, usa `kagami localnet up --timeout 600`.

::: tip Dónde están las claves

El libro mayor nunca contiene una clave privada. Cada clave permanece en el archivo o el dispositivo de su propietario, y la red solo ve firmas. No pongas una clave, una contraseña ni un documento personal en los [metadatos](/es/blockchain/metadata.md): todos los nodos los almacenan y no puedes eliminarlos del historial. Consulta [Almacenamiento de claves criptográficas](/es/guide/security/storing-cryptographic-keys.md).

:::

## 2. Crear las personas {#_2-create-the-people}

Crea un archivo de cliente para cada persona. La transferencia les da fondos para las comisiones y registra sus cuentas:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice y Bob son miembros. Carol y Dan se encargan de la tesorería.

## 3. Crear la tesorería {#_3-create-the-treasury}

La tesorería es una [cuenta multifirma](/es/cookbook/multisig.md). No tiene clave privada. El dinero sale de ella solo cuando ambos custodios están de acuerdo:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

Un rol es otra forma de compartir el trabajo. Cada titular de un rol puede actuar **por sí solo**. Usa un rol para las tareas diarias y una cuenta multifirma para las acciones que requieren varias personas.

## 4. Cobrar las cuotas {#_4-collect-the-dues}

Este contrato mantiene la lista de miembros. Un disparador de tiempo llama a `collect` cada minuto, para que puedas ver cómo funciona. Un club real usaría 30 días:

<<< @/public/examples/contracts/dues.ko{kotodama}

Un disparador de tiempo se ejecuta solo dentro de un bloque, y una red inactiva no produce bloques. Con `native_progress_attempts`, los validadores producen un bloque cuando toca hacer un cobro. Consulta [Programaciones en una red inactiva](/es/blockchain/triggers.md#schedules-on-an-idle-network).

En Iroha 3, una cuenta no tiene dominio, así que no existe «todas las cuentas de un dominio». En su lugar, el contrato mantiene su propia lista. Esto también es más seguro: una persona se convierte en miembro solo con su propia firma.

Guarda el contrato como `dues.ko`. [Musubi](/es/guide/tutorials/musubi.md) lo compila, lo despliega y le envía llamadas. El nombre de un contrato pertenece a un dominio, así que el administrador arrienda uno primero. Las dos funciones te ahorran tecleo más adelante:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

Cada llamada reserva primero la comisión de todo su límite de gas, aquí unos 75 XOR. Después, paga solo el gas que ha usado, que cuesta menos de 1 XOR.

Despliega el contrato y define su estado inicial:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` también crea una prueba para su propio ejemplo. Sustituye esa prueba antes de ejecutar `musubi test`.

El contrato actúa como su propia cuenta. Necesita dos derechos, y cada uno lo concede la persona a la que pertenece el objeto en cuestión:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

Aquí, todas las personas comparten una terminal. En un club real, cada miembro tiene su propia copia del paquete y solo su propio archivo de cliente.

Espera más de un minuto y lee el resultado:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` muestra dos miembros y el número de cobros, que incluye los anteriores a la entrada del primer miembro. Con dos miembros, la tesorería crece 10 XOR cada vez. Un miembro que quiere dejar de pagar llama a `leave` y revoca el permiso.

::: warning Un permiso sin límite

`CanTransferAsset` no tiene un importe máximo. Los miembros confían en el código del contrato, y su propietario puede sustituir ese código. Asigna la propiedad de un contrato como este a una cuenta multifirma y publica el código fuente.

:::

## 5. Intercambiar dos activos {#_5-exchange-two-assets}

Alice y Bob quieren hacer un intercambio sin que una tercera persona tenga en su poder ambos activos. En este contrato, `accept` hace las dos transferencias en una sola transacción. Si una de ellas falla, no se realiza ninguna:

<<< @/public/examples/contracts/exchange.ko{kotodama}

Primero, el administrador crea un segundo activo, los puntos del club, y da 10 a Alice:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Guarda el contrato como `exchange.ko` y despliégalo. No tiene ninguna función `hajimari`, así que puedes usarlo de inmediato. Alice vende 3 puntos por 6 XOR. Cada parte permite que el contrato mueva solo el activo que esa parte entrega:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

Ahora Bob tiene 3 puntos y Alice tiene 7:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Para ver la protección, haz que Alice ofrezca más puntos de los que tiene. La red rechaza el `accept` de Bob. Bob conserva sus 6 XOR y solo paga la comisión. Para las operaciones entre instituciones, usa las [instrucciones de liquidación](/es/blockchain/payments.md#settle-trades). No necesitan ningún contrato.

## 6. Añadir tu propia regla de acceso {#_6-add-your-own-access-rule}

El club quiere su propia regla: solo pueden entrar los miembros. Para esto no necesitas cambiar la red. Basta con un contrato que tenga su propio permiso:

<<< @/public/examples/contracts/club.ko{kotodama}

[Dejar que un contrato gestione el acceso](/es/blockchain/executor.md#let-a-contract-manage-access) explica cómo concede el contrato `Member`. En cambio, una regla para **todas** las transacciones de la red necesita un ejecutor nuevo. [Sustituir el ejecutor](/es/blockchain/executor.md#replace-the-executor) muestra el comando, los riesgos y la revisión.

## Metadatos o claves {#metadata-or-keys}

El club almacena tres clases de datos en tres lugares:

| Datos | Lugar | Motivo |
| --- | --- | --- |
| Claves privadas | El dispositivo o el archivo de cada persona | Quien tiene la clave controla la cuenta |
| La lista de miembros, las ofertas abiertas | El estado de un contrato | Las reglas del contrato deben proteger cada cambio |
| Un nombre visible, un enlace a las reglas del club | [Metadatos](/es/blockchain/metadata.md) de una cuenta o de un dominio | Describen un objeto, y puede verlos cualquiera que tenga acceso de lectura |

## Detener la red {#stop-the-network}

```bash
kagami localnet down
```

El libro mayor permanece en el disco. `kagami localnet up` continúa donde lo dejaste, y `kagami localnet reset local` retira este libro mayor.

## Páginas relacionadas {#related-pages}

- [Multifirma ponderada](/es/cookbook/multisig.md)
- [Crear y desplegar un contrato inteligente](/es/cookbook/smart-contracts.md)
- [Disparadores](/es/blockchain/triggers.md)
- [Permisos y roles](/es/cookbook/permissions-and-roles.md)
