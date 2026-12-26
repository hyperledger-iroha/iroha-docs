---
translation_locale: fr
translation_source: /blockchain/fastpq.md
translation_source_hash: ae59df8ce2d7991d136985a0a2b653d72ddbf87c1e60bb8cd6a91ef09f7bee33
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# FASTPQ {#fastpq}

FASTPQ produit une preuve compacte attestant que des soldes d’actifs ont changé exactement comme l’indique un énoncé public. Quiconque possède l’énoncé peut vérifier la preuve sans exécuter de nouveau les transactions. La preuve n’utilise que des fonctions de hachage et de l’arithmétique de corps finis ; elle ne nécessite donc aucune configuration de confiance.

FASTPQ complète le consensus, il ne le remplace pas. Les transactions s’exécutent par l’intermédiaire des ISI ou de l’IVM et atteignent la finalité par Sumeragi. Un artefact vérifié localement n’établit ni l’autorité de la source, ni la finalité, ni la permission de dépenser.

::: warning Non qualifié pour la production

Le prouveur et le vérificateur sont mis en œuvre, mais ils n’ont pas fait l’objet d’une revue cryptographique indépendante. Ne comptez pas sur une preuve FASTPQ pour protéger de la valeur réelle.

:::

Il existe deux types d’artefact :

| Artefact | Prouve | Qui le produit |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| Ordinaire | Les transferts, émissions, destructions et retraits définitifs d’actifs d’une entrée du registre, dans l’ordre | Un nœud, en arrière-plan, une fois le bloc définitif |
| AXT | Les transferts d’une transaction croisée atomique (AXT), liés à son contexte exact | Une application |

## API pour les développeurs {#developer-api}

Utilisez `fastpq_prover::offline_compact` pour les artefacts de quantité canoniques, ordinaires ou AXT. La voie ordinaire du nœud utilise ce même producteur masqué et ce même vérificateur borné. L’appelant choisit l’énoncé et les limites de ressources ; l’implémentation choisit le circuit fixe, la transcription, les masques et la géométrie de la preuve.

Cet exemple prouve et vérifie un artefact AXT :

```rust
use fastpq_prover::offline_compact::{
    ExpectedAxtContext, ExpectedStatement, ProvingLimits, VerificationLimits,
    prove_quantity_axt_artifact, verify_quantity_axt_artifact,
};
use iroha_allocation::{AllocationBudget, AllocationReservation};
use iroha_data_model::fastpq::FastpqPublicTransferStatementV1;

fn prove_and_check(
    authenticated_statement: &FastpqPublicTransferStatementV1,
    context: ExpectedAxtContext<'_>,
    budget: &AllocationBudget,
    reservation: &mut AllocationReservation,
) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
    let expected = ExpectedStatement::from_statement(authenticated_statement)?;
    let limits = VerificationLimits::default();
    let bytes = prove_quantity_axt_artifact(
        authenticated_statement, expected, context,
        ProvingLimits::default(), limits, budget, reservation,
    )?;
    verify_quantity_axt_artifact(&bytes, expected, context, limits)?;
    Ok(bytes)
}
```

Le producteur effectue sa propre vérification avant de renvoyer le résultat. Un vérificateur distinct dérive `ExpectedStatement::from_statement` de son propre énoncé authentifié, jamais de l’artefact en cours de vérification. Le contexte AXT provient lui aussi des données authentifiées de l’appelant. `budget` et `reservation` limitent la mémoire que le prouveur peut utiliser pour l’arbre des soldes.

Pour un artefact ordinaire, utilisez `prove_quantity_ordinary_artifact` et `verify_quantity_ordinary_artifact`. Ces fonctions prennent `ExpectedExecutionEffects` au lieu de `ExpectedStatement` : l’enregistrement source de l’entrée du registre, que l’appelant a authentifié grâce à la finalité, et les empreintes attendues de ses effets.

## Énoncé et autorité {#statement-and-authority}

La vérification lie l’énoncé ordonné complet, les entrées publiques et l’identité de l’artefact. L’énoncé comprend l’espace de données, le slot, les racines des soldes touchés, le contexte de permission, l’engagement de la transaction et l’engagement d’ordre. Les racines couvrent l’arbre des soldes touchés, et non l’état mondial complet.

Les artefacts ordinaires couvrent les transferts, les émissions, les destructions et le retrait définitif d’un actif dont l’offre est nulle. Les artefacts AXT ne couvrent que les transferts. Ni les uns ni les autres ne prouvent les changements de permission ou les mises à jour de métadonnées. Un support de métadonnées opaque n’est pas une preuve de transfert. La cohérence AXT à elle seule n’autorise pas une dépense distante ; l’application qui l’entoure doit imposer une finalité de la source authentifiée, une intention exacte, la protection contre le rejeu et un traitement durable des dépenses.

## Confidentialité et vérification {#privacy-and-verification}

Le producteur masque les colonnes de trace privées, les fragments du quotient et la composition avec une nouvelle entropie cryptographique. Le vérificateur contrôle les ouvertures authentifiées, la relation liée complète et FRI sans reconstruire le témoin privé. Cette construction doit encore faire l’objet d’une revue indépendante de sa robustesse, de sa dissimulation et de sa sécurité dans le modèle de l’oracle aléatoire quantique. Les valeurs publiques de l’énoncé restent publiques.

Chaque enfant fixe utilise l’arithmétique Goldilocks, des défis dans une extension quartique, des engagements à six voies, `65,536` lignes de trace, `8,388,608` lignes d’évaluation et `77` requêtes distinctes. La trace engagée comporte `301` colonnes privées ; `41` colonnes publiques sont reconstruites. Les applications ne choisissent pas ces paramètres.

## Ressources et matériel {#resources-and-hardware}

La génération de preuve est un travail synchrone coûteux. Exécutez-la dans un processus de travail et traitez `ProvingError::Busy` avec une file d’attente bornée ou une politique de nouvelles tentatives. L’implémentation admet un seul producteur par processus et construit les segments du lot l’un après l’autre.

Les limites par défaut comprennent `524,288` octets par preuve enfant, `2 GiB` de charge utile de travail comptabilisée par segment et `2^42` unités de travail structurel. Les artefacts complets, le décodage et la préparation des sources ont des bornes supplémentaires. Utilisez `quantity_artifact_resources` pour une planification sans témoin ; le producteur réel vérifie son plan exact de façon indépendante. La charge utile comptabilisée ne mesure pas la mémoire du processus.

`ProvingLimits.digest_execution` utilise le CPU par défaut. La sélection explicite d’un périphérique vérifie sa disponibilité avant tout travail privé et échoue sans repli silencieux. Le chemin Metal accélère les feuilles en masse et les parents Merkle inférieurs ; il ne déplace pas toute la preuve vers le GPU. Les noyaux de calcul du périphérique doivent préserver le résultat du CPU. La seule disponibilité du matériel ne vaut pas qualification.

## Qualification {#qualification}

Le dépôt des sources consigne une preuve enfant complète, reproduite octet pour octet sur le CPU et avec Metal, et validée par un vérificateur distinct. Les tailles maximales côté application, l’utilisation des ressources avec plusieurs enfants, l’intégration réseau finale et la revue cryptographique indépendante restent des travaux de qualification séparés.

Voir la [spécification de l’API et du protocole](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_deep_protocol_contract.md) de l’implémentation et son [compte rendu de validation lié aux sources](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_production_readiness.md). La réussite des tests locaux ne prouve pas que l’implémentation est prête à être publiée.
