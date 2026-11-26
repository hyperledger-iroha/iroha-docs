---
translation_locale: es
translation_source: /guide/tutorials/musubi.md
translation_source_hash: d13d0e805b0433e763337df02cd031e6a5a4726dc6aee5272ddd386f6b806e3b
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama Paquetes {#musubi-kotodama-packages}

Musubi es el gestor de paquetes de la primera versión para paquetes de código fuente Kotodama. Resuelve un grafo exacto de dependencias en cadena, autentica los archivos de código fuente de SoraFS, compila y prueba el espacio de trabajo seleccionado, construye archivos CAR canónicos y publica versiones inmutables a través de Iroha. También despliega objetivos de contrato, los activa y llama a sus puntos de entrada. Consulte el [recorrido por el lenguaje Kotodama](/es/guide/tutorials/kotodama.md) para conocer el propio lenguaje.

Usa Musubi cuando necesites:

- crear, probar, desplegar y llamar a un proyecto de contrato Kotodama
- generar clientes tipados de TypeScript, Swift o Kotlin para un contrato compilado
- publicar bibliotecas Kotodama reutilizables
- fijar un gráfico transitivo exacto en `Musubi.lock`
- reconstruir la fuente de dependencias a partir de los compromisos archivados finalizados SoraFS
- construir y probar un paquete o un espacio de trabajo de varios paquetes
- inspeccionar, publicar, eliminar, mantener o alias de paquetes a través del registro en cadena

## Nombres de paquetes {#package-names}

Los selectores de paquetes canónicos utilizan:

```text
namespace/package
```

Los identificadores de lanzamiento exactos agregan una versión:

```text
namespace/package@version
```

No hay un `@` inicial antes de un espacio de nombres. Un espacio de nombres es o bien una raíz de espacio de datos como `universal` o un espacio de nombres calificado por dominio como `dex.universal`. El libro mayor vincula ese espacio de nombres estructural a un espacio de datos de origen estable antes de que se pueda reclamar un paquete.

## manifiesto técnico y archivo de bloqueo {#manifest-and-lockfile}

Un paquete utiliza el esquema cerrado de primera versión `Musubi.toml`. El manifiesto técnico debe declarar `manifest-version = 1`, Kotodama edición `"1"`, y IVM ABI versión `1`; no existe un manifiesto técnico alternativo ni modo ABI.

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

Las dependencias pueden usar versiones exactas, requisitos con caret o tilde, comodines como `1.*`, y conjuntos de comparadores separados por comas como `>=1.0.0,<2.0.0`. La clave de la tabla de dependencias es el alias de importación local del padre; `package` siempre es el selector de registro canónico.

`Musubi.lock` vincula el gráfico al `NetworkId` derivado de la génesis exacta y a una instantánea de registro finalizada. Registra las raíces de espacio de trabajo seleccionadas y los nodos de lanzamiento inmutables, incluyendo lanzamiento, fuente, interfaz, archivo, ABI y compromisos exactos de dependencia. Se permiten versiones paralelas cuando el gráfico resuelto las requiere.

## Crear un proyecto de contrato {#create-a-contract-project}

Los ejemplos de contratos llaman a los ejecutables `musubi`, `koto` e `iroha` compilados a partir de la misma revisión de Iroha. `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` ejecuta el mismo CLI de Musubi desde cualquier directorio, como hacen los ejemplos de paquetes que aparecen más adelante.

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

La plantilla de contrato predeterminada crea:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

El seiyaku `Counter` tiene un contador entero, un hook de activación `hajimari`, un punto de entrada `increment` protegido por el permiso declarado `Increment` y una vista pública `current`. Cuatro pruebas cubren la activación, las actualizaciones correctas, un error nominal del contrato y el rechazo de un llamador no autorizado. Su configuración de prueba concede explícitamente el permiso de instancia y el permiso de ciclo de vida, por lo que las pruebas locales no necesitan billetera, registro ni una red en ejecución.

Use `musubi init .` para un directorio existente; conserva los archivos de código fuente existentes. `--name` reemplaza el nombre del paquete inferido a partir del directorio. El manifiesto generado es:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Cada objetivo de contrato nombra un archivo de código fuente `.ko` y produce un artefacto. Un objetivo de prueba nombra un archivo de prueba o un directorio de archivos de prueba. El módulo de pruebas de la plantilla selecciona su contrato con `koto_test { target: "../contracts/counter.ko" }`, y sus llamadas pasan registros de argumentos tipados como `arguments: { step: 2 }`.

Las compilaciones locales usan el perfil `dev` y escriben el artefacto, su manifiesto y su interfaz pública en `target/kotodama/local/counter/dev/`. `--profile NAME` selecciona otro directorio de salida; el despliegue y las llamadas compilan con `production`. El espacio de nombres provisional `local` es para trabajo local: `musubi publish` lo rechaza hasta que `[package] namespace` nombre un espacio de nombres del registro en el que tenga autorización para publicar.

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

Para un editor que admita el protocolo de servidor de lenguaje, inicie:

```bash
musubi lsp --manifest-path Musubi.toml
```

El servidor usa la misma información de paquete y de bloqueo que las compilaciones. Atiende objetivos de contrato y de biblioteca, búferes de código fuente y de manifiesto no guardados, diagnósticos, navegación y lentes de prueba. Si un código fuente compartido pertenece a varios contratos, seleccione su objetivo semántico con `--contract NAME`. Las recargas nunca cambian las dependencias: guarde los cambios de dependencias y ejecute `musubi check` antes de recargar el editor.

`check`, `build` y `test` locales usan de forma predeterminada el discriminante de cadena de direcciones de cuenta `753`. Una vinculación de red del espacio de trabajo, un perfil integrado como `--network taira`, una configuración de cliente proporcionada con `--config` o un `--chain-discriminant` explícito pueden seleccionar otro valor. `--zk` habilita la superficie ZK de Kotodama para los contratos y pruebas seleccionados; el servidor del editor acepta la misma opción.

## Generar clientes tipados {#generate-typed-clients}

Generar un cliente a partir del artefacto completo después de `musubi build`:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

Use cada archivo con el SDK de Iroha correspondiente. La generación verifica el artefacto y lee sus esquemas autenticados de argumentos y de retorno; no se acepta un manifiesto suelto. Los tipos nominales de paquetes distintos siguen siendo distintos. Cada constructor generado incluye el hash de código exacto, el punto de entrada y los esquemas, y devuelve un tipo de solicitud distinto de vista, llamada, activación (`hajimari`) o actualización (`kaizen`) con un decodificador de resultados comprobado.

Los constructores no firman, no eligen tarifas ni seleccionan una dirección de despliegue. Elija la operación del SDK correspondiente y compruebe que el hash de código activo del objetivo coincide con el cliente generado. Los valores `int`, decimales y de cantidad de Kotodama usan los tipos numéricos sin pérdida de los SDKs; no los convierta a números de coma flotante. El transporte JSON de TypeScript acepta `DataSpaceId` solo dentro del rango de enteros seguros de JavaScript, mientras que Swift y Kotlin conservan el rango completo sin signo de 64 bits.

Un contrato cuyos puntos de entrada públicos pueden alcanzar `crypto::private_input` necesita un probador o un anfitrión de pruebas local que proporcione testigos privados sin procesar. Las compilaciones informan `W_PROVER_PRIVATE_INPUT` con los puntos de entrada afectados, y Musubi se niega a desplegar el artefacto porque los anfitriones de consenso de producción no pueden proporcionar esos testigos. `--zk` por sí solo no lo provoca. Genere las pruebas fuera del anfitrión de consenso y despliegue un contrato que verifique pruebas públicas. Para plazos deterministas, semillas de época públicas y un ejemplo completo de compromiso, consulte [Determinismo y aleatoriedad](/es/guide/tutorials/randomness.md).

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

## Vincular una red y desplegar {#bind-a-network-and-deploy}

Use una cuenta con fondos cuya configuración de cliente esté fuera del proyecto, y un alias que esa cuenta pueda gestionar. El ejecutor requiere `CanManageAccountAlias` para el alias exacto o su ámbito superior, como se describe en [Compilar y desplegar un contrato inteligente](/es/cookbook/smart-contracts.md#prerequisites). Vincule la red y el alias del objetivo de contrato:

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

El despliegue recompila el código fuente bloqueado, conserva un plan de transacciones firmado y recuperable, e imprime un recibo con la dirección del contrato después de verificar el artefacto almacenado y el alias. Como la plantilla declara `hajimari`, la nueva instancia rechaza cualquier otra llamada y vista hasta la activación, y la salida del despliegue imprime un comando de activación al que debe añadir las opciones de límite de tarifa que se muestran a continuación.

Antes de llamar a `increment`, conceda al llamador el permiso `Increment` con alcance de instancia. Guarde este JSON como `increment-permission.json`, sustituyendo la dirección por la del recibo de despliegue:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

Mantenga compacto el objeto `payload` anidado, como se muestra; el CLI rechaza una carga útil de permiso que no esté en forma JSON canónica.

Puede concederlo la cuenta propietaria actual de la instancia o una cuenta que ya tenga ese permiso exacto; la propiedad del Parlamento no confiere autoridad para concederlo. Use la configuración de cliente de ese otorgante y el ID de cuenta canónico del llamador:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

Después, active y use el contrato:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

Los argumentos JSON `int` son cadenas decimales canónicas, por lo que `step` es `"1"`. `--args-file PATH` lee el mismo objeto de argumentos con nombre desde un archivo. Cuando el llamador configurado puede concederla, la llamada de activación prepara primero la autoconcesión exacta de `CanInvokeContractEntrypoint` para `hajimari`; el flujo de llamada nunca concede `Increment`. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` despliega y activa en un solo comando. Para esta plantilla, la concesión de `Increment` puede realizarse después de la activación.

Las llamadas mutables requieren una autorización de tarifa agregada finita. La vinculación de red anterior registra un pagador de tarifas pero ningún máximo de tarifas, así que pase las opciones de límite de tarifa: establezca `FEE_ASSET` en el ID de definición de activo cobrado y `MAX_FEE` en un límite agregado positivo que cubra la llamada y cualquier autoconcesión del ciclo de vida. `musubi call` simula sobre el estado actual antes de firmar y deriva el límite de gas del gas simulado con un margen; `--gas-limit` lo establece explícitamente. Una llamada que primero se concede su propio permiso de ciclo de vida no puede simularse de antemano y usa 1,500,000 de gas a menos que se indique `--gas-limit`.

Los permisos del llamador y los permisos de efectos propios del contrato son independientes. Conceder a un llamador un permiso declarado no permite que la cuenta del contrato realice operaciones en el libro mayor; esos efectos necesitan permisos que posea el propio contrato.

`--prepare` conserva un plan de despliegue o de llamada sin enviarlo e imprime su diario. `musubi deploy --resume JOURNAL` o `musubi call --resume JOURNAL` recupera exactamente esas transacciones firmadas sin recompilarlas ni volver a firmarlas.

## Configurar Taira SoraFS Recuperando {#configure-taira-sorafs-fetching}

Taira es la testnet pública para este flujo de trabajo. Comience desde una configuración de cliente Taira con la cadena registrada y la identidad de red derivada del génesis actualmente fijada, luego agregue las vinculaciones de búsqueda autenticadas específicas del proveedor a continuación. Un reinicio de Taira puede cambiar el `NetworkId`; actualícelo desde el perfil de implementación firmado en lugar de inferirlo de la cadena estable UUID. El material de firma de la cuenta y las claves del operador del proveedor deben permanecer en archivos de ejecución de software solo para el propietario.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Descubre los proveedores admitidos de Taira desde la raíz de la testnet pública:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

El catálogo de proveedores suministra identidades de proveedores y puntos finales anunciados. Obtenga la autorización del operador correspondiente del proveedor elegido. El tiempo de ejecución del software utiliza esa clave para solicitar tokens de flujo acotado; los tokens no son argumentos CLI ni contenido de archivo de bloqueo.

No utilice un pin de validador Taira URL como `url`. Los validadores registrados tienen deshabilitado el almacenamiento SoraFS incorporado. Sus puntos de conexión `https://taira-validator-{1,2,3,4}.sora.org` aceptan el registro de pins, mientras que las lecturas de archivo utilizan el origen HTTPS del proveedor admitido seleccionado.

## Flujo de trabajo local {#local-workflow}

Desde la raíz del espacio de trabajo Iroha aguas arriba, crea o entra en el directorio del paquete y ejecuta Musubi a través de Cargo:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` resuelve el gráfico del registro finalizado, actualiza `Musubi.lock` cuando se permite y llena la caché local inmutable desde las ubicaciones SoraFS autenticadas. `check`, `build`, `test` y `package` realizan las mismas verificaciones del gráfico y de la caché antes de su propio trabajo.

Usa `--locked` para rechazar cualquier cambio en el archivo de bloqueo. Usa `--offline` solo cuando tanto el índice del registro como todos los archivos necesarios ya estén en caché. `--frozen` combina esas dos restricciones. Un fallo de caché fuera de línea falla; Musubi nunca escribe un archivo de bloqueo irresuelto.

Las fuentes de dependencias se vinculan reescribiendo llamadas calificadas como `math::add()` a nombres internos deterministas de Kotodama. Se rechaza una llamada de dependencia a un nombre no exportado. Las bibliotecas importadas solo exponen sus exportaciones declaradas; los objetivos locales `[[contract]]` y `[[test]]` siguen siendo objetivos de paquete explícitos.

## Verificación y reparación de caché {#cache-verification-and-repair}

Los comandos de caché pública operan sobre archivos inmutables, comprometidos en el registro:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` pone en cuarentena a los descendientes confiables corruptos y vuelve a obtener los archivos exactos cuando la evidencia del proveedor finalizado lo permite. La poda está deliberadamente cerrada por fallos para la mutación no vacía en vivo; use `--dry-run` para inspeccionar los candidatos clasificados.

## Empaquetado y Publicación {#packaging-and-publishing}

Inspeccione el conjunto de archivos positivos limpios antes de escribir un archivo, luego construya el paquete canónico:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` escribe `target/package/<namespace>-<name>-<version>.car`. El CAR enlaza el manifiesto técnico del paquete canónico, el manifiesto técnico de la versión semántica, el bloqueo de verificación exacta, el árbol de fuentes, valor de resumen criptográfico de la interfaz y compromiso de archivo SoraFS. No existen comandos separados `pack`, `--car-out`, `--sorafs-manifest-out` o `--source-plan-out` en la primera versión CLI.

La publicación es un flujo de trabajo de red firmado y susceptible de reanudación. El `client.toml` seleccionado debe contener las vinculaciones requeridas de `[musubi.publication]`, así como la configuración de la cuenta y de la red de Taira. Empaquete exactamente un miembro del espacio de trabajo:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

Usa `--detach` para regresar después de que el diario de operaciones y el límite de ingreso de semillas sean duraderos. Continúa una operación duradera con `publish --resume <operation-id> --config client.toml`. El camino más estrecho `--recover <operation-id>` solo reconstruye faltan registros auxiliares inmutables para un diario previo al ingreso impecable. No hay publicación `--dry-run` ni carga pública genérica de respaldo; ejecute `package --list` y `package` para la revisión previa local.

## Consultas de registro y ciclo de vida {#registry-queries-and-lifecycle}

Busque e inspeccione el registro finalizado con la misma configuración del cliente Taira:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

El arrancado excluye una versión inmutable de nuevas resoluciones mientras los bloqueos exactos existentes siguen siendo reproducibles. Lea primero la revisión de arrancado actual y luego envíe una mutación de comparar y establecer:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Use `unyank` con el mismo paquete, versión y revisión recién leída para revertir ese estado. La propiedad del paquete y los roles de mantenedor controlan la publicación, eliminación y metadatos, y permisos de ubicación de archivo. Los alias globales tienen su propio registro con precio, historial de reorientación y revisiones de comparar y establecer; no son accesos directos de propiedad de paquetes.

## Iroha Superficies {#iroha-surfaces}

Musubi utiliza las instrucciones y consultas de primera versión V1:

|Superficie|Propósito|
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |Vincule un espacio de nombres a su espacio de datos estable.|
| `RegisterMusubiArchiveV1`                            |Registrar un compromiso de archivo de fuente autenticada inmutable.|
| `AddMusubiArchiveLocationV1`                         |Agregar o renovar una ubicación de archivo SoraFS comprobada.|
| `PublishMusubiReleaseV1`                             | Reclama o actualiza un paquete y publica una versión inmutable. |
| `SetMusubiReleaseYankV1`                             |Comparar y establecer el estado retirado de una versión exacta.|
| `InviteMusubiPackageMaintainerV1`                    |Iniciar el flujo de invitación de rol de paquete explícito.|
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1`    |Registrar o reenfocar un alias global gobernado.|
| `AssertMusubiReleaseDigestV1`                        |Afirmar el valor exacto inmutable del digest criptográfico de la versión.|
| `FindMusubiExactPackageV1`                           |Lea un paquete exacto y sus revisiones.|
| `FindMusubiExactReleaseV1`                           |Leer una instantánea de versión exacta.|
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |Resolver o listar candidatos de lanzamiento finalizados.|
| `FindMusubiArchiveLocationsV1`                       |Lea las ubicaciones de archivo respaldadas por el proveedor finalizadas.|
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1`     | Lea el objetivo de alias actual o su historial inmutable.        |

Torii expone la familia de rutas de la aplicación bajo `/v1/musubi/*`. Las herramientas MCP usan los nombres actuales de `iroha.musubi.queries.*` y `iroha.musubi.instructions.*`. Consulte [Torii puntos finales](/es/reference/torii-endpoints.md) y el [referencia de consulta](/es/reference/queries.md) para el mapa más amplio de API.
