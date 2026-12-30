---
translation_locale: fr
translation_source: /get-started/atomic-private-settlement.md
translation_source_hash: 5cb2e2eaea0d52498fb4c5cfc0059d61c2e90dbe43fcf2f5617e8cdb7764b548
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Exécuter un règlement privé atomique entre espaces de données {#run-atomic-private-cross-dataspace-settlement}

`AtomicPrivateSettlementV1` coordonne un volet de règlement confidentiel dans chacun de 2 à 255 espaces de données SORA Nexus et finalise tous les volets dans une seule transaction de l'état global. Aucun volet d'un lot rejeté, expiré ou abandonné n'est appliqué. La voie transparente Native AMX DvP/PvP reste un protocole distinct.

Cette page explique ce que le protocole garde privé, comment définir la politique de la chaîne et les limites de nœud dont il a besoin, et comment suivre un lot de la preuve jusqu’au reçu.

::: warning Non qualifié pour la production
Le protocole est compilé dans chaque nœud et aucune option du nœud ne permet de l’activer ou de le désactiver. Il ne fait rien tant que la gouvernance n’a pas activé un pool de règlement dans chaque espace de données. Il n’a pas fait l’objet d’une revue cryptographique indépendante et n’est pas qualifié pour la production. Ne l’utilisez pas pour de la valeur réelle en CBDC.
:::

## Ce que le protocole cache {#what-the-protocol-hides}

Chaque volet utilise une preuve pour notes privées de format fixe, à deux entrées et trois sorties. Les validateurs du comité vérifient la preuve et une transition d’état opaque ; ils ne reçoivent pas en clair les parties, l’actif, le montant, le mémo ni le résultat métier. Un auditeur local autorisé déchiffre la capsule d’audit complétée par remplissage, vérifie ce contenu et signe une approbation réservée à cet usage. La politique par défaut accepte une seule approbation de l’ensemble d’auditeurs fixé par la gouvernance.

La transaction porteuse publique et le reçu révèlent volontairement :

- les identifiants du réseau et du lot
- routes des espaces de données participants et nombre de participants
- la chronologie et les hauteurs d’expiration
- les identifiants de pool opaques et stables, les racines, les nullificateurs, les engagements et les emplacements de texte chiffré de taille fixe
- les autorités des comités et les certificats exacts 3 sur 4 de disponibilité, Prepare et Commit
- les empreintes des politiques d’audit de chaque pool, avec leurs époques de clé et leurs hauteurs d’activation
- le sponsor, les frais de réseau publics, un engagement sur les conditions de remboursement et le statut final

Il s'agit de confidentialité du contenu, pas d'anonymat des flux de trafic. Les horaires, le nombre de participants, l'identité des espaces de données et l'activité du pool stable restent publics. Si un espace de données n'héberge qu'une seule CBDC, sa route peut aussi permettre de déduire l'actif, même si aucun identifiant d'actif littéral n'est publié.

Qui peut lire quoi :

| Lecteur | Ce qu’il voit |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| Toute personne qui peut lire le registre | La liste publique ci-dessus |
| Les quatre validateurs du comité d’un volet | La preuve, la capsule chiffrée, le changement d’état opaque et les approbations d’audit de ce volet |
| Un auditeur désigné dans la politique du volet | Les parties, l’actif, les montants et le mémo déchiffrés de ce volet, mais pas ceux des autres volets |
| Le portefeuille qui construit le lot | Tout ce dont il a besoin pour prouver chaque volet qu’il contrôle |

### Le financement depuis des comptes ordinaires est public {#funding-from-ordinary-accounts-is-public}

Un lot peut prélever son principal sur des soldes de compte ordinaires plutôt que sur des notes privées. Chaque payeur signe un verrou de séquestre, et les transactions d’enregistrement et de finalisation contiennent le plan de versement complet. Dans ce mode, le paiement lui-même est public : le payeur, le destinataire, l’actif, le montant et l’heure de chaque transfert figurent dans le registre. L’enregistrement les publie même si le lot est annulé par la suite. Seuls restent confidentiels la correspondance entre les actifs et les espaces de données et pools, ainsi que les montants des frais, du remboursement et de la monnaie rendue à l’intérieur des pools.

Deux autres limites s’appliquent à tous les lots :

- Le sponsor peut annuler le lot à tout moment avant la finalisation, y compris une fois que les certificats Commit existent. N’acceptez pas un sponsor qui pourrait s’entendre avec une contrepartie.
- Un pool de règlement n’offre aucune sortie vers un solde de compte ordinaire. L’offre du pool est fixée au moment où la gouvernance l’active.

## Exigences de déploiement {#deployment-requirements}

Avant de régler un lot, les opérateurs doivent disposer de tous les éléments suivants :

1. exactement quatre validateurs par espace de données participant, avec des clés de consensus BLS distinctes et des preuves de possession
2. un enregistrement de voie inscrit au registre pour chaque route participante, résolu à la hauteur indiquée par le lot
3. un pool de règlement confidentiel soumis à la gouvernance dans chaque espace de données, activé avec `ActivatePrivateSettlementPoolV1`
4. l’implémentation de preuve pour notes privées utilisée par le pool, autorisée par la politique de confidentialité inscrite au registre
5. au moins une `PrivateSettlementAuditPolicyV1` locale soumise à la gouvernance, avec des clés d’auditeur distinctes pour la signature et le chiffrement hybride, une époque de clé, une plage de hauteurs de validité, une classe de remplissage des capsules et un seuil d’approbation
6. assez de stockage annexe privé pour la durée de conservation fixée par la gouvernance
7. un compte sponsor neutre qui soumet les transactions d’enregistrement et de finalisation et paie leurs frais de réseau

Un auditeur peut aussi exploiter un validateur, mais il doit utiliser des clés distinctes pour le consensus, la signature d’audit et le chiffrement d’audit. Conservez les clés de déchiffrement retirées pendant la durée de conservation réglementaire, ou soumettez à la gouvernance et testez la réencapsulation des capsules avant de les retirer.

L'autorité des quatre validateurs est ancrée dans l'état ; elle n'est pas fournie par le client. À la hauteur `authority_context_height` du manifeste, chaque validateur détermine, à partir de l'état du consensus, la liste ordonnée exacte des voies et espaces de données ainsi que la génération active de la voie. Il exige que la hauteur obtenue corresponde, puis vérifie les quatre clés BLS et leurs preuves de possession. Le téléversement, la préparation et l'admission du reçu final utilisent tous cette même autorité historique.

L’activation ou la rotation d’un pool exige la permission `CanEnactGovernance`. Aucune des deux ne peut s’exécuter dans le bloc de genèse, car la route est résolue au bloc précédent.

## Définir la politique de la chaîne {#set-the-chain-policy}

Les limites d’admission font partie de l’état de la chaîne, pas de la configuration du nœud. Elles se trouvent dans le paramètre personnalisé `private_settlement_policy_v1`. Si ce paramètre est absent, chaque nœud utilise ces limites V1 intégrées :

| Limite | Valeur intégrée | Signification |
| -------------------------- | -------------- | ----------------------------------------------------- |
| `max_participants` | 255 | Nombre maximal de volets dans un lot |
| `max_expiry_blocks` | 7 200 | Intervalle maximal entre la hauteur de contexte du lot et son expiration |
| `audit_timeout_blocks` | 1 200 | Nombre de blocs accordé pour l’approbation d’audit |
| `prepare_timeout_blocks` | 1 200 | Nombre de blocs accordé pour Prepare |
| `commit_timeout_blocks` | 1 200 | Nombre de blocs accordé pour Commit |
| `capsule_padding_classes` | `0b1111` | Tailles de capsule autorisées : 4, 16, 64 et 256 KiB |
| `max_proof_bytes` | 8 MiB | Taille maximale d’une preuve |
| `max_capsule_bytes` | 1 MiB | Taille maximale d’une capsule d’audit complète et encodée |
| `max_carrier_bytes` | 4 MiB | Taille maximale d’une transaction complète signée par le sponsor |
| `sidecar_retention_blocks` | 1 000 000 | Nombre de blocs pendant lesquels les validateurs conservent les données chiffrées |
| `min_auditor_approvals` | 1 | Seuil d’approbation le plus bas qu’une politique d’audit peut utiliser |

La gouvernance modifie une limite avec `SetParameter`. Les limites actuelles restent en vigueur jusqu’à la hauteur programmée, qui doit être postérieure à la dernière expiration que ces limites autorisent. Un lot déjà enregistré peut toujours être finalisé ou annulé selon les limites en vigueur à son départ.

`max_capsule_bytes` limite l’encodage Norito canonique de l’ensemble de la `PrivateSettlementAuditCapsuleV1` : AAD, nonce, texte chiffré, délimitation des vecteurs, identités des auditeurs et chaque ligne de DEK encapsulée. Cette limite ne porte pas uniquement sur le texte chiffré. `max_carrier_bytes` limite la transaction canonique complète signée par le sponsor, et pas seulement le lot certifié. Les limites ordinaires des transactions du réseau s’appliquent toujours, comme borne supérieure indépendante.

Chaque politique d’audit fixe une seule classe de remplissage. Le portefeuille complète toutes les capsules régies par cette politique jusqu’à la même taille, de sorte que la taille ne dépend ni du montant ni du mémo. Un volet dont les données d’audit ne tiennent pas dans la classe est refusé avant que le portefeuille ne réserve la moindre note.

## Définir la capacité du nœud {#set-node-capacity}

`[nexus.atomic_private_settlement]` ne contient que des limites locales de stockage et de requêtes. Elles ne changent pas ce que la chaîne accepte :

```toml
[nexus.atomic_private_settlement]
sidecar_max_records = 256
sidecar_max_total_bytes = 3221225472
sidecar_max_unbound_records_per_sponsor = 32
sidecar_max_unbound_bytes_per_sponsor = 402653184
max_inflight_requests = 32
max_inflight_requests_per_account = 8
```

Il s’agit des valeurs par défaut, pas d’une recommandation de performance. Les deux valeurs par sponsor bornent les enregistrements qu’un sponsor peut détenir avant qu’un certificat Prepare n’existe. `max_inflight_requests` s’applique séparément aux requêtes des sponsors, aux requêtes des validateurs et des auditeurs, et aux lectures publiques du statut. Un nœud qui a atteint sa limite répond `503 private_settlement_overloaded`, ou `429 private_settlement_account_busy` pour un seul compte trop actif, avec `Retry-After: 1`. Aucune de ces réponses ne renseigne sur l’issue d’un lot.

## Déroulement du règlement {#settlement-workflow}

<FlowScene name="privateSettlement">

1. Le portefeuille envoie la preuve et les détails chiffrés de chaque volet aux quatre validateurs de ce volet.
2. Un auditeur déchiffre les détails du volet, les vérifie et donne son approbation.
3. Chaque comité certifie Prepare. Le sponsor enregistre le lot et la chaîne globale le verrouille.
4. Chaque comité constate les verrous dans le registre et certifie Commit.
5. Une seule transaction globale applique tous les volets, ou aucun.

</FlowScene>

Le client construit localement les preuves et les capsules chiffrées. Les témoins secrets doivent rester dans le portefeuille natif ou dans le processus de travail natif ; ne les sérialisez pas dans des journaux d’application, des objets Python, des requêtes HTTP ou des enregistrements de coordination durables.

Les données authentifiées de la capsule et de l’encapsulation de la DEK pour chaque auditeur incluent l’empreinte du comité exact ancré dans l’état et `authority_context_height`, ainsi que le réseau, la route et l’incarnation, le lot, le volet, la politique, l’époque de clé et l’engagement sur le texte en clair. Une clé encapsulée ne peut pas être déplacée vers une autre liste de membres ni vers un autre contexte d’autorité historique.

Pour chaque volet canonique, le coordinateur exécute ensuite cette séquence :

1. Envoyez les données chiffrées provisoires aux quatre validateurs, combinez leurs parts en un certificat de disponibilité d’exactement 3 sur 4, puis envoyez le volet certifié.
2. Demandez à un auditeur autorisé de récupérer et de déchiffrer sa capsule, de recalculer les liaisons publiques, d’appliquer la politique locale et de soumettre une approbation.
3. Demandez les votes Prepare aux quatre validateurs. Chaque validateur vérifie le delta de façon indépendante et le prépare durablement avant de voter. Conservez le certificat Prepare canonique 3 sur 4 chez chaque validateur qui a répondu et préparé le delta.
4. Une fois que chaque volet a un certificat Prepare, construisez la barrière Prepare complète et immuable. Le sponsor la soumet au registre global avec `RegisterAtomicPrivateSettlementPrepareV1`. Cette transaction verrouille tous les nullificateurs, sorties et destinataires du lot jusqu’à ce qu’il soit finalisé, annulé ou expiré. Attendez qu’elle soit appliquée.
5. Demandez et conservez les certificats Commit canoniques 3 sur 4. Un validateur ne vote qu’une fois que l’état de son propre registre contient les verrous enregistrés.
6. Demandez au sponsor de signer et de soumettre une transaction qui contient exactement une instruction `FinalizeAtomicPrivateSettlementV1` avec le lot certifié complet. Tous les volets s’appliquent dans cette transaction, ou aucun. Avant la finalisation, le sponsor peut soumettre `AbortAtomicPrivateSettlementV1` à la place.
7. Interrogez le statut public et le reçu du lot jusqu’à la finalité globale. Considérez l’état annexe local comme provisoire tant qu’il n’a pas été rapproché de cet enregistrement final, global et immuable.

L’enregistrement et la finalisation sont deux transactions ordinaires ; le sponsor paie donc les frais de réseau de chacune. Un volet désigné peut rembourser le sponsor de façon privée, et seulement si le lot est réglé.

Si le coordinateur redémarre, il relit les certificats Prepare et Commit durables auprès des membres du comité. Il ne reconstruit jamais un certificat à partir d’un cache local non authentifié.

Le client Rust expose ce parcours par des méthodes telles que `certify_and_upload_private_settlement_legs_v1`, `prepare_private_settlement_bundle_v1`, `register_private_settlement_prepare_and_wait_v1`, `commit_private_settlement_bundle_v1` et `submit_private_settlement_bundle_v1`. La coordination résistante aux redémarrages utilise `recover_or_prepare_private_settlement_bundle_v1` et `recover_or_commit_private_settlement_bundle_v1`. Les appels du comité et des auditeurs exigent des identifiants d’accès explicites propres à chaque rôle ; ils ne réutilisent pas le signataire du compte ordinaire.

`AccountClient::private_settlement` exécute la même séquence pour les volets préparés et tient un journal durable, de sorte qu’un processus redémarré reprend le même lot. Le crate [`iroha_private_settlement`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_private_settlement/README.md) y ajoute en amont la génération native des preuves, le stockage chiffré des notes et la récupération. Son `OneCallPrivateSettlementOperation` ne renvoie un règlement qu’après avoir vérifié le bloc de finalisation par rapport à la genèse épinglée.

## Renouveler une politique d’auditeur en toute sécurité {#rotate-an-auditor-policy-safely}

Utilisez l’instruction `RotatePrivateSettlementPoolPolicyV1`, autorisée par la gouvernance de la confidentialité. Elle doit indiquer l’empreinte de gouvernance actuelle exacte, conserver la même route, le même pool et le même engagement de liaison à l’actif, augmenter d’une unité la révision de gouvernance, utiliser une époque de clé strictement plus récente et des empreintes de politique et de gouvernance différentes, et s’activer au bloc qui contient la rotation. Une rotation est refusée tant qu’un lot enregistré utilise encore le pool. La frontière du pool, les racines, les nullificateurs, les sorties, les ensembles de protection contre le rejeu et les reçus finalisés sont conservés. N’incluez pas de reçu touchant cette même route et ce même pool à la hauteur d’activation de la rotation ; l’instruction rejette ce cas limite.

La projection de l’ensemble public conserve l'intégralité de la lignée des révisions de politique supplantées. Un enregistrement de résultat de protocole finalisé avant la rotation reste donc valide après le redémarrage, et un rejeu exact de cet enregistrement de résultat de protocole est rejeté sans modifier l'état. La lignée n'autorise pas le travail inachevé : tout paquet de l'ancienne politique qui franchit la limite d'activation échoue fermé avant les changements d'état global. Conservez chaque ancienne clé de déchiffrement nécessaire pour ouvrir les capsules stockées, ou effectuez un reconditionnement de capsule gouverné et testé avant de la détruire.

## Famille de routes Torii {#torii-route-family}

Ces routes utilisent des objets de requête et de réponse Norito canoniques. Les réponses authentifiées et restreintes appliquent un comportement de cache privé `no-store`.

| Opération | Méthode et chemin | Identité requise |
| ------------------ | -------------------------------------------------------------------------- | --------------------------- |
| Lire le contexte du pool | `POST /v1/nexus/private-settlements/context/{height}` | signature canonique du compte |
| Envoyer un volet | `POST /v1/nexus/private-settlements/legs` | signature canonique du compte |
| Part de disponibilité | `POST /v1/nexus/private-settlements/legs/availability-shares` | signature canonique du compte |
| Vote Prepare | `POST /v1/nexus/private-settlements/phases/prepare-votes` | signature canonique du compte |
| Vote Commit | `POST /v1/nexus/private-settlements/phases/commit-votes` | signature canonique du compte |
| Conserver le QC de phase | `POST /v1/nexus/private-settlements/phases/certificates` | signature canonique du compte |
| Récupérer les QC de phase | `GET /v1/nexus/private-settlements/legs/{payload_digest}/phase-certificates` | sponsor du manifeste |
| Statut du volet | `GET /v1/nexus/private-settlements/legs/{payload_digest}/status` | signature canonique du compte |
| Preuve pour le comité | `GET /v1/nexus/private-settlements/legs/{payload_digest}/committee-proof` | validateur de la liste exacte |
| Preuve conservée | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-proof` | validateur figurant exactement dans la liste |
| Capsule d’audit | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-capsule` | auditeur désigné par la gouvernance |
| Capsule conservée | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-capsule` | auditeur désigné par la gouvernance |
| Approbation d’un auditeur | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-approvals` | auditeur désigné par la gouvernance |
| Soumettre une transaction | `POST /v1/nexus/private-settlements/bundles` | sponsor du manifeste |
| Statut du lot | `GET /v1/nexus/private-settlements/bundles/{bundle_id}` | public |
| Reçu ou annulation | `GET /v1/nexus/private-settlements/bundles/{bundle_id}/receipt` | public |

Les API publiques de statut et de reçu n’exposent que les champs publics documentés. En particulier, le statut ordinaire d’un volet ne révèle ni le nombre d’approbations ni le seuil d’auditeurs fixé par la gouvernance. Les lectures restreintes regroupent volontairement dans une même classe de réponse « indisponible » les données absentes, non autorisées ou dont la durée de conservation est écoulée. La route de soumission accepte exactement une instruction directe d’enregistrement, de finalisation ou d’annulation, signée par le sponsor. Sa réponse `202` contient uniquement l’ID du lot, la hauteur d’admission observée et le hash de la transaction porteuse ; elle n’affirme pas qu’une annulation en file d’attente est déjà définitive. Les SDK exigent que les deux identifiants soient des littéraux JSON Norito `Hash` canoniques avec somme de contrôle et que la hauteur soit un entier non signé exact de 64 bits ; tout champ manquant, supplémentaire, mal typé, non canonique, à somme de contrôle invalide, négatif, égal à zéro négatif, fractionnaire ou en dépassement est refusé. Fiez-vous au statut ou au reçu du lot pour connaître l’état final faisant foi. La route du reçu répond `Pending` avec le statut 200 lorsque ce nœud n’a aucun enregistrement final ; cela ne prouve pas que le lot existe. Le code de statut est lui aussi exact : cette route d’admission de la transaction porteuse exige `202`, alors que toutes les autres réponses de succès V1 du règlement privé exigent `200`. Les clients rejettent les autres codes de succès `2xx` comme un écart de contrat, sans reproduire le corps de la réponse inattendue dans leurs erreurs. Ils n’exposent un code de rejet du serveur que s’il correspond à `[A-Za-z0-9_.:-]{1,128}` et suppriment les causes issues de l’analyse ou de la validation de la réponse, afin que le contenu du corps ou des noms de champs JSON choisis par un attaquant ne réapparaissent pas dans les journaux qui enregistrent les causes.

## Échecs et récupération {#failure-and-recovery}

Des approbations d’auditeur manquantes ou périmées, moins de trois votes de validateurs, des racines ou des époques erronées, des nullificateurs en double, des preuves ou des capsules substituées, un ordre des volets non canonique, un lot expiré ou des conditions de remboursement discordantes provoquent tous un échec avant toute modification globale. Les certificats Commit ne modifient jamais l’état privé.

Les validateurs fsync les enregistrements auxiliaires, les deltas mis en scène et les certificats de phase avant de les reconnaître. Au redémarrage, ils reconstruisent les réservations à partir des enregistrements durables canoniques, puis réconcilient les enregistrements de résultats du protocole global immuables, les marqueurs d'abandon ou les expirations. Le réconciliateur supervisé exécute également l'élagage de la rétention terminale à la hauteur autoritaire observée de manière synchrone même lorsqu'il n'y a aucun candidat terminal à réconcilier, et il échoue en mode fermé en cas d'erreur d'élagage. Seul un enregistrement terminal global autoritaire libère les verrous en attente. Un rejeu exact d'un enregistrement de résultat de protocole finalisé est rejeté sans modifier l'état ; un rejouage conflictuel échoue de manière déterministe.

L’identité d’une réservation inclut la route complète. Les nullificateurs utilisent `(route, pool_id, nullifier)` et les sorties utilisent `(route, pool_id, commitment)`. Des valeurs opaques égales sur une autre route sont indépendantes ; une collision sur la même route exacte reste verrouillée après un redémarrage. Un lot ne réserve pas la tête du pool. Un volet établit sa preuve par rapport à une racine conservée vieille d’au plus 1 024 époques, et les validateurs ajoutent ses sorties à l’arbre courant lorsque le lot est finalisé ; d’autres lots peuvent donc être réglés entre-temps dans le même pool.

Les alertes d’exploitation ne doivent utiliser que les champs opaques de lot, de route, de phase, d’empreinte, de hauteur et de classe de motif. Ne placez jamais de capsules déchiffrées, d’identifiants de compte ou d’actif, de montants, de mémos, de données de clés de consultation, de témoins de preuve ni de charges utiles d’analyseur dans les journaux, les événements, les étiquettes de métriques ou les segments de trace.

## Régler à un prix donné {#settle-at-a-price}

Un règlement avec prix échange deux monnaies à un taux tiré du carnet d’un fournisseur de liquidité. Chaque monnaie reste dans son propre espace de données. L’énoncé public indique le pool, le sens et le nombre de paliers de prix traversés par l’échange. Il omet les deux montants et les réserves du fournisseur.

Il s’agit d’un ensemble distinct d’instructions et de routes sous `/v1/nexus/private-swaps/`. Il reste inactif jusqu’à ce que la gouvernance active l’ajout d’environnement d’exécution `iroha.private_swap.v1`, ou que la genèse signée du réseau le sélectionne. Il n’est pas qualifié pour la production.

## Qualification avant d’engager des valeurs réelles {#qualification-before-real-value}

Les tests du dépôt ne suffisent pas à en faire un système de règlement CBDC qualifié pour la production. Pour la compilation et la configuration exactes que vous comptez déployer, réunissez au moins :

- des cas hostiles portant sur la preuve, la capsule, la politique, la rotation des clés, le remboursement et le rejeu
- de vrais comités de quatre validateurs pour chaque nombre de participants prévu, avec redémarrages de validateurs et du coordinateur, pertes de messages et partitions
- une analyse des fuites d’information dans Torii, le trafic entre pairs, les blocs, le stockage, les instantanés, les événements, les journaux et la télémétrie
- la latence et l’utilisation des ressources mesurées sur le matériel prévu
- une revue indépendante de la relation de preuve, des liaisons de la capsule d’audit et du remboursement, et de la machine à états entre espaces de données

La [spécification du protocole](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/private_settlement.md) et le [modèle de menaces](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/private_settlement_threat_model.md) énoncent les hypothèses et les exigences de publication encore ouvertes.
