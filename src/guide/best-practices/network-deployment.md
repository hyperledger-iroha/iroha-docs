# Network Deployment

Treat an Iroha network as a coordinated system. All validators must use the same
signed genesis and the same shared `network.toml`. A node refuses to start when a
consensus setting in its configuration differs from signed genesis.

## Environment Separation

- Maintain separate config bundles for local development, shared testnet,
  staging, and production.
- Generate fresh keys for every non-disposable environment. Do not reuse
  localnet or Taira key material in production.
- Keep peer config, client config, signed genesis, scripts, and deployment
  notes together as a versioned release artifact.
- Store private keys outside repositories and deployment templates.

See
[Keys for Network Deployment](/guide/configure/keys-for-network-deployment.md).

## Genesis and Topology

- Run `kagami node init` on each validator host and collect only the printed
  validator lines. `kagami network create` checks their proofs of possession and
  writes the files that every node shares. Private keys never leave their hosts.
- Use `3f + 1` validators. Four is the minimum, and tolerates one faulty
  validator.
- Choose the validators and consensus settings before launch. In a permissioned
  network, genesis fixes the validators.
- Separate validators from observers in capacity planning. Observers do not
  vote or propose, but they still consume storage, block sync, and network
  bandwidth.
- Do not plan to replace genesis on a live network. A different signed genesis
  creates a different network.

Follow the [four-validator launch guide](/get-started/launch-iroha.md) to start the network with Docker and test recovery after one validator stops.

See [Genesis](/reference/genesis.md),
[Peer Management](/guide/configure/peer-management.md), and
[Performance and Metrics](/guide/advanced/metrics.md#node-count-and-quorum).

## Torii and Network Access

- Put Torii behind a reverse proxy or firewall when it is exposed outside
  the host or private network.
- Terminate TLS and apply basic authentication, rate limiting, and
  request-size controls at the edge when the deployment requires them. The CLI and
  Rust client send basic-authentication credentials from `[basic_auth]` in
  `client.toml`.
- Publish only the endpoints needed by the environment. Operator and
  telemetry routes should be more restricted than public read-only routes.
  `/status` and `/metrics` need no signature, so restrict them at the edge.
- Bind listener addresses to host-local interfaces when peers should not
  accept remote traffic directly.

See [Torii Endpoints](/reference/torii-endpoints.md) and
[Virtual Private Networks](/guide/security/vpn.md).

## Consensus and Capacity

- Measure the deployment before you choose the block cadence. Signed genesis fixes
  the cadence, so test it on a network with the same validator count and network
  delay.
- Keep the default `sumeragi.view_timeout_base_ms` unless measurements show that it
  is too short. It is local to each node and does not change the block cadence.
- Watch queue direction, not just short samples of throughput. A queue that
  grows during steady load means the network is overloaded.
- Record effective Sumeragi parameters, telemetry profile, validator count,
  network RTT, workload shape, and hardware details for each benchmark.
- Change one bounded queue or payload-recovery limit at a time, and retain the
  before-and-after latency, traffic, memory, and backpressure evidence.

See [Performance and Metrics](/guide/advanced/metrics.md).

## Bare-Metal and Process Management

- Keep each peer's `config.toml`, data directory, and ports separate. The data
  directory holds the node's keys in `secrets/` and its ledger in `state/`.
- Run `iroha3d --config <file> --check-config` before every start with a changed
  binary or configuration.
- Use process managers such as systemd with explicit restart, logging, and
  resource policies.
- Preserve generated README and start commands from Kagami localnet bundles
  when translating a test topology to managed hosts.

See
[Running Iroha on Bare Metal](/guide/advanced/running-iroha-on-bare-metal.md).
