# Run Iroha on Kubernetes

This guide runs a four-validator network on Kubernetes. Each validator gets its own
StatefulSet, volume, keys and network name.

You need:

- a cluster with a StorageClass that provides persistent volumes
- `kubectl`, and the `kagami` and `iroha` binaries on your own machine
- an image that contains `iroha3d` from the same build as `kagami`. Refer to it by
  digest, so that a tag that moves cannot change a validator

If you only want to try Iroha, use a
[local network](/get-started/launch-iroha.md). It needs no cluster.

## What Is Different on Kubernetes

A validator is not a stateless service. These rules explain the manifests below:

| Rule | Reason |
| --- | --- |
| One StatefulSet with one replica for each validator | Every validator has its own key. A StatefulSet never starts a second pod before the first one is gone |
| Never scale a validator above one replica | Two pods with one key can sign two conflicting votes |
| Never force-delete a pod on a node that does not answer | The old pod can still be running with the same key |
| Copy the files to the volume before the start | Kubernetes mounts Secrets and ConfigMaps as symbolic links. `iroha3d` refuses a node file or a private key that is a symbolic link |
| Do not set `fsGroup` | It makes the volume writable for a group. `iroha3d` refuses a private key in such a directory |
| Publish the addresses of pods that are not ready | The validators must find each other, even while some of them start or catch up |

More replicas do not make a network faster. To change the number of validators, you
need a new network or, in an NPoS network, an election. See
[Peer Management](/guide/configure/peer-management.md).

## 1. Create the Keys and Genesis

Run these commands on your own machine. The public address of a validator is the DNS
name that its Service will have. Torii must accept connections from other pods, so it
listens on all interfaces:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

Each command prints a `validator:` line with public values only. Create the network
from the four lines:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

Put the network files next to each node's own file, and check the result. The check needs
`iroha3d` from the same build on your machine:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

In production, each organization runs `kagami node init` itself and sends only its
`validator:` line. Its keys then never leave its own cluster.

## 2. Load the Files into the Cluster

Create one Secret for each validator, and one ConfigMap for its public files. The function
`load_files` also replaces an existing ConfigMap, so you can call it again after a change:

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

A Secret is only as private as your cluster. Turn on encryption at rest, and limit who
can read Secrets and run commands in the namespace. For stronger protection, let a secret
manager deliver the same files.

The directories `nodes` and `network` contain private keys, also in
`network/client.toml` and `network/secrets`. Do not commit them, and load only the files
above into the cluster.

:::

## 3. Add the Start Scripts

`prepare.sh` runs before the node. It copies the files to the volume with the owner and
mode that `iroha3d` requires. `start.sh` starts the node.

Save this file as `scripts.yaml`:

<<< @/public/examples/kubernetes/scripts.yaml

The scripts treat the first start with care. A new validator must state that its key
has never signed anything. A validator that lost its volume must not say that, because
its key can have signed votes before. The scripts cannot see the difference, so a pod
with an empty volume waits until you decide.

## 4. Add the Validators

Save this file as `validator.yaml`. It is a template for one validator:

<<< @/public/examples/kubernetes/validator.yaml

`prepare` runs as root because only root can give the files to the node's user. The node
itself runs as user 1001 without extra privileges. A namespace that enforces the
`restricted` Pod Security level refuses this init container. Use the `baseline` level.

Apply the scripts and all four validators:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. Start the Network for the First Time

All pods now wait in the `prepare` container:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

This is a new network, so no key has signed anything. Create the first-start token of
each validator:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

The start script uses the token once and deletes it. Wait until all validators are
ready:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. Check the Network

Forward the Torii port of one validator to your machine:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

In another terminal, read its state:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

Repeat the command until `peers` is `3`: this validator is then connected to the other
three. The connections can take some seconds. Then send a first transaction with the
client that `kagami network create` has made:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## Probes

| Probe | Path | Meaning |
| --- | --- | --- |
| Startup, liveness | `/livez` | The process answers. It says nothing about consensus |
| Readiness | `/readyz` | The node's own consensus process runs. Otherwise it answers `503`, and the node's log shows the reason |

Do not use `/readyz` as a liveness probe. A node that starts or catches up is not ready for
some time, and Kubernetes would restart it before it can finish.

`Ready` does not mean that the network makes progress. If two of the four validators are
down, the other two still answer `Ready`, but no transaction is applied. Watch `blocks` in
`/status` too.

## Give Applications Access

Do not send public traffic to the validators. Run one or more observers for it:

1. Create the observer's files with `kagami node init`, and copy the network files as
   above.
2. Set `role = "observer"` in the `[sumeragi]` table of its `config.toml`, and let the
   validators accept it. [Add an Observer](/guide/configure/peer-management.md#add-an-observer)
   explains both.
3. Create the same objects as for a validator. An observer never votes, so create the
   token `sumeragi-reanchor` instead of `sumeragi-first-boot`.
4. Point an Ingress or a load balancer with TLS at the observer's port 8080.

Allow port 1337 only between the nodes. A
[NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
can enforce this.

## Validators in Different Clusters

A name that ends in `.svc.cluster.local` works only inside one cluster. If the
validators are in different clusters, give each one a stable public name or address for
port 1337, for example with a Service of type `LoadBalancer`. Use that name in
`--public-address` before you create the network.

## Change a Running Network

Work on one validator at a time. A network of four stays available with one validator
down, but not with two. The PodDisruptionBudget in `scripts.yaml` also protects you
when somebody drains a cluster node.

**Change a setting.** Edit the file, check it, replace the ConfigMap, and restart the pod:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**Upgrade `iroha3d`.** First check that the new build reproduces the chain. Follow
[Check Your Files Before an Upgrade](/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade).
Then set the new image on one StatefulSet, wait until the pod is ready and its height
matches the others, and continue with the next one.

**Do not change** the genesis files or the keys of a running network. A validator with
another genesis belongs to another network.

## When a Volume Is Lost or Restored

An empty volume makes the pod wait in `prepare` again. Do not create the
`sumeragi-first-boot` token now: the key has already signed votes.

- **The volume is lost.** Create the re-anchor token. The node downloads the chain and
  signs nothing until the running validators have recorded its key again:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **You restored a snapshot of the volume.** The snapshot can contain old safety
  records. Create the restored-storage token before the first start after the restore:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  The pod waits for a decision only if the records are missing. Scale the StatefulSet
  to zero before you restore, and set `WAIT_FOR_DECISION` to `always` in
  `validator.yaml` for this start.

Repair at most one validator of four at a time. See
[Recover a validator](/guide/best-practices/operations.md#validator-recovery).

## Troubleshooting

| What you see | What to check |
| --- | --- |
| The pod stays in `Init:0/1` | Read the `prepare` log. The pod waits for your decision about the first start |
| The log says that a directory is writable by other users | Remove `fsGroup` from the pod |
| The log says that a file is a symbolic link | The node reads a mounted Secret or ConfigMap directly. Copy the file first, as `prepare.sh` does |
| A pod runs but is never ready | Read its log. It shows the reason |
| `peers` stays below `3` | Check that the DNS name of each Service resolves, that port 1337 is open between the pods, and that `genesis.expected_hash` is the same on all validators |
| One validator is ready but does not vote | It has no first-start token, or it lost its data. See [Recover a validator](/guide/best-practices/operations.md#validator-recovery) |

## Related Pages

- [Peer Management](/guide/configure/peer-management.md)
- [Run on Bare Metal](/guide/advanced/running-iroha-on-bare-metal.md)
- [Performance and Metrics](/guide/advanced/metrics.md)
- [`iroha3d` CLI](/reference/iroha3d-cli.md)
