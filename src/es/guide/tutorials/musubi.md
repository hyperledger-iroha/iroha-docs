---
translation_locale: es
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 6dd64043891b0b87953a5b5eb7e1e6bd73bc99a56ffd23de645480b8069d5f6a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Paquetes de Kotodama con Musubi {#musubi-kotodama-packages}

Musubi es el gestor de paquetes y la herramienta de contratos de Kotodama, el lenguaje de contratos inteligentes de Iroha. Crea, compila y prueba un contrato en tu equipo, lo despliega en una red y lo llama.

Musubi también gestiona bibliotecas compartidas. Resuelve un grafo exacto de dependencias en la cadena, autentica archivos de código fuente de SoraFS, construye archivos CAR canónicos y publica versiones inmutables a través de Iroha.

Usa Musubi cuando necesites:

- crear, probar, desplegar y llamar a un contrato de Kotodama
- generar clientes tipados de TypeScript, Swift o Kotlin para un contrato compilado
- publicar bibliotecas Kotodama reutilizables
- fijar un grafo transitivo exacto en `Musubi.lock`
- reconstruir el código fuente de las dependencias a partir de compromisos definitivos de archivos en SoraFS
- compilar y probar un paquete o un espacio de trabajo con varios paquetes
- examinar, publicar, retirar (yank), mantener o asignar alias a paquetes mediante el registro de paquetes en la cadena

## Instalar Musubi {#install-musubi}

Compila el comando desde la raíz del repositorio de Iroha:

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## Crear y probar un contrato {#create-and-test-a-contract}

`musubi new` crea un paquete que ya funciona: un contrato contador, cuatro pruebas, un README y un `.gitignore`.

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` busca errores, `test` ejecuta las pruebas en la Iroha Virtual Machine de tu equipo y `build` escribe el bytecode en `target/kotodama/local/counter/dev/counter.to`. Ninguno de estos comandos necesita una red ni una billetera.

El seiyaku `Counter` tiene un contador entero, un hook de activación `hajimari`, un punto de entrada `increment` protegido por el permiso declarado `Increment` y una vista pública `current`. Cuatro pruebas cubren la activación, las actualizaciones correctas, un error nominal del contrato y el rechazo de un llamador no autorizado. Su configuración de prueba concede explícitamente el permiso de instancia y el permiso de ciclo de vida, por lo que las pruebas locales no necesitan billetera, registro ni una red en ejecución.

Para ejecutar una sola prueba, usa `musubi test --filter owner_raises_the_count --exact`. Para crear un paquete en un directorio que ya existe, usa `musubi init`.

## Comprobar, probar e inspeccionar {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

En un espacio de trabajo, `--workspace` selecciona todos los miembros y `-p namespace/package` selecciona un paquete. `--manifest-path PATH` nombra un manifiesto explícito en lugar de buscarlo en los directorios superiores. `--format json` escribe un único documento versionado; `--format sarif` se aplica a `check`, `build` y `test` y contiene los mismos diagnósticos de Kotodama.

Las reglas de lint de Kotodama emiten advertencias de forma predeterminada. Una tabla `[lints]` establece un nivel para cada nombre de regla:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

Un paquete sin tabla propia usa la tabla de la raíz de su espacio de trabajo. `musubi check`, `build` y `test` aceptan `--deny-warnings` para una sola ejecución. `koto explain --list` enumera los códigos de diagnóstico y las reglas de lint, y `koto explain K5013` explica uno de ellos; consulte también [Diagnósticos de Kotodama](/es/reference/kotodama-diagnostics.md).

`check`, `build` y `test` locales usan de forma predeterminada el discriminante de cadena de direcciones de cuenta `753`. Una vinculación de red del espacio de trabajo, un perfil integrado como `--network taira`, una configuración de cliente proporcionada con `--config` o un `--chain-discriminant` explícito pueden seleccionar otro valor. `--zk` habilita la superficie ZK de Kotodama para los contratos y pruebas seleccionados; el servidor del editor acepta la misma opción.

Un contrato cuyos puntos de entrada públicos pueden alcanzar `crypto::private_input` necesita un probador o un anfitrión de pruebas local que proporcione testigos privados sin procesar. Las compilaciones informan `W_PROVER_PRIVATE_INPUT` con los puntos de entrada afectados, y Musubi se niega a desplegar el artefacto porque los anfitriones de consenso de producción no pueden proporcionar esos testigos. `--zk` por sí solo no lo provoca. Genere las pruebas fuera del anfitrión de consenso y despliegue un contrato que verifique pruebas públicas. Para plazos deterministas, semillas de época públicas y un ejemplo completo de compromiso, consulte [Determinismo y aleatoriedad](/es/guide/tutorials/randomness.md).

## Generar código de cliente {#generate-client-code}

`musubi bindgen` lee un contrato compilado y escribe constructores de solicitudes y decodificadores de resultados tipados para una aplicación:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

Use cada archivo con el SDK de Iroha correspondiente. La generación verifica el artefacto y lee sus esquemas autenticados de argumentos y de retorno; no se acepta un manifiesto suelto. Los tipos nominales de paquetes distintos siguen siendo distintos. Cada constructor generado incluye el hash de código exacto, el punto de entrada y los esquemas, y devuelve un tipo de solicitud distinto de vista, llamada, activación (`hajimari`) o actualización (`kaizen`) con un decodificador de resultados comprobado.

Los constructores no firman, no eligen tarifas ni seleccionan una dirección de despliegue. Elija la operación del SDK correspondiente y compruebe que el hash de código activo del objetivo coincide con el cliente generado. Los valores `int`, decimales y de cantidad de Kotodama usan los tipos numéricos sin pérdida de los SDKs; no los convierta a números de coma flotante. El transporte JSON de TypeScript acepta `DataSpaceId` solo dentro del rango de enteros seguros de JavaScript, mientras que Swift y Kotlin conservan el rango completo sin signo de 64 bits.

## Reutilizar bibliotecas de código fuente {#reuse-source-libraries}

Cree una biblioteca junto al proyecto de contrato con una interfaz pública explícita:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

El manifiesto de la biblioteca contiene:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

Reemplace la función TODO generada en `arithmetic/src/lib.ko`:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

Una biblioteca es un `module`. Puede exportar funciones, constantes, estructuras, enumeraciones y enumeraciones de error; las demás declaraciones permanecen privadas. Las identidades del módulo y del paquete siguen formando parte de la identidad de los tipos nominales. El estado persistente y los hooks de ciclo de vida pertenecen a un objetivo de contrato `seiyaku`.

Vuelva al proyecto de contrato y añada la dependencia local:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

Las dependencias de ruta deben permanecer bajo una única raíz de espacio de trabajo. Para dos paquetes hermanos independientes, `--create-workspace` escribe un `Musubi.toml` superior que enumera ambos como miembros. Rechaza los paquetes que ya tienen vinculaciones de red, diarios de despliegue o de llamadas, o estado de publicación, y enumera cualquier `Musubi.lock` de miembro que el espacio de trabajo ya no lee para que pueda eliminarlo. Si ya existe un espacio de trabajo, enumere ambos paquetes en su `members` y omita `--create-workspace`.

El alias de la dependencia pone los nombres exportados a disposición del contrato, de modo que su código fuente puede llamar a `arithmetic::twice(3)`. Se rechaza una llamada a un nombre no exportado. Las dependencias del registro usan un selector de paquete canónico y un requisito de versión, como en [Flujo de trabajo local](#local-workflow).

Una importación de interfaz compilada, `import seiyaku "./interfaces/pool.to" as Pool;`, lee el artefacto `.to` completo desde el paquete que importa. Musubi incluye exactamente esos bytes en el inventario de código fuente y en el compromiso del paquete; un manifiesto JSON suelto no sustituye al artefacto. El [recorrido por el lenguaje](/es/guide/tutorials/kotodama.md#typed-contract-calls-and-events) muestra llamadas tipadas a través de interfaces importadas.

## Desplegar y llamar a un contrato {#deploy-and-call-a-contract}

Estos pasos usan una [red local](/es/guide/tutorials/index.md#prepare-a-local-network) en `../localnet`. Primero proporciona a Musubi una billetera y obtén un dominio para el nombre del contrato:

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi guarda las billeteras en un directorio privado fuera de tu proyecto. Para la red de pruebas pública, usa en su lugar `musubi wallet create` y `musubi wallet fund`: crean una cuenta en Taira y le añaden fondos desde el faucet.

Vincula el paquete a la red y asigna al contrato un nombre en la cadena. Después, despliégalo:

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` escribe `Musubi.networks.toml`. Guarda el ID de red y la ruta de la configuración de la billetera, nunca una clave.

`deploy` vuelve a compilar el contrato con el perfil `production`, muestra las comisiones, envía las transacciones y espera hasta que estén en `Applied`. El contador declara un hook `hajimari`, que define su primer estado. El contrato rechaza cualquier otra llamada hasta que se haya ejecutado ese hook. `--activate` lo ejecuta después del despliegue.

`--max-fee` es lo máximo que aceptas pagar por el hook, en el activo que indica `--max-fee-asset`. El ID anterior es XOR en una red local generada. Una llamada a contrato reserva primero la comisión de todo su límite de gas, unos 75 XOR en esa red, y después paga solo el gas que ha usado, que es menos de 1 XOR para este contrato.

El contador solo permite que lo cambien los titulares de su permiso `Increment`. Guarda este archivo como `increment.json`, con la dirección del contrato que mostró `deploy`:

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

Mantén `payload` en una sola línea y sin espacios. La CLI solo lo acepta como [JSON canónico](/es/blockchain/metadata.md#json-input-for-the-cli).

Concede el permiso a tu cuenta, llama al contrato y lee el resultado:

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

Escribe los argumentos `int` como cadenas decimales, por ejemplo `"1"`. `call` simula la llamada antes de firmarla y se detiene si la simulación falla. `view` lee el estado y no cuesta nada.

Los permisos del llamador y los permisos de efectos propios del contrato son independientes. Conceder a un llamador un permiso declarado no permite que la cuenta del contrato realice operaciones en el libro mayor; esos efectos necesitan permisos que posea el propio contrato.

### Recuperar un despliegue interrumpido {#recover-an-interrupted-deployment}

`deploy` y `call` guardan las transacciones firmadas en un diario dentro de `target/` antes de enviarlas. Si el comando se detiene, continúa con la ruta de ese diario:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Musubi sigue entonces las mismas transacciones; no firma otras nuevas. `--prepare` crea el diario sin enviar nada, y `--cancel <JOURNAL>` descarta un plan que nunca se envió.

## Vincular una red y desplegar {#bind-a-network-and-deploy}

Use una cuenta con fondos cuya configuración de cliente esté fuera del proyecto, y un alias que esa cuenta pueda gestionar. El ejecutor requiere `CanManageAccountAlias` para el alias exacto o su ámbito superior, como se describe en [Compilar y desplegar un contrato inteligente](/es/cookbook/smart-contracts.md#troubleshooting). Vincule la red y el alias del objetivo de contrato:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

Sustituya `counter::your-domain.universal` por un alias en un dominio de su propiedad (`name::domain.dataspace`). La vinculación registra la identidad de la red, el perfil de direcciones, el pagador de tarifas, la referencia a la configuración del cliente y el alias del objetivo, y se convierte en el valor predeterminado del espacio de trabajo. Los espacios de nombres de paquetes y los alias de despliegue se eligen de forma independiente.

Las llamadas mutables requieren una autorización de tarifa agregada finita. La vinculación de red anterior registra un pagador de tarifas pero ningún máximo de tarifas, así que pase las opciones de límite de tarifa: establezca `FEE_ASSET` en el ID de definición de activo cobrado y `MAX_FEE` en un límite agregado positivo que cubra la llamada y cualquier autoconcesión del ciclo de vida. `musubi call` simula sobre el estado actual antes de firmar y deriva el límite de gas del gas simulado con un margen; `--gas-limit` lo establece explícitamente. Una llamada que primero se concede su propio permiso de ciclo de vida no puede simularse de antemano y usa 1,500,000 de gas a menos que se indique `--gas-limit`.

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

Los argumentos JSON `int` son cadenas decimales canónicas, por lo que `step` es `"1"`. `--args-file PATH` lee el mismo objeto de argumentos con nombre desde un archivo. Cuando el llamador configurado aún no la tiene, la llamada de activación prepara primero la autoconcesión exacta de `CanInvokeContractEntrypoint` para `hajimari`; el flujo de llamada nunca concede `Increment`. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` despliega y activa en un solo comando. Para esta plantilla, la concesión de `Increment` puede realizarse después de la activación.

## Nombres de paquetes {#package-names}

Los selectores canónicos de paquetes usan:

```text
namespace/package
```

Los identificadores exactos de versión añaden el número de versión:

```text
namespace/package@version
```

No se pone `@` delante de un espacio de nombres. Un espacio de nombres es la raíz de un espacio de datos, como `universal`, o un espacio de datos cualificado por un dominio, como `dex.universal`. El libro mayor vincula ese espacio de nombres estructural a un único espacio de datos de origen estable antes de que se pueda reclamar un paquete.

## Manifiesto y archivo de bloqueo {#manifest-and-lockfile}

Un paquete usa el esquema `Musubi.toml` cerrado de la primera versión. El manifiesto debe declarar `manifest-version = 1`, la edición `"1"` de Kotodama y la versión `1` de la ABI de IVM; no existe ningún otro modo de manifiesto ni de ABI.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

Este ejemplo es una biblioteca. Un paquete también puede declarar contratos y pruebas:

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Cada objetivo de contrato nombra un archivo de código fuente `.ko` y produce un artefacto. Un objetivo de prueba nombra un archivo de prueba o un directorio de archivos de prueba. El módulo de pruebas de la plantilla selecciona su contrato con `koto_test { target: "../contracts/counter.ko" }`, y sus llamadas pasan registros de argumentos tipados como `arguments: { step: 2 }`.

Una tabla `[lints]` define un nivel para cada regla de lint del compilador, por ejemplo `unused-local = "deny"`. `koto explain --list` enumera esas reglas. Para compilar varios paquetes juntos, colócalos en un directorio cuyo `Musubi.toml` tenga una tabla `[workspace]` con `members`.

Las dependencias pueden usar versiones exactas, requisitos con acento circunflejo o virgulilla, comodines como `1.*` y conjuntos de comparadores separados por comas, como `>=1.0.0,<2.0.0`. La clave de la tabla de dependencias es el alias de importación local del paquete que la declara; `package` es siempre el selector canónico del registro de paquetes.

`Musubi.lock` vincula el grafo al `NetworkId` exacto derivado del génesis y a una instantánea definitiva del registro de paquetes. Registra las raíces seleccionadas del espacio de trabajo y los nodos de versión inmutables, incluidos los compromisos de la versión, el código fuente, la interfaz, el archivo, la ABI y las aristas exactas de dependencia. Se permiten versiones paralelas cuando el grafo resuelto las requiere.

## Configurar la descarga desde SoraFS en Taira {#configure-taira-sorafs-fetching}

Solo necesitas esta sección cuando un paquete depende de una biblioteca del registro de paquetes.

Taira es la red de pruebas pública para este flujo de trabajo. Parte de una configuración del cliente de Taira con la cadena incluida en el repositorio y la identidad de red actual fijada y derivada del génesis, y añade después las vinculaciones de descarga autenticada específicas del proveedor que aparecen más abajo. Un reinicio desde cero de Taira puede cambiar el `NetworkId`; actualízalo a partir del perfil de despliegue firmado en lugar de deducirlo del UUID estable de la cadena. El material de firma de la cuenta y las claves de operador del proveedor deben permanecer en archivos de tiempo de ejecución accesibles solo para su propietario.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Un reinicio de Taira cambia el ID de red. Compara tu valor con el que informa la red y con el anuncio del operador:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Descubre los proveedores admitidos de Taira desde la raíz de la red de pruebas pública:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

El catálogo de proveedores aporta las identidades de los proveedores y los endpoints que anuncian. Obtén del proveedor elegido la autorización de operador correspondiente. El entorno de ejecución usa esa clave para solicitar tokens de flujo limitados; los tokens no son argumentos de la CLI ni contenido del archivo de bloqueo de dependencias.

No uses como `url` la URL de fijación de un validador de Taira. Los validadores incluidos en el repositorio tienen deshabilitado el almacenamiento SoraFS integrado. Sus endpoints `https://taira-validator-{1,2,3,4}.sora.org` aceptan el registro de fijaciones, mientras que las lecturas de archivos usan el origen HTTPS del proveedor admitido que se haya seleccionado.

## Flujo de trabajo local {#local-workflow}

Crea un paquete de biblioteca, añade una dependencia y ejecuta cada paso con la configuración del cliente de la sección anterior:

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` resuelve el grafo definitivo del registro de paquetes, actualiza `Musubi.lock` cuando está permitido y llena la caché local inmutable desde ubicaciones autenticadas de SoraFS. `check`, `build`, `test` y `package` realizan las mismas comprobaciones del grafo y de la caché antes de su propio trabajo.

Usa `--locked` para rechazar cualquier cambio en el archivo de bloqueo de dependencias. Usa `--offline` solo cuando tanto el índice del registro de paquetes como todos los archivos necesarios ya estén en la caché. `--frozen` combina esas dos restricciones. Si falta algo en la caché sin conexión, el comando falla; Musubi nunca escribe un archivo de bloqueo sin resolver.

Las fuentes de dependencias se vinculan reescribiendo llamadas calificadas como `math::add()` a nombres internos deterministas de Kotodama. Se rechaza una llamada de dependencia a un nombre no exportado. Las bibliotecas importadas solo exponen sus exportaciones declaradas; los objetivos locales `[[contract]]` y `[[test]]` siguen siendo objetivos de paquete explícitos.

## Verificación y reparación de la caché {#cache-verification-and-repair}

Los comandos públicos de caché operan sobre archivos inmutables con un compromiso en el registro de paquetes:

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` pone en cuarentena los descendientes de confianza dañados y vuelve a descargar los archivos exactos cuando lo permiten las evidencias definitivas de los proveedores. La limpieza falla de forma cerrada, a propósito, si tuviera que modificar una caché activa que no está vacía; usa `--dry-run` para examinar los candidatos clasificados.

## Empaquetado y publicación {#packaging-and-publishing}

Examina el conjunto exacto de archivos incluidos antes de escribir un archivo de paquete y después construye el paquete canónico:

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` escribe `target/package/<namespace>-<name>-<version>.car`. El CAR vincula el manifiesto canónico del paquete, el manifiesto semántico de la versión, el bloqueo exacto de verificación, el árbol de código fuente, el resumen criptográfico de la interfaz y el compromiso del archivo en SoraFS. La CLI de la primera versión no tiene comandos separados `pack`, `--car-out`, `--sorafs-manifest-out` ni `--source-plan-out`.

La publicación es un proceso de red firmado que se puede reanudar. El `client.toml` seleccionado debe contener los valores obligatorios de `[musubi.publication]`, además de la configuración de la cuenta y de la red Taira:

| Clave | Valor |
| --- | --- |
| `seed_ingress_url` | Dirección HTTPS del servicio que recibe el archivo |
| `storage_coordinator_url` | Dirección HTTPS del servicio que lo fija y lo replica |
| `ingress_broker` | ID de cuenta del servicio de entrada admitido |
| `seed_provider` | ID del primer proveedor de almacenamiento SoraFS |
| `expected_policy_revision` | Revisión de la política del registro de paquetes que esperas |
| `provider_gateways` | Para cada proveedor: `provider_id`, `url` y `attestation_url` |
| `request_timeout_ms` | Tiempo de espera opcional de las solicitudes |
| `namespace_delegation_file` | Prueba opcional de que el propietario de un espacio de nombres te permite publicar |

Pide estos valores al operador del registro de paquetes. El espacio de nombres del paquete debe estar registrado en el libro mayor, y `musubi publish` rechaza el espacio de nombres provisional `local`. Empaqueta exactamente un miembro del espacio de trabajo:

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

Usa `--detach` para recuperar el control cuando el diario de la operación y el límite de entrada inicial sean duraderos. Continúa una operación duradera con `publish --resume <operation-id> --config client.toml`. La vía más limitada `--recover <operation-id>` solo reconstruye los archivos auxiliares inmutables que faltan en un diario intacto anterior a la entrada. No hay `--dry-run` para la publicación ni un mecanismo alternativo genérico de carga pública; ejecuta `package --list` y `package` para la comprobación previa local.

## Consultas al registro y ciclo de vida {#registry-queries-and-lifecycle}

Busca y examina el registro de paquetes definitivo con la misma configuración del cliente de Taira:

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

Retirar una versión inmutable (yank) la excluye de las resoluciones nuevas, mientras que las dependencias que ya fijan esa versión exacta siguen siendo reproducibles. Lee primero la revisión de retirada actual y después envía un cambio condicionado a esa revisión (compare-and-set). La revisión es `revisions.yank` en el resultado de la consulta `/v1/musubi/queries/exact-release`:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Usa `unyank` con el mismo paquete, la misma versión y la revisión recién leída para revertir ese estado. Los roles de propietario y mantenedor del paquete controlan los permisos de publicación, retirada, metadatos y ubicaciones de archivo. Los alias globales tienen su propio registro de pago, su historial de cambios de destino y sus revisiones de cambio condicionado (compare-and-set); no son un atajo para obtener la propiedad del paquete.

`musubi owner` gestiona las personas de un paquete. `invite` ofrece un rol, `accept` lo acepta, y `list`, `set-role` y `remove` gestionan los miembros. Un propietario lo controla todo. Un mantenedor recibe cualquiera de estos cuatro permisos: `--publish`, `--yank`, `--metadata` y `--archive-locations`.

## Editores y scripts {#editors-and-scripts}

Para un editor que admita el protocolo de servidor de lenguaje, inicie:

```bash
musubi lsp --manifest-path Musubi.toml
```

El servidor usa la misma información de paquete y de bloqueo que las compilaciones. Atiende objetivos de contrato y de biblioteca, búferes de código fuente y de manifiesto no guardados, diagnósticos, navegación y lentes de prueba. Si un código fuente compartido pertenece a varios contratos, seleccione su objetivo semántico con `--contract NAME`. Las recargas nunca cambian las dependencias: guarde los cambios de dependencias y ejecute `musubi check` antes de recargar el editor.

Para los scripts, `--format json` escribe un documento JSON en la salida estándar. `check`, `build` y `test` también aceptan `--format sarif` para las herramientas de análisis de código. El código de salida indica el tipo de fallo:

| Estado | Significado |
| --- | --- |
| 0 | Operación correcta |
| 2 | Uso, manifiesto o espacio de trabajo incorrectos |
| 3 | Problema con el archivo de bloqueo de dependencias |
| 4 | Problema de dependencias, o falta un archivo en el modo sin conexión |
| 5 | Fallo del registro de paquetes o de la red |
| 6 | Sin autorización |
| 7 | Paquete, archivo o caché no válidos |
| 8 | Error del compilador |
| 9 | Fallo de publicación |
| 10 | Error de archivo |
| 11 | Ha fallado una prueba |
| 70 | Error interno |

## Interfaces de Iroha {#iroha-surfaces}

Musubi usa las instrucciones y consultas V1 de la primera versión:

| Interfaz | Propósito |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |Vincule un espacio de nombres a su espacio de datos estable.|
| `RegisterMusubiArchiveV1` | Registra un compromiso inmutable y autenticado del archivo de código fuente. |
| `RegisterMusubiProviderBundleAttestationV1` | Registra la prueba de que un proveedor de almacenamiento tiene un archivo. |
| `AddMusubiArchiveLocationV1` | Añade o renueva una ubicación de archivo demostrada en SoraFS. |
| `RetireMusubiArchiveLocationV1` | Retira una ubicación de archivo. |
| `PublishMusubiReleaseV1` | Reclama o actualiza un paquete y publica una versión inmutable. |
| `SetMusubiReleaseYankV1` | Cambia de forma condicionada (compare-and-set) el estado de retirada de una versión exacta. |
| `SetMusubiPackageMetadataV1` | Cambia los metadatos modificables del paquete. |
| `InviteMusubiPackageMaintainerV1` | Inicia el flujo explícito de invitación a un rol del paquete. |
| `RecoverMusubiPackageV1` | Restablece el control de un paquete mediante la gobernanza. |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | Registra un alias global sujeto a la gobernanza o cambia su destino. |
| `SetMusubiArtifactTakedownV1` | Bloquea o restablece un artefacto mediante la gobernanza. |
| `AssertMusubiReleaseDigestV1` | Comprueba el resumen criptográfico exacto de la versión inmutable. |
| `FindMusubiExactPackageV1` | Lee un paquete exacto y sus revisiones. |
| `FindMusubiExactReleaseV1` | Lee la instantánea de una versión exacta. |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | Resuelve o enumera las versiones candidatas definitivas. |
| `FindMusubiMaintainersV1` | Enumera los miembros de un paquete. |
| `FindMusubiArchiveLocationsV1` | Lee las ubicaciones de archivo definitivas respaldadas por proveedores. |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | Lee el destino actual del alias o su historial inmutable. |
| `FindMusubiOrderedPrefixV1` | Enumera los paquetes por el comienzo de su nombre. |

Torii expone la familia de rutas de aplicación en `/v1/musubi/*`. Las herramientas MCP usan los nombres actuales `iroha.musubi.queries.*` e `iroha.musubi.instructions.*`. Consulta [Endpoints de Torii](/es/reference/torii-endpoints.md) y la [referencia de consultas](/es/reference/queries.md) para ver el mapa más amplio de la API.
