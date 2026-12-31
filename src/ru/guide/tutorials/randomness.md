---
translation_locale: ru
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Детерминизм и случайность в Kotodama {#determinism-and-randomness-in-kotodama}

Каждый валидатор должен получить один и тот же результат из транзакции и зафиксированного состояния. Контракт не может использовать в качестве входных данных консенсуса локальные часы, генератор случайных чисел операционной системы, ответ сети или результат, зависящий от оборудования.

`context::block_height()` возвращает высоту формируемого блока. `context::transaction_time_ms()` возвращает время создания подписанной транзакции, которое подписант выбирает в пределах допуска узла при приёме; вызов из триггера вместо этого получает время создания заголовка блока. Используйте высоты блоков для сроков, на которые подписант не должен влиять. Оба значения предсказуемы и не дают секретной случайности.

## Сиды конкретной эпохи {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` читает зафиксированный сид для этой конкретной неотрицательной эпохи. Имеющийся сид содержит ровно 32 байта. Компилятор отклоняет литералы эпох вне допустимого диапазона. Эпоха, переданная во время выполнения вне диапазона `0..=18446744073709551615`, вызывает прерывание; эпоха без зафиксированного сида возвращает `Option::none`. Неявного возврата к последнему сиду нет. В `koto test` тестовое действие `vrf_epoch_seed(epoch, seed)` задаёт сид для одной конкретной эпохи; эпохи без тестового сида читаются как `Option::none`.

Опубликованный сид является публичным. Его хеширование даёт другое детерминированное публичное значение. Протокол, использующий будущий сид, должен зафиксировать своих участников и входные данные до того, как этот сид станет известен, и определить, что происходит, если публикация задерживается.

## Фиксация перед раскрытием {#commit-before-reveal}

Обязательство скрывает выбор, пока не раскрыт его `nonce`. Сгенерируйте непредсказуемый `nonce` на клиенте, храните его в секрете на этапе обязательств и хешируйте типизированную запись, которая связывает `choice` с его `player` и `contract`.

`codec::encode` возвращает канонический Norito `EntrypointReturnRecordV1`, содержащий хеш точной схемы публичного значения и закодированные атомы значения. Хеш схемы включает номинальную идентичность типа, порядок полей и типы вложенных значений. Это исключает неоднозначную конкатенацию строк, а также даёт идентификаторам аккаунтов каноническое байтовое представление.

Этот пример открывает один фиксированный раунд. Он принимает одно обязательство от каждого игрока, закрывает приём обязательств до начала раскрытий, проверяет весь прообраз и удаляет обязательство после его успешного раскрытия. Он выдаёт событие с раскрытым выбором; он не распределяет призы и не превращает необязательное раскрытие в несмещённую случайность.

```kotodama file=commit_reveal.ko
seiyaku CommitReveal {
    error enum CommitmentError {
        InvalidWindow = 1,
        CommitClosed = 2,
        RevealClosed = 3,
        InvalidDigest = 4,
        Duplicate = 5,
        Missing = 6,
        InvalidNonce = 7,
        Mismatch = 8,
    }

    struct Commitment {
        string domain,
        bytes contract,
        AccountId player,
        int choice,
        bytes nonce,
    }

    event Revealed {
        AccountId player,
        int choice,
    }

    state int commit_deadline;
    state int reveal_deadline;
    state StateMap<AccountId, bytes> Commitments;

    hajimari(int commit_until, int reveal_until) {
        require(context::block_height() < commit_until, CommitmentError::InvalidWindow);
        require(commit_until < reveal_until, CommitmentError::InvalidWindow);
        commit_deadline = commit_until;
        reveal_deadline = reveal_until;
    }

    fn commitment_digest(bytes contract, AccountId player, int choice, bytes nonce) -> bytes {
        require(bytes::len(value: nonce) >= 32, CommitmentError::InvalidNonce);
        require(bytes::len(value: nonce) <= 256, CommitmentError::InvalidNonce);
        return crypto::blake2b256(
            value: codec::encode(
                value: Commitment {
                    domain: "KotodamaCommitRevealV1",
                    contract: contract,
                    player: player,
                    choice: choice,
                    nonce: nonce,
                },
            ),
        );
    }

    view fn address() authorize(anyone) -> bytes {
        return context::seiyaku_address();
    }

    view fn digest_for(
        bytes contract,
        AccountId player,
        int choice,
        bytes nonce,
    ) authorize(anyone) -> bytes {
        return commitment_digest(contract: contract, player: player, choice: choice, nonce: nonce);
    }

    kotoage fn commit(bytes digest) authorize(anyone) {
        require(context::block_height() <= commit_deadline, CommitmentError::CommitClosed);
        require(bytes::len(value: digest) == 32, CommitmentError::InvalidDigest);
        let player = context::authority();
        require(!Commitments.contains(key: player), CommitmentError::Duplicate);
        Commitments[player] = digest;
    }

    kotoage fn reveal(int choice, bytes nonce) authorize(anyone) {
        require(context::block_height() > commit_deadline, CommitmentError::RevealClosed);
        require(context::block_height() <= reveal_deadline, CommitmentError::RevealClosed);
        let player = context::authority();
        let expected = Commitments.get(key: player).expect(CommitmentError::Missing);
        let actual = commitment_digest(
            contract: context::seiyaku_address(),
            player: player,
            choice: choice,
            nonce: nonce,
        );
        require(actual == expected, CommitmentError::Mismatch);
        let _ = Commitments.remove(key: player);
        emit Revealed {
            player: player,
            choice: choice,
        };
    }
}
```

Запустите `digest_for` локально с соответствующим артефактом, чтобы подготовить обязательство. Передайте предполагаемый адрес развёртывания в качестве байтового аргумента `contract`: его канонический 60-байтовый текст `irohac1…` в кодировке UTF-8, а не обёртку Norito и не хеш кода контракта. Представление `address` возвращает эти публичные байты и не принимает секретных входных данных. Чистое представление `digest_for` не читает локальный контекст вызова, поэтому автономная VM может подготовить ровно тот дайджест, который проверяет предполагаемый экземпляр. Другой адрес экземпляра или другой игрок даёт другое обязательство. **Не отправляйте `nonce` на удалённую конечную точку представления до этапа раскрытия.** `nonce` в последующей транзакции раскрытия публичен по замыслу. Клиент, который сам кодирует значение, должен использовать схему `Commitment` точного артефакта и канонический формат записи значения Norito.

Тест использует только детерминированные тестовые байты. Генерируйте производственные значения `nonce` с помощью криптографически стойкого генератора случайных чисел клиента.

```kotodama file=commit_reveal.test.ko test
module CommitRevealTests {
    koto_test { target: "commit_reveal.ko" }

    fixture players {
        actor("alice");
        actor("bob");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "players")]
    fn commitment_binds_the_player_and_closes_after_reveal() {
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 10,
                reveal_until: 20,
            },
        );
        let nonce = b"0123456789abcdef0123456789abcdef";
        let player = test::actor_account(actor: "alice");
        let target = test::invoke_kotoage(kotoage: "address", arguments: {});
        let digest = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: target,
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        let other_a = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: b"irohac1qyqqqqqqqqqqqq8y2pcrtkxvkrn5nt74kjjkjcst6kc56qcqa2dqp",
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        let other_b = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: b"irohac1qyqqqqqqqqqqqqpze5aq5vfxha4qlvu4q80e0ff4yesw50c37z96q",
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        test::assert(other_a != other_b);
        test::invoke_kotoage_as(actor: "alice", kotoage: "commit", arguments: { digest: digest });
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: digest },
            expected: CommitmentError::Duplicate,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::RevealClosed,
        );
        test::invoke_kotoage_as(actor: "bob", kotoage: "commit", arguments: { digest: digest });
        test::set_block_height(height: 11);
        test::expect_reject_as(
            actor: "bob",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::Mismatch,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 8,
                nonce: nonce,
            },
            expected: CommitmentError::Mismatch,
        );
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::Missing,
        );
    }

    #[test(fixture = "players")]
    fn deadlines_and_nonce_bounds_are_enforced() {
        test::expect_reject_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 0,
                reveal_until: 20,
            },
            expected: CommitmentError::InvalidWindow,
        );
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 10,
                reveal_until: 20,
            },
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: b"short" },
            expected: CommitmentError::InvalidDigest,
        );
        let player = test::actor_account(actor: "alice");
        let target = test::invoke_kotoage(kotoage: "address", arguments: {});
        test::expect_reject_as(
            actor: "alice",
            kotoage: "digest_for",
            arguments: {
                contract: target,
                player: player,
                choice: 7,
                nonce: b"short",
            },
            expected: CommitmentError::InvalidNonce,
        );
        test::set_block_height(height: 21);
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: b"0123456789abcdef0123456789abcdef" },
            expected: CommitmentError::CommitClosed,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: b"0123456789abcdef0123456789abcdef",
            },
            expected: CommitmentError::RevealClosed,
        );
    }
}
```

Участники могут не раскрывать свои значения, увидев выбор других. Приложениям, которые объединяют раскрытия, нужны явный срок, правило для отсутствующих раскрытий и любые экономические санкции, которых требует их протокол. Одна лишь схема «фиксация — раскрытие» не решает эту проблему стимулов.

Базовый синтаксис языка и тестов описан в [обзоре Kotodama](./kotodama.md). Тот же контракт и тест хранятся в закреплённом коммите как [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) и [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko).
