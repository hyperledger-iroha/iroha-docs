---
translation_locale: es
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Instalar Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

Esta página cubre el flujo de trabajo de instalación actual para la cadena de herramientas y binarios Iroha 3 utilizando el espacio de trabajo upstream `hyperledger-iroha/iroha`.

Siga las instrucciones de Rust de esta página para una instalación nativa. Para ejecutar cuatro validadores con Docker, empiece por [Iniciar Iroha 3](/es/get-started/launch-iroha.md).

## 1. Prerrequisitos {#_1-prerequisites}

Instala estos primero:

- [rustup](https://www.rust-lang.org/tools/install), por lo que la cadena de herramientas fijada `rust-toolchain.toml` (`1.99.1`) se instala automáticamente
- `git`
- opcionalmente, Docker y Docker Compose para el inicio rápido multi-par de la localidad

## 2. Clonar el espacio de trabajo {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### Entorno de desarrollo opcional con Nix {#optional-nix-development-shell}

Si usas Nix, abre el entorno desde la raíz del repositorio. Fenix proporciona la versión estable de Rust, que puede diferir de la de `rust-toolchain.toml`. Este comando deja intacto `flake.lock`, por lo que las dependencias sin fijar pueden cambiar entre ejecuciones.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Para añadir una herramienta, busca `devShells.default` en [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269). Dentro de `nativeBuildInputs`, escribe `jq` en una línea aparte después de `pkg-config`. Ejecuta `exit`, vuelve a abrir el entorno y comprueba la versión con `jq --version`.

## 3. Construir el espacio de trabajo {#_3-build-the-workspace}

Construye todo:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

Para una compilación más pequeña centrada en el operador, compile solo los binarios principales:

[Construir desde la fuente](/es/reference/binaries.md#build-from-source)

Los binarios resultantes se escriben en `target/debug/` o `target/release/`.

## 4. Verificar las herramientas instaladas {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

Los cuatro binarios que usualmente usarás son:

- `iroha3d` para un demonio de par de red estándar
- `iroha3d_taira` para el lanzador de validador canónico Taira
- `iroha` para acceder mediante la CLI a Torii y a los endpoints de operador
- `kagami` para claves, manifiestos de génesis y perfiles de red local

## 5. Localnet opcional y ruta Docker {#_5-optional-localnet-and-docker-path}

El flujo actual de red local respaldado por el origen es generado por Kagami. Escribe configuraciones de pares de red, artefactos de génesis de blockchain, configuración del cliente, scripts auxiliares y un archivo Compose opcional que coincide con el código revisado:

- `kagami localnet up` para una red local gestionada que Kagami inicia y supervisa
- `kagami localnet generate` para scripts de pares locales nativos
- `kagami docker` para Docker Compose generado desde un directorio localnet

Continúa con [Lanzar Iroha 3](/es/get-started/launch-iroha.md).
