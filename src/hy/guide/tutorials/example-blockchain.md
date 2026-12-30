---
translation_locale: hy
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ցանցի օրինակ՝ անդամների ակումբ {#example-network-a-members-club}

Այս ձեռնարկում տեղային ցանցում կկառուցեք մեկ փոքր, ամբողջական հավելված։ Ակումբն ունի անդամավճար վճարող անդամներ, գանձարան, որը վերահսկում են երկու հոգի, և իր սեփական կանոնը, թե ով կարող է անդամ դառնալ։

Դուք միասին կօգտագործեք Iroha-ի հետևյալ մասերը՝

| Ինչ է պետք ակումբին | Iroha-ի մասը |
| --- | --- |
| Ինչ-որ մեկը ստեղծում է ակումբը | [Ադմինիստրատորի հաշիվ](#_1-start-the-network) |
| Ոչ ոք չի կարող միայնակ ծախսել գումարը | [Բազմաստորագրային գանձարան](#_3-create-the-treasury) |
| Անդամներն ամեն ամիս վճարում են առանց հիշեցման | [Ժամանակային տրիգերով պայմանագիր](#_4-collect-the-dues) |
| Անդամներն իրար հետ առևտուր են անում՝ առանց միմյանց վստահելու անհրաժեշտության | [Ատոմար փոխանակում](#_5-exchange-two-assets) |
| Ակումբն ունի մուտքի իր սեփական կանոնը | [Պայմանագրի թույլտվություն](#_6-add-your-own-access-rule) |

Այս տեսանյութը երկուսուկես րոպեում ցույց է տալիս 1-ից 5-րդ քայլերը։ Այն ձայն չունի, իսկ տեքստն անգլերեն է՝

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Ձեզ անհրաժեշտ են `iroha`, `iroha3d`, `kagami` և `musubi` երկուական ֆայլերը, ինչպես նաև `jq`։ Տե՛ս [Iroha-ի տեղադրում](/hy/get-started/install-iroha.md)։ Բոլոր հրամանները գործարկեք մեկ տերմինալում և մեկ նոր գրացուցակում։

## 1. Ցանցի գործարկում {#_1-start-the-network}

Kagami-ն ստեղծում է չորս վալիդատոր և հաշիվ, որն արդեն միջոցներ ունի։ Այս հաշիվն ակումբի ադմինիստրատորն է՝

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Եթե դանդաղ համակարգչին ավելի շատ ժամանակ է պետք, օգտագործեք `kagami localnet up --timeout 600`։

::: tip Որտեղ են բանալիները

Մատյանը երբեք չի պարունակում գաղտնի բանալի։ Յուրաքանչյուր բանալի մնում է իր սեփականատիրոջ ֆայլում կամ սարքում, և ցանցը տեսնում է միայն ստորագրությունները։ [Մետատվյալներում](/hy/blockchain/metadata.md) մի գրեք բանալի, գաղտնաբառ կամ անձնական փաստաթուղթ. բոլոր հանգույցները պահում են դրանք, և դուք չեք կարող դրանք հեռացնել պատմությունից։ Տե՛ս [Կրիպտոգրաֆիկ բանալիների պահպանում](/hy/guide/security/storing-cryptographic-keys.md)։

:::

## 2. Մասնակիցների ստեղծում {#_2-create-the-people}

Յուրաքանչյուր մարդու համար ստեղծեք կլիենտի ֆայլ։ Փոխանցումը նրանց միջոցներ է տալիս միջնորդավճարների համար և գրանցում է նրանց հաշիվները՝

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

Alice-ը և Bob-ը անդամներ են։ Carol-ը և Dan-ը հոգ են տանում գանձարանի մասին։

## 3. Գանձարանի ստեղծում {#_3-create-the-treasury}

Գանձարանը [բազմաստորագրային հաշիվ](/hy/cookbook/multisig.md) է։ Այն գաղտնի բանալի չունի։ Գումարը դուրս է գալիս գանձարանից միայն այն դեպքում, երբ երկու պատասխանատուներն էլ համաձայն են՝

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

Աշխատանքը բաժանելու մեկ այլ եղանակ է դերը։ Բոլորը, ովքեր ունեն դերը, կարող են գործել **միայնակ**։ Դերն օգտագործեք ամենօրյա գործերի համար, իսկ բազմաստորագրային հաշիվը՝ այն գործողությունների համար, որոնց անհրաժեշտ է մի քանի մարդ։

## 4. Անդամավճարների հավաքում {#_4-collect-the-dues}

Այս պայմանագիրը պահում է անդամների ցուցակը։ Ժամանակային տրիգերը `collect`-ը կանչում է ամեն րոպե, որպեսզի կարողանաք հետևել դրա աշխատանքին։ Իրական ակումբը կօգտագործեր 30 օր՝

<<< @/public/examples/contracts/dues.ko{kotodama}

Ժամաչափը գործում է միայն բլոկում, իսկ պարապ ցանցը բլոկներ չի ստեղծում։ `native_progress_attempts`-ի շնորհիվ վալիդատորները բլոկ են ստեղծում, երբ գալիս է հավաքման ժամանակը։ Տե՛ս [Ժամանակացույցերը պարապ ցանցում](/hy/blockchain/triggers.md#schedules-on-an-idle-network)։

Iroha 3-ում հաշիվը դոմեն չունի, ուստի «դոմենի բոլոր հաշիվները» հասկացությունը գոյություն չունի։ Փոխարենը պայմանագիրը պահում է իր սեփական ցուցակը։ Սա նաև ավելի անվտանգ է. մարդն անդամ է դառնում միայն իր սեփական ստորագրությամբ։

Պայմանագիրը պահեք `dues.ko` անունով։ [Musubi](/hy/guide/tutorials/musubi.md)-ն կառուցում և տեղակայում է այն, ինչպես նաև կանչեր է ուղարկում դրան։ Պայմանագրի անունը պատկանում է դոմենի, ուստի ադմինիստրատորը նախ դոմեն է վարձակալում։ Այս երկու ֆունկցիան հետագայում կկրճատեն մուտքագրումը՝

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

Յուրաքանչյուր կանչ նախ պահուստավորում է իր գազի ամբողջ սահմանաչափի միջնորդավճարը, այստեղ՝ մոտ 75 XOR։ Այնուհետև այն վճարում է միայն օգտագործած գազի համար, ինչը 1 XOR-ից պակաս է։

Տեղակայեք պայմանագիրը և սահմանեք դրա սկզբնական վիճակը՝

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new`-ն իր սեփական օրինակի համար ստեղծում է նաև թեստ։ Նախքան `musubi test`-ի գործարկումը փոխարինեք այդ թեստը։

Պայմանագիրը գործում է իր սեփական հաշվով։ Դրան անհրաժեշտ է երկու իրավունք, և յուրաքանչյուրը տալիս է նա, ում պատկանում է համապատասխան օբյեկտը՝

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

Այստեղ բոլորն օգտվում են մեկ տերմինալից։ Իրական ակումբում յուրաքանչյուր անդամ ունի փաթեթի իր սեփական պատճենը և միայն իր կլիենտի ֆայլը։

Սպասեք մեկ րոպեից ավելի և կարդացեք արդյունքը՝

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status`-ը ցույց է տալիս երկու անդամ և հավաքումների թիվը, որը ներառում է նաև մինչև առաջին անդամի միանալը կատարվածները։ Երկու անդամի դեպքում գանձարանն ամեն անգամ աճում է 10 XOR-ով։ Դադարեցնել ցանկացող անդամը կանչում է `leave`-ը և հետ է կանչում թույլտվությունը։

::: warning Թույլտվություն առանց սահմանաչափի

`CanTransferAsset`-ն առավելագույն գումար չունի։ Անդամները վստահում են պայմանագրի կոդին, իսկ դրա սեփականատերը կարող է փոխարինել այդ կոդը։ Այսպիսի պայմանագրի սեփականությունը փոխանցեք բազմաստորագրային հաշվի և հրապարակեք ելակետային կոդը։

:::

## 5. Երկու ակտիվի փոխանակում {#_5-exchange-two-assets}

Alice-ը և Bob-ը ցանկանում են առևտուր անել առանց երրորդ անձի, որը կպահեր երկու ակտիվն էլ։ Այս պայմանագրում `accept`-ը երկու փոխանցումներն էլ կատարում է մեկ գործարքում։ Եթե դրանցից մեկը ձախողվում է, չի կատարվում ոչ մեկը՝

<<< @/public/examples/contracts/exchange.ko{kotodama}

Նախ ադմինիստրատորը ստեղծում է երկրորդ ակտիվը՝ ակումբի միավորները, և դրանցից 10-ը տալիս է Alice-ին՝

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Պայմանագիրը պահեք `exchange.ko` անունով և տեղակայեք այն։ Այն `hajimari` ֆունկցիա չունի, ուստի կարող եք անմիջապես օգտագործել։ Alice-ը 3 միավորը վաճառում է 6 XOR-ով։ Յուրաքանչյուր կողմ պայմանագրին թույլ է տալիս տեղափոխել միայն այն ակտիվը, որն ինքն է տալիս՝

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

Այժմ Bob-ն ունի 3 միավոր, իսկ Alice-ը՝ 7՝

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Պաշտպանությունը տեսնելու համար Alice-ի անունից առաջարկեք ավելի շատ միավոր, քան նա ունի։ Ցանցը մերժում է Bob-ի `accept`-ը։ Նա պահպանում է իր 6 XOR-ը և վճարում է միայն միջնորդավճարը։ Հաստատությունների միջև առևտրային գործարքների համար օգտագործեք [վերջնահաշվարկի հրահանգները](/hy/blockchain/payments.md#settle-trades)։ Դրանց պայմանագիր պետք չէ։

## 6. Մուտքի սեփական կանոնի ավելացում {#_6-add-your-own-access-rule}

Ակումբն ուզում է իր սեփական կանոնը. միայն անդամները կարող են մտնել։ Դրա համար ցանցը փոխել պետք չէ։ Բավական է պայմանագիր, որն ունի իր սեփական թույլտվությունը՝

<<< @/public/examples/contracts/club.ko{kotodama}

[Հասանելիության կառավարում պայմանագրի միջոցով](/hy/blockchain/executor.md#let-a-contract-manage-access) բաժինը բացատրում է, թե ինչպես է պայմանագիրը տրամադրում `Member`։ Իսկ ցանցի **բոլոր** գործարքների համար գործող կանոնին անհրաժեշտ է նոր կատարիչ։ [Կատարիչի փոխարինում](/hy/blockchain/executor.md#replace-the-executor) բաժինը ցույց է տալիս հրամանը, ռիսկերը և փոփոխության ուսումնասիրումը։

## Մետատվյալներ թե բանալիներ {#metadata-or-keys}

Ակումբը երեք տեսակի տվյալներ պահում է երեք տեղում՝

| Տվյալներ | Տեղ | Պատճառ |
| --- | --- | --- |
| Գաղտնի բանալիներ | Յուրաքանչյուր մարդու սարքը կամ ֆայլը | Ով ունի բանալին, նա է վերահսկում հաշիվը |
| Անդամների ցուցակը, բաց առաջարկները | Պայմանագրի վիճակը | Պայմանագրի կանոնները պետք է պաշտպանեն յուրաքանչյուր փոփոխություն |
| Ցուցադրվող անուն, ակումբի կանոնների հղում | Հաշվի կամ դոմենի [մետատվյալները](/hy/blockchain/metadata.md) | Նկարագրում է օբյեկտը, և այն կարող են տեսնել ընթերցման իրավունք ունեցող բոլորը |

## Ցանցի կանգնեցում {#stop-the-network}

```bash
kagami localnet down
```

Մատյանը մնում է սկավառակի վրա։ `kagami localnet up`-ը շարունակում է այնտեղից, որտեղ կանգ եք առել, իսկ `kagami localnet reset local`-ը այս մատյանը հանում է գործածությունից։

## Հարակից էջեր {#related-pages}

- [Կշռված բազմաստորագրային հաշիվ](/hy/cookbook/multisig.md)
- [Խելացի պայմանագրի կառուցում և տեղակայում](/hy/cookbook/smart-contracts.md)
- [Տրիգերներ](/hy/blockchain/triggers.md)
- [Թույլտվություններ և դերեր](/hy/cookbook/permissions-and-roles.md)
