# Example Network: A Members' Club

This tutorial builds one small, complete application on a local network. A club has
members who pay dues, a treasury that two people control, and its own rule about who can
become a member.

You will use these parts of Iroha together:

| Need of the club | Part of Iroha |
| --- | --- |
| Someone sets up the club | [An administrator account](#_1-start-the-network) |
| No single person can spend the money | [A multisig treasury](#_3-create-the-treasury) |
| Members pay every month without a reminder | [A contract with a time trigger](#_4-collect-the-dues) |
| Members trade with each other without trust | [An atomic exchange](#_5-exchange-two-assets) |
| The club has its own access rule | [A contract permission](#_6-add-your-own-access-rule) |

This video shows steps 1 to 5 in two and a half minutes. It has no sound, and its text is in
English:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

You need the `iroha`, `iroha3d`, `kagami`, and `musubi` binaries and `jq`. See
[Install Iroha](/get-started/install-iroha.md). Run all commands in one terminal and in
one new directory.

## 1. Start the Network

Kagami creates four validators and an account that already has funds. This account is
the administrator of the club:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

If a slow computer needs more time, use `kagami localnet up --timeout 600`.

::: tip Where the keys are

The ledger never contains a private key. Each key stays in the file or the device of its
owner, and the network sees only signatures. Do not put a key, a password or a personal
document into [metadata](/blockchain/metadata.md): every node stores it, and you cannot
remove it from the history. See
[Storing Cryptographic Keys](/guide/security/storing-cryptographic-keys.md).

:::

## 2. Create the People

Create a client file for each person. The transfer gives them funds for fees and registers
their accounts:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice and Bob are members. Carol and Dan look after the treasury.

## 3. Create the Treasury

The treasury is a [multisig account](/cookbook/multisig.md). It has no private key.
Money leaves it only when both custodians agree:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

A role is another way to share work. All holders of a role can act **alone**. Use a role
for daily tasks, and use a multisig account for actions that need several people.

## 4. Collect the Dues

This contract keeps the list of members. A time trigger calls `collect` every minute, so
that you can watch it work. A real club would use 30 days:

<<< @/public/examples/contracts/dues.ko{kotodama}

A timer runs only in a block, and an idle network makes no blocks. With
`native_progress_attempts`, the validators make a block when a collection is due. See
[Schedules on an idle network](/blockchain/triggers.md#schedules-on-an-idle-network).

An account has no domain in Iroha 3, so there is no "all accounts of a domain". The
contract keeps its own list instead. This is also safer: a person becomes a member only
with their own signature.

Save the contract as `dues.ko`. [Musubi](/guide/tutorials/musubi.md) builds it, deploys it,
and sends calls to it. The name of a contract belongs to a domain, so the administrator
leases one first. The two functions save typing later:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

Each call first reserves the fee for its whole gas limit, about 75 XOR here. It then pays
only for the gas that it used, which is less than 1 XOR.

Deploy the contract, and set its first state:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` also creates a test for its own example. Replace that test before you run
`musubi test`.

The contract acts as its own account. It needs two rights, and each comes from the person
who owns the thing:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

Here, all people share one terminal. In a real club, each member has their own copy of the
package and only their own client file.

Wait for more than a minute, and read the result:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` shows two members and the number of collections, which includes the ones before
the first member joined. With two members, the treasury grows by 10 XOR each time. A
member who wants to stop calls `leave` and revokes the permission.

::: warning A permission without a limit

`CanTransferAsset` has no maximum amount. The members trust the code of the contract, and
its owner can replace that code. Give the ownership of a contract like this to a multisig
account, and publish the source.

:::

## 5. Exchange Two Assets

Alice and Bob want to trade without a third person who holds both assets. In this
contract, `accept` makes both transfers in one transaction. If one of them fails, neither
happens:

<<< @/public/examples/contracts/exchange.ko{kotodama}

First, the administrator creates a second asset, the club's points, and gives 10 of them
to Alice:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Save the contract as `exchange.ko`, and deploy it. It has no `hajimari` function, so you
can use it at once. Alice sells 3 points for 6 XOR. Each side allows the contract to move
only the asset that this side gives away:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

Bob now has 3 points, and Alice has 7:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

To see the protection, let Alice offer more points than she has. The network rejects Bob's
`accept`. He keeps his 6 XOR and pays only the fee. For trades between institutions, use the
[settlement instructions](/blockchain/payments.md#settle-trades). They need no contract.

## 6. Add Your Own Access Rule

The club wants its own rule: only members may enter. You do not need to change the network
for this. A contract with its own permission is enough:

<<< @/public/examples/contracts/club.ko{kotodama}

[Let a Contract Manage Access](/blockchain/executor.md#let-a-contract-manage-access)
explains how the contract grants `Member`. A rule for **every** transaction of the network,
in contrast, needs a new executor.
[Replace the Executor](/blockchain/executor.md#replace-the-executor) shows the command, the
risks and the review.

## Metadata or Keys

The club stores three kinds of data in three places:

| Data | Place | Reason |
| --- | --- | --- |
| Private keys | The device or the file of each person | Whoever has the key controls the account |
| The list of members, open offers | The state of a contract | The rules of the contract must protect every change |
| A display name, a link to the club rules | [Metadata](/blockchain/metadata.md) of an account or a domain | It describes an object, and everybody with read access can see it |

## Stop the Network

```bash
kagami localnet down
```

The ledger stays on disk. `kagami localnet up` continues where you stopped, and
`kagami localnet reset local` retires this ledger.

## Related Pages

- [Weighted Multisig](/cookbook/multisig.md)
- [Smart Contracts](/cookbook/smart-contracts.md)
- [Triggers](/blockchain/triggers.md)
- [Permissions and Roles](/cookbook/permissions-and-roles.md)
