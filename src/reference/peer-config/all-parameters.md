# All Node Settings

This page lists every setting that an `iroha3d` node accepts. The list is
generated from the configuration source of the Iroha revision that this
site documents, so it also contains the settings that few nodes need.

Most nodes set only their addresses and keys. If you write your first node
file, start with these pages instead:

- [Configuring Iroha](./index.md) explains how to write and combine files.
- [Configuration Parameters](./params.md) explains the common settings with
  examples.

## Read an Entry

| Part        | Meaning                                                                           |
| ----------- | --------------------------------------------------------------------------------- |
| Setting     | `torii.address` is the key `address` in the table `[torii]`                       |
| `[]`        | The name before it is a list of tables. Write one `[[name]]` table for each entry |
| Type        | The kind of value. For a fixed set of values, the column lists all of them        |
| Environment | A variable for the value. A node that you start with `--config` ignores it        |

The **Default** column has a value or one of these words:

| Word       | Meaning                                                                                       |
| ---------- | --------------------------------------------------------------------------------------------- |
| `required` | You must set it. Inside an optional table, this applies only when your file has that table    |
| `none`     | The setting is optional and has no value until you set it                                     |
| `as below` | The table takes its defaults from its own settings, which follow it in the list               |
| `derived`  | The node calculates the default, for example from another setting or from a protocol constant |

Descriptions are in English because they come from the source code.

## Find a Setting

<ConfigReferenceTable />

The same data is available as a file for scripts:
[`config-parameters.json`](https://docs.iroha.tech/config-parameters.json).

## Settings Outside This List

Three groups of values look like node settings but belong elsewhere:

- **Rules that all validators share**, such as block time and transaction
  limits, are on-chain parameters. They start in the
  [genesis block](/reference/genesis.md) and change through
  [`SetParameter`](/blockchain/instructions.md#setparameter).
- **Client settings** are in a different file. See
  [Client Configuration](/guide/configure/client-configuration.md).
- **Options of one start**, such as checks and recovery flags, are
  command-line options. See the [`iroha3d` CLI](/reference/iroha3d-cli.md).

## Unknown, Renamed and Removed Settings

Iroha does not ignore a setting that it does not know. A node with such a
setting does not start, and the error names the setting:

```text
unknown parameter: `torii.adress`
```

The same rule applies when a release renames or removes a setting. The old
name stops working in that release:

- There is no period in which both names work.
- There is no alias for the old name and no warning before the change.
- The node never starts with a part of your configuration left out.

You therefore see the change when you check the file, before the node runs
with different behavior.

### Check Your Files Before an Upgrade

1. Install the new `iroha3d` next to the current one. Do not replace the
   binary of the running node yet.
2. Check the configuration of each node with the new binary:

   ```bash
   ./iroha3d-new --config config.toml --check-config
   ```

3. For each error, look for the setting in the list above. Then correct the
   name or remove the setting.
4. Repeat the check until it prints `Ready`.
5. Run [`--check-replay`](/reference/iroha3d-cli.md#arg-check-replay) on a
   stopped node to confirm that the new binary reproduces its blocks.

Keep the configuration under version control. When a node does not start,
you can then see which setting changed.
