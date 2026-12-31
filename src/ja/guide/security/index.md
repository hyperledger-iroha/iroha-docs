---
translation_locale: ja
translation_source: /guide/security/index.md
translation_source_hash: d9790d9ca7ea3e55f26c523da8e16d05977fe5effd9496d3368788f498d42fd4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# セキュリティ {#security}

Iroha のデプロイ環境は、機密データや価値を扱う他のシステムと同じように保護してください。署名鍵、ネットワークアクセス、ノードの運用、監視、インシデント対応を保護する必要があります。台帳を使っても、これらの統制が不要になるわけではありません。

## ナビゲーション {#navigation}

このセクションでは、Iroha ネットワークを保護するためのさまざまな側面について説明します。詳細については、次のトピックから選んでください：

- [セキュリティの原則](./security-principles.md)：

  データを保護し、侵害のリスクを減らすための基本原則を説明します。

- [仮想プライベートネットワーク](./vpn.md)：

  プライベートまたはコンソーシアムのデプロイ環境で、VPN を使ってピア間通信、Torii、運用者のアクセスを制限する方法を説明します。

- [運用セキュリティ](./operational-security.md)：

  アクセス、監視、インシデント対応、運用者のワークステーションに関する日常的な統制を説明します。

- [不正監視](./fraud-monitoring.md)：

  台帳のイベント、クエリ、権限、運用上のシグナルを使って、疑わしいアクティビティを検出し、対応の証拠を保全する方法を説明します。

- [パスワードのセキュリティ](./password-security.md)：

  パスワードのエントロピー、強力なパスワードの作り方、よくある失敗のパターンを説明します。

- [公開鍵暗号](./public-key-cryptography.md)：

  公開鍵による暗号化、署名、認証された通信を説明します。

  - [暗号鍵の生成](./generating-cryptographic-keys.md)：

    `kagami` を使って、対応している暗号鍵を生成します。

  - [暗号鍵の保管](./storing-cryptographic-keys.md)：

    デプロイ環境に適した多層の統制を使って、暗号鍵を保管します。
