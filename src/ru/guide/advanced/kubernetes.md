---
translation_locale: ru
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Запуск Iroha в Kubernetes {#run-iroha-on-kubernetes}

В этом руководстве в Kubernetes запускается сеть из четырёх валидаторов. У каждого валидатора свой StatefulSet, свой том, свои ключи и своё сетевое имя.

Вам понадобятся:

- кластер со StorageClass, который предоставляет постоянные тома
- `kubectl`, а также бинарные файлы `kagami` и `iroha` на вашем компьютере
- образ, в котором есть `iroha3d` из той же сборки, что и `kagami`. Указывайте образ по дайджесту, чтобы перенос тега на другой образ не мог изменить валидатор

Если вы хотите только попробовать Iroha, используйте [локальную сеть](/ru/get-started/launch-iroha.md). Для неё кластер не нужен.

## Особенности Kubernetes {#what-is-different-on-kubernetes}

Валидатор — это не сервис без состояния. Эти правила объясняют, почему манифесты ниже устроены именно так:

| Правило | Причина |
| --- | --- |
| Один StatefulSet с одной репликой для каждого валидатора | У каждого валидатора свой ключ. StatefulSet никогда не запускает второй под, пока существует первый |
| Никогда не задавайте для валидатора больше одной реплики | Два пода с одним ключом могут подписать два противоречащих друг другу голоса |
| Никогда не удаляйте под принудительно, если узел кластера, на котором он работает, не отвечает | Старый под может всё ещё работать с тем же ключом |
| Копируйте файлы на том перед запуском | Kubernetes монтирует объекты Secrets и ConfigMaps как символические ссылки. `iroha3d` отклоняет файл узла или закрытый ключ, если это символическая ссылка |
| Не задавайте `fsGroup` | Этот параметр открывает том для записи группе. `iroha3d` отклоняет закрытый ключ в таком каталоге |
| Публикуйте адреса подов, которые ещё не готовы | Валидаторы должны находить друг друга, даже пока некоторые из них запускаются или догоняют сеть |

Дополнительные реплики не ускоряют сеть. Чтобы изменить число валидаторов, нужна новая сеть, а в сети NPoS — выборы. См. [Управление узлами](/ru/guide/configure/peer-management.md).

## 1. Создайте ключи и генезис {#_1-create-the-keys-and-genesis}

Выполните эти команды на своём компьютере. Публичный адрес валидатора — это имя DNS, которое получит его Service. Torii должен принимать соединения от других подов, поэтому он слушает на всех интерфейсах:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

Каждая команда выводит строку `validator:`, в которой есть только открытые значения. Создайте сеть из этих четырёх строк:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

Поместите файлы сети рядом с собственным файлом каждого узла и проверьте результат. Для проверки на вашем компьютере нужен `iroha3d` из той же сборки:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

В промышленной эксплуатации каждая организация сама выполняет `kagami node init` и отправляет только свою строку `validator:`. Тогда её ключи никогда не покидают её собственный кластер.

## 2. Загрузите файлы в кластер {#_2-load-the-files-into-the-cluster}

Создайте для каждого валидатора один Secret и один ConfigMap с его открытыми файлами. Функция `load_files` также заменяет существующий ConfigMap, поэтому после изменения её можно вызвать снова:

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

Secret защищён не лучше, чем сам ваш кластер. Включите шифрование при хранении и ограничьте круг тех, кто может читать объекты Secret и выполнять команды в пространстве имён. Для более сильной защиты доставляйте те же файлы с помощью менеджера секретов.

Каталоги `nodes` и `network` содержат закрытые ключи, в том числе в `network/client.toml` и `network/secrets`. Не добавляйте их в систему контроля версий и загружайте в кластер только указанные выше файлы.

:::

## 3. Добавьте скрипты запуска {#_3-add-the-start-scripts}

`prepare.sh` выполняется до запуска узла. Он копирует файлы на том и задаёт для них владельца и права доступа, которых требует `iroha3d`. `start.sh` запускает узел.

Сохраните этот файл как `scripts.yaml`:

<<< @/public/examples/kubernetes/scripts.yaml

Скрипты осторожно обращаются с первым запуском. Новый валидатор должен заявить, что его ключ ещё никогда ничего не подписывал. Валидатор, который потерял свой том, заявлять этого не должен, потому что его ключ мог раньше подписывать голоса. Скрипты не могут отличить один случай от другого, поэтому под с пустым томом ждёт, пока вы не примете решение.

## 4. Добавьте валидаторы {#_4-add-the-validators}

Сохраните этот файл как `validator.yaml`. Это шаблон для одного валидатора:

<<< @/public/examples/kubernetes/validator.yaml

`prepare` выполняется от имени root, потому что только root может передать файлы пользователю узла. Сам узел работает от имени пользователя 1001 без дополнительных привилегий. Пространство имён, в котором обязателен уровень Pod Security `restricted`, отклоняет этот init-контейнер. Используйте уровень `baseline`.

Примените скрипты и манифесты всех четырёх валидаторов:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. Запустите сеть в первый раз {#_5-start-the-network-for-the-first-time}

Теперь все поды ждут в контейнере `prepare`:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

Это новая сеть, поэтому ни один ключ ещё ничего не подписывал. Создайте для каждого валидатора файл-маркер первого запуска:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

Скрипт запуска использует маркер один раз и удаляет его. Дождитесь готовности всех валидаторов:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. Проверьте сеть {#_6-check-the-network}

Перенаправьте порт Torii одного валидатора на свой компьютер:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

В другом терминале прочитайте его состояние:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

Повторяйте команду, пока значение `peers` не станет равно `3`: тогда этот валидатор соединён с тремя остальными. Установка соединений может занять несколько секунд. Затем отправьте первую транзакцию с помощью клиента, который создала команда `kagami network create`:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## Пробы {#probes}

| Проба | Путь | Что означает |
| --- | --- | --- |
| Запуск (startup), работоспособность (liveness) | `/livez` | Процесс отвечает. О консенсусе это ничего не говорит |
| Готовность (readiness) | `/readyz` | Собственный процесс консенсуса узла работает. Иначе узел отвечает `503`, а причина указана в его журнале |

Не используйте `/readyz` как пробу работоспособности (liveness). Узел, который запускается или догоняет сеть, некоторое время не готов, и Kubernetes перезапускал бы его раньше, чем он успеет закончить.

`Ready` не означает, что сеть продвигается вперёд. Если не работают два из четырёх валидаторов, два остальных всё равно отвечают `Ready`, но ни одна транзакция не применяется. Следите также за значением `blocks` в `/status`.

## Доступ для приложений {#give-applications-access}

Не направляйте публичный трафик на валидаторы. Запустите для него один или несколько наблюдателей:

1. Создайте файлы наблюдателя командой `kagami node init` и скопируйте файлы сети, как показано выше.
2. Задайте `role = "observer"` в таблице `[sumeragi]` его файла `config.toml` и настройте валидаторы так, чтобы они его приняли. Оба шага описаны в разделе [Добавление наблюдателя](/ru/guide/configure/peer-management.md#add-an-observer).
3. Создайте те же объекты, что и для валидатора. Наблюдатель никогда не голосует, поэтому создайте маркер `sumeragi-reanchor`, а не `sumeragi-first-boot`.
4. Направьте Ingress или балансировщик нагрузки с TLS на порт 8080 наблюдателя.

Разрешите доступ к порту 1337 только между узлами. Это можно обеспечить с помощью [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/).

## Валидаторы в разных кластерах {#validators-in-different-clusters}

Имя, которое заканчивается на `.svc.cluster.local`, работает только внутри одного кластера. Если валидаторы находятся в разных кластерах, дайте каждому из них постоянное публичное имя или адрес для порта 1337, например с помощью Service типа `LoadBalancer`. Укажите это имя в `--public-address` до создания сети.

## Изменение работающей сети {#change-a-running-network}

Работайте только с одним валидатором за раз. Сеть из четырёх валидаторов остаётся доступной, когда не работает один из них, но не когда не работают два. PodDisruptionBudget в `scripts.yaml` защищает вас и тогда, когда кто-то выводит узел кластера из работы (drain).

**Изменение параметра.** Отредактируйте файл, проверьте его, замените ConfigMap и перезапустите под:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**Обновление `iroha3d`.** Сначала проверьте, что новая сборка воспроизводит цепочку. Выполните шаги из раздела [Проверка файлов перед обновлением](/ru/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade). Затем задайте новый образ в одном StatefulSet, дождитесь, пока под станет готов, а его высота совпадёт с высотой остальных, и переходите к следующему.

**Не меняйте** файлы генезиса и ключи работающей сети. Валидатор с другим генезисом относится к другой сети.

## Если том потерян или восстановлен {#when-a-volume-is-lost-or-restored}

Если том пуст, под снова ждёт в `prepare`. Теперь не создавайте маркер `sumeragi-first-boot`: ключ уже подписывал голоса.

- **Том потерян.** Создайте маркер повторного закрепления ключа. Узел загрузит цепочку и не будет ничего подписывать, пока работающие валидаторы заново не запишут его ключ:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **Вы восстановили том из снимка.** Снимок может содержать старые записи безопасности. Создайте маркер восстановленного хранилища до первого запуска после восстановления:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  Под ждёт решения, только если этих записей нет. Перед восстановлением уменьшите число реплик StatefulSet до нуля и для этого запуска задайте в `validator.yaml` параметр `WAIT_FOR_DECISION` со значением `always`.

Восстанавливайте одновременно не более одного валидатора из четырёх. См. [Восстановление валидатора](/ru/guide/best-practices/operations.md#validator-recovery).

## Устранение неполадок {#troubleshooting}

| Что вы видите | Что проверить |
| --- | --- |
| Под остаётся в состоянии `Init:0/1` | Прочитайте журнал `prepare`. Под ждёт вашего решения о первом запуске |
| В журнале сказано, что каталог доступен для записи другим пользователям | Удалите `fsGroup` из пода |
| В журнале сказано, что файл — это символическая ссылка | Узел читает смонтированный Secret или ConfigMap напрямую. Сначала скопируйте файл, как это делает `prepare.sh` |
| Под работает, но никогда не становится готовым | Прочитайте его журнал. В нём указана причина |
| Значение `peers` остаётся меньше `3` | Проверьте, что имя DNS каждого Service разрешается, что порт 1337 открыт между подами и что `genesis.expected_hash` одинаков на всех валидаторах |
| Один валидатор готов, но не голосует | У него нет маркера первого запуска, или он потерял свои данные. См. [Восстановление валидатора](/ru/guide/best-practices/operations.md#validator-recovery) |

## Связанные страницы {#related-pages}

- [Управление узлами](/ru/guide/configure/peer-management.md)
- [Запуск непосредственно на хосте](/ru/guide/advanced/running-iroha-on-bare-metal.md)
- [Производительность и метрики](/ru/guide/advanced/metrics.md)
- [`iroha3d` CLI](/ru/reference/iroha3d-cli.md)
