---
translation_locale: es
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Determinismo y aleatoriedad en Kotodama {#determinism-and-randomness-in-kotodama}

Cada validador debe calcular el mismo resultado a partir de una transacción y del estado confirmado. Un contrato no puede usar un reloj local, el generador aleatorio del sistema operativo, una respuesta de red ni un resultado específico del hardware como entrada de consenso.

`context::block_height()` devuelve la altura del bloque que se está construyendo. `context::transaction_time_ms()` devuelve la hora de creación de la transacción firmada, que el firmante elige dentro de la tolerancia de admisión del nodo; una llamada de disparador recibe en su lugar la hora de creación de la cabecera del bloque. Use alturas de bloque para plazos en los que un firmante no deba poder influir. Ambos valores son predecibles y no proporcionan aleatoriedad secreta.

## Semillas exactas de época {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` lee la semilla confirmada para esa época exacta no negativa. Una semilla presente tiene exactamente 32 bytes. El compilador rechaza los literales de época fuera de rango. Una época en tiempo de ejecución fuera de `0..=18446744073709551615` genera una excepción; una época sin semilla confirmada devuelve `Option::none`. No hay ninguna alternativa implícita a la semilla más reciente. En `koto test`, la acción de datos de prueba `vrf_epoch_seed(epoch, seed)` siembra una época exacta; las épocas sin semilla de prueba se leen como `Option::none`.

Una semilla publicada es pública. Aplicarle un hash produce otro valor público determinista. Un protocolo que use una semilla futura debe comprometer a sus participantes y sus entradas antes de que esa semilla se conozca, y definir qué ocurre si la publicación se retrasa.

## Comprometerse antes de revelar {#commit-before-reveal}

Un compromiso oculta una elección hasta que se revela su `nonce`. Genere un `nonce` impredecible en el cliente, manténgalo en privado durante la fase de compromiso y calcule el hash de un registro tipado que vincule `choice` con su `player` y su `contract`.

`codec::encode` devuelve un `EntrypointReturnRecordV1` canónico de Norito que contiene el hash del esquema exacto del valor público y los átomos del valor codificado. El hash del esquema incluye la identidad nominal del tipo, el orden de los campos y los tipos de valores anidados. Esto evita concatenaciones de cadenas ambiguas y además da a los identificadores de cuenta una representación canónica en bytes.

Este ejemplo abre una ronda fija: acepta un compromiso por jugador, cierra los compromisos antes de que comiencen las revelaciones, verifica toda la preimagen y elimina un compromiso después de su revelación correcta. Emite la elección revelada; no asigna premios ni convierte una revelación opcional en aleatoriedad imparcial.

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

Ejecute `digest_for` localmente con el artefacto correspondiente para preparar el compromiso. Pase la dirección desplegada prevista como argumento de bytes `contract`: su texto canónico `irohac1…` de 60 bytes codificado como UTF-8, no un envoltorio Norito ni el hash de código del contrato. La vista `address` devuelve estos bytes públicos y no recibe ninguna entrada secreta. La vista pura `digest_for` no lee el contexto de invocación local, por lo que una VM sin conexión puede preparar exactamente el resumen criptográfico que verifica la instancia prevista. Una dirección de instancia o un jugador diferentes producen un compromiso diferente. **No envíe el `nonce` a un punto de acceso de vista remoto antes de la fase de revelación.** El `nonce` de una eventual transacción de revelación es público por diseño. Un cliente que codifique el valor por sí mismo debe usar el esquema `Commitment` del artefacto exacto y el formato canónico de registro de valores de Norito.

La prueba usa solo bytes de datos de prueba deterministas. Genere los valores `nonce` de producción con el generador aleatorio criptográficamente seguro del cliente.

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

Los participantes pueden retener sus revelaciones después de ver otras elecciones. Las aplicaciones que combinan revelaciones necesitan un plazo explícito, una regla para las revelaciones ausentes y cualquier penalización económica que requiera su protocolo. El esquema de compromiso y revelación por sí solo no resuelve ese problema de incentivos.

Para la sintaxis básica del lenguaje y de las pruebas, consulte el [recorrido por Kotodama](./kotodama.md). El mismo contrato y la misma prueba se mantienen en el commit fijado como [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) y [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko).
