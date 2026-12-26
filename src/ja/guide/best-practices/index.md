---
translation_locale: ja
translation_source: /guide/best-practices/index.md
translation_source_hash: c463a3ca8fdef5c852746a7fdcfd6a1f7be5f95f88a5cf443c989ec0a458cd7d
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# ベストプラクティス {#best-practices}

このセクションでは、Iroha のアプリケーションとネットワークを本番環境で使うためのガイダンスをまとめています。それを実装する機能ではなく、必要な判断ごとに整理しています。

共有テストネットでのリハーサル、本番環境の運用開始、クライアントの大規模なリリースの前に、チェックリストとして使用してください。

## カテゴリー {#categories}

| カテゴリ | 重点 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [アプリケーション開発](./application-development.md) | クライアント設定、トランザクションの送信、再試行、イベント、クエリ、エージェントを活用した開発 |
| [データモデリング](./data-modeling.md) | ドメイン、アカウント、資産、NFT、メタデータ、オフチェーンのデータ、命名規則 |
| [ネットワークのデプロイ](./network-deployment.md) | ジェネシス、トポロジー、ピア鍵、Torii の公開範囲、コンセンサス設定、環境の分離 |
| [運用](./operations.md) | 可観測性、ランブック、バックアップ、変更管理、キャパシティの確認、インシデント対応 |
| [セキュリティとアクセス](./security-and-access.md) | 秘密情報の取り扱い、権限、テクニカルアカウント、ネットワークアクセス、監査証跡 |
| [リリース準備の確認](./release-readiness.md) | ローカルネットワーク、Taira、Minamoto、互換性の確認、稼働中のネットワークの保護策、ロールバックの計画 |

## 横断的ルール {#cross-cutting-rules}

- ローカル開発、共有テストネット、本番環境の設定は分けてください。
- ジェネシス、ピアのトポロジー、エグゼキューターのポリシー、鍵素材は、管理対象のデプロイアーティファクトとして扱ってください。
- 永続的な台帳の状態は、意図を持ってモデル化してください。メタデータを、大きなデータ、非公開のデータ、頻繁に変化するデータの置き場にしないでください。
- トランザクションは、拒否、期限切れ、再試行、ステータスの遅延に対応できる冪等なワークフローで送信してください。
- 広範な管理者アクセスよりも、範囲の狭い権限、専用のテクニカルアカウント、明示的な運用ランブックを優先してください。
- メインネットで操作する前に、まず使い捨てのローカルネットワークで動作を確かめ、次に Taira または別の共有テストネットでリハーサルしてください。

## 関連リファレンス {#related-references}

- [設定と管理](/ja/guide/configure/overview.md)
- [セキュリティ](/ja/guide/security/)
- [パフォーマンスとメトリクス](/ja/guide/advanced/metrics.md)
- [互換性マトリックス](/ja/reference/compatibility-matrix.md)
- [Torii エンドポイント](/ja/reference/torii-endpoints.md)
- [権限トークン](/ja/reference/permissions.md)
