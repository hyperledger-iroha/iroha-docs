---
translation_locale: fr
translation_source: /blockchain/ram-lfe.md
translation_source_hash: bd60a7643aef0f29ab77b909feca12c3235c7e255ea6cc7581492b3f69a03ce5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# RAM-LFE {#ram-lfe}

RAM-LFE est la couche de politiques et de reçus d’Iroha pour l’évaluation de fonctions cachées. Le propriétaire d’une politique enregistre un programme dans le registre, un nœud qui détient le secret du programme évalue une entrée, et l’appelant obtient une sortie avec un reçu signé. L’usage principal est la revendication d’identifiant : lier un numéro de téléphone ou une adresse e-mail à un compte sans écrire la valeur brute dans le registre.

Le parcours opérationnel n’est pas aveugle. Le propriétaire de la politique et le nœud qui fournit le service voient tous deux l’entrée brute. L’exécution sur une entrée chiffrée n’est pas disponible en production, car le profil de chiffrement BFV n’est pas sûr et la relation de preuve complète du programme caché n’est pas mise en œuvre.

## Disponibilité actuelle {#current-availability}

| Backend | Comportement actuel |
| --- | --- |
| `hkdf-sha3-512-prf-v1` | Disponible avec des reçus `signed`. Le nœud évalue un hash à clé de l’entrée qu’il reçoit. Ce programme n’offre aucune confidentialité par entrée chiffrée. |
| `bfv-affine-v1` | En production, l’enregistrement, l’activation, la restauration, l’exécution et l’admission des reçus rejettent ce profil. |
| `bfv-programmed-v1` | En production, l’enregistrement, l’activation, la restauration, l’exécution et l’admission des reçus rejettent ce profil. |

Les noms de backend sont des valeurs exactes du protocole. Les métadonnées d’une politique peuvent décrire un backend indisponible. Leur décodage n’active pas l’exécution. Taira n’autorise que l’exécution BFV `signed`. Le mode `proof` reste indisponible.

## Revendiquer un identifiant {#claim-an-identifier}

Une politique d’identifiant désigne un espace de noms, comme `phone#retail` ou `email#retail`, une règle de normalisation et le programme RAM-LFE qui transforme la valeur normalisée en identifiant opaque. Les règles de normalisation sont `Exact`, `LowercaseTrimmed`, `PhoneE164`, `EmailAddress` et `AccountNumber`.

1. Le propriétaire enregistre un programme avec `RegisterRamLfeProgramPolicy` et une politique d’identifiant avec `RegisterIdentifierPolicy`, puis les active respectivement avec `ActivateRamLfeProgramPolicy` et `ActivateIdentifierPolicy`.
2. Le propriétaire signe `POST /v1/accounts/{account_id}/identifiers/claim-receipt` pour le compte qui détiendra l’identifiant. Le corps contient la valeur normalisée et un nouveau nonce privé. Un premier appel prépare une ouverture de la sortie ; un second appel avec cette ouverture renvoie le reçu de revendication.
3. Le propriétaire ou le compte soumet `ClaimIdentifier` avec le reçu avant son expiration. Le compte doit avoir un ID de compte universel (UAID).
4. Plus tard, le propriétaire appelle `POST /v1/identifiers/resolve` pour rechercher le compte associé à une valeur. `RevokeIdentifier` supprime une revendication.

Un reçu est valable 120 secondes au maximum. Les revendications de numéros de téléphone dans `phone#retail` exigent en plus une déclaration signée d’un attestateur distinct, confirmant que le numéro est sous la forme canonique E.164.

En Python, utilisez `prepare_identifier_claim`, `issue_identifier_claim_receipt` et `resolve_identifier` sur `ToriiClient`, ainsi que `TransactionDraft.claim_identifier`. En JavaScript, utilisez `issueIdentifierClaimReceipt` et `resolveIdentifier`.

### Qui voit quoi {#who-sees-what}

| Lecteur | Voit |
| --- | --- |
| Toute personne qui peut lire le registre | La politique, l’identifiant opaque, le compte et son UAID, le hash du reçu et les heures de vérification et d’expiration. Pas le numéro de téléphone ni l’adresse e-mail. |
| Le propriétaire de la politique | La valeur brute, qu’il soumet |
| Le nœud qui exécute le programme | La valeur brute et le secret du programme |
| Toute personne qui obtient le secret du programme | De quoi tester des hypothèses. Les numéros de téléphone et les adresses e-mail sont faciles à énumérer ; protégez donc le secret comme vous protégeriez la liste elle-même. |

### Exécuter le service {#run-the-service}

Un nœud ne fournit un programme que si `[torii.ram_lfe]` le mentionne. Chaque entrée de `programs` comporte un `program_id`, le secret de dérivation `secret_hex`, le `hidden_program_hex`, la clé ML-DSA-87 `signer_private_key` qui signe les reçus, et `receipt_ttl_ms`. Gardez ce fichier privé.

