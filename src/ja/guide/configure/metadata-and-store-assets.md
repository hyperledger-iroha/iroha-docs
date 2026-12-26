---
translation_locale: ja
translation_source: /guide/configure/metadata-and-store-assets.md
translation_source_hash: 444ea6dbe14a1169815a19ec28b1dcb3888e9561718e348b5e46077ac2e56174
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# メタデータと台帳ストレージの選択 {#metadata-and-ledger-storage-choices}

Iroha 3 のデータモデルには、任意のキーと値のデータのための独立した `Store` 資産型はありません。次のストレージの選択肢を使ってください。

## メタデータ {#metadata}

台帳オブジェクトに属する小さな JSON フィールドには、[メタデータ](/ja/blockchain/metadata.md)を使います：

- 表示名とラベル
- 統合用の ID
- 小さなポリシーフラグ
- より大きなペイロードを指すハッシュ、URI、CID、または SoraFS パス

メタデータはワールドステートの一部であり、それを所有するオブジェクトとともに返されます。キーは変えずに使い続け、値はコンパクトにし、権限は明示的に設定してください。大きなドキュメント、ログ、頻繁に変わるアプリケーションの状態を、メタデータに直接保存しないでください。

## 数値資産と NFT {#numeric-assets-and-nfts}

状態が価値を持つ場合は、[資産](/ja/blockchain/assets.md)と [NFT](/ja/blockchain/nfts.md) を使います：

- 代替可能な残高には、数値資産
- 所有者が 1 人だけのレコードには、NFT
- 有効なデータモデルが公開している場合は、[RWA](/ja/blockchain/rwas.md) とその他のドメイン固有のオブジェクト

資産と NFT には、独自の ID、ライフサイクルイベント、移転の動作、権限の確認があります。所有権、希少性、移転履歴が重要な場合は、メタデータよりも適しています。

## オフチェーンデータ {#off-chain-data}

大きなペイロードや変更されるペイロードには、オフチェーンストレージを使ってください。オンチェーンには、次のような安定した参照だけを保存します：

- コンテンツハッシュ
- a URI
- SoraFS パスまたはマニフェストへの参照
- アプリケーションの証明が使用する、コンパクトなコミットメント

これにより、ワールドステートビュー（WSV）を小さく保ちながら、アプリケーションは、オフチェーンのペイロードがオンチェーンの参照と一致することを検証できます。

## 保存場所を選ぶ {#choosing-a-location}

次の目安に従ってください：

- 台帳オブジェクトの小さな属性であれば、メタデータを使います。
- 価値を持つもの、または移転できるものであれば、資産、NFT、またはドメイン固有のオブジェクトとしてモデル化します。
- 大きいもの、頻繁に変わるもの、またはアプリケーション内部のものであれば、WSV の外に保存し、検証可能な参照をオンチェーンに置きます。

メタデータの権限については、[権限トークン](/ja/reference/permissions.md)を参照してください。
