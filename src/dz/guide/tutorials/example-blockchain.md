---
translation_locale: dz
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# དཔེ་སྟོན་ཡོངས་འབྲེལ: འཐུས་མི་ཚུ་གི་ཚོགས་པ {#example-network-a-members-club}

སྦྱོང་ཚན་འདི་ནང་ ས་གནས་ཡོངས་འབྲེལ་གུ་ ཆུང་ཀུ་ཨིན་རུང་ཆ་ཚང་བའི་གློག་རིམ་ཅིག་བཟོཝ་ཨིན། ཚོགས་པ་ཅིག་ལུ་ འཐུས་མིའི་ཞལ་འདེབས་སྤྲོད་མི་འཐུས་མི་ཚུ་དང་ མི་གཉིས་ཀྱིས་ཚད་འཛིན་འབད་མི་སྤྱི་མཐུན་མ་དངུལ་ དེ་ལས་ འཐུས་མི་ལུ་ག་འགྱོ་ཚུགས་ག་བཀོད་མི་རང་སོའི་ལམ་ལུགས་ཅིག་ཡོད།

ཁྱོད་ཀྱིས་ Iroha གི་ཆ་ཤས་འདི་ཚུ་གཅིག་ཁར་ལག་ལེན་འཐབ་ནི་ཨིན:

