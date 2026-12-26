---
translation_locale: ja
translation_source: /guide/index.md
translation_source_hash: 7e687d88c968c38c1d459f20550a2dbc46d123f4e1c79bd32910b831aea81eac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# ガイド {#guide}

このセクションは、Iroha を使った構築、運用、統合を行うときに使用してください。最初のクライアントを作成するには SDK チュートリアルから始め、共有ネットワークにデプロイする前に、ベストプラクティスと運用者向けリファレンスに進んでください。

[アプリケーションを構築する](/ja/guide/applications.md)

## セクション {#sections}

| セクション | 用途 |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| [SDK チュートリアル](/ja/guide/tutorials/) | 言語ごとのクライアント設定とサンプルアプリケーション |
| [ベストプラクティス](/ja/guide/best-practices/) | 開発、デプロイ、運用、セキュリティ、リリースに関する本番環境向けのガイダンス |
| [設定と管理](/ja/guide/configure/overview.md) | ローカルのピア設定、ジェネシス、クライアント設定、鍵、ピアの管理 |
| [セキュリティ](/ja/guide/security/) | 鍵の取り扱い、運用セキュリティ、VPN、不正監視、権限の適切な管理 |
| [高度な運用](/ja/guide/advanced/metrics.md) | メトリクス、パフォーマンスの確認、カオステスト、ホットリロード、ベアメタルでの運用 |

## 推奨する進め方 {#recommended-path}

1. [Iroha 3 をインストール](/ja/get-started/install-iroha.md)し、[ローカルネットワークを起動](/ja/get-started/launch-iroha.md)します。
2. [SDK チュートリアル](/ja/guide/tutorials/)を選び、小さなトランザクションを送信します。
3. アプリケーションの API を設計する前に、[アプリケーション開発](/ja/guide/best-practices/application-development.md)と[データモデリング](/ja/guide/best-practices/data-modeling.md)を確認します。
4. 共有ネットワークまたは本番ネットワークを実行する前に、[ネットワークのデプロイ](/ja/guide/best-practices/network-deployment.md)、[運用](/ja/guide/best-practices/operations.md)、[セキュリティとアクセス](/ja/guide/best-practices/security-and-access.md)を使用します。
5. ローカル開発から Taira、Minamoto、または別の稼働中のデプロイ環境へ移行するときは、[リリース準備の確認](/ja/guide/best-practices/release-readiness.md)に従います。
