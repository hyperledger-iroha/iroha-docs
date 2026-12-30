# Iroha 3

Iroha 3 is a blockchain platform for registering accounts and assets, moving them under explicit permissions, and running smart contracts. The same software runs a network that you host yourself and SORA Nexus, a network divided into data spaces.

At a high level, Iroha 3 combines:

- deterministic execution and storage
- the Iroha Virtual Machine (IVM) for portable smart contracts
- Norito as the canonical wire format
- Torii for client, operator, and app-facing APIs
- Sumeragi, the Byzantine fault-tolerant consensus protocol that finalizes blocks
- domainless canonical accounts with separately bound human-readable aliases

## Quickstart

Choose the result you want. You can start in the browser and install the tools later.

<StartPaths />

### Install the tools for your own network

1. [Install Iroha 3](/get-started/install-iroha.md)
2. [Launch Iroha 3](/get-started/launch-iroha.md)
3. [Operate Iroha 3 via CLI](/get-started/operate-iroha-via-cli.md)

Then use the [cookbook](/cookbook/) for short, verifiable recipes: assets, NFTs, permissions, triggers, multisig, contracts, and wallets.

- [Build an application](/guide/applications.md)
- [Troubleshooting](/help/overview.md)

### Optional network features

- [Connect to SORA Nexus data spaces](/get-started/sora-nexus-dataspaces.md)
- [Sponsor private data space fees](/get-started/private-dataspace-fee-sponsor.md)

## SDKs

The current SDK entry points documented in this site are:

- [Rust](/guide/tutorials/rust.md)
- [Python](/guide/tutorials/python.md)
- [JavaScript / TypeScript](/guide/tutorials/javascript.md)
- [Kotlin, Android, and Java](/guide/tutorials/kotlin-java.md)
- [Swift and iOS](/guide/tutorials/swift.md)
- [C# and .NET](/guide/tutorials/csharp.md)

## Operator References

The pages you will use most often while running a network are:

- [Working with Iroha binaries](/reference/binaries.md)
- [Genesis reference](/reference/genesis.md)
- [Torii endpoints](/reference/torii-endpoints.md)
- [Connect to SORA Nexus data spaces](/get-started/sora-nexus-dataspaces.md)
- [Sponsor private data space fees](/get-started/private-dataspace-fee-sponsor.md)
- [Compatibility matrix](/reference/compatibility-matrix.md)

## Learn More

- [Iroha source repository](https://github.com/hyperledger-iroha/iroha)
- [Documentation source repository](https://github.com/hyperledger-iroha/iroha-docs)
