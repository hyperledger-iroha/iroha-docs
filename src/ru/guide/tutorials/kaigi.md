---
translation_locale: ru
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Добавление звонков Kaigi в приложение {#add-kaigi-calls-to-an-application}

Kaigi записывает звонок в Iroha: кто его организатор, кто в нём участвует, сколько длилось обслуживание и когда звонок закончился. С его помощью можно управлять тем, кто может присоединиться к встрече, доказывать участие и сообщать об использовании. Звук и видео в реестр никогда не попадают.

У звонка есть один из двух режимов приватности. В звонке `Transparent` для каждого действия достаточно подписи. Режим `ZkRosterV1` требует ещё и доказательства для каждого действия жизненного цикла и каждой записи об использовании. Подпись кошелька удостоверяет транзакцию, а доказательство показывает, что подписант знает секрет, который относится к этому участнику и этому звонку.

Подписанты транзакций, исходные аккаунты участников, коммитменты состава, время действий, длительность и оплаченный газ остаются видимыми в реестре. Эти доказательства не делают отправку транзакций анонимной, не скрывают участие и суммы к оплате и не подтверждают, что определённый аудио- или видеопоток действительно передавался.

## Как проходит звонок {#how-a-call-works}

<FlowScene name="kaigiCall">

1. Организатор создаёт звонок в реестре.
2. Организатор приглашает участника.
3. Участник присоединяется.
4. Организатор сообщает, сколько длится звонок.
5. Участник выходит.
6. Организатор завершает звонок.

</FlowScene>

| Шаг | Кто подписывает | Инструкция | Результат |
| --- | --- | --- | --- |
| Создание | Организатор | `CreateKaigi` | Звонок существует не более 24 часов |
| Приглашение | Организатор | `JoinKaigi` с указанием участника | Одно разрешение присоединиться |
| Присоединение | Участник | `JoinKaigi` | Участник входит в состав звонка |
| Отчёт об использовании | Организатор | `RecordKaigiUsage` | Длительность и газ прибавляются к итогам |
| Выход | Участник | `LeaveKaigi` | Участник больше не входит в состав звонка |
| Удаление | Организатор | `LeaveKaigi` с указанием участника | Участник или приглашение удаляется |
| Завершение | Организатор | `EndKaigi` | Звонок закрыт |

Для комнаты `Authenticated`, которая используется по умолчанию, нужно приглашение. К комнате `Public` может присоединиться кто угодно, а удалённый аккаунт остаётся заблокированным, пока организатор его не пригласит. Через 24 часа завершить звонок может любой зарегистрированный аккаунт.

Организатор должен владеть доменом звонка или иметь для него разрешение `CanModifyDomainMetadata`.

## Приватный звонок с помощью CLI {#try-a-private-call-with-the-cli}

В сгенерированной [локальной сети](/ru/guide/tutorials/index.md#prepare-a-local-network) приватные звонки работают без дополнительной настройки, а её клиентский аккаунт может создавать звонки в `universal.universal`. Сначала создайте конфигурацию клиента для участника и отправьте ему немного XOR. Каждый приватный шаг содержит доказательство с нулевым разглашением и стоит в локальной сети около 20 XOR, поэтому на один звонок хватит 100 XOR:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

Организатор создаёт звонок и приглашает участника:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

Участник присоединяется и выходит, используя собственные конфигурацию клиента и файл секрета:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

Организатор сообщает об использовании и завершает звонок. Указанное время не может превышать фактическую длительность звонка:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI создаёт файл секрета при первом использовании. Сохраните его: тот же секрет нужен, чтобы выйти из звонка или завершить его. `app kaigi show` выводит данные звонка, а `app kaigi standing` — ваше собственное участие в нём.

`scripts/kaigi_demo.sh` в репозитории Iroha проводит полный приватный звонок во временной сети.

## Подготовка интеграции {#prepare-the-integration}

Далее на этой странице используется JavaScript SDK. В Python, Swift, Kotlin, Java, C# и Rust есть те же функции для доказательств и инструкций. В Rust начните с модуля `iroha::kaigi`. В остальных начните с `KaigiPrivateCallsV1`, `KaigiBlindingV1` и `KaigiSessionCallsV1`.

Используйте JavaScript SDK и нативное дополнение из той же ревизии исходного кода, что и узел. Сначала [соберите пакет](/ru/guide/tutorials/javascript.md) вместе с его нативным дополнением.

Для `buildKaigiAuthorizationProofV1` и `buildKaigiUsageProofV1` нужна нативная привязка Node. Код в браузере должен обращаться к доверенному компоненту локального приложения, который отвечает за создание доказательств и подписание. Точка входа для браузера эти доказательства не создаёт.

В сети, которая принимает приватные звонки, есть два ключа проверки: один для действий жизненного цикла, другой для использования. Они указаны в параметре реестра `zk_validity_policy_v1`, в полях `proofs.kaigi_authorization_vk` и `proofs.kaigi_usage_vk`. Установите оба ключа в генезис-блоке. К конфигурации узла они не относятся.

## Получение достоверного контекста {#read-the-authoritative-context}

Доказательство действительно только для точного состояния звонка. Прочитайте это состояние из Torii непосредственно перед созданием доказательства:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` — это текстовая форма `<domain>:<call-name>`, например `universal.universal:standup`. Запрос подписывается, и ответ касается только аккаунта, который его подписал. Для неизвестного звонка метод возвращает `null`.

| Поле | Назначение |
| --- | --- |
| `admission_granted` | Позволяет ли звонок присоединиться этому аккаунту |
| `original_account_id` | `subjectId` доказательства |
| `sequence` | `participationSequence` доказательства |
| `active_commitment_hex` | Ваш сохранённый коммитмент; нужен для выхода или завершения |
| `roster_root_hex` | `preRosterRoot` для доказательств завершения и использования, которые создаёт организатор |

Поле `host_account_id` есть только в ответе организатору и участникам. Тот, кто присоединяется впервые, берёт ID аккаунта организатора из приглашения.

Каждое действие привязывает свою часть состояния:

| Действие | Привязанное состояние | Когда доказательство устаревает |
| --- | --- | --- |
| `hostCreate` | Нулевой порядковый номер и корень пустого состава `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | Имя занимает другой звонок |
| `join` | Порядковый номер участника без сохранённого коммитмента | Меняется ваше собственное участие |
| `leave` | Порядковый номер участника и сохранённый коммитмент | Меняется ваше собственное участие |
| `hostEnd` | Нулевой порядковый номер, сохранённый коммитмент организатора и корень состава | Меняется корень состава |

Участник начинает с порядкового номера один. Выход расходует этот номер, а при повторном присоединении используется следующий. При смене ключа аккаунта исходный субъект и порядковый номер сохраняются. Действующий аккаунт-преемник подписывает транзакцию и передаёт свой первый ID аккаунта в `originalAccountId`.

## Создание и добавление доказательства присоединения {#generate-and-attach-a-join-proof}

Следующая функция создаёт инструкцию присоединения. Слой кошелька подписывает транзакцию вместе с оплатой комиссии, отправляет её и ждёт окончательности.

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` — это секрет участника. Его создаёт `generateKaigiBlindingV1()`. Храните его в защищённом хранилище кошелька, потому что тот же секрет нужен для выхода из звонка. Функция доказательства очищает полученный массив, поэтому в примере передаётся копия.

Возвращаемые коммитмент, нуллификатор и авторизация — это канонические байты скаляров Pasta. Обёртки коммитментов содержат только `commitment`, обёртки нуллификаторов — только `digest`. В JSON каждый скаляр представлен массивом ровно из 32 байтов. Сохраняйте все биты и отклоняйте неканонические значения. Не преобразуйте полученные скаляры через тип реестра `Hash`, не приводите произвольные байты по модулю поля и не добавляйте в эти обёртки подсказки о личности.

## Завершение жизненного цикла {#complete-the-lifecycle}

Каждой из приватных инструкций `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` и `EndKaigi` нужна полная четвёрка: коммитмент, нуллификатор, корень состава и доказательство. Используйте соответствующее действие в `buildKaigiAuthorizationProofV1` и передайте полученные артефакты соответствующему построителю инструкции:

- Для создания используется `privacyMode: { mode: "ZkRosterV1" }`.
- Для выхода также нужен `activeCommitment` — байты `active_commitment_hex`.
- Для завершения организатором также нужны `hostCommitment` — байты `active_commitment_hex` организатора — и `preRosterRoot`. Подписать инструкцию завершения без её доказательства недостаточно.

Приглашение и удаление, которые выполняет организатор, не содержат доказательства.

Если звонок изменился после создания доказательства, сеть отклоняет транзакцию и всё равно взимает за неё комиссию. `kaigiStaleStateV1(error)` возвращает значение, если доказательство организатора устарело: прочитайте контекст ещё раз и сгенерируйте новое доказательство. Если результат отправки неизвестен, сначала выясните окончательность исходной транзакции и итоговое состояние, а затем решайте, нужно ли ещё одно действие.

`torii.streamKaigiCallEvents(callId)` сообщает о событиях `roster_updated`, `ended`, `relay_manifest_updated` и `usage_updated`. Используйте его, чтобы обновлять отображение звонка.

## Запись использования с раскрытием организатора {#record-usage-with-the-host-opening}

Для приватного учёта использования нужно отдельное доказательство, построенное по схеме доказательства использования. Оно связывает то же сохранённое раскрытие организатора с сетью, звонком, исходным организатором, текущим корнем, индексом сегмента, которым управляет реестр, положительной длительностью, оплаченным газом и коммитментом использования. Прочитайте сохранённый коммитмент организатора и индекс следующего сегмента из аутентифицированного состояния. Для публичной длительности и платы за газ используйте точные значения `bigint`:

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

Организатор передаёт исходное защищённое раскрытие через `context.blinding`; функция при каждом вызове использует и очищает это изменяемое представление. Нативный генератор отклоняет раскрытие, которое не соответствует `context.hostCommitment`, и проверяет готовое доказательство целиком, прежде чем вернуть его. Отправляйте запись с действующим ключом подписи организатора и теми же публичными показателями. Допускают ли запись текущий корень, сегмент, политика проверки и правила оплаты, решается при допуске в реестр.

Отчёт об использовании — это статистика организатора. Никакие средства он не перемещает.

## Типизированные звонки: ключи медиаданных и оплата {#typed-calls-media-keys-and-payment}

Сеть может принять дополнение `iroha.kaigi.sessions.v1` решением управления. По умолчанию оно не активно. Звонки, созданные после этого, являются типизированными. Для типизированного звонка `getKaigiCall` возвращает `instance_hex`. Типизированный звонок добавляет:

| Возможность | Что она делает |
| --- | --- |
| Ключ медиаданных | Каждый участник регистрирует хеш отдельного ключа для зашифрованных медиаданных |
| Тариф | Организатор задаёт одну цену за минуту, которую нельзя изменить |
| Внесение средств | Участник платит заранее; больше этой суммы он потерять не может |
| Ваучер | Участник подписывает, сколько миллисекунд обслуживания он получил |
| Требование оплаты | Организатор получает оплату за подтверждённое время, но не более времени, проведённого в звонке |
| Возврат средств | Остаток внесённой суммы возвращается участнику |
| Удаление | Закрытый звонок доступен для чтения семь дней, после чего его может удалить кто угодно |

Участник вносит средства, указывая ровно те тариф и экземпляр, которые сообщает Torii, а затем подписывает ваучеры на эту сумму:

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

Покажите тариф пользователю, прежде чем отправлять транзакцию внесения средств. Поле `call.tariff` отсутствует, пока организатор не задал цену. `cumulativeMs` — это общее время обслуживания с момента внесения средств, поэтому каждый новый ваучер заменяет предыдущий. Отправьте ваучер организатору; организатор предъявляет его с помощью `buildClaimKaigiUsageInstruction`.

## Передача звука и видео {#carry-audio-and-video}

Аудио- и видеокодек предоставляет ваше приложение. Зашифрованное медиасоединение зависит от SDK:

- В Rust SDK оно есть. `iroha::kaigi::live::KaigiLive` следит за участниками типизированного звонка, создаёт и заменяет ключи и шифрует каждый кадр. При включённой функции `kaigi-soranet` медиаданные идут через ретранслятор SoraNet к концентратору из крейта `iroha_kaigi_route`. У концентратора никогда нет ключа медиаданных.
- В других SDK его нет. Они создают инструкции реестра и доказательства, а медиасоединение и сигнальное соединение обеспечивает ваше приложение.

Для обмена ключами используется X25519, который не защищает от будущего квантового компьютера.

Реестр ретрансляторов (`RegisterKaigiRelay`, `SetKaigiRelayManifest` и `ReportKaigiRelayHealth`) хранит сведения об операторах ретрансляторов и маршрутах, состоящих из трёх–восьми ретрансляторов. SDK не отправляет медиаданные по такому маршруту.

## Ограничения и готовность к развёртыванию {#limits-and-deployment-qualification}

Для звонка в сети без дополнения типизированных звонков действуют следующие лимиты:

| Ресурс | Максимум |
| --- | --- |
| Одновременные участники | `4096` |
| Сохраняемые приватные субъекты | `4096` |
| Нуллификаторы действий | `8194` |
| Коммитменты использования | `4096` |
| Закодированная запись | `1 MiB` |
| Время существования | 24 часа |

Закодированная запись также должна укладываться в настроенный лимит метаданных. При допуске резервируются место и нуллификаторы для выхода каждого текущего участника и для завершения звонка организатором. Сохранённая история не вытесняется ради новых действий. Имя такого звонка больше никогда нельзя использовать.

Типизированный звонок также допускает 4096 участников одновременно и длится не более 24 часов. Он не ведёт список нуллификаторов и хранит до 65 536 записей об участии.

В каждой схеме доказательства ровно один столбец публичных входных данных:

| Схема доказательства | Схема данных | Размер области | Строки |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Узлы сравнивают каждую публичную строку с достоверным контекстом и применяют политику проверки, утверждённую управлением.

Приватные звонки Kaigi не готовы к промышленной эксплуатации. Доказательствам ещё нужен независимый криптографический аудит, а полный жизненный цикл нужно проверить в развёртывании с четырьмя валидаторами.
