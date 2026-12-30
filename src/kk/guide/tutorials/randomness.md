---
translation_locale: kk
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama тіліндегі детерминизм және кездейсоқтық {#determinism-and-randomness-in-kotodama}

Әрбір валидатор транзакция мен бекітілген күйден бірдей нәтиже есептеуі керек. Келісімшарт жергілікті сағатты, операциялық жүйенің кездейсоқ сандар генераторын, желі жауабын немесе аппаратқа тән нәтижені консенсус кірісі ретінде пайдалана алмайды.

`context::block_height()` құрастырылып жатқан блоктың биіктігін қайтарады. `context::transaction_time_ms()` қол қойылған транзакцияның жасалу уақытын қайтарады, оны қол қоюшы түйіннің қабылдау шегінде өзі таңдайды; триггер шақыруы оның орнына блок тақырыбының жасалу уақытын алады. Қол қоюшы әсер ете алмауы тиіс мерзімдер үшін блок биіктіктерін пайдаланыңыз. Екі мән де болжамды және құпия кездейсоқтық бермейді.

## Нақты дәуір тұқымдары {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` дәл сол теріс емес дәуір үшін бекітілген тұқымды оқиды. Бар тұқым дәл 32 байттан тұрады. Компилятор ауқымнан тыс дәуір литералдарын қабылдамайды. Орындау кезінде `0..=18446744073709551615` ауқымынан тыс дәуір орындауды апатты түрде тоқтатады; бекітілген тұқымы жоқ дәуір `Option::none` қайтарады. Соңғы тұқымға жасырын түрде қайта оралу жоқ. `koto test` ішінде `vrf_epoch_seed(epoch, seed)` фикстура әрекеті бір нақты дәуірге тұқым береді; фикстура тұқымы жоқ дәуірлер `Option::none` ретінде оқылады.

Жарияланған тұқым ашық болады. Оның хэшін есептеу тағы бір детерминистік ашық мән береді. Болашақ тұқымды пайдаланатын хаттама сол тұқым белгілі болғанға дейін өз қатысушылары мен кірістерін бекітуі және жариялау кешіксе не болатынын анықтауы керек.

## Ашудан бұрын бекіту {#commit-before-reveal}

Міндеттеме таңдауды оның `nonce` мәні ашылғанға дейін жасырады. Клиентте болжауға болмайтын `nonce` жасаңыз, оны міндеттеме кезеңінде құпия сақтаңыз және `choice` мәнін оның `player` және `contract` мәндерімен байланыстыратын типтелген жазбаның хэшін есептеңіз.

`codec::encode` нақты ашық мән схемасының хэшін және кодталған мән атомдарын қамтитын канондық Norito `EntrypointReturnRecordV1` қайтарады. Схема хэші атаулы тип сәйкестігін, өрістердің ретін және кірістірілген мән типтерін қамтиды. Бұл жолдарды екіұшты біріктіруден аулақ болуға мүмкіндік береді және есептік жазба идентификаторларына канондық байттық көрініс береді.

Бұл мысал бір тұрақты раундты ашады. Ол әр ойыншыдан бір міндеттеме қабылдайды, ашулар басталмас бұрын міндеттемелерді қабылдауды жабады, бүкіл прообразды тексереді және сәтті ашылғаннан кейін міндеттемені жояды. Ол ашылған таңдауды оқиға ретінде шығарады; ол жүлделерді тағайындамайды және міндетті емес ашуды бейтарап кездейсоқтыққа айналдырмайды.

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

Міндеттемені дайындау үшін `digest_for` функциясын сәйкес артефактімен жергілікті түрде іске қосыңыз. `contract` байттар аргументі ретінде мақсатты орналастыру мекенжайын беріңіз: оның UTF-8 ретінде кодталған канондық 60 байттық `irohac1…` мәтінін, Norito қабықшасын немесе келісімшарттың код хэшін емес. `address` көрінісі осы ашық байттарды қайтарады және құпия кіріс қабылдамайды. Таза `digest_for` көрінісі жергілікті шақыру контекстін оқымайды, сондықтан офлайн VM мақсатты дана тексеретін дайджестті дәл дайындай алады. Басқа дана мекенжайы немесе ойыншы басқа міндеттеме береді. **Ашу кезеңіне дейін `nonce` мәнін қашықтағы көрініс соңғы нүктесіне жібермеңіз.** Кейінгі ашу транзакциясындағы `nonce` әдейі ашық болады. Мәнді өзі кодтайтын клиент артефактінің дәл `Commitment` схемасын және канондық Norito мән жазбасы пішімін пайдалануы керек.

Тест тек детерминистік фикстура байттарын пайдаланады. Өндірістік `nonce` мәндерін клиенттің криптографиялық тұрғыдан қауіпсіз кездейсоқ сандар генераторымен жасаңыз.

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

Қатысушылар басқа таңдауларды көргеннен кейін өз ашуларын ұстап қалуы мүмкін. Ашуларды біріктіретін қолданбаларға анық мерзім, ашпау жағдайына арналған ереже және олардың хаттамасы талап ететін кез келген экономикалық айыппұл қажет. Бекіту–ашу схемасының өзі бұл ынталандыру мәселесін шешпейді.

Тілдің негізгі синтаксисі мен тест синтаксисі үшін [Kotodama шолуын](./kotodama.md) қараңыз. Дәл осы келісімшарт пен тест бекітілген коммитте [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) және [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) ретінде қадағаланады.
