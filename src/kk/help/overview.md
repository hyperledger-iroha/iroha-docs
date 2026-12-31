---
translation_locale: kk
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Ақауларды жою {#troubleshooting}

Бір желінің URL мекенжайын және клиент конфигурациясын пайдаланыңыз. `<…>` ішіндегі мәндерді ауыстырыңыз.

[Менің төлемім келді ме?](/kk/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3 желісін іске қосу](/kk/get-started/launch-iroha.md) · [Операциялық нұсқаулықтар](/kk/guide/best-practices/operations.md#runbooks) · [Қолдау алу](./index.md#community)

<DiagnosticGuide />

## Транзакциям тоқтап қалды {#transaction-stuck}

Жіберу хэшті қайтарғаннан кейін тайм-аутпен аяқталса, басқа транзакция құрастырмас бұрын сол хэшті сұраңыз. Тексермей қайта жіберу жаңадан есептелген және қол қойылған мазмұн жасайды.

::: details Жылдам тексерулер · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

Соңғы пәрмен транзакция `Applied` соңғы мәртебесіне жеткеннен кейін ғана сәтті аяқталады. Хэшті сынақ айғақтарымен бірге сақтаңыз; онымен бірге жеке кілтті немесе толық клиент конфигурациясын ешқашан сақтамаңыз.

:::

HTTP `202` немесе кезектегі мәртебе тек қабылдауды дәлелдейді. Applied, Rejected, Expired мәртебесіне немесе шектеулі тайм-аутқа жеткенше типтелген мәртебені сұрап тұрыңыз.

[Транзакцияларды жіберу және тексеру](/kk/cookbook/submit-and-verify-transactions.md#verify)

## Транзакциялар қабылданбайды {#transaction-rejected}

`Rejected` орындалу сәтсіз аяқталғанын білдіреді. Нұсқауды, рұқсаттарды, комиссия төлеу тәсілін немесе нұсқау тәуелді күйді өзгертпес бұрын қабылдамау себебін оқыңыз.

::: details Жылдам тексерулер · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Комиссияның алдын ала есебі қол қойылғанға дейін қабылданбауы мүмкін. `--fee-payer authority` опциясын, уәкілетті аккаунттың XOR балансын және желі ID-ін тексеріңіз.

:::

**Тексеру**

Көрсетілген себепті жойыңыз. Жаңа әрекетке рұқсат берілсе, жаңа хеш арқылы `Applied` күйін тексеріңіз.

[Транзакциялар қабылданбайды](./integration-issues.md#transactions-are-rejected)

## Балансыма өзгеріс енбеді {#balance-unchanged}

Желіні, алушыны және активті тексеріңіз. `Applied` күйінен кейін балансты күтілетін сомамен салыстырыңыз. Бұл мысалда XOR балансы оқылады.

::: details Жылдам тексерулер · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Applied мәртебесінен кейін бірден шолғыштан `404` келуі сіз қосылған түйіннің бір блокқа артта қалғанын білдіруі мүмкін. Оқуды қайталаңыз; транзакцияны қайта жібермеңіз.

[Сұраулар бос нәтиже қайтарады](./integration-issues.md#queries-return-empty-results)

## SDK қосыла алмайды {#sdk-connection}

Тексерулерді қолданба іске қосылған хосттан орындаңыз. URL мекенжайын түзетіп, `Ready` жауабын күтіңіз де, SDK арқылы қайта оқыңыз.

::: details Жылдам тексерулер · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` маршрутын тек процестің жауап беретінін анықтау үшін пайдаланыңыз. Трафикті қабылдау туралы шешімге `/readyz` маршрутын қолданыңыз. Ол `Ready` деп немесе себебін көрсетпейтін `service_unavailable` қатесімен `503` деп жауап береді. `503` алсаңыз, `/status` жауабын және түйін журналын оқыңыз.

:::

Түйін Docker немесе Kubernetes ортасында жұмыс істесе, клиент процесінен қолжетімді хост немесе қызмет мекенжайын пайдаланыңыз. Контейнер ішіндегі `127.0.0.1` хост машинасын білдірмейді.

[Клиент қосыла алмайды](./integration-issues.md#client-cannot-connect)

## Taira faucet қызметінен қаражат алынбады {#faucet-failed}

Faucet қызметінен келген, коды `account_faucet_disabled` болатын `503` бұл орналастыруда ондай қызмет жоқ екенін білдіреді. `502` немесе тайм-аут болса, қызмет қалпына келгенше күтіңіз. `submit` үзіліп қалса, басқа өтінім дайындамас бұрын бар өтінімді `taira account faucet resume --journal ./taira-faucet-journal` пәрменімен жалғастырыңыз.

::: details Жылдам тексерулер · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

Саясатта эмитент, актив және сома көрсетіледі. `prepare` және `submit` пәрмендерін орындағаннан кейін сұралған соманың баланста көрсетілгенін тексеріңіз.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Сынақ желісінің XOR токенін алу](/kk/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Оқиғалар немесе блоктар ағыны мерзімінен бұрын тоқтайды {#event-stream}

`stream_error` оқиғасы сервер кідірісті немесе ағынды аяқтайтын басқа жағдайды анықтағанын білдіреді. Torii бұл оқиғаны бір рет жіберіп, ағынды жабады.

::: details Жылдам тексерулер · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Оқиға ағынын сұраңыз, ал қате жауаптары үшін қосымша нұсқа ретінде JSON көрсетіңіз. curl буферлеуін өшіріңіз. Пәрмен 15 секундтан кейін аяқталады; тыныш кезеңде тек байланысты тексеретін түсініктемелердің келуі қалыпты.

:::

`Last-Event-ID` тақырыбын жібермеңіз. Torii жүйесінің SSE соңғы нүктесі — қайта жіберуге арналған лог емес, нақты уақытта таратылатын ағын, сондықтан ол қайта жіберу сұраныстарын қабылдамайды.

Жаңа ағын ашып, бос аралықты толтыру үшін тізілімнің ағымдағы күйін сұраңыз. Келесі оқиғаны сол нысанды тікелей оқу нәтижесімен салыстырыңыз.

[Оқиғаларды ағынмен алу](/kk/cookbook/stream-events.md#verify)

## Менің түйінім блоктар құрмайды {#no-blocks}

`blocks` — тізілім биіктігі, `peers` — қосылған түйіндер саны, ал `queue_size` — күтіп тұрған транзакциялар саны. Валидаторлар бос блок жасамайды, сондықтан бос тұрған желіде биіктіктің өзгермеуі — қалыпты жағдай.

::: details Жылдам тексерулер · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Кезекте жұмыс бар, бірақ барлық түйінде биіктік өзгермесе, кворумды тексеріп, байланысты қалпына келтіріңіз. Блоктарды бекіту жалғаспаса, кезекші топқа хабарлаңыз.

[Тоқтап қалған консенсус](/kk/guide/best-practices/operations.md#stalled-consensus) · [Кезектің толуы](/kk/guide/best-practices/operations.md#queue-saturation) · [Жаңа желі блок жасамайды](./deployment-issues.md#new-network-creates-no-blocks)

## Кілттерді тексеру {#check-the-keys}

`iroha3d --config <file> --check-config` пәрмені `public_key` мәніне сәйкес келмейтін жеке кілт туралы хабарлайды.

::: details Жылдам тексерулер · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Анықталған конфигурацияны және қолжетімді генезис материалдарын тексеріп, желілік сокеттерді ашпай шығады. Конфигурация мен генезис жарамды болса, демон `Ready` деп, ал конфигурация жарамды, бірақ генезис блогы жергілікті қолжетімді болмаса, `Pending` деп шығарады. Нақты іске қосудағыдай, SoraNet тасымалының немесе ағынмен таратудың жетіспейтін сәйкестігі алдымен жасалады.

:::

- [`public_key`](/kk/reference/peer-config/params.md#param-public-key) және түйіннің `secrets/validator.key` файлындағы кілт
- [`trusted_peers`](/kk/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/kk/reference/peer-config/params.md#param-trusted-peers-pop), онда әр валидатордың кілтке иелік дәлелдемесі болуы тиіс

[Конфигурация ақауларын жою](./configuration-issues.md)
