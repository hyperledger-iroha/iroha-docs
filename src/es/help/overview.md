---
translation_locale: es
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Solución de problemas {#troubleshooting}

Esta sección pretende ayudarte si tienes problemas al trabajar con Iroha. Si algo va mal, [comprueba primero las claves](#check-the-keys). Si eso no ayuda, consulta las instrucciones de solución de problemas de cada etapa:

- [Problemas de instalación](./installation-issues.md)
- [Problemas de configuración](./configuration-issues.md)
- [Problemas de despliegue](./deployment-issues.md)
- [Problemas de integración](./integration-issues.md)

Si el problema que tienes no se describe aquí, ponte en contacto con nosotros por [Telegram](https://t.me/hyperledgeriroha).

## Comprobar las claves {#check-the-keys}

La mayoría de los problemas se deben a claves que no coinciden. Por eso recomendamos seguir esta regla: **si algo va mal, comprueba primero las claves**.

Una explicación rápida: no es posible diferenciar los mensajes de error que aparecen cuando las claves de los nodos no coinciden con las de la lista de nodos de confianza, porque eso expondría la clave pública de los nodos. Antes de investigar fallos de nivel superior, compara estos valores en cada nodo:

- [`public_key`](/es/reference/peer-config/params.md#param-public-key) y la clave de `secrets/validator.key` del nodo
- [`trusted_peers`](/es/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/es/reference/peer-config/params.md#param-trusted-peers-pop), que debe contener una prueba de posesión para cada validador

`iroha3d --config <file> --check-config` informa de una clave privada que no corresponde a `public_key`.

En caso de duda, [genera un nuevo par de claves](/es/guide/security/generating-cryptographic-keys.md).
