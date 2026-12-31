---
translation_locale: es
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "Documentación"
  tagline: "Aprende cómo funciona el libro mayor, pon en marcha tu propia red y desarrolla sobre SORA Nexus"
  image:
    src: /icon.svg
    alt: "Logotipo de Hyperledger Iroha 3"
  actions:
    - theme: brand
      text: "Comenzar"
      link: /es/get-started/
    - theme: alt
      text: "Ver cómo funciona"
      link: /es/blockchain/iroha-explained

journey:
  title: "De la firma al estado final"
  details: "Todos los cambios del libro mayor siguen el mismo camino. Acompaña una transacción a través de una red o elige un paso para verlo de cerca."
  steps:
    - title: "El cliente firma una transacción y la envía a Torii, la puerta de enlace de red de un nodo."
    - title: "Torii comprueba la firma, la red y los límites, y después coloca la transacción en la cola."
    - title: "El líder de Sumeragi toma transacciones de la cola y propone el siguiente bloque al comité de validadores."
    - title: "Los validadores ejecutan el bloque, votan y lo confirman. El estado mundial cambia y Kura guarda el bloque."
    - title: "Los eventos comunican el resultado confirmado y el cliente sabe que su transacción es definitiva."

capabilities:
  title: "Qué ofrece Iroha"
  details: "Todas las áreas de la plataforma, con la página que explica cada una."
  groups:
    - crest: sumeragi
      title: "Consenso y escalabilidad"
      items:
        - title: "Consenso Sumeragi"
          link: /es/blockchain/consensus
        - title: "Carriles y espacios de datos"
          link: /es/blockchain/lanes-and-dataspaces
        - title: "Validadores y staking"
          link: /es/blockchain/staking
        - title: "Estado mundial y almacenamiento de bloques"
          link: /es/blockchain/world
    - crest: asset
      title: "Activos y registros"
      items:
        - title: "Activos"
          link: /es/blockchain/assets
        - title: "NFT"
          link: /es/blockchain/nfts
        - title: "Activos del mundo real"
          link: /es/blockchain/rwas
        - title: "Instrumentos financieros"
          link: /es/blockchain/financial-instruments
    - crest: account
      title: "Cuentas y acceso"
      items:
        - title: "Cuentas y alias"
          link: /es/blockchain/accounts
        - title: "Dominios"
          link: /es/blockchain/domains
        - title: "Permisos y roles"
          link: /es/blockchain/permissions
        - title: "Cuentas multifirma"
          link: /es/cookbook/multisig
    - crest: ivm
      title: "Contratos y automatización"
      items:
        - title: "Contratos inteligentes"
          link: /es/blockchain/smart-contracts
        - title: "Disparadores"
          link: /es/blockchain/triggers
        - title: "Eventos"
          link: /es/blockchain/events
        - title: "Paquetes de Musubi"
          link: /es/guide/tutorials/musubi
    - crest: bank
      title: "Pagos y liquidación"
      items:
        - title: "Pagos"
          link: /es/blockchain/payments
        - title: "Depósito en garantía nativo"
          link: /es/blockchain/escrow
        - title: "Liquidación entre espacios de datos"
          link: /es/get-started/atomic-private-settlement
        - title: "Comisiones patrocinadas"
          link: /es/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "Privacidad y pruebas"
      items:
        - title: "Transacciones anónimas"
          link: /es/blockchain/anonymous-transactions
        - title: "Identificadores privados"
          link: /es/blockchain/ram-lfe
        - title: "Pruebas de ejecución FastPQ"
          link: /es/blockchain/fastpq
    - crest: parliament
      title: "Gobernanza y operación"
      items:
        - title: "Parlamento y actualizaciones en caliente"
          link: /es/blockchain/governance
        - title: "Crear y ejecutar una red"
          link: /es/guide/configure/peer-management
        - title: "Configuración"
          link: /es/guide/configure/overview
        - title: "Métricas"
          link: /es/guide/advanced/metrics
    - crest: bridge
      title: "Servicios de SORA Nexus"
      items:
        - title: "Nube, almacenamiento y streaming"
          link: /es/blockchain/sora-nexus-services
        - title: "Puentes a otras cadenas"
          link: /es/blockchain/interoperability
        - title: "Llamadas de Kaigi"
          link: /es/guide/tutorials/kaigi
        - title: "Conexión de billeteras"
          link: /es/cookbook/wallet-connect
    - crest: norito
      title: "Herramientas para desarrolladores"
      items:
        - title: "SDK para seis plataformas"
          link: /es/guide/tutorials/
        - title: "API de Torii"
          link: /es/reference/torii-endpoints
        - title: "Formato de datos Norito"
          link: /es/reference/norito
        - title: "Cliente de línea de comandos"
          link: /es/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "Desarrolla sobre Iroha 3 / SORA Nexus"
  details: "Empieza en la red de pruebas Taira, conoce el flujo de transacciones actual y crea aplicaciones con recetas prácticas y concretas."
  primaryAction:
    text: "Comenzar en Taira"
    link: /es/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "Explorar las recetas"
    link: /es/cookbook/
  recipes:
    title: "Recetas populares"
    items:
      - title: "Enviar y verificar una transacción"
        link: /es/cookbook/submit-and-verify-transactions
      - title: "Transferir activos fungibles"
        link: /es/cookbook/fungible-assets
      - title: "Consultar el estado del libro mayor"
        link: /es/cookbook/query-ledger-state
      - title: "Recibir eventos en tiempo real"
        link: /es/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "Primeros pasos"
    details: "Compila el espacio de trabajo actual, inicia una red local y empieza a usar la CLI de Iroha 3"
    link: /es/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "Guía"
    details: "Encuentra los SDK, buenas prácticas, configuración, seguridad y flujos de trabajo para operadores"
    link: /es/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "Arquitectura"
    details: "Comprende Torii, Sumeragi, Norito, IVM y el modelo de espacios de datos de SORA Nexus"
    link: /es/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "Referencia"
    details: "Consulta las páginas de referencia actuales sobre binarios, génesis, Torii y compatibilidad"
    link: /es/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha es parte de <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. Aprende más en <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
