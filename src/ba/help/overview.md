---
translation_locale: ba
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-6+codex
---

# Проблемаларҙы хәл итеү {#troubleshooting}

Бер үк селтәрҙең URL адресын һәм клиент конфигурацияһын ҡулланығыҙ. `<…>` эсендәге ҡиммәттәрҙе алмаштырығыҙ.

[Минең түләүем килеп еттеме?](/ba/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3-тө эшләтеп ебәреү](/ba/get-started/launch-iroha.md) · [Эш күрһәтмәләре](/ba/guide/best-practices/operations.md#runbooks) · [Ярҙам алыу](./index.md#community)

<DiagnosticGuide />

## Транзакциям туҡтап ҡалды {#transaction-stuck}

Транзакцияны ебәргәндә хеш ҡайтып, шунан көтөү ваҡыты үтһә, икенсе транзакция төҙөр алдынан ошо хеш буйынса уҡыу һорауын ебәрегеҙ. Тикшереп тормайынса ҡабат ебәргәндә яңы файҙалы мәғлүмәттәр булдырыла, улар өсөн комиссия алдан иҫәпләнә һәм уларға ҡул ҡуйыла.

::: details Тиҙ тикшереүҙәр · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

Һуңғы команда транзакция `Applied` тигән аҙаҡҡы торошҡа еткәс кенә уңышлы үтәлә. Хешты һынау һөҙөмтәләрен раҫлаусы материалдарҙа һаҡлағыҙ. Уның менән бергә бер ҡасан да йәшерен асҡысты йәки клиенттың тулы конфигурацияһын һаҡламағыҙ.

:::

HTTP `202` яуабы йәки сиратҡа ҡуйылыу статусы транзакцияның эшкәртеүгә ҡабул ителеүен генә раҫлай. Applied, Rejected йәки Expired статусы алынғансы йә билдәләнгән көтөү ваҡыты үткәнсе тибы билдәләнгән статусты һорап тороғоҙ.

[Транзакцияларҙы ебәреү һәм тикшереү](/ba/cookbook/submit-and-verify-transactions.md#verify)

## Транзакциялар кире ҡағыла {#transaction-rejected}

`Rejected` башҡарыу уңышһыҙ тамамланғанын аңлата. Инструкцияны, рөхсәттәрҙе, комиссия түләү ысулын йәки инструкция бәйле булған торошто үҙгәртер алдынан кире ҡағыу сәбәбен уҡығыҙ.

::: details Тиҙ тикшереүҙәр · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Комиссияны алдан иҫәпләү һорауы ҡул ҡуйғанға тиклем үк кире ҡағылыуы мөмкин. `--fee-payer authority` параметрын, вәкәләтле аккаунттың XOR балансын һәм селтәр ID-һын тикшерегеҙ.

:::

**Тикшереү**

Күрһәткән сәбәпте бөтөрөгөҙ. Яңы ынтылышҡа рөхсәт булһа, яңы хеш буйынса `Applied` статусын тикшерегеҙ.

[Транзакциялар кире ҡағыла](./integration-issues.md#transactions-are-rejected)

## Балансым үҙгәрмәне {#balance-unchanged}

Селтәрҙе, алыусыны һәм активты тикшерегеҙ. `Applied` статусынан һуң балансты көтөлгән сумма менән сағыштырығыҙ. Был миҫалда XOR балансы уҡыла.

::: details Тиҙ тикшереүҙәр · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Applied статусын алғас та күҙәткес `404` ҡайтарһа, һеҙ тоташҡан төйөн бер блокҡа артта ҡалған булыуы мөмкин. Уҡыуҙы ҡабатлап ҡарағыҙ, транзакцияны яңынан ебәрмәгеҙ.

[Уҡыу һорауҙары буш һөҙөмтә ҡайтара](./integration-issues.md#queries-return-empty-results)

## SDK тоташа алмай {#sdk-connection}

Тикшереүҙәрҙе ҡушымта эшләгән хоста башҡарығыҙ. URL адресын төҙәтегеҙ, `Ready` яуабын көтөгөҙ һәм SDK аша ҡабат уҡығыҙ.

::: details Тиҙ тикшереүҙәр · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` ярҙамында процестың яуап биреү-бирмәүен генә тикшерегеҙ. Трафикты төйөнгә йүнәлтергәме икәнен билдәләү өсөн `/readyz` ҡулланығыҙ. Ул `Ready` йәки сәбәбен күрһәтмәгән `service_unavailable` хатаһы менән `503` яуабын ҡайтара. `503` килһә, `/status` яуабын һәм төйөн журналын уҡығыҙ.

:::

Төйөн Docker йәки Kubernetes мөхитендә эшләһә, клиент процесы тоташа алған хост йәки хеҙмәт адресын ҡулланығыҙ. Контейнер эсендә `127.0.0.1` адресы хост компьютерын күрһәтмәй.

[Клиент тоташа алмай](./integration-issues.md#client-cannot-connect)

## Taira таратыу хеҙмәтенән аҡса алып булманы {#faucet-failed}

Таратыу хеҙмәтенә мөрәжәғәт иткәндә `account_faucet_disabled` кодлы `503` яуабы килһә, был мөхиттә хеҙмәт йәйелдерелмәгән. `502` яуабы килһә йәки тайм-аут булһа, хеҙмәттең тергеҙелеүен көтөгөҙ. `submit` эше өҙөлһә, башҡа ғариза әҙерләр алдынан ғәмәлдәге ғаризаны `taira account faucet resume --journal ./taira-faucet-journal` командаһы менән дауам итегеҙ.

::: details Тиҙ тикшереүҙәр · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

Ҡағиҙәләрҙә сығарыусы, актив һәм сумма күрһәтелә. `prepare` һәм `submit` командаларын үтәгәс, һоралған сумманың баланста сағылыуын тикшерегеҙ.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Һынау селтәрендә XOR алыу](/ba/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Ваҡиғалар йәки блоктар ағымы ваҡытынан алда туҡтай {#event-stream}

`stream_error` ваҡиғаһы серверҙың артта ҡалыуҙы йәки ағымды туҡтатырға мәжбүр иткән башҡа хәлде асыҡлауын аңлата. Torii был ваҡиғаны бер тапҡыр ебәрә лә ағымды яба.

::: details Тиҙ тикшереүҙәр · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Ваҡиғалар ағымын һорағыҙ, хата тураһындағы яуаптар өсөн запас вариант итеп JSON күрһәтегеҙ. curl-да буферлауҙы һүндерегеҙ. Команда 15 секундтан һуң эшен тамамлай. Ваҡиғалар булмаған арала бәйләнештең өҙөлмәгәнен белдергән аңлатмалар ғына килеүе ғәҙәти хәл.

:::

`Last-Event-ID` ебәрмәгеҙ. Torii-ҙың SSE мөрәжәғәт нөктәһе ваҡиғаларҙы реаль ваҡытта бер юлы күп ҡабул иткескә тарата. Ул ваҡиғаларҙы ҡабат ебәреү өсөн журнал алып бармай һәм ҡабат ебәреү һорауҙарын кире ҡаға.

Яңы ағым асығыҙ һәм өҙөклөктө ҡаплау өсөн реестрҙың ағымдағы торошон һорағыҙ. Киләһе ваҡиғаны шул уҡ объектты туранан-тура уҡыу һөҙөмтәһе менән сағыштырығыҙ.

[Ваҡиғаларҙы ағым аша алыу](/ba/cookbook/stream-events.md#verify)

## Минең төйөн блоктар булдырмай {#no-blocks}

`blocks` реестр бейеклеген, `peers` тоташҡан төйөндәр һанын, ә `queue_size` сиратта көткән транзакциялар һанын күрһәтә. Валидаторҙар буш блоктар булдырмай, шуға күрә селтәрҙә эш булмағанда бейеклектең үҙгәрмәүе — ғәҙәти хәл.

::: details Тиҙ тикшереүҙәр · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Сиратта эш бар, ә бейеклек бөтә төйөндәрҙә лә үҙгәрмәй икән, кворумды тикшереп бәйләнеште тергеҙегеҙ. Блоктарҙы раҫлау дауам итмәһә, дежур төркөмгә хәбәр итегеҙ.

[Консенсус туҡтаған](/ba/guide/best-practices/operations.md#stalled-consensus) · [Сираттың тулылығы](/ba/guide/best-practices/operations.md#queue-saturation) · [Яңы селтәр блоктар төҙөмәй](./deployment-issues.md#new-network-creates-no-blocks)

## Асҡыстарҙы тикшереү {#check-the-keys}

`iroha3d --config <file> --check-config` командаһы йәшерен асҡыс `public_key` ҡиммәтенә тап килмәһә, был турала хәбәр итә.

::: details Тиҙ тикшереүҙәр · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Барлыҡ көйләүҙәрҙе иҫәпкә алып төҙөлгән конфигурацияны һәм генезис блогына ҡағылышлы булған материалдарҙы тикшерегеҙ, шунан селтәр сокеттарын адресҡа бәйләмәйенсә эште тамамлағыҙ. Конфигурация һәм генезис блогы дөрөҫ булһа, демон `Ready` тип сығара, ә конфигурация дөрөҫ булып та генезис блогы локаль рәүештә булмаһа, `Pending` тип сығара. Ғәҙәти эшләтеп ебәреүҙәге кеүек үк, SoraNet транспорты йәки ағым аша тапшырыу өсөн идентификация мәғлүмәттәре булмаһа, тәүҙә улар булдырыла.

:::

- [`public_key`](/ba/reference/peer-config/params.md#param-public-key) һәм төйөндөң `secrets/validator.key` файлындағы асҡыс
- [`trusted_peers`](/ba/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ba/reference/peer-config/params.md#param-trusted-peers-pop), унда һәр валидатор өсөн асҡысҡа эйә булыуын иҫбатлау булырға тейеш

[Конфигурация проблемаларын хәл итеү](./configuration-issues.md)
