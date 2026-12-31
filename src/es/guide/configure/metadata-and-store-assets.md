---
translation_locale: es
translation_source: /guide/configure/metadata-and-store-assets.md
translation_source_hash: 444ea6dbe14a1169815a19ec28b1dcb3888e9561718e348b5e46077ac2e56174
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Opciones de almacenamiento: metadatos y libro mayor {#metadata-and-ledger-storage-choices}

El modelo de datos de Iroha 3 no tiene un tipo de activo `Store` independiente para datos arbitrarios de clave y valor. Usa las siguientes opciones de almacenamiento.

## Metadatos {#metadata}

Usa [metadatos](/es/blockchain/metadata.md) para campos JSON pequeños que pertenezcan a un objeto del libro mayor:

- nombres para mostrar y etiquetas
- ID de integración
- indicadores de políticas pequeños
- hashes, URI, CID o rutas de SoraFS que apuntan a cargas útiles más grandes

Los metadatos forman parte del estado mundial y se devuelven con el objeto al que pertenecen. Mantén claves estables, valores compactos y permisos explícitos. No guardes directamente en metadatos documentos grandes, archivos de registro ni estado de aplicación que cambie con frecuencia.

## Activos numéricos y NFT {#numeric-assets-and-nfts}

Usa [activos](/es/blockchain/assets.md) y [NFT](/es/blockchain/nfts.md) cuando el estado represente valor:

- activos numéricos para saldos fungibles
- NFT para registros con un propietario único
- [RWA](/es/blockchain/rwas.md) y otros objetos específicos del dominio cuando el modelo de datos activo los exponga

Los activos y los NFT tienen sus propios ID, eventos del ciclo de vida, comportamiento de transferencia y comprobaciones de permisos. Son mejores que los metadatos cuando importan la propiedad, la escasez o el historial de transferencias.

## Datos fuera de la cadena {#off-chain-data}

Usa almacenamiento fuera de la cadena para cargas útiles grandes o mutables. Guarda en la cadena solo una referencia estable, como:

- un hash del contenido
- un URI
- una ruta de SoraFS o una referencia a un manifiesto
- un compromiso criptográfico compacto que use una prueba de la aplicación

Así la vista del estado mundial (WSV) se mantiene pequeña y las aplicaciones pueden seguir verificando que la carga útil externa a la cadena coincide con la referencia en la cadena.

## Elegir una ubicación {#choosing-a-location}

Sigue esta regla general:

- Si es un atributo compacto de un objeto del libro mayor, usa metadatos.
- Si representa valor o se puede transferir, modélalo como un activo, un NFT o un objeto específico del dominio.
- Si es grande, cambia con frecuencia o es privado de la aplicación, guárdalo fuera de la WSV y pon en la cadena una referencia verificable.

Para conocer los permisos de los metadatos, consulta [Tokens de permiso](/es/reference/permissions.md).
