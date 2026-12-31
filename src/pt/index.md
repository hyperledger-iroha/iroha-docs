---
translation_locale: pt
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "Documentação"
  tagline: "Entenda como o livro-razão funciona, execute sua própria rede e desenvolva na SORA Nexus"
  image:
    src: /icon.svg
    alt: "Logotipo do Hyperledger Iroha 3"
  actions:
    - theme: brand
      text: "Começar"
      link: /pt/get-started/
    - theme: alt
      text: "Ver como funciona"
      link: /pt/blockchain/iroha-explained

journey:
  title: "Da assinatura ao estado final"
  details: "Toda alteração no livro-razão segue o mesmo caminho. Acompanhe uma transação pela rede ou escolha uma etapa para ver mais de perto."
  steps:
    - title: "O cliente assina uma transação e a envia ao Torii, o gateway de rede de um nó."
    - title: "O Torii verifica a assinatura, a rede e os limites e, em seguida, coloca a transação na fila."
    - title: "O líder do Sumeragi retira transações da fila e propõe o próximo bloco ao comitê de validadores."
    - title: "Os validadores executam o bloco, votam e o confirmam. O estado mundial muda e o Kura armazena o bloco."
    - title: "Os eventos informam o resultado confirmado, e o cliente fica sabendo que sua transação é definitiva."

capabilities:
  title: "O que o Iroha oferece"
  details: "Todas as áreas da plataforma, com a página que explica cada uma."
  groups:
    - crest: sumeragi
      title: "Consenso e escalabilidade"
      items:
        - title: "Consenso Sumeragi"
          link: /pt/blockchain/consensus
        - title: "Pistas e espaços de dados"
          link: /pt/blockchain/lanes-and-dataspaces
        - title: "Validadores e staking"
          link: /pt/blockchain/staking
        - title: "Estado mundial e armazenamento de blocos"
          link: /pt/blockchain/world
    - crest: asset
      title: "Ativos e registros"
      items:
        - title: "Ativos"
          link: /pt/blockchain/assets
        - title: "NFTs"
          link: /pt/blockchain/nfts
        - title: "Ativos do mundo real"
          link: /pt/blockchain/rwas
        - title: "Instrumentos financeiros"
          link: /pt/blockchain/financial-instruments
    - crest: account
      title: "Contas e acesso"
      items:
        - title: "Contas e aliases"
          link: /pt/blockchain/accounts
        - title: "Domínios"
          link: /pt/blockchain/domains
        - title: "Permissões e papéis"
          link: /pt/blockchain/permissions
        - title: "Contas multisig"
          link: /pt/cookbook/multisig
    - crest: ivm
      title: "Contratos e automação"
      items:
        - title: "Contratos inteligentes"
          link: /pt/blockchain/smart-contracts
        - title: "Gatilhos"
          link: /pt/blockchain/triggers
        - title: "Eventos"
          link: /pt/blockchain/events
        - title: "Pacotes Musubi"
          link: /pt/guide/tutorials/musubi
    - crest: bank
      title: "Pagamentos e liquidação"
      items:
        - title: "Pagamentos"
          link: /pt/blockchain/payments
        - title: "Escrow nativo"
          link: /pt/blockchain/escrow
        - title: "Liquidação entre espaços de dados"
          link: /pt/get-started/atomic-private-settlement
        - title: "Taxas patrocinadas"
          link: /pt/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "Privacidade e provas"
      items:
        - title: "Transações anônimas"
          link: /pt/blockchain/anonymous-transactions
        - title: "Identificadores privados"
          link: /pt/blockchain/ram-lfe
        - title: "Provas de execução FastPQ"
          link: /pt/blockchain/fastpq
    - crest: parliament
      title: "Governança e operação"
      items:
        - title: "Parlamento e atualizações sem interrupção"
          link: /pt/blockchain/governance
        - title: "Criar e executar uma rede"
          link: /pt/guide/configure/peer-management
        - title: "Configuração"
          link: /pt/guide/configure/overview
        - title: "Métricas"
          link: /pt/guide/advanced/metrics
    - crest: bridge
      title: "Serviços do SORA Nexus"
      items:
        - title: "Nuvem, armazenamento e streaming"
          link: /pt/blockchain/sora-nexus-services
        - title: "Pontes para outras cadeias"
          link: /pt/blockchain/interoperability
        - title: "Chamadas do Kaigi"
          link: /pt/guide/tutorials/kaigi
        - title: "Conexão de carteiras"
          link: /pt/cookbook/wallet-connect
    - crest: norito
      title: "Ferramentas para desenvolvedores"
      items:
        - title: "SDKs para seis plataformas"
          link: /pt/guide/tutorials/
        - title: "API do Torii"
          link: /pt/reference/torii-endpoints
        - title: "Formato de dados Norito"
          link: /pt/reference/norito
        - title: "Cliente de linha de comando"
          link: /pt/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "Desenvolva no Iroha 3 / SORA Nexus"
  details: "Comece na rede de testes Taira, conheça o fluxo atual de transações e use receitas práticas e objetivas para criar aplicações."
  primaryAction:
    text: "Começar na Taira"
    link: /pt/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "Explorar as receitas"
    link: /pt/cookbook/
  recipes:
    title: "Receitas populares"
    items:
      - title: "Enviar e verificar uma transação"
        link: /pt/cookbook/submit-and-verify-transactions
      - title: "Transferir ativos fungíveis"
        link: /pt/cookbook/fungible-assets
      - title: "Consultar o estado do livro-razão"
        link: /pt/cookbook/query-ledger-state
      - title: "Receber eventos em tempo real"
        link: /pt/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "Primeiros passos"
    details: "Compile o workspace atual, inicie uma rede local e comece a usar a CLI do Iroha 3"
    link: /pt/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "Guia"
    details: "Encontre SDKs, boas práticas, configuração, segurança e fluxos de trabalho para operadores"
    link: /pt/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "Arquitetura"
    details: "Entenda o Torii, o Sumeragi, o Norito, a IVM e o modelo de espaços de dados do SORA Nexus"
    link: /pt/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "Referência"
    details: "Consulte as páginas de referência atuais sobre binários, gênesis, Torii e compatibilidade"
    link: /pt/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha faz parte de <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. Saiba mais em <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
