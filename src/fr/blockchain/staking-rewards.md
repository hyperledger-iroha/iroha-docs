---
translation_locale: fr
translation_source: /blockchain/staking-rewards.md
translation_source_hash: a5cfb9a0f9b4911348d2f3b293a47d2f582b375d6c3682b635f94b480893cd04
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Récompenses de staking {#staking-rewards}

SORA Nexus partage automatiquement les récompenses financées d'un validateur avec les comptes qui lui ont délégué leur stake. Les validateurs et les opérateurs de trésorerie ne soumettent aucune liste de bénéficiaires.

Les récompenses utilisent uniquement les XOR effectivement reçus par conversion authentifiée des frais. Le capital en staking et les jetons nouvellement émis ne financent jamais les récompenses.

## Quand le stake produit des récompenses {#when-stake-earns}

Chaque validateur obtient sa récompense brute à partir des décomptes de service authentifiés pour un mois civil dans le fuseau horaire de Honiara. La liaison de paiement compte les blocs finalisés signés par des validateurs dont l'enregistrement était actif sur leur voie d'autorité de staking à la hauteur de service. La répartition des récompenses utilise le stake admissible validé à la fin de chaque bloc de service finalisé. Les soldes de conversion et de retrait ne déterminent pas les parts passées.

Seuls le stake propre bloqué et les délégations bloquées produisent des récompenses. Un dépôt commence à en produire dès le bloc qui l'inscrit dans l'état validé.

Un montant dont le déblocage est demandé cesse de produire des récompenses dans le bloc qui valide cette demande, même si les obligations de maintien au comité ou l'exposition aux pénalités persistent. Une pénalité modifie le stake admissible à partir de son bloc d'application, sans réécrire l'exposition antérieure.

## Comment les récompenses sont réparties {#how-rewards-are-divided}

La commission est nulle. Les métadonnées descriptives du validateur ne peuvent imposer aucune commission.

Avec des stakes admissibles constants de `20` pour le validateur, de `30` pour un nominateur et de `50` pour un autre, une récompense de `100` XOR attribue respectivement `20`, `30` et `50` XOR.

Les blocs de service consécutifs présentant des stakes identiques forment un groupe. Pour une récompense brute du validateur `G` en unités minimales et un décompte total de services `T`, le groupe compris entre les décomptes cumulés `P` et `C` reçoit `floor(G*C/T) - floor(G*P/T)`.

Chaque groupe partage son montant proportionnellement aux quantités exactes de stake. Les unités minimales restantes vont aux plus grands restes fractionnaires ; l'ordre canonique des comptes départage les ex æquo. Chaque unité minimale est conservée.

Un groupe de service sans stake admissible attribue sa récompense au validateur qui a effectué le service.

## Accumulation et retrait {#accrual-and-withdrawal}

La conversion réserve les XOR financés avant que des retraits ne deviennent possibles. Chaque allocation financée progresse d'au plus une page d'exposition bornée par bloc validé, avant l'exécution des instructions des clients. La conversion suivante pour la même liaison de paiement attend que ces pages soient terminées.

Le financement et l'inscription au crédit peuvent donc être retardés ; aucune action du validateur n'est nécessaire pour approuver la part d'un nominateur. L’inscription au crédit ne crée ni blocs ni transactions ; une chaîne entièrement inactive attend que du travail ordinaire soumis ou des fusions certifiées de voies produisent un autre bloc.

Retirez les récompenses disponibles avec une instruction authentifiée `ClaimPublicLaneRewards`. Le bénéficiaire signe un `PublicLaneRewardClaimPlanV1` contenant sa portée réseau, une hauteur d'expiration et un `fee_claim`. La demande de retrait lie le sceau du cycle de vie de la conversion, l'identité et la révision du bénéficiaire, l'actif XOR de la réserve de récompenses, l'actif XOR du bénéficiaire, le montant total réclamable et le numéro de séquence de la prochaine demande. Les demandes manquantes, périmées ou sans effet sont rejetées avant tout mouvement de fonds. Les montants inférieurs au seuil de paiement de la politique de frais restent réservés et continuent de s'accumuler ; ils ne sont jamais perdus.

`GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account>` indique les XOR accumulés du bénéficiaire actuel, y compris les montants inférieurs au seuil de paiement, lorsque la voie demandée est active et correspond à la voie de récompense de la liaison de paiement active. Une liaison inactive produit une liste vide, même si des récompenses restent réservées. `iroha --fee-payer authority app staking claim-rewards --lane-id <LANE_ID> --claim-plan <PATH>` soumet un plan de retrait au format Norito JSON ; le bénéficiaire est par défaut le compte d'autorité configuré.

La récupération du compte conserve l'historique du bénéficiaire pour que son successeur authentifié reçoive les récompenses impayées et retardées. Le déblocage, la sortie et la nouvelle association du validateur n'effacent pas les droits enregistrés.

Les demandes de retrait sont protégées contre le rejeu, et un paiement en échec annule la demande et sa comptabilisation. La réconciliation au redémarrage vérifie les allocations financées, les droits crédités, les demandes de retrait et la garde réservée. Les récompenses restent séparées du capital en staking ; l'accumulation ne modifie donc pas le stake bloqué, et chaque membre du comité conserve un vote de consensus égal.

Les pages closes de l’historique des mises et les reçus de récompenses restent dans l’archive originale authentifiée de la blockchain. L’état actif conserve des pages finales de taille bornée, des références compactes à l’historique, des points de contrôle et les soldes impayés. Après la fin d’un mois de gains, sa dernière page peut quitter l’état actif avant l’arrivée d’un financement retardé ; le calcul des droits consulte la page archivée au besoin.

Les références restantes du mois ne sont retirées qu’une fois le financement et le calcul des droits terminés, et après que le suivi persistant du règlement des portefeuilles a prouvé que ce mois ne peut plus recevoir de crédits de frais. Si l’archive est indisponible, le traitement attend sans modifier partiellement les soldes ou les demandes de retrait. Les droits à récompense déjà enregistrés n’expirent pas.

La qualification de la conversion financée automatique et des demandes de retrait signées par plusieurs nominateurs sur un véritable réseau à plusieurs pairs reste ouverte dans le candidat épinglé. Consultez la version épinglée de la [spécification du staking sur les voies publiques](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/nexus_public_lanes.md) et de l'[implémentation de l'accumulation des récompenses](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_core/src/validation_fee_rewards.rs).
