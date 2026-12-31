---
translation_locale: am
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# የምሳሌ አውታረ መረብ፦ የአባላት ክለብ {#example-network-a-members-club}

ይህ ትምህርት በአካባቢ አውታረ መረብ ላይ ትንሽ ግን የተሟላ መተግበሪያ ይገነባል። አንድ ክለብ የአባልነት መዋጮ የሚከፍሉ አባላት፣ ሁለት ሰዎች የሚቆጣጠሩት የጋራ ካዝናና ማን አባል መሆን እንደሚችል የሚወስን የራሱ ደንብ አለው።

እነዚህን የIroha ክፍሎች አንድ ላይ ይጠቀማሉ፦

| የክለቡ ፍላጎት | የIroha ክፍል |
| --- | --- |
| አንድ ሰው ክለቡን ያቋቁማል | [የአስተዳዳሪ መለያ](#_1-start-the-network) |
| ማንም ሰው ብቻውን ገንዘቡን ማውጣት አይችልም | [ባለብዙ ፊርማ ካዝና](#_3-create-the-treasury) |
| አባላት ያለ ማስታወሻ በየወሩ ይከፍላሉ | [የጊዜ ቀስቅሴ ያለው ውል](#_4-collect-the-dues) |
| አባላት አንዱ ሌላውን ማመን ሳያስፈልገው እርስ በርስ ይገበያያሉ | [የማይነጣጠል ልውውጥ](#_5-exchange-two-assets) |
| ክለቡ የራሱ የመዳረሻ ደንብ አለው | [የውል ፈቃድ](#_6-add-your-own-access-rule) |

ይህ ቪዲዮ ከደረጃ 1 እስከ 5 ያሉትን በሁለት ደቂቃ ተኩል ያሳያል። ድምፅ የለውም፣ ጽሑፉም በእንግሊዝኛ ነው፦

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

የ`iroha`፣ `iroha3d`፣ `kagami` እና `musubi` ሁለትዮሽ ፋይሎች እንዲሁም `jq` ያስፈልጉዎታል። [Irohaን መጫን](/am/get-started/install-iroha.md) ይመልከቱ። ሁሉንም ትእዛዞች በአንድ ተርሚናልና በአንድ አዲስ ማውጫ ውስጥ ያስኪዱ።

## 1. አውታረ መረቡን ያስነሱ {#_1-start-the-network}

Kagami አራት አረጋጋጮችንና አስቀድሞ ገንዘብ ያለው መለያ ይፈጥራል። ይህ መለያ የክለቡ አስተዳዳሪ ነው፦

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

ኮምፒውተሩ ዘገምተኛ ሆኖ ተጨማሪ ጊዜ ካስፈለገው `kagami localnet up --timeout 600` ይጠቀሙ።

::: tip ቁልፎቹ የሚገኙበት ቦታ

መዝገቡ የግል ቁልፍ ፈጽሞ አይይዝም። እያንዳንዱ ቁልፍ በባለቤቱ ፋይል ወይም መሣሪያ ውስጥ ይቆያል፣ አውታረ መረቡ የሚያየው ፊርማዎችን ብቻ ነው። ቁልፍ፣ የይለፍ ቃል ወይም የግል ሰነድ ወደ [ሜታዳታ](/am/blockchain/metadata.md) አያስገቡ። እያንዳንዱ ኖድ ያከማቸዋል፣ ከታሪኩም ሊያስወግዱት አይችሉም። [የምስጠራ ቁልፎችን ማስቀመጥ](/am/guide/security/storing-cryptographic-keys.md) ይመልከቱ።

:::

## 2. ተሳታፊዎቹን ይፍጠሩ {#_2-create-the-people}

ለእያንዳንዱ ሰው የደንበኛ ውቅር ፋይል ይፍጠሩ። ዝውውሩ ለአገልግሎት ክፍያዎች የሚሆን ገንዘብ ይሰጣቸዋል፣ መለያዎቻቸውንም ይመዘግባል፦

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

Alice እና Bob አባላት ናቸው። Carol እና Dan ካዝናውን ይጠብቃሉ።

## 3. ካዝናውን ይፍጠሩ {#_3-create-the-treasury}

ካዝናው [ባለብዙ ፊርማ መለያ](/am/cookbook/multisig.md) ነው። የግል ቁልፍ የለውም። ገንዘብ ከእሱ የሚወጣው ሁለቱም ባለአደራዎች ሲስማሙ ብቻ ነው፦

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

ሚና ሥራን ለመከፋፈል ሌላ መንገድ ነው። ሚናው ያለው እያንዳንዱ ሰው **ብቻውን** መሥራት ይችላል። ለዕለት ተዕለት ሥራዎች ሚና ይጠቀሙ፣ በርካታ ሰዎች ለሚያስፈልጓቸው ድርጊቶች ደግሞ ባለብዙ ፊርማ መለያ ይጠቀሙ።

## 4. የአባልነት መዋጮውን ይሰብስቡ {#_4-collect-the-dues}

ይህ ውል የአባላቱን ዝርዝር ይይዛል። ሲሠራ ማየት እንዲችሉ የጊዜ ቀስቅሴ `collect`ን በየደቂቃው ይጠራል። እውነተኛ ክለብ ቢሆን 30 ቀን ይጠቀም ነበር፦

<<< @/public/examples/contracts/dues.ko{kotodama}

የጊዜ ቀስቅሴ የሚሠራው በብሎክ ውስጥ ብቻ ነው፣ ሥራ የሌለው አውታረ መረብ ደግሞ ብሎኮችን አያመነጭም። `native_progress_attempts` ሲዋቀር መዋጮ የመሰብሰቢያው ጊዜ ሲደርስ አረጋጋጮቹ ብሎክ ያመነጫሉ። [ሥራ በሌለው አውታረ መረብ ላይ የጊዜ ሰሌዳ አፈጻጸም](/am/blockchain/triggers.md#schedules-on-an-idle-network) ይመልከቱ።

በIroha 3 መለያ ጎራ ስለሌለው «የአንድ ጎራ ሁሉም መለያዎች» የሚባል ነገር የለም። በዚህ ፋንታ ውሉ የራሱን ዝርዝር ይይዛል። ይህ ይበልጥ ደህንነቱ የተጠበቀም ነው፦ አንድ ሰው አባል የሚሆነው በራሱ ፊርማ ብቻ ነው።

ውሉን በ`dues.ko` ስም ያስቀምጡ። [Musubi](/am/guide/tutorials/musubi.md) ውሉን ይገነባል፣ ያሰማራል፣ ጥሪዎችንም ይልክለታል። የአንድ ውል ስም በአንድ ጎራ ሥር ስለሚገኝ አስተዳዳሪው በመጀመሪያ ጎራ ይከራያል። ሁለቱ ተግባራት በኋላ የሚጻፈውን ያሳጥራሉ፦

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

እያንዳንዱ ጥሪ በመጀመሪያ ለሙሉ የጋዝ ገደቡ የሚሆነውን የአገልግሎት ክፍያ ይይዛል። እዚህ 75 XOR ያህል ነው። ከዚያ የሚከፍለው ለተጠቀመበት ጋዝ ብቻ ነው፣ ይህም ከ1 XOR ያነሰ ነው።

ውሉን ያሰማሩና የመጀመሪያ ሁኔታውን ያስገቡ፦

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` ለራሱ ምሳሌ የሚሆን ሙከራም ይፈጥራል። `musubi test` ከማስኬድዎ በፊት ያንን ሙከራ ይተኩ።

ውሉ እንደ ራሱ መለያ ይሠራል። ሁለት ሥልጣኖች ያስፈልጉታል፣ እያንዳንዳቸውንም የሚሰጠው የሚመለከተው ነገር ባለቤት ነው፦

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

እዚህ ሁሉም ሰዎች አንድ ተርሚናል ይጋራሉ። በእውነተኛ ክለብ ውስጥ እያንዳንዱ አባል የራሱ የጥቅሉ ቅጂ ይኖረዋል፣ የሚይዘውም የራሱን የደንበኛ ውቅር ፋይል ብቻ ነው።

ከአንድ ደቂቃ በላይ ይጠብቁና ውጤቱን ያንብቡ፦

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` ሁለት አባላትንና መዋጮ የተሰበሰበባቸውን ጊዜያት ብዛት ያሳያል። ይህ ብዛት የመጀመሪያው አባል ከመግባቱ በፊት የነበሩትንም ያካትታል። ሁለት አባላት ሲኖሩ ካዝናው በእያንዳንዱ ጊዜ በ10 XOR ያድጋል። ማቆም የሚፈልግ አባል `leave`ን ይጠራል፣ ፈቃዱንም ይሽራል።

::: warning ገደብ የሌለው ፈቃድ

`CanTransferAsset` ከፍተኛ የገንዘብ መጠን ገደብ የለውም። አባላቱ የውሉን ኮድ ያምናሉ፣ የውሉ ባለቤት ደግሞ ያንን ኮድ ሊተካ ይችላል። የእንዲህ ያለ ውል ባለቤትነትን ለባለብዙ ፊርማ መለያ ይስጡ፣ ምንጭ ኮዱንም ይፋ ያድርጉ።

:::

## 5. ሁለት ንብረቶችን ይለዋወጡ {#_5-exchange-two-assets}

Alice እና Bob ሁለቱንም ንብረቶች የሚይዝ ሦስተኛ ሰው ሳይኖር መገበያየት ይፈልጋሉ። በዚህ ውል ውስጥ `accept` ሁለቱንም ዝውውሮች በአንድ ግብይት ይፈጽማል። አንዱ ካልተሳካ ሁለቱም አይፈጸሙም፦

<<< @/public/examples/contracts/exchange.ko{kotodama}

በመጀመሪያ አስተዳዳሪው ሁለተኛ ንብረት ማለትም የክለቡን ነጥቦች ይፈጥራል፣ ከእነሱም 10 ለAlice ይሰጣል፦

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

ውሉን በ`exchange.ko` ስም ያስቀምጡና ያሰማሩት። የ`hajimari` ተግባር ስለሌለው ወዲያውኑ ሊጠቀሙበት ይችላሉ። Alice 3 ነጥቦችን በ6 XOR ትሸጣለች። እያንዳንዱ ወገን ውሉ እንዲያንቀሳቅስ የሚፈቅድለት ራሱ የሚሰጠውን ንብረት ብቻ ነው፦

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

አሁን Bob 3 ነጥቦች አሉት፣ Alice ደግሞ 7 አላት፦

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

ጥበቃውን ለማየት Alice ካላት በላይ ነጥቦችን ለሽያጭ እንድታቀርብ ያድርጉ። አውታረ መረቡ የBobን `accept` ውድቅ ያደርጋል። የእሱ 6 XOR ከእሱ ጋር ይቆያል፣ የሚከፍለውም ክፍያውን ብቻ ነው። በተቋማት መካከል ለሚደረጉ የንብረት ልውውጦች [የሒሳብ ማወራረጃ ትእዛዞችን](/am/blockchain/payments.md#settle-trades) ይጠቀሙ። ለእነሱ ውል አያስፈልግም።

## 6. የራስዎን የመዳረሻ ደንብ ይጨምሩ {#_6-add-your-own-access-rule}

ክለቡ የራሱን ደንብ ይፈልጋል፦ መግባት የሚችሉት አባላት ብቻ ናቸው። ለዚህ አውታረ መረቡን መቀየር አያስፈልግዎትም። የራሱ ፈቃድ ያለው ውል በቂ ነው፦

<<< @/public/examples/contracts/club.ko{kotodama}

[ውል መዳረሻን እንዲያስተዳድር ማድረግ](/am/blockchain/executor.md#let-a-contract-manage-access) ውሉ `Member`ን እንዴት እንደሚሰጥ ያብራራል። በአንጻሩ በአውታረ መረቡ **እያንዳንዱ** ግብይት ላይ የሚሠራ ደንብ አዲስ አስፈጻሚ ያስፈልገዋል። [አስፈጻሚውን መተካት](/am/blockchain/executor.md#replace-the-executor) ትእዛዙን፣ አደጋዎቹንና ግምገማውን ያሳያል።

## ሜታዳታ ወይስ ቁልፎች {#metadata-or-keys}

ክለቡ ሦስት ዓይነት ውሂብ በሦስት ቦታዎች ያስቀምጣል፦

| ውሂብ | ቦታ | ምክንያት |
| --- | --- | --- |
| የግል ቁልፎች | የእያንዳንዱ ሰው መሣሪያ ወይም ፋይል | ቁልፉ ያለው ሰው መለያውን ይቆጣጠራል |
| የአባላት ዝርዝር፣ ክፍት የሽያጭ አቅርቦቶች | የውል ሁኔታ | የውሉ ደንቦች እያንዳንዱን ለውጥ መጠበቅ አለባቸው |
| የማሳያ ስም፣ ወደ ክለቡ ደንቦች የሚወስድ አገናኝ | የመለያ ወይም የጎራ [ሜታዳታ](/am/blockchain/metadata.md) | አንድን አካል ይገልጻል፣ የማንበብ መዳረሻ ያለው ሁሉ ሊያየው ይችላል |

## አውታረ መረቡን ማቆም {#stop-the-network}

```bash
kagami localnet down
```

መዝገቡ በዲስክ ላይ ይቆያል። `kagami localnet up` ካቆሙበት ይቀጥላል፣ `kagami localnet reset local` ደግሞ ይህን መዝገብ ከአገልግሎት ያወጣል።

## ተዛማጅ ገጾች {#related-pages}

- [ክብደት የተመደበለት ባለብዙ ፊርማ](/am/cookbook/multisig.md)
- [ስማርት ውል መገንባትና ማሰማራት](/am/cookbook/smart-contracts.md)
- [ቀስቅሴዎች](/am/blockchain/triggers.md)
- [ፈቃዶችና ሚናዎች](/am/cookbook/permissions-and-roles.md)
