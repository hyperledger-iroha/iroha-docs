---
translation_locale: fr
translation_source: /reference/torii-endpoints.md
translation_source_hash: 92f1c015ccdae1468b145a452012d711498d4a060c164b75ad1a9518046ffdaf
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-amendment
---

# Points de terminaison Torii {#torii-endpoints}

Torii est la passerelle HTTP, SSE et WebSocket d’Iroha 3. Il sert à la fois les API qui donnent accès au registre et les points de terminaison d’opérateur.

Les règles actuelles du protocole sont les suivantes :

- le format binaire canonique est **Norito**
- les points d'accès qui proposent les deux représentations répondent en JSON lorsque la requête n'a pas d'en-tête `Accept` ou seulement des plages `*/*` ou `application/*` avec une qualité non nulle ; envoyez `Accept: application/x-norito` pour Norito
- les métriques sont exposées au format Prometheus

Utilisez cette page pour trouver la famille de routes qui correspond à une tâche, les identifiants d’accès dont elle a besoin et les règles communes à toutes les routes. La [console de l’API Torii](/fr/reference/torii-api-console.md) énumère toutes les opérations documentées avec leurs paramètres et leurs schémas.

Pour les détails du format, la négociation de contenu, les indicateurs de disposition, les hashs de schéma et les recommandations sur Norito RPC, voir la [référence Norito](/fr/reference/norito.md).

## Points de terminaison courants {#common-endpoints}

| Point de terminaison | Format | Rôle |
| ---------------------------------------- | -------------- | -------------------------------------------------------------------- |
| `POST /v1/pipeline/transactions` | Norito ou JSON | Soumettre une transaction signée ; `202` signifie admise, et non exécutée |
| `GET /v1/pipeline/transactions/status` | Norito ou JSON | Lire le statut d’un hash de transaction dans le pipeline |
| `POST /v1/pipeline/transactions/batch` | Norito | Soumettre plusieurs transactions signées indépendantes en une seule requête |
| `POST /v1/pipeline/transactions/details` | Norito ou JSON | Lire l’enregistrement complet d’une transaction avec une requête signée |
| `POST /v1/fees/quote` | JSON | Établir le devis de l’intention de frais d’une transaction non signée |
| `POST /v1/query` | Norito ou JSON | Soumettre une requête signée sur le registre |
| `GET /v1/events/ws` | WebSocket | S’abonner aux flux d’événements |
| `GET /v1/events/sse` | SSE | S’abonner aux flux d’événements par SSE |
| `GET /v1/blocks/stream` | WebSocket | Suivre en continu les blocs finalisés |
| `GET /v1/peers` | Norito ou JSON | Pairs en ligne ; exige une signature d’opérateur |
| `GET /livez` | Texte | Vivacité du processus uniquement ; n’implique pas que le protocole soit prêt |
| `GET /readyz` | Texte | Prêt lorsque l'admission au consensus et la garde de la balise sont disponibles ; `503` pendant un démarrage d'urgence en mode Fast ou lorsqu'un pont ISO 20022 configuré ne peut pas persister les enregistrements d'audit |
| `GET /health` | Texte | Confirme que Torii répond aux requêtes ; ne teste pas la disponibilité |
| `GET /v1/api/version`            |Texte|Version canonique du format de transmission des blocs signés ; `503` avant la genèse|
| `GET /status`                    | Norito ou JSON | Statut de diagnostic de haut niveau |
| `GET /metrics` | Prometheus | Point de terminaison de collecte Prometheus |
| `GET /v1/schema` | JSON | Nombre de types du modèle de données de chaque genre, avec 64 exemples de noms de types |
| `GET /openapi.json` | JSON | Document OpenAPI des routes HTTP actives de Torii |
| `GET /v1/parameters` | JSON | Instantané des paramètres du nœud |
| `GET /v1/node/capabilities` | JSON | Métadonnées sur les capacités du nœud et le modèle de données |
| `GET /v1/accounts/capabilities` | JSON | Identité du réseau et algorithmes de signature, lisibles sans compte |
| `GET /v1/time/now` | JSON | Instantané de l’heure du réseau, avec décalage et niveau de confiance |
| `GET /v1/time/status` | JSON | Diagnostics de synchronisation de l’heure ; exige une signature d’opérateur |

`/readyz` renvoie `Ready` lorsque l’admission au consensus est disponible. Il renvoie `503` lorsque le pilote de consensus est absent ou arrêté, lorsque le nœud s’exécute en mode d’urgence Fast ou lorsqu’un pont ISO 20022 activé ne peut pas conserver ses enregistrements d’audit. Utilisez `/readyz` pour ouvrir ou fermer l’accès au trafic et `/livez` pour décider des redémarrages.

Les routes SSE répondent à `Accept: text/event-stream` :

```http
Accept: text/event-stream
```

Une requête qui n’accepte qu’un autre type de média est rejetée avec `406`. Si le flux ne peut pas être ouvert, par exemple parce que l’authentification a échoué, Torii renvoie une enveloppe d’erreur JSON ordinaire avec son propre code de statut. Les flux d’événements et de blocs ne conservent aucun journal de rejeu pour `Last-Event-ID` : `/v1/events/sse` et `/v1/events/ws` ne transmettent que les événements postérieurs à l’abonnement, tandis que `/v1/blocks/stream` reprend à la hauteur de bloc indiquée dans sa demande d’abonnement. Les clients WebSocket proposent le sous-protocole `iroha-norito-v1`. Voir la [recette de diffusion d’événements](/fr/cookbook/stream-events.md) pour un client complet.

`/openapi.json` est la spécification générée des routes du schéma, et non un inventaire complet des routes. Un nœud omet les opérations que son build ne comprend pas, et certaines routes montées, comme la passerelle SoraFS publique et la passerelle des applications hébergées, ne figurent pas dans le document. Générez les clients de routes à partir du document à jour. Utilisez la [console de l’API Torii](/fr/reference/torii-api-console.md) pour charger ce document, tester les routes JSON, copier des requêtes curl et générer du code client à partir du schéma actuel.

Chaque opération OpenAPI issue du catalogue comprend un objet `x-iroha-route-auth`. Les outils MCP issus du catalogue exposent les mêmes informations sous `_meta["iroha/routeAuth"]`. Les deux projections portent `schemaVersion`, `stableRouteId`, `authentication` et `admission`. Considérez la version `1` comme un format exact : rejetez une `schemaVersion` non prise en charge au lieu de deviner comment interpréter ses étiquettes d’authentification ou d’admission. Les métadonnées de la route décrivent ce qu’elle exige des requêtes ; elles ne remplacent pas les identifiants d’accès requis.

## Authentification en bref {#authentication-at-a-glance}

L’étiquette `authentication` indique les identifiants d’accès qu’une route attend :

