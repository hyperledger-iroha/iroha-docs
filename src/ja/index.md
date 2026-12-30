---
translation_locale: ja
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "ドキュメント"
  tagline: "台帳の仕組みを学び、独自のネットワークを運用し、SORA Nexus 上で開発する"
  image:
    src: /icon.svg
    alt: "Hyperledger Iroha 3 ロゴ"
  actions:
    - theme: brand
      text: "はじめる"
      link: /ja/get-started/
    - theme: alt
      text: "仕組みを見る"
      link: /ja/blockchain/iroha-explained

journey:
  title: "署名から最終状態まで"
  details: "台帳への変更は、すべて同じ経路をたどります。1 件のトランザクションがネットワークを通過する様子を追うか、ステップを選んで詳しく確認してください。"
  steps:
    - title: "クライアントがトランザクションに署名し、ピアのネットワークゲートウェイである Torii に送信します。"
    - title: "Torii が署名、ネットワーク、制限を確認し、トランザクションをキューに入れます。"
    - title: "Sumeragi のリーダーがキューからトランザクションを取り出し、次のブロックをバリデーター委員会に提案します。"
    - title: "バリデーターがブロックを実行し、投票してコミットします。ワールドステートが更新され、Kura がブロックを保存します。"
    - title: "イベントがコミット結果を通知し、クライアントはトランザクションが確定したことを確認できます。"

capabilities:
  title: "Iroha でできること"
  details: "プラットフォームの全分野と、それぞれの解説ページをまとめています。"
  groups:
    - crest: sumeragi
      title: "コンセンサスとスケーラビリティ"
      items:
        - title: "Sumeragi コンセンサス"
          link: /ja/blockchain/consensus
        - title: "レーンとデータスペース"
          link: /ja/blockchain/lanes-and-dataspaces
        - title: "バリデーターとステーキング"
          link: /ja/blockchain/staking
        - title: "ワールドステートとブロックストレージ"
          link: /ja/blockchain/world
    - crest: asset
      title: "資産と記録"
      items:
        - title: "資産"
          link: /ja/blockchain/assets
        - title: "NFT"
          link: /ja/blockchain/nfts
        - title: "現実資産（RWA）"
          link: /ja/blockchain/rwas
        - title: "金融商品"
          link: /ja/blockchain/financial-instruments
    - crest: account
      title: "アカウントとアクセス"
      items:
        - title: "アカウントとエイリアス"
          link: /ja/blockchain/accounts
        - title: "ドメイン"
          link: /ja/blockchain/domains
        - title: "権限とロール"
          link: /ja/blockchain/permissions
        - title: "マルチシグアカウント"
          link: /ja/cookbook/multisig
    - crest: ivm
      title: "コントラクトと自動化"
      items:
        - title: "スマートコントラクト"
          link: /ja/blockchain/smart-contracts
        - title: "トリガー"
          link: /ja/blockchain/triggers
        - title: "イベント"
          link: /ja/blockchain/events
        - title: "Musubi パッケージ"
          link: /ja/guide/tutorials/musubi
    - crest: bank
      title: "支払いと決済"
      items:
        - title: "支払い"
          link: /ja/blockchain/payments
        - title: "ネイティブエスクロー"
          link: /ja/blockchain/escrow
        - title: "データスペース間の決済"
          link: /ja/get-started/atomic-private-settlement
        - title: "スポンサーによる手数料負担"
          link: /ja/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "プライバシーと証明"
      items:
        - title: "匿名トランザクション"
          link: /ja/blockchain/anonymous-transactions
        - title: "非公開識別子"
          link: /ja/blockchain/ram-lfe
        - title: "FastPQ 実行証明"
          link: /ja/blockchain/fastpq
    - crest: parliament
      title: "ガバナンスと運用"
      items:
        - title: "議会と無停止アップグレード"
          link: /ja/blockchain/governance
        - title: "ネットワークの作成と運用"
          link: /ja/guide/configure/peer-management
        - title: "設定"
          link: /ja/guide/configure/overview
        - title: "メトリクス"
          link: /ja/guide/advanced/metrics
    - crest: bridge
      title: "SORA Nexus サービス"
      items:
        - title: "クラウド、ストレージ、ストリーミング"
          link: /ja/blockchain/sora-nexus-services
        - title: "他チェーンへのブリッジ"
          link: /ja/blockchain/interoperability
        - title: "Kaigi 通話"
          link: /ja/guide/tutorials/kaigi
        - title: "ウォレット接続"
          link: /ja/cookbook/wallet-connect
    - crest: norito
      title: "開発者ツール"
      items:
        - title: "6 つのプラットフォーム向け SDK"
          link: /ja/guide/tutorials/
        - title: "Torii API"
          link: /ja/reference/torii-endpoints
        - title: "Norito データ形式"
          link: /ja/reference/norito
        - title: "コマンドラインクライアント"
          link: /ja/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "Iroha 3 / SORA Nexus で開発する"
  details: "Taira テストネットから始めて現在のトランザクションフローを学び、目的別のレシピを使ってアプリケーションを構築しましょう。"
  primaryAction:
    text: "Taira で始める"
    link: /ja/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "クックブックを見る"
    link: /ja/cookbook/
  recipes:
    title: "人気のレシピ"
    items:
      - title: "トランザクションを送信して検証する"
        link: /ja/cookbook/submit-and-verify-transactions
      - title: "代替可能資産を移転する"
        link: /ja/cookbook/fungible-assets
      - title: "台帳の状態を照会する"
        link: /ja/cookbook/query-ledger-state
      - title: "イベントをストリーミングする"
        link: /ja/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "はじめに"
    details: "現在のワークスペースをビルドし、ローカルネットワークを起動して、Iroha 3 CLI を使い始めます"
    link: /ja/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "ガイド"
    details: "SDK、ベストプラクティス、設定、セキュリティ、運用者向けワークフローを確認できます"
    link: /ja/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "アーキテクチャ"
    details: "Torii、Sumeragi、Norito、IVM、SORA Nexus のデータスペースモデルを理解します"
    link: /ja/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "リファレンス"
    details: "バイナリ、ジェネシス、Torii、互換性に関する最新のリファレンスを参照できます"
    link: /ja/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha は <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a> のプロジェクトです。詳しくは <a href="https://iroha.tech/" target="_blank">iroha.tech</a> をご覧ください。</p>
