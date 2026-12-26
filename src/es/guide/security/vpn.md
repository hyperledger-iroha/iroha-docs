---
translation_locale: es
translation_source: /guide/security/vpn.md
translation_source_hash: 10d5236f3c1b252f5b90347791580363e4fae1e5d306fc2aacdfffdf8cf94e9e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Redes privadas virtuales {#virtual-private-networks}

Una <abbr title="Virtual Private Network">VPN</abbr> es un control de red que limita quién puede llegar a los servicios de Iroha. Resulta más útil en despliegues privados y de consorcio, donde los validadores, los backends de las aplicaciones y los operadores deben comunicarse mediante direcciones privadas en lugar de rutas abiertas de Internet.

Una VPN no sustituye las claves de nodo de Iroha, las claves de cuenta, los permisos, las reglas de firewall, la supervisión ni el almacenamiento seguro de claves. Trátala como una capa más del perímetro del despliegue: la VPN reduce la accesibilidad de la red, mientras que la configuración de Iroha y la gobernanza deciden en qué nodos y cuentas se confía.

## Cuándo usar una VPN {#when-to-use-a-vpn}

Usa una VPN cuando:

- los validadores estén operados por organizaciones distintas o se encuentren en entornos de alojamiento diferentes
- solo los backends de las aplicaciones, los operadores o los clientes de confianza deban poder acceder a Torii
- las métricas, los registros, SSH y otros endpoints de administración deben permanecer en una red privada de operadores
- una red de pruebas o de preproducción debería reproducir los controles de acceso de producción sin exponer endpoints públicos

No todos los despliegues necesitan una VPN. Las redes públicas pueden exponer Torii de forma intencionada mediante una puerta de enlace pública, un balanceador de carga o un proxy inverso. Incluso en ese caso, mantén el tráfico entre pares de los validadores y los endpoints de administración en una red restringida siempre que sea posible.

::: tip

Una VPN de navegador solo protege el tráfico de ese navegador. No protege el tráfico de `iroha3d`, la CLI, el SDK, SSH, las métricas ni las copias de seguridad, a menos que esos procesos se enruten por la misma red privada.

:::

## Patrón de despliegue {#deployment-pattern}

Para una malla privada de validadores, asigna a cada validador una dirección VPN estable o un nombre DNS privado. Indica la dirección VPN al crear cada nodo:

```bash
kagami node init --dir ./node \
  --public-address 10.20.0.11:1337 --api-address 10.20.0.11:8080
```

Después, `kagami network create` incluye todas las direcciones VPN en el `network.toml` compartido:

```toml
trusted_peers = [
  "PUBLIC_KEY_1@10.20.0.11:1337",
  "PUBLIC_KEY_2@10.20.0.12:1337",
  "PUBLIC_KEY_3@10.20.0.13:1337",
  "PUBLIC_KEY_4@10.20.0.14:1337",
]
```

En el `config.toml` propio de cada nodo, vincula también a la dirección VPN el puerto de escucha entre pares. `kagami node init` lo vincula a todas las interfaces, `0.0.0.0`:

```toml
[network]
address = "10.20.0.11:1337"
public_address = "10.20.0.11:1337"

[torii]
address = "10.20.0.11:8080"
```

Usa la dirección asignada al nodo actual en `network.address` y `network.public_address`. Las direcciones de `trusted_peers` deben ser accesibles desde la tabla de rutas VPN de todos los nodos.

Las configuraciones del cliente y de la CLI deberían apuntar a un endpoint de Torii accesible a través de la VPN o de una puerta de enlace interna controlada:

```toml
torii_url = "http://10.20.0.11:8080"
```

Si Torii debe estar disponible fuera de la VPN, colócalo detrás de un proxy inverso o un balanceador de carga que proporcione TLS, autenticación, limitación de solicitudes y registro de actividad. Evita exponer directamente a la Internet pública los puertos entre pares o los endpoints de administración sin protección.

## Reglas de firewall {#firewall-rules}

Usa reglas de firewall en el host y en la nube aunque haya una VPN:

| Servicio | Acceso recomendado |
| --- | --- |
| Puerto entre pares | Solo las direcciones VPN de otros validadores |
| Torii | Backends de aplicaciones, operadores o rangos VPN de clientes de confianza |
| Métricas y comprobaciones de estado | Sistemas de supervisión en la red de operadores |
| SSH y administración | Host bastión, rango VPN de operadores privilegiados o procedimiento de acceso de emergencia |
| Copias de seguridad y replicación del almacenamiento | Sistemas de copia de seguridad en una red privada |

Las reglas de denegación predeterminada son más fáciles de auditar que las reglas amplias de permiso. Cuando un nodo nuevo se una a la red, actualiza primero los miembros de la VPN y la lista de permitidos del firewall, y después inicia el nodo.

## Lista de verificación operativa {#operational-checklist}

- Elige una implementación de VPN auditada y con mantenimiento activo, como WireGuard, IPsec o una red privada gestionada que haya aprobado la organización.
- Usa credenciales de VPN únicas para cada host y cada operador. No compartas claves de VPN entre validadores.
- Mantén las credenciales de VPN separadas de las claves privadas de Iroha y del material de firma del génesis.
- Supervisa la latencia, la pérdida de paquetes, las reconexiones y los cambios de ruta de la VPN. El consenso es sensible a la inestabilidad prolongada de la red.
- Comprueba la MTU efectiva. La fragmentación de paquetes puede parecer un fallo intermitente de los nodos o de Torii.
- Documenta qué rangos de la VPN pueden acceder a los endpoints entre pares, de Torii, de métricas, de SSH y de copias de seguridad.
- Rota las credenciales de VPN cuando un host, una cuenta de operador o una organización deje la red.
- Evita que una única puerta de enlace VPN sea la única ruta entre validadores. Planifica puertas de enlace redundantes o rutas de sitio a sitio para las redes de producción.
- Incluye los fallos de VPN en los simulacros de respuesta a incidentes para que los operadores sepan cuándo distinguir una partición de la red de un fallo del proceso de Iroha.

## Páginas relacionadas {#related-pages}

- [Principios de seguridad](/es/guide/security/security-principles.md)
- [Seguridad operativa](/es/guide/security/operational-security.md)
- [Claves para el despliegue de la red](/es/guide/configure/keys-for-network-deployment.md)
- [Gestión de nodos](/es/guide/configure/peer-management.md)
- [Referencia de configuración de nodos](/es/reference/peer-config/index.md)
