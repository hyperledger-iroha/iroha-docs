---
translation_locale: kk
translation_source: /blockchain/domains.md
translation_source_hash: 0ebd1040ca40b2613236ce7796b09f40b905d7d752f571c16afbf879b526e76f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Домендер {#domains}

Домендер — `World` құрылымында тіркелген атаулар кеңістіктері. Домен өзінің аталық деректер кеңістігімен нақтыланады, сондықтан канондық идентификатор мынадай болады:

```text
domain.dataspace
```

Мысалы, `payments.universal` — `universal` деректер кеңістігіндегі `payments` доменінің атауы.

## Құрылым {#structure}

Тіркелген `Domain` мыналарды қамтиды:

- `id`: деректер кеңістігі көрсетілген `DomainId`
- `logo`: домен логотипінің міндетті емес `SoraFS` URI мекенжайы
- `metadata`: «кілт — мән» түріндегі кез келген метадеректер
- `owned_by`: доменге иелік ететін аккаунт, әдетте оны тіркеген аккаунт

Доменді құруға пайдаланылатын бастапқы мазмұн — `NewDomain`. Ол `id`, міндетті емес `logo` және бастапқы `metadata` өрістерін қамтиды. Орындау ортасы `owned_by` өрісін уәкілетті аккаунт бойынша толтырады. Кәдімгі клиенттер бұл мазмұнды тікелей жібермейді.

## Тіркеу {#registration}

Домен әдетте бүркеншік атты декларативті орнату процесі арқылы жасалады. Бұл SNS жалдауын, ие өкілеттіктерін, алдын ала есептің бақылау мәнін және домен жазбасын бір атомарлық `EnsureAlias` транзакциясында біріктіреді. `Register::Domain` тек генезис блогында жұмыс істейді, ал `ledger domain` пәрменінде `register` ішкі пәрмені жоқ.

SDK немесе пайдаланушыларды қосу қызметі арқылы құпия деректері жоқ `AliasSetupPlanRequestV1` ниетін жасаңыз, содан кейін CLI оны ағымдағы күйге қарап жоспарлап, дәл сол жоспарды жіберсін:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

Ниет `payments.universal` доменін, оның сандық деректер кеңістігін, канондық I105 иесін, жалға алу мерзімін және саясат/төлем бойынша ағымдағы алдын ала есептің бақылау мәнін көрсетеді. Жоспарлаушының соңғы нүктесі — `POST /v1/aliases/setup/plan`; ол қайтаратын жоспар желіге, уәкілетті аккаунтқа, күйге және соңғы мерзімге байланған. Доменді алып тастау үшін бұрынғыдай [`Unregister`](/kk/blockchain/instructions.md#un-register) пайдаланылады.

Домен иесі доменді алып тастай алады, оны басқа аккаунтқа бере алады, сондай-ақ онда актив анықтамалары мен NFT тіркей алады. Басқа аккаунттарға `CanUnregisterDomain` сияқты [рұқсат токені](/kk/reference/permissions.md) қажет. Домен метадеректерін иесі немесе `CanModifyDomainMetadata` рұқсаты бар аккаунт [`SetKeyValue` және `RemoveKeyValue`](/kk/blockchain/instructions.md#setkeyvalue-removekeyvalue) арқылы жаңарта алады.

## Taira желісінде сынап көру {#try-it-on-taira}

Жалпыға ашық Taira сынақ желісінде қазір көрінетін домендер тізімін көрсетіңіз:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Жолақтардың жалпыға ашық каталогын деректер кеңістіктерінің бүркеншік аттарымен сәйкестендіріңіз:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Қолданба доменнің бар-жоғын тексеруі керек болғанда бірінші пәрменді пайдаланыңыз. Деректер кеңістігінің жалпыға ашық, шектеулі екенін немесе негізгі жолақтан қалып қойғанын анықтау керек болғанда жолақтар каталогын пайдаланыңыз.

Доменді орнату — комиссия төленетін жазу операциясы. Оны Taira желісінде сынап көрмес бұрын [Taira желісінде сынақ XOR алу](/kk/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) бетінде сипатталғандай қол қоюшыны faucet қызметі арқылы қаржыландырыңыз:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Сынақ желісінде қайта-қайта іске қосқанда ниетті бірегей домен атауы үшін құрастырыңыз және Taira желісінің ағымдағы саясаты мен комиссия активінің алдын ала есебіне арналған бақылау мәнін пайдаланыңыз. Жергілікті желі немесе Minamoto үшін жасалған жоспарды қайта пайдаланбаңыз.

## Басқа нысандармен байланысы {#relationship-to-other-entities}

Домендер тізілім нысандарын топтастырады және домен ауқымындағы деректерге атаулар кеңістігін береді. Актив анықтамасы доменге тиесілі бола алады, NFT мен RWA идентификаторларында домен болады, ал сұраулар домендерді тізіп шығара алады немесе домен ауқымындағы нысандарды таба алады. Аккаунт идентификаторларында домен болмайды, бірақ аккаунттар домендерге иелік ете алады және анықтамалары домендерге тиесілі активтерді ұстай алады.

Сондай-ақ қараңыз:

- [Жаһандық күй](/kk/blockchain/world.md)
- [Активтер](/kk/blockchain/assets.md)
- [Метадеректер](/kk/blockchain/metadata.md)
- [Атау беру ережелері](/kk/reference/naming.md)
