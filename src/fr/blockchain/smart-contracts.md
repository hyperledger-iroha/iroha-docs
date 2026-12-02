---
translation_locale: fr
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 8e9ef953467e1566f5fdac4714aabcea1189a3caebda11ed2f5104fcba53cbe1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Contrats intelligents {#smart-contracts}

Iroha les transactions exécutent `Executable` des charges utiles. Le modèle de données actuel prend en charge :

- `Executable::Instructions` : un ensemble ordonné d'opérations d'instruction Iroha
- `Executable::ContractCall` : un appel par référence à une instance de contrat déployée
- `Executable::Ivm` : Iroha VM bytecode
- `Executable::IvmProved` : Iroha VM bytecode avec une superposition d'instructions précalculée et des engagements de preuve

Kotodama est le langage de contrat intelligent de haut niveau de Iroha. Un fichier source `.ko` se compile en bytecode IVM déterministe, stocké conventionnellement comme un artefact `.to` pour le déploiement. Kotodama cible uniquement IVM. Il ne cible pas RISC-V ni WebAssembly.

Chaque diagnostic du compilateur possède un code stable, expliqué dans la référence des [diagnostics Kotodama](/fr/reference/kotodama-diagnostics.md).

La première version ne prend en charge que la version 1 de ABI. La politique syscall et pointeur-ABI est un contrat V1 inconditionnel appliqué lors de l'admission et de l'exécution ; il n'existe aucun mode d'exécution logicielle alternatif.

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

Utilisez des instructions normales lorsque la transaction peut être exprimée directement :

- enregistrer ou désenregistrer des objets
- émission, brûler ou transférer des actifs
- mettre à jour les métadonnées
- accorder ou révoquer des autorisations
- exécuter un déclencheur
- définir les paramètres sur la chaîne

Utilisez un contrat intelligent lorsque la transaction nécessite une logique intégrée qui est difficile à exprimer sous forme de séquence d'instructions statiques, ou lorsqu'une instance de contrat déployée doit être appelée par référence.

## IVM Exécutables {#ivm-executables}

`Executable::Ivm` transporte du bytecode brut IVM. Les nœuds exécutent ce bytecode dans les limites d'exécution du logiciel configurées pour la chaîne. Gardez le bytecode petit et déterministe ; les contrats font partie de l'exécution des transactions et affectent donc le consensus.

`Executable::IvmProved` est destiné aux flux portant une preuve. Il contient :

- IVM bytecode
- une superposition d'instructions déterministe
- un engagement envers les événements d'exécution
- un engagement en matière de politique gazière

La preuve lie la superposition au bytecode exécuté. Selon la politique de la chaîne de traitement, les validateurs peuvent vérifier la preuve et rejouer l'exécution comme contrôle de sécurité supplémentaire.

## Appels système IVM {#ivm-syscalls}

Le bytecode IVM invoque l'hôte au moyen d'appels système numérotés. Les appels système de la version 1 de l'ABI ci-dessous sont générés à partir du code source épinglé d'Iroha.

::: details Appels système de la version 1 de l'ABI

```generated-reference
ivm-syscalls
```

:::

## Appels de contrat déployé {#deployed-contract-calls}

`Executable::ContractCall` invoque une instance de contrat déployée par adresse. Utilisez ceci lorsque le code du contrat est enregistré séparément et que les transactions doivent y faire appel par référence au lieu de transporter le bytecode à chaque fois.

## Cycle de vie et propriété du contrat {#contract-lifecycle-and-ownership}

Chaque adresse déployée conserve un enregistrement `ContractLifecycleControlV1`, y compris lorsque le contrat est inactif. L'enregistrement contient la provenance immuable du premier déploiement, le propriétaire actuel et le propriétaire en attente, toute délégation révocable au Parlement, le hachage du code actif, une révision de comparaison-échange non nulle et toute suspension d'urgence conservée. Un déploiement direct fait du compte qui déploie le propriétaire et l'enregistre comme origine du déploiement. Un déploiement par le Parlement fait du Parlement le propriétaire et enregistre comme provenance l'auteur de la proposition, l'identifiant du contenu de la proposition et l'identifiant de la tentative de gouvernance réussie.

Le déploiement brut dans un espace de noms protégé est rejeté. Les adresses de cet espace ne sont créées que par le chemin de déploiement certifié du Parlement.

Le propriétaire du cycle de vie est soit un compte unique, soit le Parlement. Un propriétaire de type compte utilise `OfferContractOwnership` et peut retirer l'offre avec `CancelContractOwnershipOffer`. Un propriétaire Parlement utilise les actions certifiées `OfferOwnership` et `CancelOwnershipOffer`. Un compte en attente accepte avec `AcceptContractOwnership`, et un Parlement en attente accepte au moyen de l'action certifiée `AcceptParliamentOwnership`. L'acceptation d'une offre efface toute délégation au Parlement. Un compte ne peut pas être désenregistré tant qu'il possède un contrat ou qu'il est le propriétaire en attente d'une offre en cours.

Un propriétaire de type compte peut autoriser le Parlement à activer ou désactiver le contrat, puis révoquer cette délégation, mais la délégation ne permet jamais au Parlement de transférer la propriété ni de modifier la délégation. Les modifications des contrats détenus par le Parlement et l'acceptation par le Parlement sont mises en œuvre au moyen d'effets de gouvernance certifiés.

Les instructions brutes `ActivateContractInstance` et `DeactivateContractInstance` sont disponibles uniquement pour le propriétaire actuel du compte. Elles doivent comporter le `expected_revision` exact de l'enregistrement ; les révisions périmées ou nulles échouent si elles sont fermées. L'activation brute ne peut pas créer un enregistrement de cycle de vie, et elle valide l'artefact enregistré, le manifeste technique et ABI avant de modifier `active_code_hash`. La désactivation efface le hachage cryptographique du code actif mais conserve la propriété et la provenance. Chaque transition réussie du cycle de vie fait avancer la révision et émet l'état complet après transition.

L'activation peut également mettre en scène un hook de cycle de vie déclaré dans le manifeste de l'étape un. Une première activation dont le manifeste technique contient un point d'entrée `EntryPointKind::Hajimari` (`hajimari`/`始まり`) met en scène `Hajimari`. Rebindre une adresse active à un code dont le manifeste technique contient un point d'entrée `EntryPointKind::Kaizen` (`kaizen`/`改善`) étapes `Kaizen`. La liaison change immédiatement, mais le contrat n'est pas prêt : chaque appel `Kotoage` et `View` est rejeté jusqu'à ce que le hook de l'étape exacte réussisse. Une autre activation est également rejetée tant qu'un hook est en attente.

Invoquez le hook préparé avec `Executable::ContractCall` à la même adresse de contrat et avec le nouveau hachage de code, en utilisant exactement le point d'entrée `hajimari` ou `kaizen` et les arguments déclarés par son manifeste. L'appelant doit détenir l'autorisation `CanInvokeContractEntrypoint` limitée à l'adresse et au sélecteur de ce hook ; la propriété seule n'autorise pas l'appel. Le compte propriétaire actuel du cycle de vie, un détenteur de cette autorisation exacte, un gestionnaire de code de contrats intelligents ou la genèse peut l'accorder. Le marqueur en attente contient un `transition_id` déterministe généré par l'environnement d'exécution et le nouveau `code_hash` ; un marqueur `Kaizen` contient également `previous_code_hash`. Les clients ne calculent ni ne soumettent `transition_id`. Un hook réussi consomme le marqueur de manière atomique, tandis qu'un hook en échec le laisse en attente pour une nouvelle tentative ultérieure.

Une proposition du Parlement de niveau urgence peut imposer une suspension d'au plus 3 600 blocs lorsqu'elle lie la révision actuelle, le hachage du code et un condensé d'incident non nul. Son certificat du jury des politiques (Policy Jury) requiert des votes « Aye » (pour) d'au moins deux tiers des sièges initiaux. La suspension ne modifie ni le code, ni la propriété, ni la délégation. Les appels directs et ceux portés par des déclencheurs sont bloqués à partir de la hauteur d'imposition et jusqu'à la hauteur d'expiration, exclue. L'expiration rétablit l'exécution mais n'efface pas la suspension. Une action certifiée `CompleteEmergencyHoldRetrospective` doit ensuite lier les identifiants exacts des suspensions et le condensé, ainsi qu'une racine de constatations non nulle, avant que l'enregistrement ne soit effacé ; aucune autre suspension ne peut être imposée tant que cette rétrospective reste en suspens.

Lorsque l'application API est activée, lisez l'état conservé avec `GET /v1/gov/contracts/{contract_address}`. Son champ `found` signifie qu'un enregistrement du cycle de vie existe, et non que l'adresse contient actuellement du code actif.

## Directives opérationnelles {#operational-guidance}

- Maintenez les contrats déterministes. Le comportement du contrat ne doit pas dépendre de l'heure locale, de l'état du système de fichiers hôte, des appels réseau ou d'autres entrées locales d'un pair.
- Garder les charges utiles compactes. Un bytecode volumineux augmente la taille des transactions et le coût de propagation des blocs.
- Préférez les instructions écrites pour les modifications simples du registre blockchain. Elles sont plus faciles à auditer et moins coûteuses à exécuter.
- Considérez les autorisations de mise à niveau de contrat et d'inscription comme des contrôles opérationnels à haut risque.

Voir aussi :

- [Instructions](/fr/blockchain/instructions.md)
- [Déclencheurs](/fr/blockchain/triggers.md)
- [Autorisations](/fr/blockchain/permissions.md)
- [Schéma du modèle de données](/fr/reference/data-model-schema.md)
