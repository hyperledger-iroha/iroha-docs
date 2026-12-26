---
translation_locale: es
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Solución de problemas de instalación {#troubleshooting-installation-issues}

Esta sección ofrece consejos para solucionar problemas de instalación de Iroha 3. Si el problema que tienes no se describe aquí, ponte en contacto con nosotros por [Telegram](https://t.me/hyperledgeriroha).

## Comprobaciones rápidas {#quick-checks}

La mayoría de los fallos de instalación tienen uno de estos cuatro orígenes:

- una cadena de herramientas de Rust anterior a la versión fijada por el espacio de trabajo original
- `cargo` o `rustc` que apuntan a una instalación distinta de la de `rustup`
- herramientas de compilación del sistema que faltan, como un compilador de C, `pkg-config` o CMake
- fragmentos de código generados o artefactos de compilación locales que quedan obsoletos tras cambiar de revisión del código fuente

Desde la copia de trabajo del repositorio de Iroha, empieza con:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

Si `cargo metadata` falla, corrige la cadena de herramientas local antes de ejecutar `pnpm refresh:iroha --source /path/to/iroha`, porque la actualización puede llamar a Kagami para generar el esquema actual del modelo de datos.

## Solución de problemas de la cadena de herramientas de Rust {#troubleshooting-rust-toolchain}

A veces las cosas no salen según lo previsto, sobre todo si instalaste `rust` en tu sistema hace tiempo y no lo has actualizado. En Python puede darse un problema parecido: XKCD tiene un ejemplo famoso de cómo puede verse:

<div class="flex justify-center">

![Cómic sobre la solución de problemas del entorno de Python](/img/install-troubles.png)

</div>

### Comprobar la versión de Rust {#check-rust-version}

El espacio de trabajo fija Rust 1.99.1 en `rust-toolchain.toml`. Ejecuta estos comandos desde el directorio del código fuente de Iroha para instalar y verificar esa versión.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Si hay otra versión activa, revisa `RUSTUP_TOOLCHAIN` y la salida de `rustup override list`.

## Solución de problemas de la cadena de herramientas de Python {#troubleshooting-python-toolchain}

Al instalar el paquete Wheel de Python con pip durante la [configuración del cliente de Python](/es/guide/tutorials/python.md), puedes encontrarte con un error como: `iroha_python-*.whl is not a supported wheel on this platform`.

Este error significa que el wheel no es adecuado para tu sistema o que pip es demasiado antiguo para reconocerlo. Comprueba que tienes Python 3.10 o posterior y que el wheel se compiló para tu sistema operativo y tu tipo de CPU. Si copiaste el wheel desde otra máquina, vuelve a compilarlo en esta.

Si ambos coinciden, actualiza `pip` en el entorno virtual activo.

```bash
python -m pip install --upgrade pip
```

Si el problema continúa, [ponte en contacto con nosotros](/es/help/) y envíanos las salidas de los comandos.

```bash
python --version
python -m pip --version
```
