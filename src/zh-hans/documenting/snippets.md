---
translation_locale: zh-hans
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 代码片段 {#code-snippets}

生成的代码片段使示例始终与生成它们的 Iroha 修订版本中的代码、配置和 schemas 保持对应。

## 刷新 Iroha 构件 {#refreshing-iroha-artifacts}

源自 Iroha 的代码片段已签入仓库，因此普通的站点构建不需要网络访问，也不需要相邻的仓库。显式刷新它们：

```bash
pnpm refresh:iroha --source /path/to/iroha
```

签入仓库的 `etc/refresh-iroha.ts` 工作流会根据 `provenance/iroha.json` 验证干净的源码检出目录，重新生成 `/src/snippets` 和 Torii OpenAPI 快照，并更新 SHA-256 哈希值。一并审查内容变更和来源记录变更。普通的依赖项安装和 VitePress 构建使用已签入的文件，不会获取可变的分支。

## 引入代码片段 {#including-snippets}

使用 [VitePress 代码片段语法](https://vitepress.dev/guide/markdown#import-code-snippets)包含生成的源代码或本地源代码：

```md
<<< @/snippets/client.template.toml
```

在后面附加代码区域的名称，即可包含具名的代码区域：

```md
<<< @/example_code/lorem.rs#ipsum
```

使手写示例保持简短。对于公共接口、配置模板、生成的 schemas 和命令输出，优先使用经过刷新的源构件。
