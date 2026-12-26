---
translation_locale: ja
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# コードスニペット {#code-snippets}

生成されたスニペットを使うと、例を、それらを生成した Iroha リビジョンのコード、設定、スキーマに結び付けておくことができます。

## Iroha のアーティファクトを更新する {#refreshing-iroha-artifacts}

Iroha から派生したスニペットはチェックイン済みなので、通常のサイトのビルドには、ネットワークアクセスも、隣接するリポジトリも必要ありません。更新は明示的に行います：

```bash
pnpm refresh:iroha --source /path/to/iroha
```

チェックイン済みの `etc/refresh-iroha.ts` ワークフローは、変更のないソースのチェックアウトを `provenance/iroha.json` と照合して検証し、`/src/snippets` と Torii の OpenAPI スナップショットを再生成して、SHA-256 ハッシュを更新します。内容の変更と来歴の変更は、一緒にレビューしてください。通常の依存関係のインストールと VitePress のビルドは、変更され得るブランチを取得せずに、チェックイン済みのファイルを使用します。

## スニペットを取り込む {#including-snippets}

生成されたソースまたはローカルのソースを含めるには、[VitePress のコードスニペット構文](https://vitepress.dev/guide/markdown#import-code-snippets)を使用します：

```md
<<< @/snippets/client.template.toml
```

名前付きのコード領域を含めるには、その領域名を末尾に追加します：

```md
<<< @/example_code/lorem.rs#ipsum
```

手書きの例は小さく保ってください。公開インターフェース、設定テンプレート、生成されたスキーマ、コマンドの出力には、更新処理で取得したソースのアーティファクトを優先してください。
