# Naming Conventions

Accounts, domains, assets and other objects use the same rules for names. This
page lists the characters that a name can contain and shows how names combine
into aliases and identifiers.

## Rules for a Name

A name must:

- contain at least 1 byte and at most 255 bytes of UTF-8
- contain no whitespace, control characters or characters that change the text
  direction
- contain none of the reserved characters `@`, `#` and `$`
- already use the composed Unicode form, NFC. Iroha rejects `e` followed by a
  combining accent and accepts the single character `é`. It does not convert the
  text for you.

Names are case-sensitive.

Domain and dataspace labels have stricter rules, because they follow the rules
for internet host names. Each label has 1–63 characters, uses lower case, and
contains only ASCII letters, digits and hyphens. Convert an international name to
its `xn--` form first.

## Separators

Separators join names into a longer identifier:

| Separator | Used for                           | Form                                                                       | Example                             |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.`       | Domain in a dataspace              | `domain.dataspace`                                                         | `wonderland.universal`              |
| `@`       | Account alias                      | `name@dataspace` or `name@domain.dataspace`                                | `alice@wonderland.universal`        |
| `#`       | Asset definition alias             | `name#dataspace` or `name#domain.dataspace`                                | `usd#wonderland.universal`          |
| `#`       | Balance of one asset in an account | `definition#account`, with `#dataspace:<id>` added for a dataspace balance | See [Assets](/blockchain/assets.md) |
| `$`       | NFT                                | `name$domain.dataspace`                                                    | `ticket$wonderland.universal`       |
| `$`       | Real-world asset lot               | `hash$domain.dataspace`                                                    | See [RWAs](/blockchain/rwas.md)     |
| `::`      | Contract alias                     | `name::dataspace` or `name::domain.dataspace`                              | `router::dex.universal`             |

An alias is a readable label that points to an object. The label can move to
another object, but the canonical ID cannot change:

- An account ID is an [I105 address](./i105.md), not a name.
- An asset definition ID is a Base58 string.

Store the canonical ID when a payment or a permission depends on it, and resolve
an alias again each time you accept one from a person.

## Try It on Taira

Resolve a public asset alias into its canonical asset definition ID:

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

Compare that with the asset definition list:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

The first command returns an error if Taira has no asset with that alias. Choose
an alias from the second list and try again.
