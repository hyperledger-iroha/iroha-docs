---
layout: home

hero:
  name: Hyperledger Iroha 3
  text: Documentation
  tagline:
    Learn how the ledger works, run your own network, and build on SORA Nexus
  image:
    src: /icon.svg
    alt: Hyperledger Iroha 3 logo
  actions:
    - theme: brand
      text: Get started
      link: /get-started/
    - theme: alt
      text: See how it works
      link: /blockchain/iroha-explained

journey:
  title: From signature to final state
  details:
    Every change to the ledger takes the same path. Follow one transaction
    through a network, or pick a step to look closer.
  steps:
    - title:
        The client signs a transaction and sends it to Torii, the network
        gateway of a peer.
    - title:
        Torii checks the signature, network, and limits, then places the
        transaction in the queue.
    - title:
        The Sumeragi leader takes queued work and proposes the next block to
        the validator committee.
    - title:
        Validators execute the block, vote, and commit it. The world state
        changes and Kura stores the block.
    - title:
        Events report the committed result, and the client learns that its
        transaction is final.

capabilities:
  title: What Iroha can do
  details: Every area of the platform, with the page that explains it.
  groups:
    - crest: sumeragi
      title: Consensus and scale
      items:
        - title: Sumeragi consensus
          link: /blockchain/consensus
        - title: Lanes and data spaces
          link: /blockchain/lanes-and-dataspaces
        - title: Validators and staking
          link: /blockchain/staking
        - title: World state and block storage
          link: /blockchain/world
    - crest: asset
      title: Assets and records
      items:
        - title: Assets
          link: /blockchain/assets
        - title: NFTs
          link: /blockchain/nfts
        - title: Real-world assets
          link: /blockchain/rwas
        - title: Financial instruments
          link: /blockchain/financial-instruments
    - crest: account
      title: Accounts and access
      items:
        - title: Accounts and aliases
          link: /blockchain/accounts
        - title: Domains
          link: /blockchain/domains
        - title: Permissions and roles
          link: /blockchain/permissions
        - title: Multisig accounts
          link: /cookbook/multisig
    - crest: ivm
      title: Contracts and automation
      items:
        - title: Smart contracts
          link: /blockchain/smart-contracts
        - title: Triggers
          link: /blockchain/triggers
        - title: Events
          link: /blockchain/events
        - title: Musubi packages
          link: /guide/tutorials/musubi
    - crest: bank
      title: Payments and settlement
      items:
        - title: Payments
          link: /blockchain/payments
        - title: Native escrow
          link: /blockchain/escrow
        - title: Settlement between data spaces
          link: /get-started/atomic-private-settlement
        - title: Sponsored fees
          link: /get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: Privacy and proofs
      items:
        - title: Anonymous transactions
          link: /blockchain/anonymous-transactions
        - title: Private identifiers
          link: /blockchain/ram-lfe
        - title: FastPQ execution proofs
          link: /blockchain/fastpq
    - crest: parliament
      title: Governance and operation
      items:
        - title: Parliament and live upgrades
          link: /blockchain/governance
        - title: Create and run a network
          link: /guide/configure/peer-management
        - title: Configuration
          link: /guide/configure/overview
        - title: Metrics
          link: /guide/advanced/metrics
    - crest: bridge
      title: SORA Nexus services
      items:
        - title: Cloud, storage, and streaming
          link: /blockchain/sora-nexus-services
        - title: Bridges to other chains
          link: /blockchain/interoperability
        - title: Kaigi calls
          link: /guide/tutorials/kaigi
        - title: Wallet connections
          link: /cookbook/wallet-connect
    - crest: norito
      title: Developer tools
      items:
        - title: SDKs for six platforms
          link: /guide/tutorials/
        - title: Torii API
          link: /reference/torii-endpoints
        - title: Norito data format
          link: /reference/norito
        - title: Command-line client
          link: /get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: Build on Iroha 3 / SORA Nexus
  details:
    Start on the Taira testnet, learn the current transaction flow, and use
    focused recipes to build applications.
  primaryAction:
    text: Start on Taira
    link: /get-started/sora-nexus-dataspaces
  secondaryAction:
    text: Browse cookbook
    link: /cookbook/
  recipes:
    title: Popular recipes
    items:
      - title: Submit and verify a transaction
        link: /cookbook/submit-and-verify-transactions
      - title: Move fungible assets
        link: /cookbook/fungible-assets
      - title: Query ledger state
        link: /cookbook/query-ledger-state
      - title: Stream events
        link: /cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: Get Started
    details:
      Build the current workspace, launch a local network, and start using
      the Iroha 3 CLI
    link: /get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: Guide
    details:
      Find SDKs, best practices, configuration, security, and operator
      workflows
    link: /guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: Architecture
    details:
      Understand Torii, Sumeragi, Norito, IVM, and the SORA Nexus data space
      model
    link: /blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: Reference
    details:
      Consult the current binary, genesis, Torii, and compatibility
      reference pages
    link: /reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha is part of <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. Learn more at <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