Le propriétaire de la politique peut aussi exécuter un programme directement. `POST /v1/ram-lfe/programs/{program_id}/execute` accepte `normalized_input` (512 caractères au plus) et `input_nonce` (64 caractères hexadécimaux minuscules) dans une requête signée par le propriétaire. `GET /v1/ram-lfe/program-policies` et `GET /v1/identifier-policies` répertorient les politiques, et `POST /v1/ram-lfe/receipts/verify` vérifie un reçu.

## Routes Torii {#torii-routes}

Sur Taira, le propriétaire d’un programme BFV enregistré et actif peut appeler `Client::execute_taira_bfv_program(policy, input)` en Rust avec une politique vérifiée de façon indépendante. Le client chiffre l’entrée, signe `POST /v1/ram-lfe/programs/{program_id}/execute` et vérifie le reçu du résolveur.

N’utilisez que des données synthétiques publiques. Les tâches FHE de SoraCloud sur Taira exigent une permission et une clé de test fixe avec laquelle n’importe qui peut déchiffrer les données. Ces tests n’apportent aucune qualification de sécurité.

**Défi RNS-BGV signé distinct**

Sur Taira, un compte enregistré peut tester la multiplication RNS-BGV et l’évaluation RAM-LFE affine à `POST /v1/ram-lfe/taira/affine`. N’utilisez que des données de test publiques. Le nœud voit les 32 octets d’entrée et n’émet aucun reçu. La CLI vérifie le résultat localement.

```sh
iroha --config /private/runtime/taira/client.toml taira ram-lfe-affine \
  --challenge 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f --json
```

**Restrictions en production**

Torii n’accepte pas d’entrée chiffrée pour le programme HKDF. Les refus dus à un profil connu comme non sûr renvoient HTTP 503 avec `ram_lfe_encryption_unavailable`. Les fonctions utilitaires locales des SDK qui chiffrent du texte clair refusent aussi l’opération avant de traiter l’entrée. Ni les graines, ni les paramètres de bruit, ni les modes de reçu, ni la configuration du nœud ne peuvent activer ce profil.

Les modèles typés de politique, de requête chiffrée et de reçu restent disponibles. Les décodeurs rejettent les noms de backend et les modes inconnus. Construire une requête chiffrée n’établit ni sa sécurité ni son admissibilité. Ne confondez pas la disponibilité d’une capacité avec la réussite du décodage JSON.

La configuration des comptes, des alias et du sponsoring des frais peut se faire sans revendication d’identifiant. Ne placez jamais de coordonnées privées dans des alias publics, des métadonnées de transaction ou l’état mondial en guise de substitut.

## Textes chiffrés, ouvertures et reçus {#ciphertext-openings-and-receipts}

Une réponse d’exécution contient la sortie et un reçu d’exécution. Pour le programme HKDF, la sortie est une donnée opaque issue d’un hachage à clé. Pour un programme BFV, c’est un texte chiffré, sans ouverture en clair. Le hash d’un texte chiffré n’est pas le hash du texte clair. La signature d’un résolveur authentifie l’affirmation de ce résolveur ; elle ne prouve ni l’exécution chiffrée correcte ni la sortie en clair.

La validation d’un identifiant vérifie une ouverture fournie séparément par rapport à une autorité, une signature, une identité de programme, des textes chiffrés, des empreintes de paramètres et de clé d’évaluation, et une durée de validité épinglés de façon indépendante. Obtenez les ancres de confiance du réseau, du propriétaire de la politique, du programme et de l’autorité indépendamment des réponses de politique non fiables.

Les revendications de numéros de téléphone exigent aussi l’attestation, par une autorité de canonicité épinglée, d’une entrée E.164 canonique, ainsi qu’un nullificateur à clé propre au réseau. Une ouverture seule ne prouve ni la normalisation ni l’unicité entre des textes chiffrés randomisés. Ces vérifications ne peuvent pas réparer un chiffrement non sûr.

## Pourquoi le chiffrement est indisponible en production {#why-encryption-is-unavailable}

La construction de diagnostic rend le module du texte chiffré et les erreurs de la clé publique divisibles par le module du texte clair. La réduction vers l’anneau du texte clair supprime l’erreur de l’équation de la clé publique. Ni les signatures ni les preuves d’exécution ne peuvent rétablir la confidentialité. Les données de test arithmétiques déterministes ne démontrent pas la sécurité et ne doivent pas servir à chiffrer des données d’application.

## Conditions d’activation {#requirements-for-activation}

Une solution de remplacement doit offrir des garanties explicites de confidentialité de l’entrée et de la fonction, une admission des clés et des textes chiffrés, un comportement de déchiffrement, des bornes d’exactitude et de bruit et des limites de programme qui ont été examinés. Sa preuve doit contraindre l’interpréteur complet et lier l’entrée, la sortie, le programme et le contexte de politique faisant foi.

L’activation exige de véritables preuves, positives et hostiles, dans des limites de ressources inchangées, une revue cryptographique indépendante et la qualification des SDK et des nœuds livrés. L’API destinée aux développeurs doit choisir automatiquement le profil qualifié, un aléa sûr et la propriété des secrets ; les applications fournissent leur programme et leur entrée, pas les détails internes de la transcription ni les graines de chiffrement.
