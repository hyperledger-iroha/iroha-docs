---
translation_locale: kk
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Домендер {#domains}

[`iroha` · `iroha3d` · `kagami`](/kk/reference/binaries.md)

Домендер — `World` құрылымында тіркелген атаулар кеңістіктері. Домен өзінің аталық деректер кеңістігімен нақтыланады, сондықтан канондық идентификатор мынадай болады:

```text
domain.dataspace
```

Мысалы, `payments.universal` атауы `universal` деректер кеңістігіндегі `payments` доменін білдіреді.

Бір деректер кеңістігінде екі банк бөлек домендерге иелік ете алады. Филиалдар да өз домендеріне иелік ете алады. Ортақ сыйақы бағдарламасының доменін басқаруды бір есептік жазбаға тапсыруға болады. Әр бүркеншік аттың қай есептік жазбаға тиесілі екенін жеке анықтаңыз. Жергілікті атаулардың сәйкес келуі екі есептік жазбаның бір екенін дәлелдемейді.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## Құрылым {#structure}

Тіркелген `Domain` мыналарды қамтиды:

- `id`: деректер кеңістігімен нақтыланған `DomainId`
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

Ашық орындау арнасының каталогын деректер кеңістігінің бүркеншік аттарымен сәйкестендіріңіз:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Қолданбаға доменнің бар-жоғын тексеру қажет болса, бірінші пәрменді пайдаланыңыз. Арна каталогы арқылы деректер кеңістігімен байланысты арналарды, соның ішінде әр арнаның ашық не шектеулі көрінуін және негізгі арнаға қатысты синхрондау күйін тексеріңіз.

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
