# Troubleshooting

This section is intended to help if you encounter issues while working with
Iroha. If something goes wrong, please [check the keys](#check-the-keys)
first. If that doesn't help, check the troubleshooting instructions for
each stage:

- [Installation issues](./installation-issues.md)
- [Configuration issues](./configuration-issues.md)
- [Deployment issues](./deployment-issues.md)
- [Integration issues](./integration-issues.md)

If the issue you are experiencing is not described here, contact us via
[Telegram](https://t.me/hyperledgeriroha).

## Check the keys

Most issues arise as a result of unmatched keys. This is why we recommend
to follow this rule: **If something goes wrong, check the keys
first**.

Here's a quick explanation: It is not possible to differentiate the error
messages that arise when peers' keys do not match the keys in the array of
trusted peers because it would expose the peers' public key. Before you
investigate higher-level failures, compare these values on every peer:

- [`public_key`](/reference/peer-config/params.md#param-public-key) and the key in
  the node's `secrets/validator.key`
- [`trusted_peers`](/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/reference/peer-config/params.md#param-trusted-peers-pop),
  which must contain a proof of possession for every validator

`iroha3d --config <file> --check-config` reports a private key that does not match
`public_key`.

If in doubt, [generate a new pair of keys](/guide/security/generating-cryptographic-keys.md).
