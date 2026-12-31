---
translation_locale: kk
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Желі мысалы: мүшелер клубы {#example-network-a-members-club}

Бұл нұсқаулықта жергілікті желіде шағын, бірақ толық бір қолданба құрасыз. Клубтың мүшелік жарна төлейтін мүшелері, екі адам басқаратын қазынасы және кім мүше бола алатыны туралы өз ережесі бар.

Iroha жүйесінің мына бөліктерін бірге пайдаланасыз:

| Клубқа не керек | Iroha жүйесінің бөлігі |
| --- | --- |
| Клубты біреу құрады | [Әкімші аккаунты](#_1-start-the-network) |
| Ақшаны ешкім жалғыз өзі жұмсай алмайды | [Көп қолтаңбалы қазына](#_3-create-the-treasury) |
| Мүшелер ай сайын еске салусыз төлейді | [Уақыт триггері бар келісімшарт](#_4-collect-the-dues) |
| Мүшелер бір-біріне сенбесе де, айырбас жасай алады | [Атомарлық айырбас](#_5-exchange-two-assets) |
| Клубтың өз қол жеткізу ережесі бар | [Келісімшарт рұқсаты](#_6-add-your-own-access-rule) |

Бұл бейне 1–5-қадамдарды екі жарым минутта көрсетеді. Оның дыбысы жоқ, ал мәтіні ағылшын тілінде:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Сізге `iroha`, `iroha3d`, `kagami` және `musubi` екілік файлдары мен `jq` қажет. [Iroha орнату](/kk/get-started/install-iroha.md) бетін қараңыз. Барлық пәрменді бір терминалда және бір жаңа каталогта іске қосыңыз.

## 1. Желіні іске қосу {#_1-start-the-network}

Kagami төрт валидаторды және қаражаты бар аккаунтты жасайды. Бұл аккаунт — клубтың әкімшісі:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Баяу компьютерге көбірек уақыт керек болса, `kagami localnet up --timeout 600` пәрменін пайдаланыңыз.

::: tip Кілттер қайда сақталады

Тізілімде жеке кілт ешқашан болмайды. Әр кілт иесінің файлында немесе құрылғысында қалады, ал желі тек қолтаңбаларды көреді. [Метадеректерге](/kk/blockchain/metadata.md) кілтті, құпия сөзді немесе жеке құжатты салмаңыз: оларды әр түйін сақтайды және тарихтан өшіру мүмкін емес. [Криптографиялық кілттерді сақтау](/kk/guide/security/storing-cryptographic-keys.md) бетін қараңыз.

:::

## 2. Адамдардың аккаунттарын жасау {#_2-create-the-people}

Әр адамға клиент файлын жасаңыз. Аударым оларға комиссияларға қаражат береді және аккаунттарын тіркейді:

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

Alice пен Bob — клуб мүшелері. Carol мен Dan қазынаға жауапты.

## 3. Қазынаны жасау {#_3-create-the-treasury}

Қазына — [көп қолтаңбалы аккаунт](/kk/cookbook/multisig.md). Оның жеке кілті жоқ. Ақша одан екі сақтаушы да келіскенде ғана шығады:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

Рөл — жұмысты бөлісудің басқа жолы. Рөлді ұстаушылардың әрқайсысы **жалғыз өзі** әрекет ете алады. Рөлді күнделікті істерге, ал көп қолтаңбалы аккаунтты бірнеше адам қажет әрекеттерге пайдаланыңыз.

## 4. Мүшелік жарналарды жинау {#_4-collect-the-dues}

Бұл келісімшарт мүшелер тізімін жүргізеді. Оның жұмысын көре алуыңыз үшін уақыт триггері `collect` функциясын минут сайын шақырады. Нағыз клуб 30 күнді пайдаланар еді:

<<< @/public/examples/contracts/dues.ko{kotodama}

Таймер тек блокта іске қосылады, ал бос тұрған желі блок жасамайды. `native_progress_attempts` арқасында жарна жинау уақыты келгенде валидаторлар блок жасайды. [Бос тұрған желідегі кестелер](/kk/blockchain/triggers.md#schedules-on-an-idle-network) бөлімін қараңыз.

Iroha 3 жүйесінде аккаунттың домені болмайды, сондықтан «доменнің барлық аккаунты» деген ұғым жоқ. Оның орнына келісімшарт өз тізімін жүргізеді. Бұл әрі қауіпсізірек: адам өз қолтаңбасымен ғана мүше болады.

Келісімшартты `dues.ko` деген атпен сақтаңыз. [Musubi](/kk/guide/tutorials/musubi.md) оны құрастырады, орналастырады және оған шақырулар жібереді. Келісімшарттың аты доменге тиесілі, сондықтан әкімші алдымен доменді жалға алады. Төмендегі екі функция кейін пәрмендерді қысқа теруге көмектеседі:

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

Әр шақыру алдымен өзінің бүкіл газ лимиті үшін комиссияны резервтейді, бұл мысалда ол шамамен 75 XOR. Содан кейін ол тек жұмсалған газ үшін төлейді, ал бұл 1 XOR мөлшерінен аз.

Келісімшартты орналастырып, оның бастапқы күйін орнатыңыз:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` өз мысалына арналған тестті де жасайды. `musubi test` пәрменін іске қоспас бұрын сол тестті ауыстырыңыз.

Келісімшарт өз аккаунтының атынан әрекет етеді. Оған екі құқық қажет және әрқайсысын тиісті нысанның иесі береді:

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

Мұнда барлық адам бір терминалды ортақ пайдаланады. Нағыз клубта әр мүшеде пакеттің өз көшірмесі және тек өзінің клиент файлы болады.

Бір минуттан көбірек күтіп, нәтижені оқыңыз:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` екі мүшені және жинау санын көрсетеді. Бұл санға бірінші мүше қосылғанға дейінгі жинаулар да кіреді. Екі мүше болғанда қазынаға әр жолы 10 XOR қосылады. Төлеуді тоқтатқысы келген мүше `leave` функциясын шақырып, рұқсатты қайтарып алады.

::: warning Сомасы шектелмеген рұқсат

`CanTransferAsset` рұқсатында ең жоғары сома жоқ. Мүшелер келісімшарт кодына сенеді, ал келісімшарт иесі бұл кодты ауыстыра алады. Мұндай келісімшарттың иелігін көп қолтаңбалы аккаунтқа беріп, бастапқы кодын жариялаңыз.

:::

## 5. Екі активті айырбастау {#_5-exchange-two-assets}

Alice пен Bob екі активті де ұстап тұратын үшінші адамсыз айырбас жасағысы келеді. Бұл келісімшартта `accept` екі аударымды да бір транзакцияда орындайды. Біреуі сәтсіз болса, екеуі де орындалмайды:

<<< @/public/examples/contracts/exchange.ko{kotodama}

Алдымен әкімші екінші активті, яғни клуб ұпайларын жасап, Alice аккаунтына 10 ұпай береді:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Келісімшартты `exchange.ko` деген атпен сақтап, орналастырыңыз. Онда `hajimari` функциясы жоқ, сондықтан оны бірден пайдалана аласыз. Alice 3 ұпайды 6 XOR үшін сатады. Әр тарап келісімшартқа тек өзі беретін активті жылжытуға рұқсат етеді:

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

Енді Bob аккаунтында 3 ұпай, ал Alice аккаунтында 7 ұпай бар:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Қорғанысты көру үшін Alice өзінде бар ұпайдан көбірек ұсынсын. Желі Bob жіберген `accept` шақыруын қабылдамайды. Оның 6 XOR қаражаты өзінде қалады, ол тек комиссияны төлейді. Ұйымдар арасындағы мәмілелер үшін [мәмілелер бойынша есеп айырысу нұсқауларын](/kk/blockchain/payments.md#settle-trades) пайдаланыңыз. Оларға келісімшарт қажет емес.

## 6. Өз қол жеткізу ережеңізді қосу {#_6-add-your-own-access-rule}

Клубқа өз ережесі керек: тек мүшелер кіре алады. Бұл үшін желіні өзгерту қажет емес. Өз рұқсаты бар келісімшарт жеткілікті:

<<< @/public/examples/contracts/club.ko{kotodama}

Келісімшарт `Member` рұқсатын қалай беретіні [Қол жеткізуді келісімшарт арқылы басқару](/kk/blockchain/executor.md#let-a-contract-manage-access) бөлімінде түсіндірілген. Ал желінің **әр** транзакциясына қатысты ереже үшін жаңа орындаушы модуль қажет. Пәрмен, тәуекелдер және тексеру тәртібі [Орындаушы модульді ауыстыру](/kk/blockchain/executor.md#replace-the-executor) бөлімінде көрсетілген.

## Метадеректер немесе кілттер {#metadata-or-keys}

Клуб деректердің үш түрін үш жерде сақтайды:

| Деректер | Орны | Себебі |
| --- | --- | --- |
| Жеке кілттер | Әр адамның құрылғысы немесе файлы | Кілт кімде болса, аккаунтты сол басқарады |
| Мүшелер тізімі, ашық ұсыныстар | Келісімшарт күйі | Әр өзгерісті келісімшарт ережелері қорғауы тиіс |
| Көрсетілетін атау, клуб ережелеріне сілтеме | Аккаунттың немесе доменнің [метадеректері](/kk/blockchain/metadata.md) | Олар нысанды сипаттайды және оқу құқығы бар кез келген адам оларды көре алады |

## Желіні тоқтату {#stop-the-network}

```bash
kagami localnet down
```

Тізілім дискіде қалады. `kagami localnet up` тоқтаған жерден жалғастырады, ал `kagami localnet reset local` бұл тізілімді пайдаланудан шығарады.

## Қатысты беттер {#related-pages}

- [Салмақты көп қолтаңба](/kk/cookbook/multisig.md)
- [Смарт-келісімшартты құрастыру және орналастыру](/kk/cookbook/smart-contracts.md)
- [Триггерлер](/kk/blockchain/triggers.md)
- [Рұқсаттар мен рөлдер](/kk/cookbook/permissions-and-roles.md)
