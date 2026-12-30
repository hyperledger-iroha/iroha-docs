---
translation_locale: fr
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "Documentation"
  tagline: "Découvrez le fonctionnement du registre, lancez votre propre réseau et développez sur SORA Nexus"
  image:
    src: /icon.svg
    alt: "Logo de Hyperledger Iroha 3"
  actions:
    - theme: brand
      text: "Commencer"
      link: /fr/get-started/
    - theme: alt
      text: "Voir le fonctionnement"
      link: /fr/blockchain/iroha-explained

journey:
  title: "De la signature à l’état final"
  details: "Chaque modification du registre suit le même chemin. Suivez une transaction à travers un réseau ou choisissez une étape pour l’examiner de plus près."
  steps:
    - title: "Le client signe une transaction et l’envoie à Torii, la passerelle réseau d’un nœud."
    - title: "Torii vérifie la signature, le réseau et les limites, puis place la transaction dans la file d’attente."
    - title: "Le leader Sumeragi prélève des transactions dans la file d’attente et propose le bloc suivant au comité de validateurs."
    - title: "Les validateurs exécutent le bloc, votent et le finalisent. L’état mondial change et Kura enregistre le bloc."
    - title: "Les événements annoncent le résultat finalisé et le client apprend que sa transaction est définitive."

capabilities:
  title: "Ce que permet Iroha"
  details: "Tous les domaines de la plateforme, avec la page qui explique chacun d’eux."
  groups:
    - crest: sumeragi
      title: "Consensus et passage à l’échelle"
      items:
        - title: "Consensus Sumeragi"
          link: /fr/blockchain/consensus
        - title: "Voies et espaces de données"
          link: /fr/blockchain/lanes-and-dataspaces
        - title: "Validateurs et staking"
          link: /fr/blockchain/staking
        - title: "État mondial et stockage des blocs"
          link: /fr/blockchain/world
    - crest: asset
      title: "Actifs et enregistrements"
      items:
        - title: "Actifs"
          link: /fr/blockchain/assets
        - title: "NFT"
          link: /fr/blockchain/nfts
        - title: "Actifs du monde réel"
          link: /fr/blockchain/rwas
        - title: "Instruments financiers"
          link: /fr/blockchain/financial-instruments
    - crest: account
      title: "Comptes et accès"
      items:
        - title: "Comptes et alias"
          link: /fr/blockchain/accounts
        - title: "Domaines"
          link: /fr/blockchain/domains
        - title: "Permissions et rôles"
          link: /fr/blockchain/permissions
        - title: "Comptes multisignatures"
          link: /fr/cookbook/multisig
    - crest: ivm
      title: "Contrats et automatisation"
      items:
        - title: "Contrats intelligents"
          link: /fr/blockchain/smart-contracts
        - title: "Déclencheurs"
          link: /fr/blockchain/triggers
        - title: "Événements"
          link: /fr/blockchain/events
        - title: "Paquets Musubi"
          link: /fr/guide/tutorials/musubi
    - crest: bank
      title: "Paiements et règlement"
      items:
        - title: "Paiements"
          link: /fr/blockchain/payments
        - title: "Séquestre natif"
          link: /fr/blockchain/escrow
        - title: "Règlement entre espaces de données"
          link: /fr/get-started/atomic-private-settlement
        - title: "Frais sponsorisés"
          link: /fr/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "Confidentialité et preuves"
      items:
        - title: "Transactions anonymes"
          link: /fr/blockchain/anonymous-transactions
        - title: "Identifiants privés"
          link: /fr/blockchain/ram-lfe
        - title: "Preuves d’exécution FastPQ"
          link: /fr/blockchain/fastpq
    - crest: parliament
      title: "Gouvernance et exploitation"
      items:
        - title: "Parlement et mises à jour à chaud"
          link: /fr/blockchain/governance
        - title: "Créer et exploiter un réseau"
          link: /fr/guide/configure/peer-management
        - title: "Configuration"
          link: /fr/guide/configure/overview
        - title: "Métriques"
          link: /fr/guide/advanced/metrics
    - crest: bridge
      title: "Services SORA Nexus"
      items:
        - title: "Cloud, stockage et streaming"
          link: /fr/blockchain/sora-nexus-services
        - title: "Ponts vers d’autres chaînes"
          link: /fr/blockchain/interoperability
        - title: "Appels Kaigi"
          link: /fr/guide/tutorials/kaigi
        - title: "Connexion de portefeuilles"
          link: /fr/cookbook/wallet-connect
    - crest: norito
      title: "Outils de développement"
      items:
        - title: "SDK pour six plateformes"
          link: /fr/guide/tutorials/
        - title: "API Torii"
          link: /fr/reference/torii-endpoints
        - title: "Format de données Norito"
          link: /fr/reference/norito
        - title: "Client en ligne de commande"
          link: /fr/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "Développer sur Iroha 3 / SORA Nexus"
  details: "Commencez sur le réseau de test Taira, découvrez le parcours actuel d’une transaction et appuyez-vous sur des recettes ciblées pour créer des applications."
  primaryAction:
    text: "Commencer sur Taira"
    link: /fr/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "Parcourir les recettes"
    link: /fr/cookbook/
  recipes:
    title: "Recettes populaires"
    items:
      - title: "Soumettre et vérifier une transaction"
        link: /fr/cookbook/submit-and-verify-transactions
      - title: "Transférer des actifs fongibles"
        link: /fr/cookbook/fungible-assets
      - title: "Interroger l’état du registre"
        link: /fr/cookbook/query-ledger-state
      - title: "Suivre les événements en continu"
        link: /fr/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "Bien démarrer"
    details: "Compilez l’espace de travail actuel, lancez un réseau local et commencez à utiliser la CLI d’Iroha 3"
    link: /fr/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "Guide"
    details: "Trouvez les SDK, les bonnes pratiques, la configuration, la sécurité et les procédures d’exploitation"
    link: /fr/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "Architecture"
    details: "Comprenez Torii, Sumeragi, Norito, IVM et le modèle d’espaces de données de SORA Nexus"
    link: /fr/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "Référence"
    details: "Consultez les pages de référence actuelles sur les binaires, la genèse, Torii et la compatibilité"
    link: /fr/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha fait partie de <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. En savoir plus sur <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
