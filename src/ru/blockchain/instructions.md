---
translation_locale: ru
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Специальные инструкции Iroha {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/ru/reference/binaries.md)

Когда мы рассказывали о том, [как работает Iroha](/ru/blockchain/iroha-explained), мы говорили, что специальные инструкции Iroha (ISI) меняют мировое состояние. Смарт-контракты меняют его с помощью тех же инструкций. Если вы читали руководства по отдельным языкам в этом курсе, вы уже встречали пару инструкций: `Register<Account>` и `Mint<Quantity, Asset>`.

На этой странице описаны инструкции, которые нужны большинству приложений. В [справочнике инструкций](/ru/reference/instructions.md) перечислены все инструкции и указано, какие из них сеть принимает по умолчанию.

| Инструкция | Описание |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Регистрация и её отмена](#un-register) | Присвоить ID новой сущности в блокчейне. |
| [Mint/Burn](#mint-burn) | Выпустить или уничтожить числовые активы либо повторения триггера. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Обновить метаданные объекта блокчейна. |
| [SetParameter](#setparameter) | Задать параметр всей цепочки. |
| [Grant/Revoke](#grant-revoke) | Выдать или отозвать разрешения и роли. |
| [Transfer](#transfer) | Передать владение или перевести ценность актива. |
| [Встроенный эскроу и блокировки активов](#native-escrow-and-asset-locks) | Заблокировать числовые активы на хранении протокола. |
| [Финансовые инструкции](#financial-instructions) | Проведение расчётов по сделкам, работа с облигациями и РЕПО, установка лимитов. |
| [Атомарные конфиденциальные расчёты](#atomic-private-settlement) | Управление конфиденциальными пулами и атомарными пакетами. |
| [ExecuteTrigger](#executetrigger) | Запустить триггеры. |
| [Log/Custom/Upgrade](#other-instructions) | Записать сообщение в журнал, расширить или обновить поведение среды выполнения. |

Начнём с обзора специальных инструкций Iroha: к каким объектам можно применить каждую инструкцию и какие инструкции доступны для каждого объекта.

## Сводка {#summary}

Для каждой инструкции приведён список объектов, к которым её можно применить. Например, варианты перевода охватывают объекты реестра, которыми можно владеть, и числовые активы, а выпуск — числовые активы и повторения триггера.

Для некоторых инструкций нужно указать назначение. Например, при переводе активов всегда нужно указать, на какой аккаунт вы их переводите. А при регистрации нужен только сам регистрируемый объект.

| Инструкция | Объекты | Назначение |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | настройка обычных доменов, псевдонимов пространств данных и псевдонимов аккаунтов | |
| [Регистрация и её отмена](#un-register) | аккаунты, определения активов, NFT, роли, триггеры, узлы; удаление доменов | |
| [Mint/Burn](#mint-burn) | числовые активы, повторения триггера | аккаунты или триггеры |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | объекты, у которых есть [метаданные](./metadata.md): домены, аккаунты, определения активов, NFT, RWA, триггеры | |
| [SetParameter](#setparameter) | параметры цепочки | |
| [Grant/Revoke](#grant-revoke) | [роли, токены разрешений](/ru/blockchain/permissions.md) | аккаунты или роли |
| [Transfer](#transfer) | домены, определения активов, числовые активы, NFT | аккаунты |
| [Встроенный эскроу и блокировки активов](#native-escrow-and-asset-locks) | эскроу числовых активов, блокировки активов, условный эскроу | покупатели, получатели или доли при разделе по итогам спора |
| [Финансовые инструкции](#financial-instructions) | части расчёта, облигации, соглашения РЕПО, ограничения на переводы активов | аккаунты |
| [Атомарные приватные расчёты](#atomic-private-settlement) | конфиденциальные пулы в рамках маршрута, ротации политик, завершённые пакеты и отметки о прерывании | |
| [ExecuteTrigger](#executetrigger) | триггеры | |
| [Log/Custom/Upgrade](#other-instructions) | журналы, полезные нагрузки для конкретного исполнителя, обновления исполнителя | |

На ISI можно посмотреть и с другой стороны — по объектам реестра, которые они затрагивают:

| Объект | Инструкции |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Аккаунт | регистрация и отмена регистрации аккаунтов, получение активов, обновление метаданных аккаунта, выдача и отзыв разрешений и ролей |
| Домен | настройка домена, отмена регистрации доменов, передача владения доменом, обновление метаданных домена |
| Определение актива | регистрация и отмена регистрации определений, передача владения, обновление метаданных |
| Актив | выпуск и уничтожение числового количества, перевод числового количества |
| Эскроу | открытие, принятие, отметка об отправке платежа, выдача, отмена, открытие и разрешение спора, подтверждение, выплата из блокировки и истечение срока для записей встроенного ответственного хранения |
| NFT | регистрация и отмена регистрации NFT, передача владения, обновление метаданных |
| RWA | регистрация лотов, перевод количества, удержание и освобождение, заморозка и разморозка, погашение, объединение, обновление метаданных и средств контроля |
| Триггер | регистрация и отмена регистрации, выпуск и уничтожение повторений триггера, запуск триггера, обновление метаданных триггера |
| Мир | регистрация и отмена регистрации узлов и ролей, установка параметров, обновление исполнителя |

## Примеры для CLI {#cli-examples}

В примерах на этой странице используются бинарный файл `iroha` и конфигурация клиента [локальной сети](/ru/get-started/launch-iroha.md):

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Каждой команде, которая отправляет транзакцию, нужен параметр `--fee-payer`. Значение `authority` означает, что комиссию платит подписывающий аккаунт. Замените приведённые ниже заполнители значениями из своей сети:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Чтобы выполнить примеры в публичной тестовой сети Taira, используйте конфигурацию клиента Taira и сначала получите тестовые XOR. См. [Получение тестовых XOR в Taira](/ru/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

## EnsureAlias {#ensurealias}

`EnsureAlias` создаёт домены и их аренду в Sora Name Service (SNS). Инструкция декларативно задаёт точное пространство данных, владельца, срок аренды и защитные значения котировки, а затем атомарно создаёт или восстанавливает всё необходимое состояние. Используйте конечную точку `POST /v1/aliases/setup/plan`, требующую аутентификации, или соответствующий процесс в CLI:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

Намерение и план не содержат секретов, но на шаге применения обычная транзакция подписывается и отправляется от имени настроенного аккаунта. План привязан к своей сети, полномочному аккаунту, опорной точке текущего состояния и крайнему сроку; никогда не используйте его повторно в другой сети.

## Регистрация и её отмена {#un-register}

Регистрация и отмена регистрации — это инструкции, которые присваивают ID новой сущности в блокчейне и удаляют её.

Всё, что можно зарегистрировать, реализует и `Registrable`, и `Identifiable`, но не всё, что `Identifiable`, является `Registrable`. Большинство объектов регистрируется напрямую, но иногда представление в блокчейне содержит значительно больше данных. Из соображений безопасности и производительности для таких структур данных используются построители (например, `NewAccount`), а для регистрации узлов есть отдельная инструкция с доказательством владения ключом. Как правило, любую регистрацию можно и отменить, но у этого правила бывают исключения.

Вы можете регистрировать аккаунты, определения активов, NFT, узлы, роли и триггеры. Для настройки доменов используется `EnsureAlias`; низкоуровневая полезная нагрузка `Register::Domain` зарезервирована для генезиса и начального запуска. Для регистрации узлов используется `RegisterPeerWithPop`, которая содержит доказательство владения ключом узла. Об ограничениях на имена сущностей читайте в разделе [Соглашения об именовании](/ru/reference/naming.md).

Лоты RWA создаются отдельной инструкцией `RegisterRwa`. Инструкции `UnregisterRwa` не существует; чтобы вывести из обращения представленное количество, используйте `RedeemRwa`. Исполнитель по умолчанию отклоняет инструкции RWA, поэтому сеть должна установить исполнитель, который их допускает. См. [Активы реального мира](/ru/blockchain/rwas.md).

::: info

Любой зарегистрированный аккаунт может зарегистрировать другой аккаунт. Iroha также может создать аккаунт, когда он впервые получает актив. Будет ли это сделано, сколько аккаунтов может создать одна транзакция и какая комиссия при этом взимается, определяет политика допуска аккаунтов сети. См. [Аккаунты](/ru/blockchain/accounts.md).

:::

::: info

Чтобы добавить узел, который не входил в исходный набор доверенных узлов, зарегистрируйте его.

:::

Чтобы регистрировать объекты блокчейна, используйте руководство для своего языка:

| Язык | Руководство |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | Используйте [Iroha CLI](/ru/get-started/operate-iroha-via-cli.md), чтобы настраивать домены и регистрировать аккаунты и активы. |
| Rust | Используйте [практическое руководство по Rust](/ru/guide/tutorials/rust.md). |
| Kotlin/Java | Используйте [практическое руководство по Kotlin/Java](/ru/guide/tutorials/kotlin-java.md). |
| Python | Используйте [практическое руководство по Python](/ru/guide/tutorials/python.md). |
| JavaScript/TypeScript | Используйте [практическое руководство по JavaScript/TypeScript](/ru/guide/tutorials/javascript.md). |

Спланируйте и примените обычную настройку домена, а когда домен больше не нужен, отмените его регистрацию:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Регистрация и отмена регистрации аккаунтов. Чтобы отменить регистрацию `BOB`, подписанту нужно разрешение `CanUnregisterAccount` для этого аккаунта, которое может выдать `BOB`; см. [Регистрация и разрешения](/ru/blockchain/accounts.md#registration-and-permissions):

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Регистрация и отмена регистрации определений активов. Зарегистрировать определение в домене может только владелец этого домена:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

Зарегистрируйте NFT и отмените их регистрацию. При регистрации NFT содержимое JSON читается из стандартного ввода:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Зарегистрируйте роли и отмените их регистрацию:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Регистрация и отмена регистрации триггеров. Для регистрации триггера нужен либо скомпилированный байт-код IVM, либо сериализованный список инструкций. В этом примере инструкция `Log` создаётся с помощью CLI и передаётся по каналу команде регистрации триггера. Триггер срабатывает каждый час, всего 24 раза:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Регистрация и отмена регистрации узлов. Подписанту нужно разрешение `CanManagePeers`, которое можно выдать только в генезисе; в сгенерированной локальной сети его нет. Если у вас ещё нет ключа BLS и PoP, сгенерируйте их с помощью `kagami`:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Выпуск и уничтожение {#mint-burn}

Выпуск и уничтожение применимы к числовым активам и к триггерам с ограниченным числом повторений. Определение актива задаёт, как часто можно выпускать этот актив: без ограничений, один раз, фиксированное число раз или никогда.

Владелец определения актива может выпускать актив на любой аккаунт, как и аккаунт, у которого есть [разрешение на выпуск](/ru/reference/permissions.md). Уничтожить актив может аккаунт, на котором хранится баланс, владелец определения или аккаунт с разрешением на уничтожение. Количество актива неотрицательно, поэтому у вас никогда не может быть `$-1.0` актива, и нельзя уничтожить отрицательное количество, чтобы получить выпуск.

Чтобы выпускать активы в блокчейне, используйте руководство для своего языка:

- [CLI](/ru/get-started/operate-iroha-via-cli.md)
- [Rust](/ru/guide/tutorials/rust.md)
- [Kotlin/Java](/ru/guide/tutorials/kotlin-java.md)
- [Python](/ru/guide/tutorials/python.md)
- [JavaScript/TypeScript](/ru/guide/tutorials/javascript.md)

Примеры уничтожения активов:

- [CLI](/ru/get-started/operate-iroha-via-cli.md)
- [Rust](/ru/guide/tutorials/rust.md)

Выпустите и уничтожьте числовые активы:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Выпустите и уничтожьте повторения триггера:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Перевод и передача {#transfer}

При переводе владение или ценность переходит от одного аккаунта к другому. Общие варианты перевода охватывают домены, определения активов, числовые активы и NFT. Для перемещения количества RWA служат отдельные инструкции `TransferRwa` и `ForceTransferRwa`, описанные в разделе [Активы реального мира](/ru/blockchain/rwas.md).

Аккаунт может переводить собственные балансы. Чтобы перевести баланс другого аккаунта, ему нужно [разрешение на перевод](/ru/reference/permissions.md). Примеры перевода активов приведены для [CLI](/ru/get-started/operate-iroha-via-cli.md) и [Rust](/ru/guide/tutorials/rust.md).

Переведите числовые активы:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Передайте владение доменом, определением актива и NFT:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Встроенный эскроу и блокировки активов {#native-escrow-and-asset-locks}

Инструкции встроенного эскроу блокируют числовые активы в ответственном хранении протокола, которым управляет реестр. Они используются для расчётов на торговых площадках, обычных блокировок активов и условных платежей.

Для эскроу на торговой площадке используются `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` и `ResolveEscrowDispute`. Для обычных блокировок активов — `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` и `ExpireAssetLock`. Для условного эскроу — `OpenConditionalEscrow`, `AttestEscrowCondition` и `ExpireConditionalEscrow`.

В CLI нет типизированных команд для этих ISI. Используйте типизированные построители SDK или сериализованные полезные нагрузки инструкций. Подробности о жизненном цикле, разрешениях, запросах и событиях, а также примеры на Rust см. в разделе [Встроенный эскроу активов](/ru/blockchain/escrow.md).

## Финансовые инструкции {#financial-instructions}

В Iroha есть встроенные инструкции для распространённых финансовых процессов:

- `DvpIsi`, `PvpIsi` и `SettleAtomic` обменивают несколько балансов за один шаг: перемещаются либо все части расчёта, либо ни одна.
- `RepoIsi` и связанные с ней инструкции открывают, проверяют и закрывают соглашения РЕПО.
- `RegisterBond` и связанные с ней инструкции выпускают облигацию, выплачивают её купоны и погашение.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` и `SetAssetHoldingLimit` позволяют эмитенту актива приостановить переводы аккаунта, ограничить сумму его исходящих переводов за день, неделю или месяц либо ограничить его баланс.

Жизненный цикл и авторизация каждой инструкции описаны в разделе [Финансовые инструменты](/ru/blockchain/financial-instruments.md).

## Атомарные приватные расчёты {#atomic-private-settlement}

Семейство утверждённых управлением инструкций атомарных приватных расчётов отделено от прозрачного Native AMX. `ActivatePrivateSettlementPoolV1` создаёт один конфиденциальный пул, ограниченный маршрутом, из проекции данных управления со скрытыми сведениями и канонических исходных коммитментов. `RegisterAtomicPrivateSettlementPrepareV1` блокирует состояние, которое использует подготовленный пакет, до того как комитеты проголосуют за его фиксацию. `FinalizeAtomicPrivateSettlementV1` атомарно применяет один полный пакет, сертифицированный комитетами, а `AbortAtomicPrivateSettlementV1` публикует только открытую конечную отметку, авторизованную спонсором.

`RotatePrivateSettlementPoolPolicyV1` доступна только управлению приватностью. Она требует точного текущего дайджеста управления, сохраняет маршрут, пул, коммитмент привязки актива, границу состояния, наборы защиты от повтора и завершённые квитанции, увеличивает публичную ревизию на единицу и использует более новую эпоху ключей аудиторов. Ротация вступает в силу на высоте своего включения в блок, и на этой высоте не может быть квитанции для того же маршрута или пула. Благодаря публичной истории ревизий квитанции, завершённые до ротации, остаются действительными после перезапуска, а точный повтор такой квитанции отклоняется без изменения состояния. Ротация отклоняется, пока в пуле зарегистрирован подготовленный пакет. Операторы должны хранить старые ключи расшифрования для сохранённых капсул либо, прежде чем уничтожить эти ключи, утвердить через управление и проверить повторное обёртывание капсул.

Этот путь ничего не делает, пока управление не активирует расчётный пул в каждом пространстве данных, и не готов к промышленной эксплуатации. Требования к конфигурации, полномочиям, аудиту, восстановлению и релизу см. в разделе [Проведение атомарных приватных расчётов между пространствами данных](/ru/get-started/atomic-private-settlement).

## Выдача и отзыв {#grant-revoke}

Инструкции выдачи и отзыва используются для [разрешений и ролей](permissions.md) аккаунтов.

`Grant` выдаёт аккаунту либо одно разрешение, либо группу разрешений («роль»). Выданное действует, пока его не отзовёт инструкция `Revoke` или пока не будет отменена регистрация объекта, указанного в разрешении. Выдавайте разрешения осмотрительно.

Выдайте аккаунту роль и отзовите её:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Выдайте и отзовите токены разрешений. Команды для разрешений читают объект разрешения из стандартного ввода:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Выдайте разрешения роли и отзовите их:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Эти инструкции обновляют [метаданные](/ru/blockchain/metadata.md) объектов. Используйте `SetKeyValue`, чтобы добавить или заменить запись метаданных, и `RemoveKeyValue`, чтобы удалить её.

Команды `set` для метаданных читают значение JSON из стандартного ввода:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

Тот же шаблон доступен для аккаунтов, определений активов, NFT, RWA и триггеров:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` изменяет параметры всей цепочки, которые предоставляют активные модель данных и исполнитель.

Чтобы задать параметр, передайте в стандартный ввод один объект JSON с параметром. Объект указывает группу параметров и один параметр в ней. В этом примере блок ограничивается 512 транзакциями:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Эта инструкция используется для запуска [триггеров](./triggers.md).

Так можно выполнить только триггер, срабатывающий по вызову, то есть триггер с фильтром `ExecuteTrigger`. В качестве аргументов можно передать объект JSON:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Другие инструкции {#other-instructions}

Iroha предоставляет также низкоуровневые инструкции для интеграции со средой выполнения и исполнителем:

- `Log`: создать запись в журнале во время исполнения
- `CustomInstruction`: передаёт полезные нагрузки JSON, специфичные для исполнителя. Исполнитель по умолчанию принимает только собственные полезные нагрузки мультиподписи.
- `Upgrade`: устанавливает [исполнитель](/ru/blockchain/permissions.md#runtime-validators), скомпилированный в байт-код IVM. Аккаунту нужно разрешение `CanUpgradeExecutor`.

Отправьте инструкцию `Log` с помощью вспомогательной команды ping:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Пользовательскую инструкцию для установленного вами исполнителя отправляйте как сериализованный `InstructionBox`. Форма полезной нагрузки зависит от исполнителя, поэтому создавайте инструкцию с помощью соответствующего SDK или инструментов исполнителя:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Обновите исполнитель из скомпилированного файла байт-кода IVM:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
