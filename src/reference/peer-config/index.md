# Configuring Iroha

Local peer configuration is set in TOML files. This is different from on-chain
configuration changed through [`SetParameter`](/blockchain/instructions.md#setparameter)
instructions. Production behavior must be represented in a configuration file
or an on-chain parameter; environment variables are not feature gates.

This page shows how to write a node file, split it into several files and check
the result. For an introduction, see
[Configure a node](/guide/configure/overview.md).

Use [`--config`](../iroha3d-cli#arg-config) CLI argument to specify the path to the configuration file.

To read the settings a running peer exposes to clients, sign
[`GET /v1/configuration`](/reference/torii-endpoints.md#operator-request-protocol)
with an authorized operator key. Restart the peer after editing its TOML file.

`kagami node init` writes a working node file. The smallest useful file extends a
file that all nodes share and adds the values of one node:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## Template

[Configuration Parameters](./params.md) explains the common settings. [All Node Settings](./all-parameters.md) lists every setting and what happens to unknown, renamed and removed ones.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Composing configuration files

TOML configuration files have an additional `extends` field, pointing to other TOML file(s). It could be a single path or
multiple paths:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha will recursively read all files specified in `extends` and compose them into layers, where latter ones overwrite
previous ones on a parameter level. For example, if reading `config.toml`:

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

The resulting configuration will be `chain` from `a.toml`, `max_content_len` from `b.toml`, and `torii.address` from
`config.toml` (overwrites `b.toml`).

These rules also apply:

- A path in `extends` starts at the directory of the file that contains it.
- When you start the node with `--config`, it does not read configuration values
  from environment variables.
- A list is one value. A later file replaces the whole list.
- One node file can load at most 64 files, 32 levels deep. The files cannot refer
  to each other in a circle and cannot be symbolic links.

## Troubleshooting

Check a file without starting the node. The command reports missing, wrong and
unknown settings:

```bash
iroha3d --config config.toml --check-config
```

Pass [`--trace-config`](../iroha3d-cli#arg-trace-config) CLI flag to see a trace of how configuration is read and parsed.
