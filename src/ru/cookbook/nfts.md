---
translation_locale: ru
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## Результат {#outcome}

Просмотрите состояние NFT в Taira, затем зарегистрируйте, обновите, передайте и запросите уникальный NFT в сгенерированной локальной сети. В примере используются полный ID NFT вида `name$domain.dataspace` и канонические ID владельцев в формате I105.

## Предварительные требования {#prerequisites}

- `curl`, `jq` и текущие бинарные файлы `iroha`, `kagami` и `musubi`.
- Доступ к Taira только для чтения.
- Для операций записи — сгенерированная локальная сеть из раздела [Запуск Iroha](/ru/get-started/launch-iroha.md) с файлом `./localnet/client.toml` и Torii по адресу `http://127.0.0.1:8080`.

## Шаги {#steps}

### 1. Изучите публичную коллекцию Taira {#_1-inspect-the-public-taira-collection}

Пустая страница — это успешное чтение: на запрошенной странице просто нет видимых NFT.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT — это уникальные записи, а не числовые балансы. У них есть ID, один владелец и компактный словарь значений JSON. Коллекция называет этот словарь `metadata`, а запись NFT и `iroha` CLI — `content`.

### 2. Подготовьте локальные ID владельцев {#_2-prepare-local-owner-ids}

Каждый NFT относится к домену, и регистрировать в нём NFT может владелец домена. Получите домен для аккаунта локального клиента:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Выведите ID аккаунта клиента, не раскрывая его закрытый ключ, затем создайте второй аккаунт, который получит NFT:

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

Если вы уже выполняли другой рецепт в этой сети, пропустите команды `musubi`, `kagami` и `account register` и только задайте переменные.

Разделитель `$` входит в текстовую форму NFT. Сохраняйте полный суффикс домена и пространства данных `docs.universal`.

### 3. Зарегистрируйте NFT с начальным содержимым {#_3-register-the-nft-with-initial-content}

CLI читает начальный объект JSON из стандартного ввода. Владельцем становится текущий полномочный аккаунт.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Обновите содержимое по ключам {#_4-update-the-content-map}

Значения метаданных имеют формат JSON. Установка ключа добавляет или заменяет только эту запись; она не заменяет всю запись NFT.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Передайте владение {#_5-transfer-ownership}

Укажите оба канонических ID аккаунтов I105. Псевдоним нужно разрешить, прежде чем использовать его в `--from` или `--to`.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Граница разрешений

Те же команды работают в Taira с `taira.client.toml` и доменом, который арендует там ваш аккаунт. Аккаунту, который не владеет доменом или NFT, нужно точное разрешение: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` или `CanModifyNftMetadata`.

:::

### 6. Используйте NFT в контракте {#_6-use-nfts-in-a-contract}

Для процессов, которыми управляет контракт, Kotodama предоставляет типизированные вызовы хоста для NFT. Этот пример регистрирует NFT, передаёт его, обновляет его содержимое и удаляет его:

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

Два постоянных ID аккаунтов — это тестовые значения, а не `CURRENT_OWNER` и `NEW_OWNER` из примера для CLI. В контракте приложения принимайте аккаунты как аргументы, затем скомпилируйте, протестируйте, разверните и вызовите контракт, следуя разделу [Смарт-контракты](./smart-contracts.md). Контракт действует от имени собственного аккаунта в реестре, поэтому этому аккаунту нужны права на домен и на NFT.

## Проверка {#verify}

Прочитайте NFT напрямую и убедитесь, что его владелец изменился, а содержимое осталось при нём:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Чтобы найти все NFT, которыми владеет аккаунт, отфильтруйте коллекцию:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Устранение неполадок {#troubleshooting}

- Всегда записывайте ID NFT в полной форме `name$domain.dataspace`. В командной оболочке заключайте его в одинарные кавычки, чтобы `$` не раскрывался.
- Повторная регистрация того же ID NFT отклоняется. Используйте новую локальную сеть или выберите постоянный новый ID для отдельной записи.
- На стандартный ввод нужно подавать метаданные в правильном формате JSON. Строка оболочки без кавычек JSON не является значением метаданных.
- Перевод, подписанный аккаунтом, отличным от текущего владельца, требует владения доменом NFT или точного разрешения `CanTransferNft`; изменение `--from` не изменяет криптографического подписанта.
- Передача изменяет только `owned_by`. Обновление метаданных и отмена регистрации остаются за владельцем домена или аккаунтом, имеющим `CanModifyNftMetadata` или `CanUnregisterNft` для этого NFT; новый владелец может передать его дальше.
- Taira может вернуть пустую коллекцию NFT. Не считайте `items: []` доказательством того, что инструкции NFT недоступны.

## Исходный код и связанные документы {#source-and-related-docs}

- [Интеграционные тесты NFT на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Тесты вызовов хоста Kotodama для NFT на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Точные тестовые данные жизненного цикла NFT для Kotodama на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Тесты примеров документации Kotodama на закрепленной версии исходного кода](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/ru/blockchain/nfts.md)
- [Метаданные](/ru/blockchain/metadata.md)
- [Инструкции](/ru/blockchain/instructions.md)
- [Токены разрешений](/ru/reference/permissions.md)
