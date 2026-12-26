# Data Model Schema

The data model schema lists every type that Iroha uses in transactions, queries,
events and stored state. Use it to generate types for a client or to compare two
builds.

## Get the Full Schema

Kagami writes the schema of its own build as JSON:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

Build `kagami` from the same source revision as the node that your integration
targets, and keep the file next to the build that it describes. The repository
also contains the file for this revision as
[`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json).

The file is one JSON object. Each key is a type name, and each value describes
how the type is built from other types. For example, find the names that contain
`Transfer`, then print one definition:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Add `--genesis-out <FILE>` to write the schema of the genesis manifest as well.

## Check a Running Node

Torii serves a summary at `GET /v1/schema`. It has the number of types of each
kind and the first 64 type names in alphabetical order. It does not contain type
definitions.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Different counts show that two nodes run different data models. Equal counts do
not prove that the models are the same, so use matching source revisions for
that.

The route is part of the default `iroha3d` build. A build without the
`schema-endpoint` Cargo feature returns `404`.

## Related References

The schema describes types, not HTTP routes. For requests and responses, use the
[Torii API console](./torii-api-console.md). For the binary form of these types,
see [Norito](./norito.md).
