---
translation_locale: zh-hans
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "文档"
  tagline: "了解账本的工作原理，运行自己的网络，并在 SORA Nexus 上进行开发"
  image:
    src: /icon.svg
    alt: "Hyperledger Iroha 3 标志"
  actions:
    - theme: brand
      text: "快速开始"
      link: /zh-hans/get-started/
    - theme: alt
      text: "了解工作原理"
      link: /zh-hans/blockchain/iroha-explained

journey:
  title: "从签名到最终状态"
  details: "账本的每一项变更都会经过相同的路径。你可以跟随一笔交易走完整个网络，也可以选择其中一个步骤深入了解。"
  steps:
    - title: "客户端对交易签名，并将其发送到 Torii，即对等节点的网络网关。"
    - title: "Torii 检查签名、网络和限制，然后将交易放入队列。"
    - title: "Sumeragi 领导者取出队列中的交易，向验证节点委员会提议下一个区块。"
    - title: "验证节点执行区块、投票并提交。世界状态随之更新，Kura 负责存储该区块。"
    - title: "事件报告已提交的结果，客户端由此得知交易已最终确认。"

capabilities:
  title: "Iroha 的功能"
  details: "平台的各个领域，以及对应的说明页面。"
  groups:
    - crest: sumeragi
      title: "共识与扩展"
      items:
        - title: "Sumeragi 共识"
          link: /zh-hans/blockchain/consensus
        - title: "通道与数据空间"
          link: /zh-hans/blockchain/lanes-and-dataspaces
        - title: "验证节点与质押"
          link: /zh-hans/blockchain/staking
        - title: "世界状态与区块存储"
          link: /zh-hans/blockchain/world
    - crest: asset
      title: "资产与记录"
      items:
        - title: "资产"
          link: /zh-hans/blockchain/assets
        - title: "NFT"
          link: /zh-hans/blockchain/nfts
        - title: "现实世界资产"
          link: /zh-hans/blockchain/rwas
        - title: "金融工具"
          link: /zh-hans/blockchain/financial-instruments
    - crest: account
      title: "账户与访问"
      items:
        - title: "账户与别名"
          link: /zh-hans/blockchain/accounts
        - title: "域"
          link: /zh-hans/blockchain/domains
        - title: "权限与角色"
          link: /zh-hans/blockchain/permissions
        - title: "多签账户"
          link: /zh-hans/cookbook/multisig
    - crest: ivm
      title: "合约与自动化"
      items:
        - title: "智能合约"
          link: /zh-hans/blockchain/smart-contracts
        - title: "触发器"
          link: /zh-hans/blockchain/triggers
        - title: "事件"
          link: /zh-hans/blockchain/events
        - title: "Musubi 软件包"
          link: /zh-hans/guide/tutorials/musubi
    - crest: bank
      title: "支付与结算"
      items:
        - title: "支付"
          link: /zh-hans/blockchain/payments
        - title: "原生托管"
          link: /zh-hans/blockchain/escrow
        - title: "跨数据空间结算"
          link: /zh-hans/get-started/atomic-private-settlement
        - title: "费用赞助"
          link: /zh-hans/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "隐私与证明"
      items:
        - title: "匿名交易"
          link: /zh-hans/blockchain/anonymous-transactions
        - title: "隐私标识符"
          link: /zh-hans/blockchain/ram-lfe
        - title: "FastPQ 执行证明"
          link: /zh-hans/blockchain/fastpq
    - crest: parliament
      title: "治理与运维"
      items:
        - title: "议会与不停机升级"
          link: /zh-hans/blockchain/governance
        - title: "创建并运行网络"
          link: /zh-hans/guide/configure/peer-management
        - title: "配置"
          link: /zh-hans/guide/configure/overview
        - title: "指标"
          link: /zh-hans/guide/advanced/metrics
    - crest: bridge
      title: "SORA Nexus 服务"
      items:
        - title: "云、存储与流媒体"
          link: /zh-hans/blockchain/sora-nexus-services
        - title: "连接其他链的跨链桥"
          link: /zh-hans/blockchain/interoperability
        - title: "Kaigi 通话"
          link: /zh-hans/guide/tutorials/kaigi
        - title: "钱包连接"
          link: /zh-hans/cookbook/wallet-connect
    - crest: norito
      title: "开发者工具"
      items:
        - title: "适用于六种平台的 SDK"
          link: /zh-hans/guide/tutorials/
        - title: "Torii API"
          link: /zh-hans/reference/torii-endpoints
        - title: "Norito 数据格式"
          link: /zh-hans/reference/norito
        - title: "命令行客户端"
          link: /zh-hans/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "在 Iroha 3 / SORA Nexus 上开发"
  details: "从 Taira 测试网开始，了解当前的交易流程，并借助主题明确的示例构建应用。"
  primaryAction:
    text: "从 Taira 开始"
    link: /zh-hans/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "浏览实战手册"
    link: /zh-hans/cookbook/
  recipes:
    title: "热门示例"
    items:
      - title: "提交并验证交易"
        link: /zh-hans/cookbook/submit-and-verify-transactions
      - title: "转移同质化资产"
        link: /zh-hans/cookbook/fungible-assets
      - title: "查询账本状态"
        link: /zh-hans/cookbook/query-ledger-state
      - title: "流式接收事件"
        link: /zh-hans/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "快速开始"
    details: "构建当前工作区，启动本地网络，并开始使用 Iroha 3 CLI"
    link: /zh-hans/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "指南"
    details: "查阅 SDK、最佳实践、配置、安全性和运维人员工作流"
    link: /zh-hans/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "架构"
    details: "了解 Torii、Sumeragi、Norito、IVM 和 SORA Nexus 数据空间模型"
    link: /zh-hans/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "参考"
    details: "查阅当前的二进制文件、创世区块、Torii 和兼容性参考页面"
    link: /zh-hans/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha 是 <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a> 的一部分。更多信息请访问 <a href="https://iroha.tech/" target="_blank">iroha.tech</a>。</p>
