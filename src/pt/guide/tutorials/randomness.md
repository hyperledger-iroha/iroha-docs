---
translation_locale: pt
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Determinismo e aleatoriedade em Kotodama {#determinism-and-randomness-in-kotodama}

Cada validador deve calcular o mesmo resultado a partir de uma transação e do estado confirmado. Um contrato não pode usar um relógio local, o gerador aleatório do sistema operacional, uma resposta da rede nem um resultado específico do hardware como entrada de consenso.

`context::block_height()` retorna a altura do bloco que está sendo construído. `context::transaction_time_ms()` retorna o horário de criação da transação assinada, que o assinante escolhe dentro da tolerância de admissão do nó; uma chamada de gatilho recebe, em vez disso, o horário de criação do cabeçalho do bloco. Use alturas de bloco para prazos que um assinante não deve poder influenciar. Ambos os valores são previsíveis e não fornecem aleatoriedade secreta.

## Sementes de época exatas {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` lê a semente confirmada para essa época exata não negativa. Uma semente presente tem exatamente 32 bytes. O compilador rejeita literais de época fora do intervalo. Uma época em tempo de execução fora de `0..=18446744073709551615` gera uma exceção; uma época sem semente confirmada retorna `Option::none`. Não há alternativa implícita para a semente mais recente. Em `koto test`, a ação de dados de teste `vrf_epoch_seed(epoch, seed)` semeia uma época exata; épocas sem semente de teste são lidas como `Option::none`.

Uma semente publicada é pública. Aplicar um hash a ela produz outro valor público determinístico. Um protocolo que usa uma semente futura deve comprometer seus participantes e entradas antes que essa semente se torne conhecida, e definir o que acontece se a publicação atrasar.

## Comprometer antes de revelar {#commit-before-reveal}

Um compromisso oculta uma escolha até que seu `nonce` seja divulgado. Gere um `nonce` imprevisível no cliente, mantenha-o privado durante a fase de compromisso e calcule o hash de um registro tipado que vincule `choice` ao seu `player` e ao seu `contract`.

`codec::encode` retorna um `EntrypointReturnRecordV1` canônico do Norito que contém o hash do esquema exato do valor público e os átomos do valor codificado. O hash do esquema inclui a identidade nominal do tipo, a ordem dos campos e os tipos de valores aninhados. Isso evita concatenações ambíguas de strings e também dá aos identificadores de conta uma representação canônica em bytes.

Este exemplo abre uma rodada fixa. Ele aceita um compromisso por jogador, fecha os compromissos antes que as revelações comecem, verifica toda a pré-imagem e remove um compromisso após sua revelação bem-sucedida. Ele emite a escolha revelada; não atribui prêmios nem transforma uma revelação opcional em aleatoriedade imparcial.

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

Execute `digest_for` localmente com o artefato correspondente para preparar o compromisso. Passe o endereço implantado pretendido como argumento de bytes `contract`: seu texto canônico `irohac1…` de 60 bytes codificado como UTF-8, não um invólucro Norito nem o hash de código do contrato. A visão `address` retorna esses bytes públicos e não recebe nenhuma entrada secreta. A visão pura `digest_for` não lê o contexto de invocação local, portanto uma VM offline pode preparar exatamente o resumo criptográfico que a instância pretendida verifica. Um endereço de instância ou um jogador diferente produz um compromisso diferente. **Não envie o `nonce` para um endpoint de visão remoto antes da fase de revelação.** O `nonce` em uma eventual transação de revelação é público por definição. Um cliente que codifica o valor por conta própria deve usar o esquema `Commitment` do artefato exato e o formato canônico de registro de valores do Norito.

O teste usa apenas bytes de dados de teste determinísticos. Gere os valores `nonce` de produção com o gerador aleatório criptograficamente seguro do cliente.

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

Os participantes podem reter suas revelações depois de ver outras escolhas. Aplicações que combinam revelações precisam de um prazo explícito, de uma regra para revelações ausentes e de qualquer penalidade econômica que seu protocolo exija. O esquema de compromisso e revelação, por si só, não resolve esse problema de incentivos.

Para a sintaxe básica da linguagem e dos testes, consulte o [percurso pelo Kotodama](./kotodama.md). O mesmo contrato e o mesmo teste são mantidos no commit fixado como [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) e [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko).
