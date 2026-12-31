---
translation_locale: fr
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Visite guidée du langage Kotodama {#kotodama-language-tour}

Kotodama compile le code source `.ko` en bytecode `.to` pour la machine virtuelle d'Iroha (IVM). Un `seiyaku` est un contrat déployé doté de points d'entrée publics nommés, d'un état durable et de règles d'accès explicites. Un `module` contient des déclarations de source réutilisables qu'un paquet peut exporter.

Utilisez le compilateur `koto` pour les unités de source individuelles et [Musubi](./musubi.md) pour les projets avec `Musubi.toml`, des dépendances et plusieurs cibles. Construisez le compilateur, le SDK et le nœud à partir de la même révision des sources afin que leurs règles ABI V1 et de gaz concordent. Dans une copie de travail d'Iroha, exécutez le compilateur avec `cargo run -p kotodama_toolchain --bin koto --`, ou placez le binaire `koto` compilé dans votre `PATH`, comme le supposent les commandes ci-dessous.

## Un contrat complet {#a-complete-contract}

Enregistrez ceci sous le nom `counter.ko` :

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

Vérifiez, formatez, compilez et inspectez son interface publique:

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

Le profil de compilation par défaut est `dev`, et les sorties sont placées sous `target/kotodama/dev` : `counter.to`, `counter.manifest.json` et des fichiers annexes indexés par hachage qui incluent la carte des sources. L'artefact `.to` lie l'interface que le nœud admet. Son manifeste et sa carte des sources permettent aux outils d'encoder les appels et d'expliquer les échecs par rapport à cet artefact exact.

L'instance déployée reste en attente jusqu'à ce que sa fonction d’initialisation `hajimari` se termine ; le compte qui exécute cette fonction a besoin pour cela de l'autorisation [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) pour l’adresse déployée et le sélecteur exact de la fonction. Le compte propriétaire actuel de l'instance peut accorder `Increment` sous la forme `CanUseContractPermission`, pour l'adresse déployée, aux comptes autorisés à appeler `increment`. Quiconque détient déjà cette même autorisation peut la déléguer. Tout le monde peut invoquer `current`, car sa déclaration indique explicitement `authorize(anyone)`. Un octroi pour une adresse déployée n'ouvre pas une autre adresse, même si les deux exécutent un bytecode identique.

## Les mots clés de marque {#the-branded-keywords}

Chaque paire de romaji et kanji est un mot clé. Mélangez les orthographes librement; le formatage préserve l'orthographe que vous avez écrite.

| Romaji     | Kanji    | Signification dans un contrat |
| ---------- | -------- | ------------------------------- |
|`seiyaku` |`誓約` |Déclaration de contrat |
|`kotoage` |`言挙げ` |Point d'entrée public de mutation |
|`hajimari` |`始まり` |Hook d'activation initiale |
|`kaizen` |`改善` |Hook de migration vers le code de remplacement |

Utilisez `view fn` pour une lecture publique et `fn` pour une fonction auxiliaire privée. La pureté des vues est vérifiée à travers les appels aux fonctions auxiliaires. Les hooks de cycle de vie utilisent une autorisation contrôlée par l'environnement d'exécution et n'ont pas de clause `authorize` dans le source.

L'éditeur explique les deux orthographes. Le terminal fournit le même glossaire :

```sh
koto explain kotoage
koto explain 言挙げ
```

## Les déclarations et les appels {#declarations-and-calls}

Les déclarations placent le type en premier : `int amount`. Les appels nomment un argument avec l'étiquette de paramètre déclarée : `amount: 30`. Les appels de fonctions privées acceptent aussi les arguments positionnels ; les appels vers un autre contrat exigent toutes les étiquettes. La clause d'autorisation précède le type de retour, comme dans `authorize(anyone) -> int`.

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` crée une liaison immuable ; `var` autorise l'affectation. Mettre à jour un enregistrement local lu depuis l'état ne l'enregistre pas automatiquement. Réécrivez l'enregistrement mis à jour dans son emplacement d'état scalaire ou dans son entrée `StateMap`.

Utilisez `int` pour les entiers vérifiés, `decimal` pour les valeurs décimales signées et `quantity` pour les quantités non négatives. L'arithmétique ne boucle jamais silencieusement et ne passe jamais en virgule flottante. La division des valeurs `int` est tronquée vers zéro. Une division de valeurs `decimal` ou `quantity` dont le résultat exact ne peut pas être représenté se termine par une erreur numérique typée ; utilisez une opération d'arrondi explicite lorsque l'arrondi fait partie de la règle applicative. Aux frontières des API JSON, ces valeurs numériques sont des chaînes décimales.

## Énumérations nominales {#nominal-enums}

Utilisez un `enum` ordinaire pour une valeur applicative finie. Chaque variante possède un code explicite non nul ; l'ordre de déclaration ne détermine pas son identité. Une instruction de filtrage doit couvrir chaque variante exactement une fois.

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

Les types issus de déclarations différentes restent distincts, même si les noms et les codes de leurs variantes coïncident. Les valeurs d'énumération peuvent figurer dans des enregistrements, des options, des résultats, des listes bornées et l'état stocké. Les appels JSON utilisent le nom exact de la variante, par exemple `{"status":"Paused"}`, et rejettent un code numérique ou une expression source qualifiée. Le manifeste signé enregistre les énumérations ordinaires dans `enum_types` ; les erreurs applicatives ont leur propre catalogue.

## Les valeurs manquantes et les erreurs d'application {#missing-values-and-application-errors}

`Option<T>` rend l'absence explicite. `StateMap.get(key)` renvoie une option ; utilisez un filtrage par motif, une valeur par défaut explicite ou `.expect(Error::Variant)` selon la règle de l'application. `Option::none` est distinct d'une valeur unit présente. L'argument par défaut de `.unwrap_or(value)` est évalué immédiatement ; `.expect(error)` n'évalue son expression d'erreur qu'en cas d'échec.

Un `error enum` déclare des échecs applicatifs nominaux avec des codes explicites non nuls. `require(condition, Error::Variant)` interrompt l'exécution si la condition est fausse. Le rejet identifie le type d'erreur et la variante exacts. `Result<T, E>` permet à un point d'entrée de renvoyer une erreur applicative récupérable. Sa charge utile d'erreur peut être de n'importe quel type de valeur pris en charge, y compris une énumération ordinaire. Lever un rejet avec `require` ou `.expect` nécessite une variante d'`error enum`.

Renvoyer un `Result::err` externe depuis une mutation publique annule l'état et les effets en file d'attente de cette invocation, y compris les appels imbriqués réussis. La valeur d'erreur, le gaz consommé et les dépendances de lecture subsistent. Un `Result` contenu dans une autre valeur renvoyée est une donnée ordinaire. Les fonctions auxiliaires privées conservent une sémantique de valeur ordinaire.

## L'autorité et la garde {#authority-and-custody}

Une autorisation de point d'entrée contrôle qui peut invoquer ce point d'entrée. Les opérations du registre vérifient également leurs propres autorisations sur le sujet du contrat en cours d'exécution. Accorder `Increment` n'accorde pas l'autorisation de transférer des fonds ni de modifier les métadonnées d'autrui.

`context::authority()` identifie l'appelant immédiat. Dans un appel de contrat imbriqué, il s'agit du sujet du contrat appelant. Utilisez `context::seiyaku_subject()` pour le sujet propre du contrat actuel. L'environnement d'exécution rejette les appels vers une adresse de contrat déjà active, y compris les vues, et limite l'imbrication à 32 appels.

Utilisez des autorisations d'instance déclarées pour les rôles applicatifs. Un `import permission` explicite lie une autorisation partagée de la chaîne lorsque l'application en a besoin ; une chaîne de caractères arbitraire n'est pas une politique d'autorisation.

## Appels et événements de contrat typés {#typed-contract-calls-and-events}

Importez l'artefact `.to` complet du contrat que vous comptez appeler. Le chemin d'importation est relatif au fichier source et reste dans l'inventaire des sources propre au paquet. Par exemple, avec `pool.to` enregistré à côté du fichier source, déclarez `import seiyaku "pool.to" as Pool;` dans le `seiyaku` appelant. Dans une fonction de mutation, liez l'adresse et appelez la méthode importée :

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

Le compilateur vérifie les noms de méthodes, les étiquettes, les types d'arguments et les types de retour par rapport à cet artefact admis. À l'exécution, l'adresse doit se résoudre vers le même hachage de code et le même point d'entrée. Remplacer le code de l'appelé exige donc de recompiler les appelants avec son nouvel artefact. La référence est opaque ; utilisez ses méthodes admises plutôt qu'un sélecteur non typé ou une charge utile JSON.

Une vue peut appeler une autre vue. Un point d'entrée de mutation peut appeler une vue ou une mutation. Chaque appel imbriqué applique les règles de cycle de vie et d'autorisation de l'appelé. Les types utilisateur conservent leur identité nominale complète de part et d'autre de la frontière. Utilisez `Pool::Receipt` pour un type public déclaré par `Pool` lui-même et `Pool::Data::Receipt` pour un type public non ambigu déclaré par son module `Data`. En cas de versions de dépendances en collision, liez explicitement l'identité exacte :

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

Le compteur ci-dessus déclare `Incremented` et l'émet après une mise à jour réussie. L'interface signée fixe le schéma de l'événement. Chaque émission validée enregistre l'adresse du contrat, le hachage du code, le point d'entrée, l'appelant et la charge utile liée au schéma, dans l'ordre d'émission. Une invocation en échec ou annulée ne publie aucune de ses émissions.

## Testez le contrat {#test-the-contract}

Enregistrez ceci à côté de `counter.ko` sous le nom `counter.test.ko` :

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

Les arguments de test sont des valeurs typées ordinaires : `step: 3` est un entier, et un curseur ou un enregistrement nominal conserve son type à travers l'appel. Le compilateur rejette les arguments manquants, en trop, mal typés ou mal orthographiés avant d'exécuter les tests. Les fonctions auxiliaires privées du module de test peuvent aussi appeler les fonctions intégrées `test::`, ce qui permet de partager la préparation ; les fonctions auxiliaires du contrat lui-même ne le peuvent pas.

Chaque test démarre à partir de son propre jeu de test. `actor("owner")` dérive un compte de test de manière déterministe à partir de son alias et du discriminant de chaîne sélectionné. Ces comptes sont des données de test locales. L'activation est explicite : les appels ordinaires effectués avant la fin de `hajimari` signalent un rejet de cycle de vie. Les rapports de test incluent les décomptes de gaz et de cycles ainsi que les emplacements dans le source. Un `test::assert_eq` en échec signale aussi les valeurs réelle et attendue lorsqu'elles peuvent être affichées. Les traces montrent les registres modifiés et les emplacements des instructions, y compris l'origine des fonctions auxiliaires après intégration en ligne.

Les contrôles du jeu de test sont :

|Action |Objectif |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
|`actor(alias[, account[, seed]])` |Enregistrer un acteur de test déterministe ou explicitement identifié. |
|`caller(account)` |Sélectionnez l'appelant initial, un alias d'acteur est accepté. |
|`register_account(account)` |Préremplir une identité de compte canonique. |
| `register_account_alias(alias, account[, dataspace])` | Lier un alias au compte, en créant si nécessaire son compte dans le jeu de test. |
|`register_domain(domain)` |Préremplir un domaine. |
|`register_asset_definition(asset_definition[, mintability])` |Préremplir une définition d'actif. |
|`set_balance(account, asset_definition, amount)` |Approvisionner un compte dans le jeu de test. |
|`set_account_metadata(account, key, value)` |Préremplir les métadonnées du compte. |
|`grant_permission([account,] permission)` |Accorder une autorisation du registre au compte ou à l'appelant initial. |
|`grant_seiyaku_permission(account, permission)` |Accorder une autorisation déclarée de l'instance cible. |
|`grant_seiyaku_lifecycle_permission(account, hook)` |Accorder l'accès à un hook de cycle de vie déclaré. |
|`grant_seiyaku_effect_permission(permission)` |Donner au sujet du contrat cible une autorisation du registre. |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | Permettre au sujet cible de transférer ce solde d'actif ; omettez `dataspace` pour le solde global. |
|`state_set(path, value)` |Préremplir une valeur durable encodée sous l'instance cible. |
|`upgrade_from("previous.to")` |Valider l'état antérieur prérempli et préparer la cible actuelle comme code de remplacement. |
| `vrf_epoch_seed(epoch, seed)` | Définir la graine VRF de 32 octets d'une époque exacte ; les époques sans graine restent absentes. |
|`public_input(name, value)` |Fournir une enveloppe d'entrée publique codée. |

Pour un test de migration, préremplissez les anciennes valeurs scalaires avant `upgrade_from` et capturez l'artefact complet précédent dans l'inventaire des sources du test. Appelez ensuite `kaizen` sur le code de remplacement. Les schémas stockés incompatibles sont rejetés ; les migrations en échec conservent la transition en attente et annulent leurs effets, de sorte que le test peut vérifier une nouvelle tentative corrigée.

## Les changements durables et les diagnostics {#durable-changes-and-diagnostics}

Le remplacement du code préserve l'état stocké. La vérification de mise à niveau rejette les champs stockés supprimés ou dont le type a changé. Les mappages nouvellement ajoutés démarrent vides ; un état scalaire nouvellement ajouté nécessite `kaizen` et une valeur initialisée valide avant que la migration puisse se terminer. Une migration en échec maintient la transition en attente pour une nouvelle tentative. Vérifiez un code de remplacement par rapport à l'artefact complet précédent avant le déploiement :

```sh
koto build --upgrade-from previous.to counter.ko
```

Le compilateur signale un code de diagnostic avec sa plage dans le source et une correction lorsqu'il en existe une. Utilisez `koto explain CODE` pour obtenir une explication. Les diagnostics LSP, les vérifications en ligne de commande et la compilation des tests partagent le même compilateur.

Les erreurs d'exécution comportent un type d'erreur issu d'un ensemble fermé, le hachage du code, l'identité du point d'entrée et la position d'exécution. Une carte des sources correspondante résout un décalage d'instruction vers le source. Les échecs imbriqués conservent l'emplacement du contrat d'origine. Les rejets applicatifs nominaux restent distincts des erreurs de la VM.

La référence normative est la version épinglée de la [spécification du langage Kotodama V1](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md) ; `koto --help` et `koto <command> --help` listent toutes les options. Poursuivez avec les [paquets Musubi](./musubi.md), le [tutoriel sur le déterminisme et l'aléa](./randomness.md) et le [cycle de vie des contrats intelligents](../../blockchain/smart-contracts.md).
