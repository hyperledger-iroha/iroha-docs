---
translation_locale: es
translation_source: /guide/security/storing-cryptographic-keys.md
translation_source_hash: 4427ad8f07fc3a87eae1ee5a48a142a6bbc8c4998cb4344c22637aa32d7241e0
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Almacenamiento de claves criptográficas {#storing-cryptographic-keys}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

Una clave privada puede autorizar todas las acciones permitidas a su autoridad. Nunca compartas una clave privada. Protege con el mismo cuidado el material de la semilla, los secretos de recuperación, los tokens de portador y los archivos de claves exportados.

Elige el diseño de custodia antes del lanzamiento a producción. El diseño debe ajustarse al valor en riesgo, a la política del controlador de la cuenta y al proceso de recuperación del despliegue.

## Definir el perímetro de custodia {#define-the-custody-boundary}

- Mantén un inventario con la autoridad, la clave pública, el algoritmo, el entorno, el propósito, el custodio, la ubicación de almacenamiento, la copia de seguridad y el procedimiento de sustitución de cada clave.
- Usa claves distintas para desarrollo, pruebas, producción, transacciones habituales, gobernanza, despliegue y recuperación.
- Da a las personas y a los procesos acceso solo a las claves que necesite su rol.
- Exige una aprobación independiente para las firmas de alto valor o de gobernanza cuando el modelo de riesgo lo requiera.
- Registra qué red y qué autoridad puede usar cada firmante. Un servicio de firma debe rechazar las solicitudes que queden fuera de ese ámbito.

## Elegir un método de almacenamiento adecuado {#choose-an-appropriate-storage-method}

Para el desarrollo local, las pruebas controladas o una entrega segura de la custodia, se puede exportar una clave a un archivo con permisos restringidos. En una plataforma Unix admitida, genera un directorio de claves nuevo con `kagami`:

```bash
kagami keys --algorithm ed25519 --out-dir ./client-key
```

El directorio superior debe existir, y el directorio de destino no. Kagami lo crea de modo que solo tú puedas abrirlo. Kagami escribe `public.key` y `private.key` con el modo `0600`; `--pop` también escribe `pop.hex`. El comando falla en las plataformas donde Kagami no puede imponer las reglas del sistema de archivos que limitan el acceso al propietario.

El archivo de clave privada es una exportación sin cifrar. No lo dejes en el control de versiones, carpetas compartidas, registros, tíquets, chats ni artefactos de compilación. Importa cada clave de producción en su perímetro de custodia aprobado y después elimina la exportación según el procedimiento del despliegue. No reutilices una clave de desarrollo en producción.

Para producción, da preferencia a un perímetro de custodia auditado, como:

- un módulo de seguridad de hardware o un almacén de claves respaldado por hardware
- un almacén de claves del sistema operativo o de un dispositivo móvil
- un servicio de firma aislado
- un gestor de secretos que entregue una clave solo a una carga de trabajo autorizada

Mantén el material de claves como no exportable cuando la integración elegida admita esa propiedad. Confirma que el sistema de custodia admite el algoritmo y la operación de firma que requiere la autoridad de Iroha.

El cifrado en reposo protege una copia almacenada. No protege una clave después de que un proceso o un operador no autorizado obtenga los bytes descifrados. Refuerza la seguridad del host, restringe el acceso en tiempo de ejecución y supervisa la actividad de firma.

## Archivos de claves del nodo {#node-key-files}

`iroha3d` lee las claves privadas de un nodo de archivos fijos en `<data_dir>/secrets/`:

| Archivo | Propósito | Si falta el archivo |
| --------------- | ---------------------------------------------------- | ---------------------------------- |
| `validator.key` | Identifica el nodo y firma sus votos de consenso | El nodo se niega a iniciarse |
| `transport.key` | Identifica el nodo en las conexiones cifradas entre nodos | El nodo crea una clave nueva |
| `streaming.key` | Cifra las instantáneas de las sesiones de streaming del propio nodo | El nodo crea una clave nueva |

El nodo rechaza un archivo de clave que otros usuarios puedan leer, que sea un enlace simbólico o que tenga más de un enlace físico. Los directorios que lo contienen no deben permitir la escritura a otros usuarios.

Crea `validator.key` en el host que la usa, con `kagami node init`. No ejecutes nunca dos nodos con la misma clave de validador. Si ambos firman, la red puede registrar los votos en conflicto como evidencia de conducta indebida.

Haz una copia de seguridad de `validator.key` separada del estado del nodo. No incluyas los registros de seguridad del consenso, `<data_dir>/state/kura-sumeragi-records`, en ninguna copia de seguridad ni imagen de disco. Impiden que el validador vote dos veces, y una copia antigua no puede hacerlo.

## Proteger los flujos de trabajo de firma {#protect-signing-workflows}

- Usa identidades de operador nominales, autenticación robusta y acceso auditado a los sistemas de firma.
- No dejes claves sin procesar en argumentos de la línea de comandos, el historial del shell, volcados del entorno, listados de procesos, informes de fallos ni registros de la aplicación.
- Desbloquea un firmante solo para la operación necesaria. Cierra la sesión o haz que venza después de usarla.
- Muestra la autoridad, la red, las instrucciones, los activos y las comisiones antes de la aprobación.
- Exige una confirmación explícita para las transacciones privilegiadas o de alto valor.
- Mantén las claves privadas sin procesar fuera de las páginas del navegador y de los procesos de aplicación de uso general cuando una integración de cliente a medida pueda delegar la firma.

La configuración del cliente en texto sin cifrar solo es adecuada para el desarrollo local y las pruebas controladas. Una integración de producción debería obtener las firmas a través de su perímetro de custodia aprobado. La CLI estándar de Iroha lee una clave privada de la configuración del cliente o del archivo de acceso exclusivo del propietario que indica `private_key_file`. No proporciona un adaptador genérico para firmantes externos. Los clientes personalizados pueden construir el hash de la carga útil de la transacción y adjuntar una firma producida por un firmante externo.

## Hacer copias de seguridad de las claves y recuperarlas {#back-up-and-recover-keys}

- Haz copias de seguridad solo de las claves cuya política de recuperación lo exija.
- Cifra las copias de seguridad y mantenlas separadas del firmante en uso.
- Aplica a una copia de seguridad los mismos controles de acceso y aprobación que a la clave en uso.
- Mantén las credenciales de recuperación bajo una custodia independiente cuando se requiera separación de funciones.
- Prueba la restauración sin exponer el material de las claves de producción.
- Registra y revisa cada creación, acceso, restauración y destrucción de una copia de seguridad.

No des por hecho que el formato mnemónico de una billetera ajena puede representar una clave privada de Iroha. Usa solo un formato de recuperación admitido y probado por el sistema de custodia elegido.

## Reemplazar las claves expuestas o retiradas {#replace-exposed-or-retired-keys}

Prepara la sustitución antes de que haya un incidente. El procedimiento debe identificar:

1. quién puede declarar que una clave ha quedado expuesta o se ha retirado
2. cómo se aísla el firmante afectado
3. cómo se genera una clave nueva y se pone bajo la custodia aprobada
4. en el caso de una cuenta, cómo la sustitución autorizada del controlador o la recuperación social crea el `AccountId` canónico de reemplazo y migra el estado vinculado
5. en el caso de un nodo, cómo se coordina una rotación o inhabilitación autorizada en la cadena de la clave de consenso con la PoP de la clave nueva, la política de activación y solapamiento, la configuración local de claves, `trusted_peers_pop` y la topología del despliegue. En una red con permisos, los validadores quedan fijados en el génesis, por lo que sustituir una clave de validador expuesta implica crear una red nueva
6. cómo adoptan las configuraciones, las aplicaciones y los operadores dependientes el nuevo `AccountId`, la nueva clave pública o la nueva identidad del nodo
7. cómo se retira la autoridad de la clave antigua y se archivan o destruyen sus copias
8. cómo se verifican después la red y las aplicaciones que dependen de ella

::: warning

Ni el cifrado ni una contraseña nueva pueden hacer que una clave privada copiada vuelva a ser segura. Cuando sospeches que ha quedado expuesta, deja de usar la clave y sigue el procedimiento aprobado de sustitución o revocación.

:::

Consulta [Generar claves criptográficas](./generating-cryptographic-keys.md), [Seguridad operativa](./operational-security.md) y [Principios de seguridad](./security-principles.md).
