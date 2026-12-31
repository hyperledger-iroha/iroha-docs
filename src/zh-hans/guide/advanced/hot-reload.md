---
translation_locale: zh-hans
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 在 Docker 容器中热重载 Iroha {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

仅将热重载用于本地调试。对于普通的本地开发，优先重新构建镜像，或使用全新的 Kagami 文件包重启生成的 Docker Compose 服务栈。

请参阅 [启动 Iroha 3](/zh-hans/get-started/launch-iroha.md#docker-kit)，使用同一版本的可执行文件，在 Docker 中构建并启动四个验证节点。

## 替换对等节点二进制文件 {#replace-the-peer-binary}

从上游工作区构建 Linux 守护进程二进制文件。构建目标必须与镜像的 CPU 类型和 C 库匹配，例如：

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

将其复制到正在运行的对等节点容器中，然后重启该容器：

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

所有对等节点必须运行相同的 Iroha 修订版本。协议或执行策略不同的对等节点会拒绝相互连接。

使用 `docker ps` 确认容器名称。在生成的服务栈中，对等节点容器由 `./docker-compose.yml` 定义。

## 在一次性网络中重新提交创世区块 {#recommit-genesis-in-a-disposable-network}

对等节点仅在其存储为空时才会提交创世区块。对于一次性的 Docker 网络，停止整组服务，删除旧的文件包及其状态，生成新的文件包，然后重新启动：

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

这会删除旧网络的账本。如示例所示，将 Compose 文件放在文件包目录之外。`kagami docker` 仅支持 BLS-normal 验证节点，这也是 `localnet generate` 的默认值。

不要在必须保留状态的网络上替换创世区块。

## 使用自定义配置 {#use-custom-configuration}

对等节点配置采用 TOML 格式。生成的文件包为每个对等节点提供一个文件，从 `peer0.toml` 到 `peer3.toml`。Compose 文件嵌入每个配置文件及其哈希值，并从 `./localnet/nodes/` 挂载该对等节点的密钥和状态。

要更改某项设置，在 `./localnet` 中编辑对等节点文件，使用 `--force` 再次运行 `kagami docker`，然后重新启动整组服务。不要编辑容器内的副本。将生成的文件保存在一起：如果配置与其已签名的创世区块不匹配，节点会拒绝该配置。
