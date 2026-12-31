---
translation_locale: es
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Instalar Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

En esta página se describe el proceso actual de instalación de la cadena de herramientas y los binarios de Iroha 3 con el espacio de trabajo original `hyperledger-iroha/iroha`.

Siga las instrucciones de Rust de esta página para una instalación nativa. Para ejecutar cuatro validadores con Docker, empiece por [Iniciar Iroha 3](/es/get-started/launch-iroha.md#docker-kit).

## 1. Requisitos previos {#_1-prerequisites}

Instala primero lo siguiente:

- [rustup](https://www.rust-lang.org/tools/install), para que la cadena de herramientas fijada en `rust-toolchain.toml` (`1.99.1`) se instale automáticamente
- `git`
- opcionalmente, Docker con Compose v2 en Linux para la red local en contenedores
- opcionalmente, Python 3.11 o posterior y [ripgrep](https://github.com/BurntSushi/ripgrep) para las comprobaciones de los colaboradores

## 2. Clonar el espacio de trabajo {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

Ejecuta `make doctor` en la copia de trabajo para ver todo lo que falta, con el comando que instala cada cosa.

### Entorno de desarrollo opcional con Nix {#optional-nix-development-shell}

Si usas Nix, abre el entorno desde la raíz del repositorio. Fenix proporciona la versión estable de Rust, que puede diferir de la de `rust-toolchain.toml`. Este comando deja intacto `flake.lock`, por lo que las dependencias sin fijar pueden cambiar entre ejecuciones.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Para añadir una herramienta, busca `devShells.default` en [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281). Dentro de `nativeBuildInputs`, escribe `jq` en una línea aparte después de `pkg-config`. Ejecuta `exit`, vuelve a abrir el entorno y comprueba la versión con `jq --version`.

## 3. Compilar el espacio de trabajo {#_3-build-the-workspace}

Compila juntos el daemon, el cliente de línea de comandos y la herramienta de red, y añádelos a tu `PATH`:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` inicia y comprueba el `iroha3d` que está junto a él, así que compila ambos desde la misma copia de trabajo.

Para los paquetes de contratos, compila también las herramientas de Kotodama:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Para obtener binarios optimizados, añade `--release` y usa `target/release` en su lugar:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Los binarios resultantes se escriben en `target/debug/` o `target/release/`.

`cargo build --workspace` compila todos los crates y tarda unos 20 minutos. Solo lo necesitas si trabajas en el propio Iroha.

## 4. Verificar las herramientas instaladas {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

Los binarios que usarás habitualmente son:

| Binario | Úsalo para |
| --- | --- |
| `iroha3d` | ejecutar un nodo |
| `iroha3d_taira` | ejecutar un validador de Taira con su distribución de red fija |
| `iroha` | leer el libro mayor, enviar transacciones y consultar endpoints de operador |
| `kagami` | iniciar redes locales, desplegar contratos y crear claves y el génesis |
| `musubi` | compilar, probar, desplegar y llamar paquetes de contratos de Kotodama |
| `koto` | comprobar, compilar, probar y formatear archivos fuente independientes de Kotodama |

## 5. Alternativa con red local y Docker {#_5-optional-localnet-and-docker-path}

Kagami crea redes locales que coinciden con el código de la copia de trabajo:

- `kagami localnet up` inicia y administra por ti una red de cuatro validadores
- `kagami localnet generate` escribe en el directorio que elijas las configuraciones de los nodos, el génesis firmado, la configuración del cliente y los scripts de inicio y detención
- `kagami docker` escribe un archivo de Docker Compose para un directorio generado

Continúa con [Iniciar Iroha 3](/es/get-started/launch-iroha.md).
