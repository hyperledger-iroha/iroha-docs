---
translation_locale: es
translation_source: /guide/best-practices/data-modeling.md
translation_source_hash: 0d75717181cf9b5931d9330e9b774c4909ea9a3dd90d56d23854fa22aea5f02a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Modelado de datos {#data-modeling}

Los datos del libro mayor deberían modelarse en torno a la propiedad, el comportamiento de las transferencias, los límites de los permisos y los patrones de consulta. Elige la representación en cadena más pequeña que permita la auditoría y la ejecución determinista.

## Dominios y cuentas {#domains-and-accounts}

- Usa los dominios para representar límites administrativos y de políticas. Mantén estables los nombres de dominio, porque aparecen en los alias de cuentas y activos. Los ID de cuenta no contienen un dominio.
- Evita sobrecargar una sola cuenta con responsabilidades que no están relacionadas. Usa cuentas distintas para usuarios, servicios, disparadores, operadores y patrocinadores de comisiones.
- Usa identificadores canónicos de cuenta y de dominio en la configuración y en las pruebas. Los nombres de Iroha distinguen mayúsculas y minúsculas tras el análisis canónico.
- Haz que las identidades de prueba y de producción se distingan a simple vista en los nombres, los dominios y las rutas de los archivos de configuración.

Consulta [Dominios](/es/blockchain/domains.md), [Cuentas](/es/blockchain/accounts.md) y [Convenciones de nombres](/es/reference/naming.md).

## Activos y NFT {#assets-and-nfts}

- Usa activos numéricos para saldos fungibles y cantidades transferibles.
- Usa NFT u objetos específicos del dominio para los registros con un único propietario.
- Evita codificar solo en metadatos un estado que represente valor. Los activos y los NFT ofrecen eventos de ciclo de vida, semántica de transferencia y comprobaciones de permisos que los metadatos no tienen.
- Define la precisión, la política de suministro, la responsabilidad del emisor y la autoridad de quema y acuñación antes de poner un activo a disposición de las aplicaciones.

Consulta [Activos](/es/blockchain/assets.md), [NFT](/es/blockchain/nfts.md) y [RWA](/es/blockchain/rwas.md).

## Metadatos {#metadata}

- Usa metadatos para atributos compactos de los objetos del libro mayor, como etiquetas, ID de integración, indicadores de políticas, hashes, URI o referencias direccionadas por contenido.
- Mantén las claves de los metadatos estables y documentadas. Cambiar los nombres de las claves cuando ya hay clientes que dependen de ellos crea un problema de migración.
- No guardes directamente en los metadatos documentos grandes, registros, datos privados de usuarios ni estado de la aplicación que cambie con mucha frecuencia.
- Cuando los metadatos apunten a datos fuera de la cadena, guarda una referencia verificable, como un hash del contenido, una URI, una ruta de SoraFS, una referencia a un manifiesto o un compromiso compacto.

Consulta [Opciones de almacenamiento: metadatos y libro mayor](/es/guide/configure/metadata-and-store-assets.md) y [Metadatos](/es/blockchain/metadata.md).

## Permisos por modelo {#permissions-by-model}

- Diseña los roles en torno a las operaciones de negocio, no a la comodidad de la implementación. Un rol que lleva el nombre de un puesto o servicio es más fácil de auditar que uno que lleva el nombre de una capacidad técnica amplia.
- Limita el alcance de los tokens de permiso al objeto más pequeño que cubra el flujo de trabajo.
- Trata como permisos de alto impacto los de acuñación, quema, gestión de nodos, cambios del ejecutor, gestión de disparadores y modificación de metadatos.
- Decide antes del lanzamiento quién tiene los permisos de toda la red. Con el ejecutor predeterminado, solo el génesis puede conceder algunos de ellos, como `CanManagePeers`, `CanManageRoles` y `CanUpgradeExecutor`.
- Añade procedimientos explícitos de revocación y rotación para los permisos temporales.

Consulta [Permisos](/es/blockchain/permissions.md) y [Tokens de permiso](/es/reference/permissions.md).

## Forma de las consultas {#query-shape}

- Elige identificadores y claves de metadatos que admitan las consultas que tu aplicación necesitará con más frecuencia.
- Pagina los conjuntos de resultados amplios y evita interfaces de usuario que exijan recorrer todo el libro mayor sin restricciones para acciones normales.
- Haz que los índices fuera de la cadena se puedan reconstruir a partir de los datos y los eventos del libro mayor siempre que se usen para un comportamiento crítico de la aplicación.
