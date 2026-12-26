---
translation_locale: es
translation_source: /reference/compatibility-matrix.md
translation_source_hash: 3ccacc18ee9df55f8ac0c158e68221ac3ec6e8c8ec08a8d092bf0e281499c357
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Matriz de compatibilidad {#compatibility-matrix}

En esta página se muestra qué contiene cada SDK de Iroha y qué escenarios entre SDK tienen resultados de prueba registrados. Úsala para elegir un SDK para tu aplicación.

## Qué contiene cada SDK {#what-each-sdk-contains}

Esta tabla describe las API públicas del código fuente de los SDK en la revisión fijada de [`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha). No es un resultado de prueba.

| Función | Rust | Python | JavaScript / TypeScript | Kotlin y Java | Swift | C# / .NET |
| ------------------------------------------------------- | ---- | ------ | ----------------------- | --------------- | ------- | --------- |
| Direcciones de cuenta I105 | Sí | Sí | Sí | Sí | Sí | Sí |
| Solicitudes de cuenta firmadas a Torii | Sí | Sí | Sí | Sí | Sí | Sí |
| Construir, firmar y enviar transacciones, y después seguir su estado | Sí | Sí | Sí | Sí | Sí | Sí |
| Listas filtradas de cuentas, activos y otros registros | Sí | Sí | Sí | Sí | Sí | Sí |
| Consultas firmadas mediante `POST /v1/query` | Sí | Sí | No | Limitado | Limitado | Sí |
| Eventos en vivo | Sí | Sí | Sí | Sí | Sí | Sí |
| Sesiones de billetera de IrohaConnect | Sí | Sí | Sí | Sí | Sí | No |
| Llamadas de Kaigi | Sí | Sí | Sí | Sí | Sí | Sí |
| Transferencia óptica Petal Stream | Sí | Sí | Sí | Sí | Sí | Sí |
| Billetera sin conexión Kagemusha | No | No | Solo lectura | Sí | Sí | No |

Algunas celdas necesitan más detalle:

- **Limitado** significa que el SDK usa `POST /v1/query` con un único fin: comprobar que una transacción está en un bloque confirmado. Usa las listas filtradas para las demás lecturas.
- **Solo lectura** significa que el SDK puede obtener de Torii las evidencias de la billetera. No puede contener una billetera ni hacer un pago.
- Las aplicaciones Java usan las bibliotecas de Kotlin `core-jvm` y `client-android`.
- Petal Stream es un paquete aparte para Rust (`iroha_petal`) y Python (`iroha-petal`).

Para instalar un SDK y enviar una primera transacción, consulta [Tutoriales de los SDK](/es/guide/tutorials/index.md).

## Resultados registrados de los escenarios {#recorded-scenario-results}

La tabla siguiente carga la instantánea incluida para la revisión fijada. Consta de:

- **Historias** en la primera columna
- **SDK** en las demás columnas
- **Símbolos de estado** para datos cubiertos, fallidos y ausentes

Solo los resultados verificados por el proceso de actualización se muestran como cubiertos o fallidos. Los escenarios sin evidencia para la revisión fijada aparecen como datos ausentes, en lugar de heredar resultados de otra revisión del código fuente. Que falten datos no significa que el SDK carezca de la función.

<CompatibilityMatrixTable />

::: info
Define `VITE_COMPAT_MATRIX_URL` solo para sustituir la instantánea incluida por un backend activo compatible. Sin esa variable, la página carga `src/public/compat-matrix.json`.
:::
