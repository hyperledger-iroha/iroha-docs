---
translation_locale: ru
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Пример сети: членский клуб {#example-network-a-members-club}

В этом руководстве вы создадите в локальной сети одно небольшое, но законченное приложение. У клуба есть члены, которые платят членские взносы, касса, которой распоряжаются два человека, и собственное правило о том, кто может стать членом клуба.

Вы используете вместе следующие части Iroha:

| Что нужно клубу | Часть Iroha |
| --- | --- |
| Кто-то организует клуб | [Аккаунт администратора](#_1-start-the-network) |
| Никто не может потратить деньги в одиночку | [Касса с мультиподписью](#_3-create-the-treasury) |
| Члены клуба платят каждый месяц без напоминаний | [Контракт с триггером по времени](#_4-collect-the-dues) |
| Члены клуба обмениваются активами, даже если не доверяют друг другу | [Атомарный обмен](#_5-exchange-two-assets) |
| У клуба есть собственное правило доступа | [Разрешение контракта](#_6-add-your-own-access-rule) |

Это видео показывает шаги 1–5 за две с половиной минуты. В нём нет звука, а текст на английском языке:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Вам понадобятся бинарные файлы `iroha`, `iroha3d`, `kagami` и `musubi`, а также `jq`. См. [Установка Iroha](/ru/get-started/install-iroha.md). Выполняйте все команды в одном терминале и в одном новом каталоге.

## 1. Запустите сеть {#_1-start-the-network}

Kagami создаёт четыре валидатора и аккаунт, на котором уже есть средства. Этот аккаунт — администратор клуба:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Если медленному компьютеру нужно больше времени, используйте `kagami localnet up --timeout 600`.

::: tip Где находятся ключи

В реестре никогда нет закрытых ключей. Каждый ключ остаётся в файле или на устройстве своего владельца, а сеть видит только подписи. Не помещайте ключи, пароли и личные документы в [метаданные](/ru/blockchain/metadata.md): их хранит каждый узел, и удалить их из истории нельзя. См. [Хранение криптографических ключей](/ru/guide/security/storing-cryptographic-keys.md).

:::

## 2. Создайте аккаунты людей {#_2-create-the-people}

Создайте файл клиента для каждого человека. Перевод даёт людям средства на комиссии и регистрирует их аккаунты:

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

Alice и Bob — члены клуба. Carol и Dan отвечают за кассу.

## 3. Создайте кассу {#_3-create-the-treasury}

Касса — это [аккаунт с мультиподписью](/ru/cookbook/multisig.md). У неё нет закрытого ключа. Деньги уходят из неё, только если согласны оба хранителя:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

Роль — другой способ разделить работу. Каждый держатель роли может действовать **в одиночку**. Используйте роль для повседневных задач, а аккаунт с мультиподписью — для действий, которые требуют участия нескольких человек.

## 4. Собирайте членские взносы {#_4-collect-the-dues}

Этот контракт ведёт список членов клуба. Триггер по времени вызывает `collect` каждую минуту, чтобы вы могли увидеть его работу. В настоящем клубе интервал составлял бы 30 дней:

<<< @/public/examples/contracts/dues.ko{kotodama}

Таймер срабатывает только в блоке, а простаивающая сеть не создаёт блоков. Благодаря `native_progress_attempts` валидаторы создают блок, когда наступает время сбора. См. [Расписания в простаивающей сети](/ru/blockchain/triggers.md#schedules-on-an-idle-network).

В Iroha 3 у аккаунта нет домена, поэтому «всех аккаунтов домена» не существует. Вместо этого контракт ведёт собственный список. Это ещё и безопаснее: человек становится членом клуба только с собственной подписью.

Сохраните контракт как `dues.ko`. [Musubi](/ru/guide/tutorials/musubi.md) собирает его, развёртывает и отправляет ему вызовы. Имя контракта принадлежит домену, поэтому администратор сначала арендует домен. Две функции ниже позже сократят ввод команд:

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

Каждый вызов сначала резервирует комиссию за весь свой лимит газа, здесь это около 75 XOR. Затем он платит только за израсходованный газ, а это меньше 1 XOR.

Разверните контракт и задайте его начальное состояние:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` также создаёт тест для собственного примера. Замените этот тест, прежде чем запускать `musubi test`.

Контракт действует от имени собственного аккаунта. Ему нужны два права, и каждое выдаёт владелец соответствующего объекта:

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

Здесь все люди работают в одном терминале. В настоящем клубе у каждого члена своя копия пакета и только собственный файл клиента.

Подождите больше минуты и прочитайте результат:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` показывает двух членов клуба и число сборов, включая сборы до вступления первого члена. Когда в клубе два члена, касса каждый раз пополняется на 10 XOR. Член клуба, который хочет прекратить платить, вызывает `leave` и отзывает разрешение.

::: warning Разрешение без ограничения суммы

В `CanTransferAsset` нет максимальной суммы. Члены клуба доверяют коду контракта, а владелец контракта может этот код заменить. Передайте владение таким контрактом аккаунту с мультиподписью и опубликуйте исходный код.

:::

## 5. Обменяйте два актива {#_5-exchange-two-assets}

Alice и Bob хотят совершить обмен без третьего лица, у которого находились бы оба актива. В этом контракте `accept` выполняет оба перевода в одной транзакции. Если один из них не удаётся, не выполняется ни один:

<<< @/public/examples/contracts/exchange.ko{kotodama}

Сначала администратор создаёт второй актив, баллы клуба, и выдаёт Alice 10 баллов:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Сохраните контракт как `exchange.ko` и разверните его. В нём нет функции `hajimari`, поэтому им можно пользоваться сразу. Alice продаёт 3 балла за 6 XOR. Каждая сторона разрешает контракту перемещать только тот актив, который эта сторона отдаёт:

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

Теперь у Bob 3 балла, а у Alice — 7:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Чтобы увидеть защиту в действии, пусть Alice предложит больше баллов, чем у неё есть. Сеть отклонит вызов `accept` от Bob. Он сохранит свои 6 XOR и заплатит только комиссию. Для сделок между организациями используйте [инструкции для расчётов по сделкам](/ru/blockchain/payments.md#settle-trades). Контракт для них не нужен.

## 6. Добавьте собственное правило доступа {#_6-add-your-own-access-rule}

Клубу нужно собственное правило: входить могут только его члены. Для этого не нужно менять сеть. Достаточно контракта с собственным разрешением:

<<< @/public/examples/contracts/club.ko{kotodama}

Как контракт выдаёт `Member`, объясняет раздел [Управление доступом через контракт](/ru/blockchain/executor.md#let-a-contract-manage-access). А вот правило для **каждой** транзакции сети требует нового исполнителя. Команда, риски и проверка описаны в разделе [Замена исполнителя](/ru/blockchain/executor.md#replace-the-executor).

## Метаданные или ключи {#metadata-or-keys}

Клуб хранит три вида данных в трёх местах:

| Данные | Место | Причина |
| --- | --- | --- |
| Закрытые ключи | Устройство или файл каждого человека | Аккаунтом управляет тот, у кого есть ключ |
| Список членов клуба, открытые предложения | Состояние контракта | Правила контракта должны защищать каждое изменение |
| Отображаемое имя, ссылка на правила клуба | [Метаданные](/ru/blockchain/metadata.md) аккаунта или домена | Они описывают объект, и их видит каждый, у кого есть доступ на чтение |

## Остановите сеть {#stop-the-network}

```bash
kagami localnet down
```

Реестр остаётся на диске. `kagami localnet up` продолжает с того места, где вы остановились, а `kagami localnet reset local` выводит этот реестр из использования.

## Связанные страницы {#related-pages}

- [Взвешенная мультиподпись](/ru/cookbook/multisig.md)
- [Сборка и развёртывание смарт-контракта](/ru/cookbook/smart-contracts.md)
- [Триггеры](/ru/blockchain/triggers.md)
- [Разрешения и роли](/ru/cookbook/permissions-and-roles.md)