| `authentication` | Ce que l’appelant envoie |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `unauthenticated` | Rien de propre à la route |
| `torii_default` | Rien par défaut ; un en-tête `x-api-token` lorsque le nœud définit `torii.require_api_token` |
| `canonical_account_signature` | Les [en-têtes de compte d’application](#app-account-request-protocol) d’un compte enregistré |
| `optional_canonical_account_signature` | Rien pour les espaces de données publics, ou les en-têtes de compte d’application pour inclure les espaces de données restreints que le compte peut lire |
| `canonical_signed_body` | Un corps lui-même signé, comme une transaction ou une requête signée |
| `operator_signature` | Les [en-têtes d’opérateur](#operator-request-protocol) d’une clé inscrite sur la liste d’autorisation |
| `operator_credential_exchange` | Les données d’inscription ou de connexion WebAuthn pour les routes de session d’opérateur |
| `onboarding_token` | Un jeton dédié dans `x-iroha-onboarding-token`, pour l’intégration de comptes sponsorisée |
| `identity_bound_signature` | Une signature de type opérateur, faite par un validateur précis ou par une clé d’auditeur soumise à la gouvernance |
| `protocol_handshake` | Les identifiants d’accès définis par le protocole, comme un jeton de session Connect ou un jeton de flux SoraFS |
| `manifest_conditional_content` | Rien pour un ensemble de contenu public, ou les en-têtes de compte d’application pour un ensemble réservé à un rôle ou à un sponsor |
| `nested_route_authentication` | Les identifiants d’accès de la route sélectionnée par un appel d’outil MCP, transmis dans les arguments de l’outil |

Le jeton d’API est un contrôle à l’échelle du nœud. Lorsqu’il est activé, il s’ajoute aux identifiants d’accès du tableau. La racine d’un espace de données privé indépendant exige toujours un jeton d’API.

## Essayer les routes de Taira en direct {#try-live-taira-routes}

Le réseau de test public Taira expose la même interface JSON de Torii que celle que les applications clientes utilisent pour l’exploration en lecture seule. Ces commandes ne nécessitent pas de clés :

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

Essayez de lire des ressources dans l’état mondial actuel :

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

Si une route du réseau de test public renvoie `502`, expire ou signale une file d’attente saturée, considérez qu’il s’agit d’un problème de disponibilité du point de terminaison et réessayez plus tard avant de déboguer votre code client.

## Points de terminaison du consensus et de l’environnement d’exécution {#consensus-and-runtime-endpoints}

Toutes les routes Sumeragi ci-dessous exigent la signature de requête d’opérateur. Toutes, sauf les routes d’éléments de preuve, exigent aussi un build avec télémétrie et un [profil de télémétrie](#telemetry-profiles) qui les expose.

| Point de terminaison | Format | Rôle |
| --------------------------------- | -------------- | ------------------------------------------------------- |
| `GET /v1/sumeragi/status` | Norito ou JSON | Statut de consensus faisant autorité, tenu par le réducteur |
| `GET /v1/sumeragi/diagnostics` | JSON | Diagnostics du pipeline, des files d’attente et des voies, sans valeur d’autorité |
| `GET /v1/sumeragi/status/sse` | SSE | Flux continu du statut de consensus faisant autorité |
| `GET /v1/sumeragi/lanes` | Norito ou JSON | Voies inscrites au registre et instance de chaque voie sur ce nœud |
| `GET /v1/sumeragi/consensus-keys` | JSON | Clés de consensus actives |
| `GET /v1/sumeragi/bls-keys` | JSON | Clés de consensus BLS actives |
| `GET /v1/sumeragi/params` | JSON | Paramètres Sumeragi actuels sur la chaîne |
| `GET /v1/sumeragi/evidence` | JSON | Enregistrements d’éléments de preuve, éventuellement filtrés par la chaîne de requête |
| `GET /v1/sumeragi/evidence/count` | JSON | Nombre d’enregistrements d’éléments de preuve |

Le tour actuel, le leader, le verrou et la hauteur finalisée sont des champs de l’instantané de statut. Pour vérifier la finalité depuis l’extérieur de l’ensemble des validateurs, utilisez les preuves `/v1/bridge/finality/*` plutôt que les diagnostics d’opérateur.

Une mise à niveau de l’environnement d’exécution est un lot de changements soumis à la gouvernance. Les routes ci-dessous n’en activent jamais une : elles préparent des propositions et des attestations à signer localement, et le réseau applique un lot de changements approuvé à sa hauteur d’entrée en vigueur.

| Point de terminaison | Authentification | Rôle |
| --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `GET /v1/runtime/abi/active` | Signature de compte | Version active de l’ABI de l’IVM |
| `GET /v1/runtime/abi/hash` | Aucune | Hash actif de l’ABI de l’IVM |
| `GET /v1/runtime/metrics` | Signature de compte | Instantané des métriques de l’environnement d’exécution |
| `GET /v1/runtime/release` | Signature d’opérateur | Version de ce nœud, et si elle peut exécuter les sélections actuelle et programmées |
| `GET /v1/runtime/upgrades` | Signature d’opérateur | Sélection d’environnement d’exécution inscrite au registre et tous les lots de changements enregistrés |
| `POST /v1/runtime/upgrades/draft` | Signature d’opérateur | Préparer le lot de changements qui active un ajout livré dans cette version |
| `POST /v1/runtime/upgrades/propose` | Signature d’opérateur | Préparer la proposition au Parlement SORA qui programme un lot de changements |
| `POST /v1/runtime/upgrades/attest/{id}` | Signature d’opérateur | Préparer la déclaration de ce validateur selon laquelle sa version prend en charge un lot de changements programmé |
| `POST /v1/runtime/upgrades/cancel/{id}` | Signature d’opérateur | Préparer la proposition qui retire un lot de changements programmé |
| `POST /v1/runtime/migrations/draft` | Signature d’opérateur | Préparer une étape d’une migration de stockage |
| `GET /v1/runtime/containments` | Signature d’opérateur | Confinements d’urgence et leur statut |
| `GET /v1/runtime/boundaries` | Signature d’opérateur | Limites de l’historique : ancre d’adoption, planchers de démarrage et points de contrôle |
| `GET /v1/runtime/checkpoint/package` | Signature d’opérateur | Descripteur du paquet de point de contrôle que ce nœud sert à un nouveau nœud |

## Familles de routes applicatives et SORA Nexus {#app-and-sora-route-families}

Lorsque Torii est compilé avec l’ensemble de fonctionnalités destiné aux applications, il expose des familles JSON supplémentaires pour les explorateurs, les services SORA, les flux de pont, les preuves et le stockage. Le build standard du nœud comprend cet ensemble de fonctionnalités, mais une famille ne répond utilement que si le réseau possède l’état ou le service correspondant.

`/openapi.json` décrit les routes enregistrées dans le catalogue généré de l’API d’application ; il fait autorité pour les entrées qu’il contient, mais pas pour toutes les routes montées par le processus. En particulier, les routes publiques locales SoraFS CID et well-known sont montées en dehors de ce document généré et doivent être sondées directement.

Les tableaux ci-dessous regroupent toutes les familles par tâche. « Compte » désigne les [en-têtes de compte d’application](#app-account-request-protocol), « compte facultatif » signifie qu’une requête non signée ne voit que les espaces de données publics, « opérateur » désigne les [en-têtes d’opérateur](#operator-request-protocol) et « aucune » signifie que seul le jeton d’API à l’échelle du nœud s’applique. La [console de l’API](/fr/reference/torii-api-console.md) énumère les autres routes de chaque famille.

Les routes dont le nom contient `draft`, `prepare`, `plan`, `propose` ou `instructions` renvoient une instruction ou une transaction non signée, que l’appelant doit vérifier et signer localement. Torii n’accepte jamais de clé privée.

### Comptes, noms et identité {#accounts-names-and-identity}

| Famille de routes | Authentification | Rôle et routes principales |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/accounts/*` | Compte facultatif | Énumérer les comptes et lire les actifs, l’historique, les transactions, les rôles et les permissions d’un compte ; `/v1/accounts/{uaid}/portfolio` totalise les avoirs de tous les comptes d’un ID de compte universel |
| `/v1/accounts/{account_id}/signing-key` | Aucune | Lire la clé de signature hors chaîne qu’un compte a enregistrée, le cas échéant |
| `/v1/accounts/onboard/*` | Jeton d’intégration | Créer un compte dont un sponsor paie les frais ; `/v1/accounts/onboarding/readiness` indique si le service est prêt |
| `/v1/accounts/faucet/*` | Énigme de preuve de travail | Demander des fonds de test sur un réseau doté d’un faucet ; commencez par `/v1/accounts/faucet/puzzle` |
| `/v1/accounts/recovery/*` | Compte | Définir des gardiens et proposer, approuver, annuler ou finaliser le remplacement d’un contrôleur perdu |
| `/v1/aliases/*` | Compte ; compte facultatif pour `resolve` et `by-account` | Résoudre les alias de compte et planifier leur mise en place, leur renouvellement et leur renouvellement automatique |
| `/v1/sns/*` | Aucune | Lire les noms et les politiques de suffixe du SORA Name Service |
| `/v1/identifiers/*`, `/v1/identifier-policies` | Compte pour résoudre ; aucune pour les politiques et les reçus | Résoudre en compte un identifiant chiffré, comme un numéro de téléphone, selon une politique publiée |
| `/v1/multisig/*` | Compte | Proposer, approuver, annuler et interroger des propositions multisignatures |
| `/v1/roles` | Compte facultatif | Énumérer les rôles et leurs permissions |
| `/v1/space-directory/*` | Compte facultatif pour lire ; compte pour préparer | Lire ou préparer les manifestes qui lient un ID de compte universel à des espaces de données |

### Actifs et paiements {#assets-and-payments}

| Famille de routes | Authentification | Rôle et routes principales |
| --------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `/v1/domains` | Compte facultatif | Énumérer et interroger les domaines |
| `/v1/assets/*` | Compte facultatif ; compte pour `transfer` | Lire les définitions, les détenteurs et les mouvements d’actifs, résoudre les alias d’actif, et préparer ou soumettre un transfert |
| `/v1/nfts`, `/v1/rwas` | Compte facultatif | Énumérer et interroger les NFT et les lots d’actifs du monde réel |
| `/v1/nft-offers/*` | Aucune | Lire les offres de vente uniques de NFT et savoir si le marché NFT natif est disponible |
| `/v1/bonds/*` | Aucune | Lire les obligations et les droits de leurs détenteurs |
| `/v1/confidential/assets/{definition_id}/transitions` | Aucune | Lire les transitions de politique d’un actif confidentiel |
| `/v1/controls/asset-transfer/query` | Compte | Lire les contrôles de gel et de limite qui s’appliquent à un transfert d’actif |
| `/v1/repo/agreements` | Aucune pour la liste ; compte pour interroger | Énumérer les accords de pension livrée |
| `/v1/subscriptions/*` | Aucune pour lire ; compte pour modifier | Lire les formules et les abonnements, enregistrer l’utilisation, facturer, suspendre, reprendre ou annuler |
| `/v1/retail/recipients/*` | Compte | Rechercher le destinataire d’un paiement par les routes bancaires que l’opérateur a configurées |
| `/v1/fees/quote`, `/v1/fee-sponsor-programs/by-id`, `/v1/fee-sponsor-enrollments/by-id` | Compte | Établir le devis de l’intention de frais d’une transaction et lire les programmes de sponsoring des frais et leurs inscriptions |
| `/v1/validation-fee/*` | Compte | Établir le devis des frais de validation et lire le statut mensuel, les relevés, les reçus et les propositions de gouvernance du compte |
| `/v1/kagemusha/*` | Compte | Inscrire un portefeuille d’argent liquide hors ligne et récupérer ses reçus de chargement et leur finalité sur le registre |
| `/v1/iso20022/*` | Opérateur, avec un rôle de participant ou d’audit | Soumettre et suivre des [messages ISO 20022](#iso-20022-bridge) |

### Transactions, historique et preuves {#transactions-history-and-proofs}

| Famille de routes | Authentification | Rôle et routes principales |
| --------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/v1/pipeline/*` | Corps signé pour soumettre ; aucune pour `status` ; opérateur pour la récupération et le contrôle préalable | Soumettre des transactions et les suivre dans le pipeline |
| `/v1/transactions/query` | Compte facultatif | Interroger les transactions finalisées, de la plus récente à la plus ancienne |
| `/v1/explorer/*` | Compte facultatif ; compte pour `metrics` | [Vues de l’explorateur](#ledger-visibility-and-explorer-cursors) sur les comptes, les actifs, les domaines, les blocs, les transactions et les instructions, avec des flux SSE |
| `/v1/ledger/*` | Aucune pour `headers`, `state` et `state-proof` ; compte pour les blocs et les preuves de bloc | Lire les en-têtes de bloc, les racines d’état et les preuves qu’une entrée appartient à un bloc |
| `/v1/bridge/finality/*` | Aucune | Lire les preuves et les dossiers de finalité qu’un client extérieur à l’ensemble des validateurs peut vérifier |
| `/v1/proofs/*` | Aucune pour une seule preuve ; corps signé pour interroger ; opérateur pour `retention` | Lire les enregistrements des preuves vérifiées |
| `/v1/zk/*` | Aucune pour les clés, les preuves et les étiquettes ; compte pour le reste | Lire les clés de vérification et les enregistrements de preuve, stocker les pièces jointes de preuve et vérifier un lot de preuves |
| `/v1/privacy/*` | Compte pour `capabilities` ; identifiants d’accès de l’émetteur pour l’émission | Lire les capacités des protocoles de confidentialité et émettre des justificatifs anonymes lorsque le déploiement configure un émetteur |
| `/v1/triggers/*` | Opérateur pour `completed` ; aucune pour les preuves de cycle de vie | Lire les exécutions terminées des déclencheurs et les témoins de leur cycle de vie |
| `/v1/amx/debit-approval/{height}` | Compte doté de `CanReadAllLedgerData` | Prouver, à une hauteur donnée, l’approbation de débit d’une transaction atomique entre espaces de données |

### Contrats, gouvernance et applications {#contracts-governance-and-applications}

| Famille de routes | Authentification | Rôle et routes principales |
| --------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/contracts/*` | Compte facultatif pour l’activité, les événements et les agrégats ; aucune pour `state` ; compte pour le reste | Appeler, simuler, consulter et inspecter des [contrats intelligents](/fr/blockchain/smart-contracts.md) |
| `/v1/gov/*` | Compte pour la plupart des routes ; aucune pour les bulletins anonymes | Lire les référendums, les verrous et les décomptes, préparer les propositions et les transitions du Parlement, et déposer des bulletins de vote ; `/v1/gov/stream` diffuse les mises à jour en continu |
| `/v1/ministry/agenda/proposals/*` | Compte | Préparer et lire les propositions d’ordre du jour destinées au ministère de l’Information |
| `/v1/musubi/*` | Compte | Interroger le registre de paquets Musubi sous `queries/` et construire ses instructions sous `instructions/` |
| `/v1/games/*` | Aucune | Lire les profils de jeu pris en charge, les sessions et les preuves de session |
| `/v1/ram-lfe/*` | Aucune pour les politiques ; compte pour exécuter | Exécuter des [programmes à fonction masquée](/fr/blockchain/ram-lfe.md#torii-routes) et vérifier leurs reçus |
| `/v1/soracles/*` | Aucune | Lire les flux d’oracle, leur historique et la dernière attestation DeFi |
| `/v1/connect/*` | Jetons de session Connect | Créer des sessions [Iroha Connect](/fr/cookbook/wallet-connect.md) entre une application et un portefeuille, et relayer leurs trames WebSocket |
| `/v1/kaigi/*` | Voir [Sessions Kaigi](#kaigi-sessions) | Lire les enregistrements de réunion, les métadonnées de signalisation et l’état des relais |
| `/v1/notify/devices` | Compte | Enregistrer ou retirer un appareil pour les notifications push |
| `/v1/webhooks/*` | Opérateur | Enregistrer, énumérer ou supprimer des webhooks |
| `/v1/mcp` | Celle de la route de l’outil sélectionné | Proposer les routes Torii sous forme d’outils Model Context Protocol ; le profil par défaut est `read_only` et masque les routes d’opérateur |

### SORA Nexus, ponts et stockage {#nexus-bridges-and-storage}

| Famille de routes | Authentification | Rôle et routes principales |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/nexus/*` | Aucune pour le cycle de vie, le staking et les voies publiques ; compte ou signature liée à une identité pour le règlement privé | Lire le cycle de vie des espaces de données, les validateurs, les mises et les récompenses en attente ; préparer des opérations de staking ; effectuer des règlements privés et des échanges privés |
| `/v1/sccp/*` | Aucune | Lire les clients légers, les comités, les messages, les preuves et les contrôles SCCP, ainsi que l’état de préparation de la gouvernance |
| `/v1/da/*` | Aucune pour les manifestes, les engagements et les politiques ; compte pour ingérer ou prouver | Ingérer des charges utiles de [disponibilité des données](/fr/blockchain/sora-nexus-services.md) et prouver ou vérifier leurs engagements |
| `/v1/sorafs/*` | Selon la tâche | Épingler, publier, réparer et auditer le contenu stocké ; découvrir des fournisseurs ; suivre les recours, la modération, la facturation et les rapports de transparence |
| `/routing/v1/*` | Aucune | Trouver les fournisseurs d’un ID de contenu ou les adresses d’un pair |
| `/sorafs/cid/{cid}`, `/.well-known/sorafs/manifest` | Aucune | Servir du contenu SoraFS depuis ce nœud |
| `/v1/evidence/*` | Compte d’un juré, d’un auditeur ou d’un examinateur désigné | Consulter les éléments de preuve de la modération SoraFS dans une session limitée dans le temps, avec conservation à des fins juridiques et journal des accès |
| `/v1/soracloud/*` | Compte ; aucune pour la découverte publique | Déployer et exploiter des services, des applications, des agents, des modèles et des tâches d’entraînement SoraCloud |
| `/v1/content/{bundle}/{path}` | Selon le manifeste de l’ensemble | Servir un fichier d’un ensemble de contenu sur la chaîne |
| `/api/*`, `/v1/app-api/*`, `/v1/api/cid/*` | Définie par le service hébergé | Acheminer les requêtes vers une application hébergée sur SoraCloud |
| `/v1/soradns/directory/*` | Aucune | Lire le dernier annuaire des résolveurs SoraDNS et ses événements |
| `/v1/vpn/*` | Compte ; aucune pour `profile` | Établir le devis de sessions VPN SoraNet, les ouvrir et lire leurs reçus |
| `/v1/soranet/privacy/*` | Opérateur | Recueillir une télémétrie des relais qui préserve la confidentialité |

SCCP est le protocole interchaînes de SORA. Ses routes ne font que lire l’état inscrit au registre ; un transfert exige une route que le Parlement a activée, et le protocole n’est pas qualifié pour la production.

### Exploitation du nœud {#node-operation}

| Famille de routes | Authentification | Rôle et routes principales |
| ------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/v1/node/*` | Aucune pour `capabilities` ; opérateur ou compte pour les projections | Lire la version de l’ABI, la version du modèle de données et les capacités de requête du nœud |
| `/v1/configuration`, `/v1/policy` | Opérateur | Lire la configuration active et la politique d’admission du nœud |
| `/v1/operator/auth/*` | WebAuthn, ou opérateur pour gérer les identifiants d’accès | Inscrire les clés de sécurité des opérateurs et ouvrir des [sessions d’opérateur](#operator-request-protocol) |
| `/v1/telemetry/*` | Aucune | Lire le dernier instantané de télémétrie des pairs ou suivre en continu la télémétrie du réseau |
| `/v1/sumeragi/*`, `/v1/runtime/*` | Voir [consensus et environnement d’exécution](#consensus-and-runtime-endpoints) | Observer le consensus et préparer les mises à niveau de l’environnement d’exécution |
| `/v1/debug/*`, `/debug/pprof/profile` | Opérateur | Inspecter le cache de preuves entre espaces de données ; le profilage CPU exige un build avec la fonctionnalité `profiling-endpoint` |

### Limites de lecture du statut du pipeline {#pipeline-status-read-limits}

`GET /v1/pipeline/transactions/status` peut refuser une lecture en raison de limites de ressources :

- **413, `history_read_exceeds_request_budget` :** un élément d’historique requis dépasse le budget de la requête. `details.field` identifie la ressource, `details.actual` la quantité requise et `details.expected` la limite. La réponse ne contient pas d’indication de nouvelle tentative ; répéter la même requête avec le même budget ne lève pas cette limite.
- **429 :** la capacité de lecture locale n’a pas permis de terminer l’opération. Attendez la durée indiquée par `Retry-After` et par l’indication correspondante `details.retry_after_seconds` avant de réessayer.

Aucun de ces refus n’établit que la transaction est absente ni que son exécution a un résultat définitif.

## Requêtes sur les collections {#collection-queries}

Les routes qui énumèrent une collection, comme `/v1/accounts`, `/v1/assets/definitions`, `/v1/nfts`, `/v1/transactions/query` et `/v1/subscriptions`, partagent un même langage de requête. Envoyez les contrôles comme paramètres de requête à la route `GET`, ou comme membres JSON à la route `POST .../query` correspondante.

| Contrôle | Signification |
| --------------- | -------------------------------------------------------------------------------------------- |
| `filter` | Condition sur les champs des lignes, 32 KiB au plus |
| `sort` | Jusqu’à 8 champs séparés par des virgules ; un `-` initial trie par ordre décroissant |
| `select` | Jusqu’à 64 champs à renvoyer |
| `limit` | Lignes par page ; la valeur par défaut est 100 et le maximum est 500, sauf si l’opérateur les modifie |
| `cursor` | La valeur `next_cursor` de la page précédente |
| `include_total` | Compter toutes les lignes correspondantes et renvoyer ce nombre dans `total` |
| `aggregate` | `POST` uniquement : regrouper les lignes et calculer `count`, `sum`, `min`, `max`, `avg` ou `distinct_count` |

Un filtre compare des champs avec `=`, `!=`, `<`, `<=`, `>`, `>=`, `in`, `not in`, `is null` ou `exists()`, et combine les conditions avec `and`, `or` et `not`. La réponse a toujours la même forme :

```json
{ "items": [], "next_cursor": null }
```

Continuez jusqu’à ce que `next_cursor` soit `null`. Une page peut être courte ou vide et avoir tout de même une page suivante. Les collections d’historique, comme les transactions, l’historique d’un compte, les mouvements d’actifs et les événements de contrat, renvoient d’abord les lignes les plus récentes et rejettent `sort`, `include_total` et `aggregate`.

Torii n’ignore rien en silence : un paramètre inconnu, un champ que la collection n’expose pas ou une valeur mal formée renvoie `400` avec un code qui désigne le contrôle, comme `invalid_filter` ou `invalid_cursor`. Une requête qui inspecte trop de lignes échoue avec `query_scan_limit_exceeded` ; restreignez alors le filtre. La [spécification des requêtes sur les collections](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md) énumère les champs de chaque collection.

Ces collections partagent un même langage de requête et une même enveloppe de page. Lorsque les deux méthodes existent, `GET` et `POST …/query` partagent la même sémantique de requête, et seul `POST` accepte `aggregate`. Pour les accords de pension (repo), `POST` exige une signature de compte canonique, tandis que `GET` permet des lectures non signées :

| Collection | Liste | Requête |
| --- | --- | --- |
|domaines |`GET /v1/domains` |`POST /v1/domains/query` |
|comptes |`GET /v1/accounts` |`POST /v1/accounts/query` |
|définitions d'actifs |`GET /v1/assets/definitions` |`POST /v1/assets/definitions/query` |
|NFTs |`GET /v1/nfts` |`POST /v1/nfts/query` |
| lots RWA |`GET /v1/rwas` |`POST /v1/rwas/query` |
|les soldes de compte |`GET /v1/accounts/{account_id}/assets` |`POST /v1/accounts/{account_id}/assets/query` |
|détenteurs d'actifs |`GET /v1/assets/{definition_id}/holders` |`POST /v1/assets/{definition_id}/holders/query` |
| mouvements d'actifs | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
|transactions | — |`POST /v1/transactions/query` |
|transactions de compte |`GET /v1/accounts/{account_id}/transactions` |`POST /v1/accounts/{account_id}/transactions/query` |
|accords de pension (repo) |`GET /v1/repo/agreements` |`POST /v1/repo/agreements/query` |
|permissions de compte |`GET /v1/accounts/{account_id}/permissions` |`POST /v1/accounts/{account_id}/permissions/query` |
|plans d'abonnement |`GET /v1/subscriptions/plans` |`POST /v1/subscriptions/plans/query` |
|abonnements |`GET /v1/subscriptions` |`POST /v1/subscriptions/query` |
|manifestes UAID |`GET /v1/space-directory/uaids/{uaid}/manifests` |`POST /v1/space-directory/uaids/{uaid}/manifests/query` |
|mouvements de compte |`GET /v1/accounts/{account_id}/history` |`POST /v1/accounts/{account_id}/history/query` |
|activité des contrats |`GET /v1/contracts/activity` |`POST /v1/contracts/activity/query` |
|événements des contrats |`GET /v1/contracts/events` |`POST /v1/contracts/events/query` |
| obligations | `GET /v1/bonds` | — |
| droits liés aux obligations | `GET /v1/bonds/{bond_id}/entitlements` | — |

Les lignes d'autorisation contiennent `name` et `payload`, y compris les octrois directs et ceux hérités des rôles. Les plans d'abonnement contiennent `id`, `provider`, `billing` et `pricing`. Les abonnements sont des lignes plates avec `id`, `owned_by`, un `status` en minuscules, leurs champs d'état, `invoice` et `plan`. Les enregistrements de manifestes UAID se trouvent dans `items` ; l'UAID délimite le chemin et le curseur.

## Authentification des comptes, visibilité et curseurs de l’explorateur {#account-authentication-visibility-and-explorer-cursors}

### Protocole des requêtes de compte d’application {#app-account-request-protocol}

<FlowScene name="signedRequest">

1. Le client construit les octets de la requête pour un seul réseau et les signe.
2. La requête contient le compte, la clé publique, la signature, l’heure et un nonce.
3. Torii vérifie que la clé appartient au compte, que la signature est valide et que la requête est récente et nouvelle.
4. Torii ne lit que les espaces de données que ce compte peut voir.
5. Le client reçoit le résultat.

</FlowScene>

Les routes destinées aux applications acceptent soit aucun en-tête d’authentification, soit une preuve directe à clé unique, soit un témoin multisignature. Chaque en-tête d’authentification doit apparaître au plus une fois.

Pour une preuve directe, envoyez les cinq en-têtes ensemble :

- `X-Iroha-Account` : la forme hexadécimale canonique exacte de l’adresse de compte, en minuscules avec `0x`, ou un alias de compte ASCII canonique et actif. Un texte I105 n’est pas sûr comme valeur de champ HTTP ; utilisez l’écriture hexadécimale canonique de ce compte.
- `X-Iroha-Public-Key` : les octets canoniques de la clé publique du signataire, sans étiquette d’algorithme, en base64 strict avec remplissage. Un ID de compte est un engagement sur un contrôleur et ne contient pas la clé ; la requête doit donc la présenter.
- `X-Iroha-Signature` : la charge utile de la signature en base64 strict avec remplissage.
- `X-Iroha-Timestamp-Ms` : un horodatage Unix canonique en millisecondes, décimal et non signé, dans la fenêtre d’écart configurée.
- `X-Iroha-Nonce` : 1 à 256 octets ASCII imprimables (`0x21` à `0x7e`), uniques dans la fenêtre de protection contre le rejeu.

Le contrôleur à clé unique enregistré signe exactement ces octets :

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

La construction canonique de la chaîne de requête analyse la chaîne brute comme `application/x-www-form-urlencoded` (`+` signifie espace), décode ses paires encodées en pourcentage, les trie par `(key, value)` et les encode de nouveau au format de formulaire. Le protocole admet au plus 64 paires décodées et 64 KiB de texte de requête brut. Hachez les octets du corps exactement tels qu’ils sont transmis. N’insérez pas de séparateur entre l’ID de réseau fixe de 32 octets et la méthode en majuscules.

Avant l’analyse, le vérificateur V1 limite aussi le nom de la méthode à 32 octets, le chemin de requête encodé en pourcentage à 64 KiB et une identité de compte directe à 36 KiB. Les alias de compte ont une limite structurelle plus stricte : trois segments de nom et leurs séparateurs. Tout dépassement fait échouer l’authentification avant la vérification de la signature et avant toute allocation proportionnelle à la source.

Un compte peut enregistrer une clé de signature hors chaîne distincte une fois que le réseau a activé l’ajout `iroha.account.signing_key.v1`. Un tel compte n’authentifie alors ses requêtes Torii qu’avec cette clé : les requêtes signées par son contrôleur et les témoins multisignatures sont refusés. La signature couvre alors une enveloppe liée à cet usage autour de la requête, et non les seuls octets de la requête. Lisez la clé enregistrée et sa génération avec `GET /v1/accounts/{account_id}/signing-key`, et consultez la [spécification de la clé de signature](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md) pour l’enveloppe.

Un contrôleur multisignature doit plutôt envoyer `X-Iroha-Witness` sous la forme de Norito canonique en base64 strict avec remplissage, et omettre `X-Iroha-Public-Key`, `X-Iroha-Signature`, `X-Iroha-Timestamp-Ms` et `X-Iroha-Nonce`. `X-Iroha-Account` est facultatif sous cette forme ; s’il est présent, il doit être égal au `subject_account` du témoin. Le `CanonicalRequestWitnessV1` contient `schema_version`, `subject_account`, `timestamp_ms`, `nonce`, un `Hash` Iroha des octets de la requête propres au réseau exact, jusqu’à l’empreinte du corps mais sans les champs de fraîcheur, au plus 64 signatures de membres et la politique multisignature du compte. Chaque signature désigne son membre par un index, dans l’ordre croissant. Chaque membre signe l’encodage Norito canonique de cette même charge utile, sans les signatures ni la politique. Torii vérifie que la politique correspond à l’engagement du compte, et les membres vérifiés doivent la satisfaire. Le témoin encodé est limité à 1 MiB.

Ne fournir aucun en-tête d’authentification sélectionne l’accès anonyme. Fournir une preuve partielle, mixte, répétée, mal formée, périmée ou rejouée fait échouer l’authentification ; l’accès ne se replie jamais sur la visibilité anonyme.

### Protocole des requêtes d’opérateur {#operator-request-protocol}

Les routes marquées comme authentifiées par un opérateur exigent les quatre en-têtes, chacun une seule fois :

- `x-iroha-operator-public-key` : la clé publique multihash canonique d’Iroha.
- `x-iroha-operator-timestamp-ms` : l’horodatage Unix canonique en millisecondes, décimal et non signé.
- `x-iroha-operator-nonce` : 1 à 256 octets ASCII imprimables, uniques pour cette clé dans la fenêtre de protection contre le rejeu.
- `x-iroha-operator-signature` : la charge utile de la signature en base64 strict avec remplissage.

Les valeurs d’en-tête ne doivent pas être entourées d’espaces. La clé d’opérateur signe :

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

Les règles de chemin, de chaîne de requête, de corps, d’horodatage et de nonce sont les mêmes règles canoniques que celles du protocole d’application. La clé doit aussi être admise par `[torii.operator_signatures]` : inscrivez-la dans `allowed_public_keys`, ou activez explicitement `allow_node_key` si vous utilisez la clé du nœud. Lorsque le cache de protection contre le rejeu est saturé, la requête est refusée par défaut avec `503 Service Unavailable`.

La signature exacte de la requête est toujours obligatoire. Lorsque `[torii.operator_auth].enabled = true`, chaque route d’opérateur ordinaire exige aussi un `x-iroha-operator-session` valide ; lorsque `require_mtls = true`, elle exige en plus un `x-forwarded-client-cert` provenant d’un point d’entrée réseau de confiance. Aucun de ces facteurs ne remplace la signature de la requête.

L’inscription et la connexion WebAuthn utilisent ces quatre points de terminaison JSON :

| Méthode et point de terminaison | Rôle |
| --------------------------------------------- | ---------------------------------------- |
| `POST /v1/operator/auth/registration/options` | Commencer l’inscription d’un identifiant d’accès WebAuthn |
| `POST /v1/operator/auth/registration/verify` | Vérifier et conserver l’identifiant d’accès |
| `POST /v1/operator/auth/login/options` | Commencer l’authentification WebAuthn |
| `POST /v1/operator/auth/login/verify` | Vérifier l’assertion et émettre une session |

Configurez `torii.operator_auth.tokens` avec des valeurs d’amorçage dédiées. Tant qu’aucun identifiant d’accès n’existe, envoyez l’une d’elles dans `x-iroha-operator-token` pour commencer le premier enregistrement. Ce jeton n’autorise jamais une route d’opérateur ordinaire, et les valeurs `x-api-token` de l’écouteur ne sont jamais réutilisées pour ce processus. Dès qu’un identifiant d’accès existe, l’inscription d’un autre exige une session authentifiée. La vérification de la connexion renvoie le jeton de session à envoyer avec chaque nouvelle signature de requête d’opérateur, propre au réseau exact. Les identifiants d’accès sont conservés dans `<torii.data_dir>/operator_auth/operator_webauthn.json`. Un opérateur les énumère avec `GET /v1/operator/auth/credentials` et en supprime un avec `DELETE /v1/operator/auth/credentials/{credential_id}`.

Les routes ISO 20022 appliquent deux contrôles indépendants. La requête doit d’abord satisfaire à cette liste d’autorisation des opérateurs et à ce protocole de signature ; le gestionnaire ISO exige ensuite que la même clé occupe exactement le rôle de participant ou d’audit décrit ci-dessous.

### Visibilité du registre et curseurs de l’explorateur {#ledger-visibility-and-explorer-cursors}

Les lectures du registre destinées aux applications utilisent la frontière facultative de compte applicatif décrite ci-dessus. Une requête non signée ne reçoit que les espaces de données configurés comme publics. Une requête signée valide ajoute les espaces de données liés à l'UAID actuel de l'appelant, chaque espace de données restreint nommé par une permission exacte `CanReadRestrictedDataspace { dataspace }`, ou toutes les routes si le compte détient `CanReadAllLedgerData`.

Utilisez la route qui correspond à l’autorité de l’appelant :

| Méthode et point de terminaison | Authentification et visibilité |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `POST /v1/transactions/query` | Signature de compte facultative ; applique la visibilité de l’appelant |
| `POST /v1/pipeline/transactions/details` | Corps de requête signé ; lit une transaction en entier |
| `GET /v1/triggers/completed` | Signature de requête d’opérateur ; lit les exécutions terminées de déclencheurs dans les résultats d’exécution inscrits au registre |

Le même objet de visibilité filtre les lectures de comptes, de domaines, de définitions d’actif, d’actifs, de NFT, de RWA, de détenteurs et de l’explorateur. Un objet absent et un objet situé hors des routes visibles par l’appelant sont volontairement impossibles à distinguer. L’historique des transactions et des instructions finalisées n’est affiché que si chaque volet de route enregistré pour la transaction est visible. Une transaction qui porte sur plusieurs espaces de données est donc masquée dès qu’un seul volet participant sort de la portée de l’appelant ; un contexte de routage absent, périmé ou mal formé n’est visible que par un lecteur global.

Torii applique cette portée avant les filtres de l’utilisateur, la pagination, les décomptes ou les projections, sur les chemins SSE, WebSocket, d’événements de contrat et de rejeu. Les flux de longue durée réévaluent la même autorisation à mesure que les permissions du registre changent et se terminent par un échec d’autorisation générique après la révocation de l’accès.

Les collections de l’explorateur acceptent les contrôles `filter`, `select`, `limit` et `cursor` des [requêtes sur les collections](#collection-queries) et rejettent `sort`, `include_total` et `aggregate`. Les collections qui s’appuient sur l’état mondial (comptes, domaines, définitions d’actifs, actifs, NFT et RWA) utilisent des curseurs opaques par jeu de clés, en base64url canonique. La limite de page par défaut est de 25, le maximum est de 100, et une page inspecte au plus 512 clés candidates. Chaque curseur est lié à sa collection, à ses filtres, à la dernière clé canonique et à l’empreinte de l’ensemble de routes visibles par l’appelant ; il ne peut donc pas être rejoué sur une autre requête ni après un changement de la visibilité de l’appelant.

Les flux sont `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` et `instructions/latest`. Lisez-en un avec `GET /v1/explorer/{collection}` ou `POST /v1/explorer/{collection}/query`. Une page `blocks` peut contenir jusqu'à 1 000 lignes. Les filtres d'appartenance acceptent une seule égalité de chaîne dans la conjonction externe : `domain` et `with_asset` pour les comptes, `domain` pour les NFTs et les RWAs, `asset_id` pour les transactions, et `account` ou `asset_id` pour les instructions.

Les curseurs d’historique des blocs, des transactions, des dernières transactions, des instructions et des dernières instructions épinglent en outre la hauteur et le hash de bloc de l’instantané finalisé. Chaque réponse contient `items` et `next_cursor`. Un curseur destiné à une autre route ou à un autre ensemble de filtres, une empreinte de visibilité modifiée ou un instantané que le nœud ne peut plus valider entraîne un refus par défaut. Le parcours de l’historique reste soumis à l’autorisation d’admission des requêtes de Torii pendant toute l’exécution du thread de travail bloquant.

Les flux SSE de l'Explorer émettent des résumés filtrés et recalculent la visibilité à mesure que les autorisations du registre changent : la perte d'un accès détenu lors de l'admission ferme le flux, et la révocation d'un octroi d'espace de données acquis ultérieurement restreint la sortie suivante. Les flux d'événements tels que `GET /v1/events/sse` se terminent dès que le lecteur perd une portée d'espace de données que le flux a observée. La route native `GET /v1/blocks/stream` est différente : elle émet des blocs signés complets, exige `CanReadAllLedgerData` pendant la négociation et se ferme si cette autorisation est ultérieurement révoquée. N'utilisez pas le flux natif pour un explorateur limité à des espaces de données.

Le flux en direct de diagnostic du consensus `GET /v1/sumeragi/status/sse` n’est pas non plus un flux anonyme d’espace de données. Il exige les quatre en-têtes de signature d’opérateur au complet à chaque tentative de connexion. Les clients génèrent une nouvelle signature pour l’URI exacte du flux, ne suivent pas les redirections et ne renvoient pas une tentative signée au moyen d’une nouvelle tentative de transport automatique.

## Pont ISO 20022 {#iso-20022-bridge}

Torii monte le pont ISO 20022 sous `/v1/iso20022/*` dans chaque compilation ; il ne traite les soumissions que lorsque `torii.iso_bridge.enabled` est défini. Ce pont est volontairement limité : il ne s’agit pas d’une passerelle de compensation ISO 20022 générique, mais d’un sous-ensemble pris en charge qui convertit certains messages de paiement en règlements atomiques signés sur Iroha et suit leur état dans le registre distribué.

Configurez un `torii.iso_bridge.store_dir` local et durable avant d’admettre une soumission. Ce champ de configuration n’est facultatif que pour permettre à un nœud de démarrer en lecture seule ou à des fins de diagnostic : chaque soumission ISO authentifiée exige ce répertoire et renvoie `503 Service Unavailable`, avec possibilité de réessayer, lorsque la persistance est absente ou que l’écriture d’un marqueur de rejeu ou d’un enregistrement détaillé échoue.

### Points de terminaison ISO 20022 de Torii {#torii-iso-20022-endpoints}

| Méthode et point de terminaison | Rôle |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `POST /v1/iso20022/pacs008` | Soumettre un virement de clientèle FI-to-FI et construire le règlement atomique correspondant |
| `POST /v1/iso20022/pacs009` | Soumettre un virement FI-to-FI utilisé pour le PvP ou pour le financement en espèces d’opérations sur titres |
| `POST /v1/iso20022/pacs002` | Soumettre un rapport de statut de paiement relevant de la contrepartie ; le règlement exige la preuve d’une transaction finalisée |
| `POST /v1/iso20022/pacs004` | Soumettre un retour de paiement relevant de la contrepartie |
| `POST /v1/iso20022/camt056` | Soumettre une demande d’annulation de paiement relevant de l’émetteur |
| `POST /v1/iso20022/sese023` | Soumettre une instruction de règlement de titres |
| `POST /v1/iso20022/sese024` | Soumettre un message de statut de règlement de titres relevant de la contrepartie |
| `POST /v1/iso20022/sese025` | Soumettre une confirmation de règlement de titres relevant de la contrepartie |
| `POST /v1/iso20022/colr012` | Soumettre un message de substitution de garantie |
| `GET /v1/iso20022/messages/{msg_id}` | Lire l’enregistrement canonique du pont pour un message |
| `GET /v1/iso20022/audit/messages` | Lire le manifeste d’audit des messages, qui rend toute altération détectable |
| `GET /v1/iso20022/messages/{msg_id}/pacs002` | Produire le statut de paiement actuel en XML `pacs.002` |
| `GET /v1/iso20022/messages/{msg_id}/pacs004` | Produire le retour de paiement actuel en XML `pacs.004` |
| `GET /v1/iso20022/messages/{msg_id}/camt029` | Produire la résolution d’annulation actuelle en XML `camt.029` |
| `GET /v1/iso20022/messages/{msg_id}/sese024` | Produire le statut de règlement actuel en XML `sese.024` |
| `GET /v1/iso20022/messages/{msg_id}/sese025` | Produire la confirmation de règlement actuelle en XML `sese.025` |

Les soumissions `pacs.008` doivent fournir l’ID du message, un UETR, le montant du règlement interbancaire, la devise, la date de règlement, les IBAN du débiteur et du créancier, ainsi que les BIC du débiteur et du créancier. Lorsque des données de référence sont configurées, le pont vérifie aussi les tables de correspondance BIC, IBAN et de devises ISO 4217 avant que la transaction générée entre dans le pipeline.

Les soumissions `pacs.009` doivent fournir l’ID du message métier, l’ID de définition du message, l’heure de création, un UETR, le montant du règlement interbancaire, la devise, la date de règlement, les BIC de l’agent donneur d’ordre et de l’agent destinataire de l’ordre, ainsi que les IBAN du débiteur et du créancier. Si le message comprend `Purp`, le pont n’accepte que le financement d’opérations sur titres : `Purp=SECU`.

Les deux points de terminaison n’acceptent que des enveloppes ISO en XML. Chaque message doit aussi contenir un élément `NexusSettlement`, dans l’espace de noms `urn:iroha:iso20022:nexus:v1`, à l’intérieur de `SplmtryData/Envlp`. Il énonce l’intention de règlement de l’expéditeur, et tous les champs sont obligatoires :

| Champ | Signification |
| ------------------- | ------------------------------------------------------------------ |
| `NetworkId` | Le réseau qui doit exécuter le règlement |
| `ExpiresAtHeight` | La hauteur de bloc finalisée après laquelle le règlement ne doit pas s’exécuter |
| `SourceAccountId` | Le compte auquel correspond l’IBAN du débiteur |
| `TargetAccountId` | Le compte auquel correspond l’IBAN du créancier |
| `AssetDefinitionId` | L’actif auquel correspond la devise |

Les valeurs doivent être égales aux comptes et à l’actif que l’opérateur de la passerelle a configurés pour le message ; en cas de divergence, le pont rejette le message au lieu de choisir un côté. Chaque devise configurée a aussi un montant maximal. Le pont soumet ensuite une seule instruction `SettleAtomic` ; le règlement s’effectue donc en totalité ou ne change rien.

La réponse est `202 Accepted`, avec `message_id`, `transaction_hash`, `status`, `pacs002_code` et le contexte résolu de registre, de compte et d’actif. L’acceptation ne vaut pas règlement : interrogez régulièrement l’enregistrement du message ou son document `pacs.002` jusqu’à ce que la transaction soit finalisée.

### Autorisation des participants et propriété du cycle de vie {#participant-authorization-and-lifecycle-ownership}

Chaque pont activé possède un catalogue de participants. Chaque entrée de participant comporte un ID de participant unique, une ou plusieurs clés publiques d’opérateur, un ou plusieurs identifiants financiers, un ensemble de profils autorisés et le rôle `originator`, le rôle `counterparty` ou les deux. Une clé d’opérateur ou un identifiant financier ne peut pas appartenir à plusieurs participants. Configurez `audit_admin_keys` séparément ; une clé d’administrateur d’audit ne peut pas être aussi une clé de modification d’un participant.

Toutes les routes ISO exigent une nouvelle signature d’opérateur. Pour une soumission initiale `pacs.008`, `pacs.009`, `sese.023` ou `colr.012`, l’opérateur authentifié doit appartenir au participant désigné par l’identité financière `From` de l’en-tête d’application. L’identité `To` doit correspondre à un participant configuré qui a le rôle `counterparty`, et le profil sélectionné doit être autorisé pour les deux parties. L’admission durable enregistre l’émetteur, la contrepartie, le participant et la clé d’opérateur à l’origine de l’admission, ainsi que le profil et la politique de signature intégrée d’origine.

L’autorisation du cycle de vie découle de cet enregistrement immuable, et non de valeurs choisies par l’appelant :

| Message du cycle de vie | Participant requis |
| ---------------------------------------------- | -------------------------------------------------- |
| `pacs.002`, `pacs.004`, `sese.024`, `sese.025` | Contrepartie d’origine ayant le rôle `counterparty` |
| `camt.056` | Émetteur d’origine ayant le rôle `originator` |

Le profil et la politique de signature d’origine restent épinglés pendant tout le cycle de vie ; un appelant ne peut donc pas choisir un profil plus faible pour une mise à jour. Un code `pacs.002` qui représente un règlement (`ACSC`, `ACCP`, `SETT` ou `SETTLED`) ne fait passer l’enregistrement d’origine à l’état réglé que lorsque Torii dispose d’un élément de preuve inscrit au registre attestant la réussite de la transaction. D’ici là, la requête renvoie `503` avec le code `iso_settlement_outcome_pending`.

Chacune des parties d’origine peut lire l’enregistrement de son message et les documents générés dans la boîte d’envoi. Le point de terminaison d’audit ne renvoie que les enregistrements dans lesquels le participant authentifié est l’émetteur ou la contrepartie. Un administrateur d’audit configuré séparément obtient une vue d’audit globale en lecture seule et ne peut ni soumettre ni modifier de messages. L’existence de participants inconnus et d’identifiants de message sans rapport n’est pas divulguée.

### Identité de rejeu durable et documents signés de la boîte d’envoi {#durable-replay-identity-and-signed-outbox-documents}

Les marqueurs de rejeu constituent la limite stricte de l’admission. Torii interrompt le démarrage lorsqu’un marqueur est illisible, trop volumineux, mal formé, mal nommé, en conflit ou explicitement incompatible. Il l’interrompt aussi lorsqu’un enregistrement détaillé a une version de schéma explicitement incompatible, un participant, un profil ou une politique de signature absents de la configuration actuelle, ou un marqueur actif absent ou qui ne correspond pas.

Les autres dommages subis par les enregistrements détaillés sont traités différemment : les fichiers illisibles ou trop volumineux, le JSON non valide, les enregistrements non valides au schéma actuel, les noms de fichiers non canoniques et les identités de rejeu en conflit sont consignés dans le journal ou ignorés. Un index d’audit illisible ou non valide de la version actuelle est régénéré à partir des enregistrements conservés ; seule une version d’index d’audit explicitement incompatible interrompt le démarrage. Surveillez les journaux de démarrage et rapprochez le manifeste d’audit régénéré au lieu de supposer que tout fichier d’enregistrement détaillé corrompu empêche le nœud de fonctionner.

Chaque enregistrement détaillé conservé garde la provenance immuable du participant. Un marqueur durable distinct garde l’ID du message, le hash de la charge utile, l’ID du message métier et l’UETR pendant tout le TTL de déduplication, même après l’élagage des détails de l’enregistrement.

Torii rend durable l’admission contre le rejeu avant de signer ou de traiter un message du cycle de vie. Il n’évince jamais une identité de rejeu non expirée. Si la capacité configurée est entièrement occupée par des enregistrements protégés ou des identités de rejeu non expirées, les soumissions reçoivent `503 Service Unavailable`, avec possibilité de réessayer, sans modification de l’état du cycle de vie ni de l’état comptable.

Chaque document `pacs.002`, `pacs.004`, `camt.029`, `sese.024` ou `sese.025` généré est renvoyé sous la forme `application/xml` avec ces en-têtes de réponse :

| En-tête | Signification |
| ------------------------------ | ----------------------------------------------------- |
| `X-Iroha-Iso-Signature-Domain` | Toujours `iroha.iso20022.outbound.v2` |
| `X-Iroha-Iso-Signer` | Clé publique canonique du signataire configuré du pont |
| `X-Iroha-Iso-Signature` | Signature en Base64 des octets XML avec séparation de domaine |

Vérifiez la signature sur la séquence d’octets UTF-8 `iroha.iso20022.outbound.v2`, un octet nul et le corps exact de la réponse. Ne reformatez pas et ne normalisez pas le XML avant la vérification.

### Prise en charge supplémentaire de l’analyse et du mappage {#additional-parser-and-mapping-support}

L’utilitaire ISO de l’IVM valide et matérialise aussi les familles de messages suivantes pour la validation d’enveloppes, la correspondance de règlement ou le rapprochement en aval. Elles n’ont pas de routes Torii autonomes.

| Famille de messages | Prise en charge actuelle |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `head.001` | Validation de l’en-tête d’application métier des enveloppes ISO, y compris `BizMsgIdr`, `MsgDefIdr`, l’heure de création et les champs BIC facultatifs de l’expéditeur et du destinataire |
| `pacs.007`, `pacs.028`, `pacs.029` | Analyse des contre-passations de paiement, des demandes de statut et des résolutions ou statuts d’investigation |
| `pain.001`, `pain.002` | Validation des ordres de paiement de clients et des rapports de statut de paiement |
| `camt.052`, `camt.053`, `camt.054` | Validation des rapports, des relevés et des notifications de compte |

## Sessions Kaigi {#kaigi-sessions}

Kaigi enregistre sur Iroha la création des réunions, les changements de membres, les manifestes de relais, l’utilisation et l’état de fin. Les applications prennent en charge les médias et le transport de la signalisation. Les actions privées prouvent la connaissance d’une ouverture par rapport au contexte exact et authentifié du registre ; les signataires, les comptes d’origine des participants, la durée et le gaz facturé restent visibles dans le registre.

Le cycle de vie se compose de `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `RecordKaigiUsage` et `EndKaigi`. En mode `ZkRosterV1`, la création, l’entrée, le départ et la fin exigent chacun un ensemble complet : engagement, nullificateur, racine actuelle de la liste des membres et preuve d’autorisation. L’utilisation privée exige sa propre preuve d’utilisation. La signature de l’organisateur ne peut pas remplacer à elle seule l’autorisation de création ou de fin par l’organisateur.

Torii expose les lectures suivantes destinées aux applications :

| Route | Authentification | Rôle |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
| `/v1/kaigi/calls/{call_id}` | aucune | enregistrement actuel de l’appel |
| `/v1/kaigi/calls/{call_id}/participation` |demande canonique exacte du compte réseau|le propre statut de participation de l'appelant signé|
| `/v1/kaigi/calls/{call_id}/signals` | requête de compte canonique, propre au réseau exact | métadonnées de signalisation inscrites au registre, paginées |
| `/v1/kaigi/calls/{call_id}/events` | requête de compte canonique, propre au réseau exact | flux du cycle de vie de l’appel |
| `/v1/kaigi/relays` | requête d’un opérateur inscrit sur la liste d’autorisation | résumé des relais |
| `/v1/kaigi/relays/{relay_id}` | requête d’un opérateur inscrit sur la liste d’autorisation | détail de l’enregistrement et de l’état de santé d’un relais |
| `/v1/kaigi/relays/health` | requête d’un opérateur inscrit sur la liste d’autorisation | état de santé agrégé des relais |
| `/v1/kaigi/relays/events` | requête de compte canonique, propre au réseau exact | flux d’événements sur l’enregistrement et l’état de santé des relais |

La vue destinée aux applications est une projection, et non le registre complet des participations qui fait autorité. Lorsque vous préparez une preuve, obtenez les identités d’origine et les séquences de participation à partir de l’état conservé et authentifié.

Les routes d’appel `participation` et `events` ne figurent pas dans `/openapi.json`.

Les routes de relais dépendent aussi de la configuration de l’API d’application et de la télémétrie du déploiement. Les événements de domaine Kaigi comprennent `KaigiRosterSummary`, `KaigiRelayManifestUpdated`, `KaigiRelayHealthUpdated` et `KaigiUsageSummary`. Le fait qu’une route soit joignable ne suffit pas à établir la qualification des preuves, des médias, du transport par relais ou du déploiement.

### Test de fumée avec la CLI {#cli-smoke-test}

La commande de démarrage rapide crée un appel transparent et affiche son identifiant et des indications de connexion. Le compte configuré doit être habilité à agir sur le domaine choisi, qui doit exister et être désigné par son nom complet. Toute commande qui soumet une transaction exige un payeur de frais explicite : `--fee-payer authority` débite le compte qui soumet la transaction.

```bash
iroha --fee-payer authority app kaigi quickstart \
  --domain streaming.universal --summary-out kaigi-summary.json
```

Utilisez des comptes enregistrés distincts pour l’organisateur et le participant dans le cycle de vie transparent explicite. Exécutez les actions de l’organisateur avec sa configuration client et celles du participant avec la sienne.

```bash
iroha --config host.toml --fee-payer authority app kaigi create \
  --domain streaming.universal \
  --call-name daily \
  --host <host-i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha --config host.toml --fee-payer authority app kaigi invite \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi join \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi leave \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config host.toml --fee-payer authority app kaigi record-usage \
  --domain streaming.universal --call-name daily --duration-ms 120000 --billed-gas 1500

iroha --config host.toml --fee-payer authority app kaigi end \
  --domain streaming.universal --call-name daily
```

Une salle authentifiée, le choix par défaut, exige une invitation de l’organisateur pour chaque entrée. Choisissez `--room-policy public` pour laisser n’importe quel compte entrer.

Pour les appels privés, le choix le plus simple est `--secret-file` : la CLI conserve le secret de l’appelant dans ce fichier réservé à son propriétaire et prouve chaque action localement. Pour utiliser plutôt un prouveur externe, employez `create --privacy-mode zk-roster-v1` avec `--commitment-hex`, `--nullifier-hex`, `--roster-root-hex` et `--proof-hex` ; chaque action privée ultérieure du cycle de vie exige aussi ses artefacts de preuve complets. Les arguments scalaires sont des valeurs Pasta canoniques de 32 octets en petit-boutiste, et non des hashs de registre marqués. Le nœud doit disposer de clés actives soumises à la gouvernance, sélectionnées par `zk.kaigi_authorization_vk` et `zk.kaigi_usage_vk`. Un échec de preuve ou de politique entraîne le rejet de l’action privée demandée.

Voir [Autorisation Kaigi en JavaScript](/fr/guide/tutorials/kaigi.md) pour le générateur de preuves actuel, la procédure fondée sur l’état conservé et les limites de qualification.

## Statut et métriques {#status-and-metrics}

Les points de terminaison de statut et de métriques sont les premiers à raccorder aux tableaux de bord :

- `/status` expose les champs de premier niveau sur les pairs, les blocs, la file d’attente et le consensus
- `/metrics` expose des compteurs, des jauges et des histogrammes Prometheus

`/status` répond `503` avec le code `status_state_busy` lorsque le nœud est occupé par une mise à jour du registre. Réessayez après un instant ; `/status/blocks` et `/health` sont des vérifications plus légères.

Le routage SORA Nexus est obligatoire. La sortie d'état inclut les espaces de données et les voies configurés ; leurs catalogues et l'état de routage validé déterminent la topologie affichée.

## JSON ou Norito {#json-vs-norito}

Les points d'accès qui proposent les deux représentations, comme `/status` et `/v1/sumeragi/status`, répondent en JSON lorsque la requête n'a pas d'en-tête `Accept` ou seulement des plages `*/*` ou `application/*` avec une qualité non nulle. Demandez Norito explicitement :

```http
Accept: application/x-norito
```

Un point d'accès qui ne produit qu'une seule représentation rejette avec `406` une valeur `Accept` qui l'exclut. Lorsqu'un point d'accès accepte directement du Norito typé, utilisez `application/x-norito` comme type de contenu de la requête. Consultez [Norito](/fr/reference/norito.md#torii-and-norito-rpc) pour les détails du transport.

## Profils de télémétrie {#telemetry-profiles}

La visibilité des points d'accès dépend du paramètre `telemetry_profile` défini à la racine de la configuration du nœud. La configuration actuelle expose cinq niveaux de profil :

| Profil | `/status` | `/metrics` | Routes pour développeurs |
| ----------- | --------- | ---------- | ---------------- |
| `disabled` | non | non | non |
| `operator` | oui | non | non |
| `extended` | oui | oui | non |
| `developer` | oui | non | oui |
| `full` | oui | oui | oui |

Le profil par défaut est `operator`. Les routes pour développeurs sont `/v1/sumeragi/params`, `/v1/sumeragi/bls-keys` et `/v1/debug/axt/cache`. Le flux de consensus `/v1/sumeragi/status/sse` exige `extended`, `developer` ou `full`. Les autres routes de consensus et de télémétrie fonctionnent avec tous les profils, sauf `disabled`.

## Raccourcis de la CLI {#cli-shortcuts}

La CLI `iroha` propose déjà des commandes pour un grand nombre de ces points de terminaison :

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

`ops sumeragi params` ne fonctionne que sur un nœud dont le [profil de télémétrie](#telemetry-profiles) est `developer` ou `full`.

## Références du dépôt en amont {#upstream-references}

- [Présentation de l’API et de l’observabilité dans le README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/README.md)
- [Implémentation du pont ISO 20022](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/iso20022_bridge.rs)
- [Performances et métriques](/fr/guide/advanced/metrics.md)
