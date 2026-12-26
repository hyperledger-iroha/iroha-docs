---
translation_locale: ja
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# トラブルシューティング {#troubleshooting}

このセクションは、Iroha の使用中に問題が発生した場合に役立つ情報を提供します。何か問題が起きたら、まず[鍵を確認](#check-the-keys)してください。それでも解決しない場合は、各段階のトラブルシューティングの手順を確認してください：

- [インストールに関する問題](./installation-issues.md)
- [設定に関する問題](./configuration-issues.md)
- [デプロイに関する問題](./deployment-issues.md)
- [統合に関する問題](./integration-issues.md)

発生している問題がここに記載されていない場合は、[Telegram](https://t.me/hyperledgeriroha) でお問い合わせください。

## 鍵を確認する {#check-the-keys}

ほとんどの問題は、鍵の不一致が原因で発生します。そのため、**何か問題が起きたら、まず鍵を確認する**というルールに従うことをお勧めします。

簡単に説明すると、ピアの鍵が信頼済みピアの配列にある鍵と一致しない場合に発生するエラーメッセージを、区別することはできません。区別すると、ピアの公開鍵が露出してしまうためです。より上位の障害を調査する前に、すべてのピアで次の値を比較してください：

- [`public_key`](/ja/reference/peer-config/params.md#param-public-key) と、ノードの `secrets/validator.key` にある鍵
- [`trusted_peers`](/ja/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ja/reference/peer-config/params.md#param-trusted-peers-pop)。すべてのバリデーターの所有証明を含んでいる必要があります。

`iroha3d --config <file> --check-config` は、`public_key` と対応していない秘密鍵を報告します。

判断に迷う場合は、[新しい鍵ペアを生成](/ja/guide/security/generating-cryptographic-keys.md)してください。