| ཚོགས་པའི་དགོས་མཁོ | Iroha གི་ཆ་ཤས |
| --- | --- |
| མི་ཅིག་གིས་ཚོགས་པ་གཞི་བཙུགས་འབདཝ་ཨིན | [བདག་སྐྱོང་པའི་རྩིས་ཐོ](#_1-start-the-network) |
| མི་ག་གིས་ཡང་རང་རྐྱང་གིས་དངུལ་གཏང་མི་ཚུགས | [མིང་རྟགས་སྣ་མང་གི་སྤྱི་མཐུན་མ་དངུལ](#_3-create-the-treasury) |
| འཐུས་མི་ཚུ་གིས་དྲན་སྐུལ་མེད་པར་ཟླ་རིམ་བཞིན་སྤྲོདཔ་ཨིན | [དུས་ཚོད་སྐུལ་རྟེན་ཡོད་པའི་གན་རྒྱ](#_4-collect-the-dues) |
| འཐུས་མི་ཚུ་གིས་ཕན་ཚུན་བློ་གཏད་མ་དགོ་པར་ཉོ་ཚོང་འབདཝ་ཨིན | [ཁ་དབྱེ་མ་བཏུབ་པའི་བརྗེ་སོར](#_5-exchange-two-assets) |
| ཚོགས་པ་ལུ་རང་སོའི་འཛུལ་སྤྱོད་ལམ་ལུགས་ཡོད | [གན་རྒྱའི་གནང་བ](#_6-add-your-own-access-rule) |

བརྙན་འདི་གིས་ གོམ་པ་ 1 ལས་ 5 ཚུན་ སྐར་མ་ཕྱེད་དང་གསུམ་ནང་ སྟོནམ་ཨིན། འདི་ལུ་སྒྲ་མེད་ དེ་ལས་ འདི་གི་ཚིག་ཡིག་འདི་ ཨིང་ལིཤ་ནང་ཨིན།

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

ཁྱོད་ལུ་ `iroha` དང་ `iroha3d` དང་ `kagami` དེ་ལས་ `musubi` བཱའི་ན་རི་ཚུ་དང་ `jq` དགོ། [Iroha གཞི་བཙུགས་འབད་ནི](/dz/get-started/install-iroha.md) ལུ་བལྟ། བརྡ་བཀོད་ག་ར་ ཊར་མི་ནལ་གཅིག་དང་སྣོད་ཐོ་གསརཔ་གཅིག་ནང་གཡོག་བཀོལ།

## 1. ཡོངས་འབྲེལ་འགོ་བཙུགས། {#_1-start-the-network}

Kagami གིས་བདེན་དཔྱད་པ་བཞི་དང་ ཧེ་མ་ལས་དངུལ་ཡོད་མི་རྩིས་ཐོ་ཅིག་བཟོཝ་ཨིན། རྩིས་ཐོ་འདི་ཚོགས་པའི་བདག་སྐྱོང་པ་ཨིན:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

གློག་རིག་མགྱོགས་དྲགས་མེདཔ་ལས་དུས་ཚོད་མངམ་དགོ་པ་ཅིན་ `kagami localnet up --timeout 600` ལག་ལེན་འཐབ།

::: tip ལྡེ་མིག་ཚུ་ཡོད་ས

རྩིས་དེབ་ནང་སྒེར་གྱི་ལྡེ་མིག་ནམ་ཡང་མེད། ལྡེ་མིག་རེ་རེ་ དེའི་ཇོ་བདག་གི་ཡིག་སྣོད་ཡང་ན་ཐབས་འཕྲུལ་ནང་སྡོདཔ་ཨིནམ་དང་ ཡོངས་འབྲེལ་གྱིས་མིང་རྟགས་རྐྱངམ་ཅིག་མཐོངམ་ཨིན། ལྡེ་མིག་དང་གསང་ཚིག་ ཡང་ན་སྒེར་དོན་གྱི་ཡིག་ཆ་ག་ནི་ཡང་ [མེ་ཊ་ཌེ་ཊ](/dz/blockchain/metadata.md) ནང་མ་བཙུགས། མཐུད་མཚམས་ག་ར་གིས་དེ་གསོག་འཇོག་འབདཝ་ཨིནམ་དང་ ཁྱོད་ཀྱིས་ལོ་རྒྱུས་ལས་བཏོན་གཏང་མི་ཚུགས། [གསང་ཡིག་ལྡེ་མིག་གསོག་འཇོག](/dz/guide/security/storing-cryptographic-keys.md) ལུ་བལྟ།

:::

## 2. བཅའ་མར་གཏོགས་མི་ཚུ་བཟོ། {#_2-create-the-people}

མི་རེ་ལུ་ཞབས་ཏོག་ལེན་མིའི་ཡིག་སྣོད་རེ་བཟོ། སྤོ་སོར་གྱིས་ཁོང་ལུ་ཚོང་འབྲེལ་གྱི་འཐུས་སྤྲོད་ནིའི་དངུལ་བྱིནམ་ཨིནམ་དང་ ཁོང་གི་རྩིས་ཐོ་ཚུ་ཡང་ཐོ་བཀོད་འབདཝ་ཨིན:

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

Alice དང་ Bob འཐུས་མི་ཨིན། Carol དང་ Dan གིས་སྤྱི་མཐུན་མ་དངུལ་བདག་འཛིན་འཐབ་ཨིན།

## 3. སྤྱི་མཐུན་མ་དངུལ་བཟོ། {#_3-create-the-treasury}

སྤྱི་མཐུན་མ་དངུལ་འདི་ [མིང་རྟགས་སྣ་མང་རྩིས་ཐོ](/dz/cookbook/multisig.md) ཅིག་ཨིན། དེ་ལུ་སྒེར་གྱི་ལྡེ་མིག་མེད། བདག་འཛིན་པ་གཉིས་ཆ་ར་ཁ་འཆམ་པ་ཅིན་རྐྱངམ་ཅིག་ དེ་ལས་དངུལ་འཐོནམ་ཨིན:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

འགན་ཁུར་འདི་ལཱ་བགོ་བཤའ་རྐྱབ་ནིའི་ཐབས་ལམ་གཞན་ཅིག་ཨིན། འགན་ཁུར་ཅིག་འཆང་མི་ག་ར་གིས་ **རང་རྐྱང་** ལཱ་འབད་ཚུགས། ཉིན་བསྟར་གྱི་ལཱ་ཚུ་ལུ་འགན་ཁུར་ལག་ལེན་འཐབ། མི་ལེ་ཤ་དགོ་པའི་བྱ་བ་ཚུ་ལུ་མིང་རྟགས་སྣ་མང་རྩིས་ཐོ་ལག་ལེན་འཐབ།

## 4. འཐུས་མིའི་ཞལ་འདེབས་བསྡུ། {#_4-collect-the-dues}

གན་རྒྱ་འདི་གིས་འཐུས་མིའི་ཐོ་ཡིག་བཞགཔ་ཨིན། ཁྱོད་ཀྱིས་ལཱ་འབད་ཐངས་བལྟ་ཚུགས་ནིའི་དོན་ལུ་ དུས་ཚོད་སྐུལ་རྟེན་གྱིས་སྐར་མ་རེ་ལུ་ `collect` འབོཝ་ཨིན། ཚོགས་པ་ངོ་མ་ཅིག་ཨིན་པ་ཅིན་ ཉིནམ་ 30 རེ་ལུ་སྒྲིག་འོང་:

<<< @/public/examples/contracts/dues.ko{kotodama}

དུས་ཚོད་སྐུལ་རྟེན་འདི་སྡེབ་ཚན་ཅིག་ནང་རྐྱངམ་ཅིག་གཡོག་བཀོལཝ་ཨིནམ་དང་ ལཱ་མེད་པའི་ཡོངས་འབྲེལ་གྱིས་སྡེབ་ཚན་མི་བཟོ། `native_progress_attempts` སྒྲིག་ཡོད་པ་ཅིན་ ཞལ་འདེབས་བསྡུ་ནིའི་དུས་ཚོད་ལུ་ལྷོདཔ་ད་ བདེན་དཔྱད་པ་ཚུ་གིས་སྡེབ་ཚན་ཅིག་བཟོཝ་ཨིན། [ལཱ་མེད་པའི་ཡོངས་འབྲེལ་གུ་དུས་ཚོད་ལས་རིམ](/dz/blockchain/triggers.md#schedules-on-an-idle-network) ལུ་བལྟ།

Iroha 3 ནང་རྩིས་ཐོ་ཅིག་ལུ་མངའ་ཁོངས་མེདཔ་ལས་ “མངའ་ཁོངས་ཅིག་གི་རྩིས་ཐོ་ག་ར་” ཟེར་མི་དེ་མེད། དེའི་ཚབ་ལུ་གན་རྒྱ་གིས་རང་གི་ཐོ་ཡིག་བཞགཔ་ཨིན། འདི་གིས་ཉེན་སྲུང་ཡང་དྲག་ཏུ་འགྱོཝ་ཨིན། མི་ཅིག་ རང་གི་མིང་རྟགས་ཀྱི་ཐོག་ལས་རྐྱངམ་ཅིག་འཐུས་མི་ལུ་འགྱུརཝ་ཨིན།

གན་རྒྱ་འདི་ `dues.ko` སྦེ་ཉར་བཞག། [Musubi](/dz/guide/tutorials/musubi.md) གིས་དེ་བཟོ་སྐྲུན་དང་བཀྲམ་སྤེལ་འབད་དེ་ དེ་ལུ་འབོ་བ་ཚུ་གཏངམ་ཨིན། གན་རྒྱ་ཅིག་གི་མིང་མངའ་ཁོངས་ཅིག་ལུ་གཏོགསཔ་ལས་ བདག་སྐྱོང་པ་གིས་ཧེ་མ་མངའ་ཁོངས་ཅིག་གླ་ཁར་ལེནམ་ཨིན། ལས་འགན་གཉིས་ཀྱིས་ཤུལ་ལས་ཡིག་འབྲུ་བཙུགས་ནིའི་ལཱ་ཉུང་སུ་བཟོཝ་ཨིན:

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

འབོ་བ་རེ་རེ་གིས་ དང་པ་ར་རང་གི་གེསི་ཚད་བཀག་ཧྲིལ་བུའི་འཐུས་ཟུར་བཞག་འབདཝ་ཨིན། ནཱ་ལུ་དེ་ཧ་ལམ་ 75 XOR ཨིན། དེ་ལས་ དངོས་སུ་ལག་ལེན་འཐབ་མི་གེསི་གི་དོན་ལུ་རྐྱངམ་ཅིག་འཐུས་སྤྲོདཔ་ཨིནམ་དང་ དེ་ 1 XOR ལས་ཉུངམ་ཨིན།

གན་རྒྱ་བཀྲམ་སྤེལ་འབད་དེ་ དེའི་འགོ་ཐོག་གི་གནས་སྟངས་སྒྲིག:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` གིས་རང་གི་དཔེ་གི་དོན་ལུ་བརྟག་དཔྱད་ཅིག་ཡང་བཟོཝ་ཨིན། `musubi test` གཡོག་མ་བཀོལ་བའི་ཧེ་མ་ བརྟག་དཔྱད་དེའི་ཚབ་བཙུགས།

གན་རྒྱ་འདི་རང་གི་རྩིས་ཐོ་སྦེ་ལཱ་འབདཝ་ཨིན། དེ་ལུ་དབང་ཚད་གཉིས་དགོཔ་དང་ རེ་རེ་འབྲེལ་ཡོད་དངོས་པོའི་ཇོ་བདག་གིས་སྤྲོདཔ་ཨིན:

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

ནཱ་ལུ་མི་ག་ར་གིས་ཊར་མི་ནལ་གཅིག་མཉམ་སྤྱོད་འབདཝ་ཨིན། ཚོགས་པ་ངོ་མ་ཅིག་ནང་ འཐུས་མི་རེ་རེ་ལུ་རང་སོའི་ཐུམ་སྒྲིལ་གྱི་འདྲ་བཤུས་རེ་དང་ རང་སོའི་ཞབས་ཏོག་ལེན་མིའི་ཡིག་སྣོད་རྐྱངམ་ཅིག་ཡོད།

སྐར་མ་གཅིག་ལས་ལྷག་བསྒུག་ཞིནམ་ལས་གྲུབ་འབྲས་ལྷག:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` གིས་འཐུས་མི་གཉིས་དང་བསྡུ་ཐེངས་ཀྱི་གྱངས་ཁ་སྟོནམ་ཨིན། གྱངས་ཁ་དེ་ནང་ འཐུས་མི་དང་པ་མ་འཛུལ་བའི་ཧེ་མའི་བསྡུ་ཐེངས་ཚུ་ཡང་ཚུདཔ་ཨིན། འཐུས་མི་གཉིས་ཡོད་པ་ཅིན་ སྤྱི་མཐུན་མ་དངུལ་ཐེངས་རེ་ལུ་ 10 XOR རེ་འཕརཝ་ཨིན། མཚམས་འཇོག་འབད་དགོ་མནོ་མི་འཐུས་མི་གིས་ `leave` འབོ་སྟེ་ གནང་བ་ཡང་ཕྱིར་ལེན་འབདཝ་ཨིན།

::: warning ཚད་བཀག་མེད་པའི་གནང་བ

`CanTransferAsset` ལུ་དངུལ་བསྡོམས་ཀྱི་མཐོ་ཚད་བཀག་སྟེ་མེད། འཐུས་མི་ཚུ་གིས་གན་རྒྱའི་ཀོཌི་ལུ་བློ་གཏདཔ་ཨིནམ་དང་ གན་རྒྱའི་ཇོ་བདག་གིས་ཀོཌི་དེའི་ཚབ་བཙུགས་ཚུགས། འདི་བཟུམ་གྱི་གན་རྒྱའི་བདག་དབང་འདི་ མིང་རྟགས་སྣ་མང་རྩིས་ཐོ་ཅིག་ལུ་སྤྲོད་དེ་ འབྱུང་ཁུངས་ཀོཌི་མི་མང་ལུ་གསལ་སྟོན་འབད།

:::

## 5. རྒྱུ་དངོས་གཉིས་བརྗེ་སོར་འབད། {#_5-exchange-two-assets}

Alice དང་ Bob གིས་ རྒྱུ་དངོས་གཉིས་ཆ་ར་འཆང་མི་མི་གསུམ་པ་ཅིག་མེད་པར་ཉོ་ཚོང་འབད་དགོ་མནོཝ་ཨིན། གན་རྒྱ་འདི་ནང་ `accept` གིས་སྤོ་སོར་གཉིས་ཆ་ར་ཚོང་འབྲེལ་གཅིག་ནང་འབདཝ་ཨིན། གཉིས་ལས་གཅིག་འཐུས་ཤོར་བྱུང་པ་ཅིན་ གཅིག་ཡང་མི་འགྲུབ:

<<< @/public/examples/contracts/exchange.ko{kotodama}

དང་པ་ར་ བདག་སྐྱོང་པ་གིས་རྒྱུ་དངོས་གཉིས་པ་ཨིན་མི་ ཚོགས་པའི་སྐུགས་ཚུ་བཟོ་སྟེ་ དེའི་ནང་ལས་ 10 Alice ལུ་སྤྲོདཔ་ཨིན:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

གན་རྒྱ་འདི་ `exchange.ko` སྦེ་ཉར་བཞག་ཞིནམ་ལས་བཀྲམ་སྤེལ་འབད། དེ་ལུ་ `hajimari` ལས་འགན་མེདཔ་ལས་ དེ་འཕྲོ་ལས་ལག་ལེན་འཐབ་ཚུགས། Alice གིས་སྐུགས་ 3 འདི་ 6 XOR ལུ་བཙོངམ་ཨིན། ཕྱོགས་རེ་རེ་གིས་ རང་གིས་བྱིན་མི་རྒྱུ་དངོས་རྐྱངམ་ཅིག་སྤོ་ནིའི་གནང་བ་ གན་རྒྱ་ལུ་སྤྲོདཔ་ཨིན:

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

ད་ Bob ལུ་སྐུགས་ 3 དང་ Alice ལུ་ 7 ཡོད:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

ཉེན་སྲུང་འདི་བལྟ་ནི་ལུ་ Alice གིས་རང་ལུ་ཡོད་མི་ལས་ལྷག་པའི་སྐུགས་བཙོང་ནིའི་གྲོས་འཆར་བཀོད་བཅུག། ཡོངས་འབྲེལ་གྱིས་ Bob གི་ `accept` ངོས་ལེན་མི་འབད། ཁོ་གི་ 6 XOR ཁོ་ལུ་ལུསཔ་ཨིནམ་དང་ ཁོ་གིས་འཐུས་རྐྱངམ་ཅིག་སྤྲོདཔ་ཨིན། གཙུག་སྡེ་ཕན་ཚུན་གྱི་ཉོ་ཚོང་ལུ་ [རྩིས་སྤྲོད་ཀྱི་བཀོད་རྒྱ་ཚུ](/dz/blockchain/payments.md#settle-trades) ལག་ལེན་འཐབ། དེ་ཚུ་ལུ་གན་རྒྱ་མི་དགོ།

## 6. རང་སོའི་འཛུལ་སྤྱོད་ལམ་ལུགས་ཁ་སྐོང་རྐྱབ། {#_6-add-your-own-access-rule}

ཚོགས་པ་ལུ་རང་སོའི་ལམ་ལུགས་ཅིག་དགོ། དེ་ཡང་ འཐུས་མི་རྐྱངམ་ཅིག་འཛུལ་ཆོག། འདི་གི་དོན་ལུ་ཡོངས་འབྲེལ་བསྒྱུར་མི་དགོ། རང་གི་གནང་བ་ཡོད་མི་གན་རྒྱ་ཅིག་གིས་ལངམ་ཨིན:

<<< @/public/examples/contracts/club.ko{kotodama}

[གན་རྒྱ་ཅིག་ལུ་འཛུལ་སྤྱོད་འཛིན་སྐྱོང་འབད་བཅུག་ནི](/dz/blockchain/executor.md#let-a-contract-manage-access) ནང་ གན་རྒྱ་གིས་ `Member` སྤྲོད་ཐངས་བཤད་ཡོད། དེ་དང་མ་འདྲ་བར་ ཡོངས་འབྲེལ་གྱི་ **ཚོང་འབྲེལ་ག་ར་** ལུ་ཕོག་མི་ལམ་ལུགས་ཅིག་གི་དོན་ལུ་ ལག་བསྟར་འབད་མི་གསརཔ་ཅིག་དགོ། [ལག་བསྟར་འབད་མི་ཚབ་བཙུགས་ནི](/dz/blockchain/executor.md#replace-the-executor) ནང་ བརྡ་བཀོད་དང་ཉེན་ཁ་ དེ་ལས་བསྐྱར་ཞིབ་འབད་ཐངས་སྟོན་ཡོད།

## མེ་ཊ་ཌེ་ཊ་ཡང་ན་ལྡེ་མིག {#metadata-or-keys}

ཚོགས་པ་གིས་གནད་སྡུད་རིགས་གསུམ་ ས་གོ་གསུམ་ནང་གསོག་འཇོག་འབདཝ་ཨིན:

| གནད་སྡུད | གསོག་འཇོག་འབད་ས | རྒྱུ་མཚན |
| --- | --- | --- |
| སྒེར་གྱི་ལྡེ་མིག་ཚུ | མི་རེ་རེ་གི་ཐབས་འཕྲུལ་ཡང་ན་ཡིག་སྣོད | ལྡེ་མིག་ཡོད་མི་དེ་གིས་རྩིས་ཐོ་ཚད་འཛིན་འབདཝ་ཨིན། |
| འཐུས་མིའི་ཐོ་ཡིག་དང་ མཇུག་མ་བསྡུ་བར་ཡོད་མི་གྲོས་འཆར་ཚུ | གན་རྒྱ་ཅིག་གི་གནས་སྟངས | གན་རྒྱའི་ལམ་ལུགས་ཚུ་གིས་བསྒྱུར་བཅོས་རེ་རེ་ཉེན་སྲུང་འབད་དགོ། |
| གསལ་སྟོན་མིང་དང་ ཚོགས་པའི་ལམ་ལུགས་ཀྱི་འབྲེལ་ལམ | རྩིས་ཐོ་ཡང་ན་མངའ་ཁོངས་ཅིག་གི་ [མེ་ཊ་ཌེ་ཊ](/dz/blockchain/metadata.md) | དེ་གིས་དངོས་པོ་ཅིག་འགྲེལ་བཤད་རྐྱབ་ཨིནམ་དང་ ལྷག་ཆོག་མི་ག་ར་གིས་མཐོང་ཚུགས། |

## ཡོངས་འབྲེལ་བཀག་ནི {#stop-the-network}

```bash
kagami localnet down
```

རྩིས་དེབ་འདི་ཌིཀསི་གུ་ལུསཔ་ཨིན། `kagami localnet up` གིས་བཀག་ས་ལས་འཕྲོ་མཐུདཔ་ཨིནམ་དང་ `kagami localnet reset local` གིས་རྩིས་དེབ་འདི་ལག་ལེན་ལས་ཕྱིར་བཏོན་འབདཝ་ཨིན།

## འབྲེལ་ཡོད་ཤོག་ལེབ་ཚུ {#related-pages}

- [ལྗིད་ཚད་ཅན་གྱི་མིང་རྟགས་སྣ་མང་](/dz/cookbook/multisig.md)
- [རིག་རྩལ་གན་རྒྱ་བཟོ་སྐྲུན་དང་བཀྲམ་སྤེལ་འབད་ནི](/dz/cookbook/smart-contracts.md)
- [སྐུལ་རྟེན་ཚུ](/dz/blockchain/triggers.md)
- [གནང་བ་དང་འགན་ཁུར](/dz/cookbook/permissions-and-roles.md)
