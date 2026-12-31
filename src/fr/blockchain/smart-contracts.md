---
translation_locale: fr
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 40c15ec03014623f020cfd24cfaa42a381f60300eab90e18f51bac6d1046f20d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Contrats intelligents {#smart-contracts}

Un contrat intelligent est un programme qui s’exécute sur la machine virtuelle d’Iroha (IVM) et modifie l’état du registre dans une transaction. Vous pouvez en écrire un en Kotodama, le déployer et appeler ses fonctions, nommées *points d’entrée*. Pour en déployer et en appeler un étape par étape, voir [Compiler et déployer un contrat intelligent](/fr/cookbook/smart-contracts.md).

<FlowScene name="contract">

1. Vous compilez le code source Kotodama en bytecode IVM.
2. Une transaction de déploiement stocke le bytecode dans le registre et lui attribue une adresse.
3. Un client signe une transaction qui appelle un point d’entrée à cette adresse.
4. Chaque validateur exécute le programme dans l’IVM et obtient les mêmes changements d’état.
5. L’appel signale des événements que les applications peuvent suivre.

</FlowScene>

Une transaction contient une seule charge utile `Executable` :

- `Executable::Instructions` : un ensemble ordonné d’instructions spéciales Iroha
- `Executable::ContractCall` : un appel par référence à une instance de contrat déployée
- `Executable::Batch` : une suite ordonnée d’instructions et d’appels de contrat qui réussissent ou échouent ensemble
- `Executable::Ivm` : du bytecode pour la VM d’Iroha

Le modèle de données définit aussi `Executable::IvmProved`, pour du bytecode accompagné d’une preuve de ses sorties. Aucun réseau ne l’accepte : Torii rejette une telle transaction avec `PRTRY:PROVED_EXECUTION_UNAVAILABLE`.

Kotodama est le langage de contrats intelligents de haut niveau d’Iroha. Un fichier source `.ko` se compile en bytecode IVM déterministe, stocké par convention sous forme d’artefact `.to` pour le déploiement. Kotodama cible uniquement l’IVM. Il ne cible ni RISC-V ni WebAssembly.

Chaque diagnostic du compilateur possède un code stable, expliqué dans la référence des [diagnostics Kotodama](/fr/reference/kotodama-diagnostics.md).

L’IVM est la seule machine virtuelle, et la version 1 est la seule interface binaire d’application (ABI). L’ABI définit les appels système et les formats de données qu’un programme peut utiliser. Les nœuds la vérifient lorsqu’ils acceptent un programme, puis de nouveau lorsqu’ils l’exécutent.

## Travailler avec des enregistrements {#working-with-records}

Conservez chaque entité stockée dans un enregistrement. Lisez-la une seule fois dans une liaison `var`, mettez à jour ses champs, puis stockez de nouveau l'enregistrement de manière explicite.

```kotodama
seiyaku Counters {
    permission CounterAdmin;

    struct Counter {
        int value,
    }

    state StateMap<Name, Counter> Values;
    error enum CounterError {
        Missing = 1,
        AlreadyExists = 2,
    }

    const int STEP = 1;

    fn add(int current, int step) -> int {
        return current + step;
    }

    kotoage fn create(Name id) authorize(CounterAdmin) {
        require(!Values.contains(key: id), CounterError::AlreadyExists);
        Values[id] = Counter { value: 0 };
    }

    kotoage fn increment(Name id) authorize(CounterAdmin) {
        var counter = Values.get(key: id).expect(CounterError::Missing);
        counter.value = add(current: counter.value, step: STEP);
        Values[id] = counter;
    }
}
```

`expect(CounterError::Missing)` rejette une valeur manquante avec cette erreur. Le champ d'une entrée de mappage ne peut pas être affecté sur place ; `Values[id].value = ...` est donc rejeté : copiez, modifiez puis stockez l'enregistrement à la place. L'autorisation `CounterAdmin`, limitée à l'instance, protège les deux écritures. Le compte propriétaire actuel ou un détenteur de cette autorisation exacte peut l'accorder aux appelants sous la forme `CanUseContractPermission`, avec l'adresse `contract` déployée et `permission: "CounterAdmin"`.

## Quand utiliser les contrats intelligents {#when-to-use-smart-contracts}

Utilisez des instructions normales lorsque la transaction peut s’exprimer directement :

- enregistrer ou désenregistrer des objets
- émettre, détruire ou transférer des actifs
- mettre à jour des métadonnées
- accorder ou révoquer des permissions
- exécuter un déclencheur
- définir des paramètres sur la chaîne

Utilisez un contrat intelligent lorsque la transaction a besoin d’une logique empaquetée difficile à exprimer sous forme de suite statique d’instructions, ou lorsqu’une instance de contrat déployée doit être appelée par référence.

## Exécutables IVM {#ivm-executables}

`Executable::Ivm` transporte du bytecode IVM brut. Les nœuds exécutent ce bytecode dans les limites d’exécution configurées pour la chaîne. Gardez un bytecode petit et déterministe ; les contrats font partie de l’exécution des transactions et ont donc un effet sur le consensus.

Un programme compilé commence par un en-tête de 48 octets. Cet en-tête indique sa propre version, les limites d’exécution, la version de l’ABI et le hash de l’ABI pour laquelle le programme a été compilé.

<ByteLayout name="ivm">

1. Les quatre premiers octets forment `IVM` suivi d’un octet nul.
2. La version majeure de l’en-tête est `1`.
3. La version mineure de l’en-tête est `1`.
4. Le mode est `00`, ou `01` pour un programme qui s’exécute avec une trace à divulgation nulle de connaissance.
5. La limite de cycles s’applique à une trace à divulgation nulle de connaissance. Elle vaut zéro pour les autres programmes.
6. La version de l’ABI est `1`.
7. Le hash de l’ABI désigne l’ensemble exact des appels système que le programme attend.

</ByteLayout>

Les instructions ont une largeur de 32 bits et utilisent 32 registres généraux de 64 bits. Le registre `r0` se lit toujours comme zéro. Voir la [spécification de l’en-tête](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/ivm_header.md) et le [README de l’IVM](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/README.md).

Ces limites s’appliquent à chaque exécution. Un réseau peut en modifier les valeurs :

| Limite | Valeur par défaut |
| --- | --- |
| Gaz | La limite de gaz que le signataire fixe dans la transaction, dans la limite de gaz du bloc |
| Mémoire | 1 MiB |
| Sortie | 4 096 éléments et 8 MiB |
| Taille du bytecode d’un contrat déployé | 16 MiB |

Le gaz mesure le travail d’un programme. Un programme qui n’a plus de gaz s’arrête, et toutes ses modifications sont annulées.

## Appels système IVM {#ivm-syscalls}

Le bytecode IVM invoque l'hôte au moyen d'appels système numérotés. Les appels système de la version 1 de l'ABI ci-dessous sont générés à partir du code source épinglé d'Iroha.

::: details Appels système de la version 1 de l'ABI

```generated-reference
ivm-syscalls
```

:::

## Appels de contrats déployés {#deployed-contract-calls}

`Executable::ContractCall` invoque par son adresse une instance de contrat déployée. Utilisez cette forme lorsque le code du contrat est enregistré séparément et que les transactions doivent l’appeler par référence au lieu de transporter le bytecode à chaque fois. L’appel indique l’adresse du contrat, le hash de code attendu, le point d’entrée et ses arguments. Si le contrat a un autre code à ce moment-là, l’appel échoue.

Une adresse de contrat commence par `irohac`. Elle est dérivée de l’ID de réseau, de l’espace de données, du compte déployeur et d’un numéro de déploiement ; un même contrat a donc une adresse différente sur chaque réseau.

Kotodama a quatre types de point d’entrée :

| Déclaration | Usage |
| --- | --- |
| `kotoage fn` (`言挙げ fn`) | Fonction publique qui peut modifier l’état |
| `view fn` | Fonction publique qui ne fait que lire l’état |
| `hajimari` (`始まり`) | S’exécute une fois après la première activation, pour initialiser l’état |
| `kaizen` (`改善`) | S’exécute une fois après une mise à niveau, pour migrer l’état |

Chaque fonction publique déclare qui peut l’appeler. `authorize(anyone)` admet tous les comptes. `authorize(Name)` n’admet que les comptes qui détiennent la permission `Name` du contrat. Le propriétaire du contrat l’accorde avec [`CanUseContractPermission`](/fr/reference/permissions.md).

## Cycle de vie et propriété des contrats {#contract-lifecycle-and-ownership}

Chaque adresse déployée conserve un enregistrement `ContractLifecycleControlV1`, y compris pendant que le contrat est inactif. Cet enregistrement contient la provenance immuable du premier déploiement, le propriétaire actuel et le propriétaire en attente, l’éventuelle délégation révocable au Parlement, le hash du code actif, le hash du dernier code qui a été actif, une révision non nulle de type comparaison et échange (compare-and-swap) et l’éventuel blocage d’urgence conservé. Un déploiement direct désigne le compte qui le soumet comme propriétaire et l’enregistre comme origine du déploiement. Un déploiement par le Parlement désigne le Parlement comme propriétaire et enregistre l’auteur de la proposition, l’ID de contenu de celle-ci et l’ID de la tentative de gouvernance réussie uniquement comme éléments de provenance.

Tout compte enregistré peut enregistrer un artefact de contrat et le déployer s’il paie les frais. Les espaces de noms protégés par la configuration font exception : seule la voie de déploiement certifiée du Parlement peut y créer le premier enregistrement de cycle de vie.

Le propriétaire du cycle de vie est soit un seul compte, soit le Parlement. Un changement de compte propriétaire utilise `OfferContractOwnership`, puis l’instruction `AcceptContractOwnership` du propriétaire en attente ; le propriétaire actuel peut retirer une offre non acceptée avec `CancelContractOwnershipOffer`. L’acceptation efface toute délégation au Parlement. La suppression d’un compte est refusée tant qu’il possède un contrat ou qu’il est le propriétaire en attente dans une offre en cours.

Un compte propriétaire peut autoriser le Parlement à mettre à niveau, activer ou désactiver le contrat, puis révoquer cette délégation. La délégation ne permet jamais au Parlement de transférer la propriété ni de modifier la délégation elle-même. Les changements qui relèvent du Parlement et l’acceptation par le Parlement sont promulgués par des effets de gouvernance certifiés.

Les instructions brutes `ActivateContractInstance` et `DeactivateContractInstance` ne sont accessibles qu’au compte propriétaire actuel. Elles doivent contenir la valeur `expected_revision` exacte de l’enregistrement ; une révision périmée ou nulle est refusée par défaut. L’activation brute ne peut pas créer d’enregistrement de cycle de vie, et elle valide l’artefact enregistré, le manifeste et l’ABI avant de modifier `active_code_hash`. Le nouveau code doit laisser l’état du contrat lisible : il ne peut ni supprimer ni renommer une clé d’état existante, ni en changer le type. S’il ajoute une valeur unique, il doit avoir un hook `kaizen` pour définir cette valeur. La désactivation efface le hash du code actif, mais conserve la propriété et la provenance. Chaque transition de cycle de vie réussie fait avancer la révision et émet l’état final complet.

L’activation peut aussi préparer un hook de cycle de vie déclaré par le manifeste. Une première activation dont le manifeste contient un point d’entrée `EntryPointKind::Hajimari` (`hajimari`/`始まり`) prépare `Hajimari`. La nouvelle liaison d’une adresse active à un code dont le manifeste contient un point d’entrée `EntryPointKind::Kaizen` (`kaizen`/`改善`) prépare `Kaizen`. La liaison change immédiatement, mais le contrat n’est pas prêt : tout appel `Kotoage` ou `View` est rejeté jusqu’à ce que le hook préparé exact réussisse. Une autre activation est également rejetée tant qu’un hook est en attente.

Invoquez le hook préparé avec `Executable::ContractCall`, à la même adresse de contrat et avec le nouveau hash de code, en utilisant exactement le point d’entrée `hajimari` ou `kaizen` et les arguments déclarés par son manifeste. L’appelant doit détenir la permission `CanInvokeContractEntrypoint` pour cette adresse et ce hook exacts. Le compte propriétaire du contrat peut l’accorder, y compris à lui-même. Le marqueur en attente contient un `transition_id` déterministe, généré par l’environnement d’exécution, et le nouveau `code_hash` ; un marqueur `Kaizen` contient aussi `previous_code_hash`. Les clients ne calculent ni ne soumettent `transition_id`. Un hook réussi consomme le marqueur de façon atomique, tandis qu’un hook qui échoue le laisse en attente pour une nouvelle tentative ultérieure.

Une proposition du Parlement de niveau Urgence ne peut imposer une suspension que par le pipeline complet du Parlement et avec les votes Pour d’au moins deux tiers des sièges initiaux du Jury des politiques. La suspension lie la révision actuelle, le hash du code et une empreinte d’incident non nulle, et dure au plus 3 600 blocs. Elle ne peut que suspendre les appels et l’exécution des déclencheurs : elle ne peut être prolongée et ne peut modifier ni le code, ni la propriété, ni la délégation. Les appels et les exécutions de déclencheurs correspondants sont bloqués à partir de la hauteur d’imposition et jusqu’à la hauteur d’expiration, celle-ci exclue. L’expiration rétablit automatiquement l’exécution mais n’efface pas la suspension. Une action `CompleteEmergencyHoldRetrospective` certifiée doit ensuite lier les ID et l’empreinte exacts de la suspension ainsi qu’une racine de conclusions non nulle avant que l’enregistrement ne soit effacé ; aucune autre suspension ne peut être imposée tant que cet examen rétrospectif n’est pas terminé.

Lorsque l’API d’application est activée, un client authentifié peut lire l’état conservé avec `GET /v1/gov/contracts/{contract_address}`. Son champ `found` signifie qu’un enregistrement de cycle de vie existe, et non que l’adresse a actuellement du code actif.

## Conseils d’exploitation {#operational-guidance}

- Gardez les contrats déterministes. Le comportement d’un contrat ne doit pas dépendre de l’heure système locale, de l’état du système de fichiers de l’hôte, d’appels réseau ou d’autres entrées propres à un pair.
- Gardez les charges utiles compactes. Un bytecode volumineux augmente la taille des transactions et le coût de propagation des blocs.
- Préférez les instructions typées pour les changements simples du registre. Elles sont plus faciles à auditer et moins coûteuses à exécuter.
- Traitez la propriété du contrat et les permissions de hook comme des contrôles opérationnels à haut risque. Le propriétaire peut remplacer le code du contrat.

Voir aussi :

- [Compiler et déployer un contrat intelligent](/fr/cookbook/smart-contracts.md)
- [Instructions](/fr/blockchain/instructions.md)
- [Déclencheurs](/fr/blockchain/triggers.md)
- [Permissions](/fr/blockchain/permissions.md)
- [Schéma du modèle de données](/fr/reference/data-model-schema.md)
