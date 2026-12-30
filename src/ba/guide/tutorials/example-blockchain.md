---
translation_locale: ba
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Селтәр миҫалы: ағзалар клубы {#example-network-a-members-club}

Был ҡулланмала һеҙ локаль селтәрҙә бер бәләкәй, әммә тулы ҡушымта төҙөйһөгөҙ. Клубтың ағзалыҡ взносы түләгән ағзалары, ике кеше идара иткән ҡаҙнаһы һәм кем ағза була алыуы тураһында үҙ ҡағиҙәһе бар.

Һеҙ Iroha-ның түбәндәге өлөштәрен бергә ҡулланырһығыҙ:

| Клубҡа нимә кәрәк | Iroha-ның өлөшө |
| --- | --- |
| Клубты кемдер ойоштора | [Администратор аккаунты](#_1-start-the-network) |
| Аҡсаны бер кем дә яңғыҙы тотона алмай | [Күп ҡултамғалы ҡаҙна](#_3-create-the-treasury) |
| Ағзалар иҫкә төшөрөүһеҙ ай һайын түләй | [Ваҡыт триггеры булған контракт](#_4-collect-the-dues) |
| Ағзалар бер-береһенә ышанмаһа ла, алмашыу яһай ала | [Атомар алмашыу](#_5-exchange-two-assets) |
| Клубтың инеү тураһында үҙ ҡағиҙәһе бар | [Контракт рөхсәте](#_6-add-your-own-access-rule) |

Был видео 1–5-се аҙымдарҙы ике минут ярымда күрһәтә. Уның тауышы юҡ, ә тексы инглиз телендә:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Һеҙгә `iroha`, `iroha3d`, `kagami` һәм `musubi` башҡарылма файлдары һәм `jq` кәрәк. [Iroha-ны урынлаштырыу](/ba/get-started/install-iroha.md) бүлеген ҡарағыҙ. Бөтә командаларҙы бер терминалда һәм бер яңы каталогта башҡарығыҙ.

## 1. Селтәрҙе эшләтеп ебәреү {#_1-start-the-network}

Kagami дүрт валидаторҙы һәм балансында аҡса булған аккаунтты булдыра. Был аккаунт — клубтың администраторы:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Яй компьютерға күберәк ваҡыт кәрәк булһа, `kagami localnet up --timeout 600` командаһын ҡулланығыҙ.

::: tip Асҡыстар ҡайҙа һаҡлана

Реестрҙа йәшерен асҡыс бер ҡасан да булмай. Һәр асҡыс хужаһының файлында йәки ҡорамалында ҡала, ә селтәр ҡултамғаларҙы ғына күрә. [Метамәғлүмәттәргә](/ba/blockchain/metadata.md) асҡыс, пароль йәки шәхси документ индермәгеҙ: уларҙы һәр төйөн һаҡлай, һәм уларҙы тарихтан юйып булмай. [Криптографик асҡыстарҙы һаҡлау](/ba/guide/security/storing-cryptographic-keys.md) бүлеген ҡарағыҙ.

:::

## 2. Кешеләрҙең аккаунттарын булдырыу {#_2-create-the-people}

Һәр кеше өсөн клиент файлын булдырығыҙ. Күсереү уларға комиссиялар өсөн аҡса бирә һәм аккаунттарын теркәй:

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

Alice һәм Bob — клуб ағзалары. Carol һәм Dan ҡаҙна өсөн яуап бирә.

## 3. Ҡаҙнаны булдырыу {#_3-create-the-treasury}

Ҡаҙна — [күп ҡултамғалы аккаунт](/ba/cookbook/multisig.md). Уның йәшерен асҡысы юҡ. Аҡса унан ике һаҡлаусы ла риза булғанда ғына сыға:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

Роль — эште бүлешеүҙең башҡа юлы. Ролгә эйә булыусыларҙың һәр береһе **яңғыҙы** эш итә ала. Ролде көндәлек эштәр өсөн, ә күп ҡултамғалы аккаунтты бер нисә кеше кәрәк булған ғәмәлдәр өсөн ҡулланығыҙ.

## 4. Ағзалыҡ взностарын йыйыу {#_4-collect-the-dues}

Был контракт ағзалар исемлеген алып бара. Уның эшләүен күрә алыуығыҙ өсөн ваҡыт триггеры `collect` функцияһын минут һайын саҡыра. Ысын клуб 30 көндө ҡулланыр ине:

<<< @/public/examples/contracts/dues.ko{kotodama}

Таймер блокта ғына эшләй, ә эш булмаған селтәр блоктар булдырмай. `native_progress_attempts` ярҙамында взнос йыйыу ваҡыты еткәндә валидаторҙар блок булдыра. [Эш булмаған селтәрҙә теҙмә буйынса башҡарыу](/ba/blockchain/triggers.md#schedules-on-an-idle-network) бүлеген ҡарағыҙ.

Iroha 3-тә аккаунттың домены булмай, шуға күрә «домендың бөтә аккаунттары» тигән төшөнсә юҡ. Уның урынына контракт үҙ исемлеген алып бара. Был хәүефһеҙерәк тә: кеше үҙ ҡултамғаһы менән генә ағза була.

Контрактты `dues.ko` исеме менән һаҡлағыҙ. [Musubi](/ba/guide/tutorials/musubi.md) уны төҙөй, йәйелдерә һәм уға саҡырыуҙар ебәрә. Контракт исеме доменға ҡарай, шуға күрә администратор тәүҙә доменды ҡуртымға ала. Түбәндәге ике функция һуңынан командаларҙы ҡыҫҡараҡ яҙырға ярҙам итә:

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

Һәр саҡырыу тәүҙә үҙенең бөтә газ лимиты өсөн комиссияны резервлай, был миҫалда ул яҡынса 75 XOR. Шунан ул тотонолған газ өсөн генә түләй, ә был 1 XOR күләменән кәмерәк.

Контрактты йәйелдерегеҙ һәм уның башланғыс торошон билдәләгеҙ:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` үҙ миҫалы өсөн тест та булдыра. `musubi test` командаһын башҡарыр алдынан был тесты алмаштырығыҙ.

Контракт үҙ аккаунты исеменән эш итә. Уға ике хоҡуҡ кәрәк, һәм уларҙың һәр береһен тейешле объекттың хужаһы бирә:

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

Бында бөтә кешеләр бер терминалды ҡуллана. Ысын клубта һәр ағзала пакеттың үҙ күсермәһе һәм тик үҙенең клиент файлы ғына була.

Бер минуттан күберәк көтөгөҙ һәм һөҙөмтәне уҡығыҙ:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` ике ағзаны һәм йыйыуҙар һанын күрһәтә. Был һанға тәүге ағза ҡушылғанға тиклемге йыйыуҙар ҙа инә. Ике ағза булғанда ҡаҙнаға һәр юлы 10 XOR өҫтәлә. Түләүҙе туҡтатырға теләгән ағза `leave` функцияһын саҡыра һәм рөхсәтте кире ала.

::: warning Суммаһы сикләнмәгән рөхсәт

`CanTransferAsset` рөхсәтендә иң ҙур сумма билдәләнмәй. Ағзалар контракт кодына ышана, ә контракт хужаһы был кодты алмаштыра ала. Бындай контрактҡа хужа булыуҙы күп ҡултамғалы аккаунтҡа тапшырығыҙ һәм сығанаҡ кодын баҫтырып сығарығыҙ.

:::

## 5. Ике активты алмашыу {#_5-exchange-two-assets}

Alice һәм Bob ике активты ла үҙендә тотҡан өсөнсө кешеһеҙ алмашыу яһарға теләй. Был контрактта `accept` ике күсереүҙе лә бер транзакцияла башҡара. Береһе уңышһыҙ булһа, икеһе лә башҡарылмай:

<<< @/public/examples/contracts/exchange.ko{kotodama}

Тәүҙә администратор икенсе активты, йәғни клуб мәрәйҙәрен булдыра һәм Alice аккаунтына 10 мәрәй бирә:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Контрактты `exchange.ko` исеме менән һаҡлағыҙ һәм йәйелдерегеҙ. Унда `hajimari` функцияһы юҡ, шуға күрә уны шунда уҡ ҡулланырға мөмкин. Alice 3 мәрәйҙе 6 XOR хаҡына һата. Һәр яҡ контрактҡа үҙе биргән активты ғына күсерергә рөхсәт итә:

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

Хәҙер Bob аккаунтында 3 мәрәй, ә Alice аккаунтында 7 мәрәй бар:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Һаҡлауҙы күреү өсөн Alice үҙендә булғандан күберәк мәрәй тәҡдим итһен. Селтәр Bob ебәргән `accept` саҡырыуын кире ҡаға. Уның 6 XOR аҡсаһы үҙендә ҡала, һәм ул комиссияны ғына түләй. Ойошмалар араһындағы алыш-бирештәр өсөн [алыш-бирештәр буйынса иҫәпләшеү инструкцияларын](/ba/blockchain/payments.md#settle-trades) ҡулланығыҙ. Улар өсөн контракт кәрәкмәй.

## 6. Инеү тураһында үҙ ҡағиҙәгеҙҙе өҫтәү {#_6-add-your-own-access-rule}

Клубҡа үҙ ҡағиҙәһе кәрәк: ағзалар ғына инә ала. Бының өсөн селтәрҙе үҙгәртергә кәрәкмәй. Үҙ рөхсәте булған контракт етә:

<<< @/public/examples/contracts/club.ko{kotodama}

Контракттың `Member` рөхсәтен нисек биреүе [Инеү хоҡуҡтары менән контракт аша идара итеү](/ba/blockchain/executor.md#let-a-contract-manage-access) бүлегендә аңлатыла. Ә селтәрҙең **һәр** транзакцияһына ҡағылған ҡағиҙә өсөн яңы башҡарыусы кәрәк. Команда, хәүефтәр һәм тикшереү тәртибе [Башҡарыусыны алмаштырыу](/ba/blockchain/executor.md#replace-the-executor) бүлегендә күрһәтелгән.

## Метамәғлүмәттәр йәки асҡыстар {#metadata-or-keys}

Клуб мәғлүмәттәрҙең өс төрөн өс урында һаҡлай:

| Мәғлүмәттәр | Урыны | Сәбәбе |
| --- | --- | --- |
| Йәшерен асҡыстар | Һәр кешенең ҡорамалы йәки файлы | Асҡыс кемдә булһа, аккаунт менән шул идара итә |
| Ағзалар исемлеге, асыҡ тәҡдимдәр | Контракт торошо | Һәр үҙгәреште контракт ҡағиҙәләре яҡларға тейеш |
| Күрһәтелә торған исем, клуб ҡағиҙәләренә һылтанма | Аккаунттың йәки домендың [метамәғлүмәттәре](/ba/blockchain/metadata.md) | Улар объектты тасуирлай, һәм уҡыу хоҡуғы булған һәр кем уларҙы күрә ала |

## Селтәрҙе туҡтатыу {#stop-the-network}

```bash
kagami localnet down
```

Реестр дискта ҡала. `kagami localnet up` эште туҡтаған урындан дауам итә, ә `kagami localnet reset local` был реестрҙы ҡулланыуҙан сығара.

## Бәйле биттәр {#related-pages}

- [Ауырлыҡтар нигеҙендәге күп ҡултамға](/ba/cookbook/multisig.md)
- [Смарт-контракт төҙөү һәм йәйелдереү](/ba/cookbook/smart-contracts.md)
- [Триггерҙар](/ba/blockchain/triggers.md)
- [Рөхсәттәр һәм ролдәр](/ba/cookbook/permissions-and-roles.md)
