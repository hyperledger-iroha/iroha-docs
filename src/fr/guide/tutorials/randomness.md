---
translation_locale: fr
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Déterminisme et aléa dans Kotodama {#determinism-and-randomness-in-kotodama}

Chaque validateur doit calculer le même résultat à partir d'une transaction et de l'état validé. Un contrat ne peut pas utiliser une horloge locale, le générateur aléatoire du système d'exploitation, une réponse réseau ou un résultat propre au matériel comme entrée du consensus.

`context::block_height()` renvoie la hauteur du bloc en cours de construction. `context::transaction_time_ms()` renvoie l'heure de création de la transaction signée, que le signataire choisit dans la limite de la tolérance d'admission du nœud ; un appel de déclencheur reçoit à la place l'heure de création de l'en-tête du bloc. Utilisez les hauteurs de bloc pour les échéances que le signataire ne doit pas pouvoir influencer. Les deux valeurs sont prévisibles et ne fournissent pas d'aléa secret.

## Graines d'époque exactes {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` lit la graine validée pour cette époque exacte, non négative. Une graine présente fait exactement 32 octets. Le compilateur rejette les littéraux d'époque hors plage. Une époque fournie à l'exécution en dehors de `0..=18446744073709551615` provoque une interruption ; une époque sans graine validée renvoie `Option::none`. Il n'existe pas de repli implicite vers la dernière graine. Dans `koto test`, l'action de jeu de test `vrf_epoch_seed(epoch, seed)` définit la graine d'une époque exacte ; les époques sans graine de jeu de test sont lues comme `Option::none`.

Une graine publiée est publique. La hacher produit une autre valeur publique déterministe. Un protocole qui utilise une graine future doit engager ses participants et ses entrées avant que cette graine ne soit connue, et définir ce qui se passe si la publication est tardive.

## S'engager avant de révéler {#commit-before-reveal}

Un engagement cache un choix jusqu'à ce que son `nonce` soit divulgué. Générer un `nonce` imprévisible sur le client, le garder privé pendant la phase de l'engagement, et hacher un enregistrement typé qui lie le `choice` à ses `player` et `contract`.

`codec::encode` renvoie un `EntrypointReturnRecordV1` Norito canonique contenant le hachage du schéma exact de la valeur publique et les atomes de valeur encodés. Le hachage du schéma inclut l'identité de type nominale, l'ordre des champs et les types de valeurs imbriqués. Cela évite les concaténations de chaînes ambiguës et donne également aux identifiants de compte une représentation canonique en octets.

Cet exemple ouvre une manche fixe. Il accepte un engagement par joueur, clôt les engagements avant le début des révélations, vérifie l'intégralité de la préimage et supprime un engagement après sa révélation réussie. Il émet le choix révélé ; il n'attribue pas de prix et ne transforme pas une révélation facultative en aléa non biaisé.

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

Exécutez `digest_for` localement avec l'artefact correspondant pour préparer l'engagement. Passez l'adresse de déploiement prévue comme argument d'octets `contract` : son texte canonique `irohac1…` de 60 octets encodé en UTF-8, et non une encapsulation Norito ni le hachage du code du contrat. La vue `address` renvoie ces octets publics et ne prend aucune entrée secrète. La vue pure `digest_for` ne lit pas le contexte d'invocation local ; une VM hors ligne peut donc préparer exactement le condensé que l'instance prévue vérifie. Une adresse d'instance ou un joueur différent produit un engagement différent. **N'envoyez pas le `nonce` à un point d'accès de vue distant avant la phase de révélation.** Le `nonce` d'une éventuelle transaction de révélation est public par conception. Un client qui encode lui-même la valeur doit utiliser le schéma `Commitment` de l'artefact exact et le format canonique d'enregistrement de valeur Norito.

Le test n'utilise que des octets de jeu de test déterministes. Générez les valeurs `nonce` de production avec le générateur aléatoire cryptographiquement sûr du client.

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

Les participants peuvent retenir leurs révélations après avoir vu les autres choix. Les applications qui combinent des révélations ont besoin d'une échéance explicite, d'une règle pour les révélations manquantes et de toute pénalité économique exigée par leur protocole. Le schéma engagement–révélation ne résout pas à lui seul ce problème d'incitation.

Pour la syntaxe de base du langage et des tests, consultez la [visite guidée de Kotodama](./kotodama.md). Le même contrat et le même test sont suivis au commit épinglé sous les noms [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) et [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko).
