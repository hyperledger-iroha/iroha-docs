---
translation_locale: fr
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Services SORA Nexus {#sora-nexus-services}

SORA Nexus ajoute autour d’Iroha 3 des plans de services destinés aux applications. Ces services ne sont pas des registres séparés. Ils sont ancrés dans l’état mondial d’Iroha, les manifestes Norito, les enregistrements de gouvernance et les familles de routes Torii.

La disponibilité dépend du build du nœud et du profil du réseau. Utilisez [`/openapi.json`](/fr/reference/torii-endpoints.md#app-and-sora-route-families) pour découvrir les routes générées de l’API d’application sur le nœud cible. Les routes locales publiques de CID SoraFS et les routes well-known sont exposées en dehors de ce document généré ; sondez-les donc directement lorsque vous vérifiez un déploiement.

## Vue d’ensemble des composants {#component-map}

| Composant | Rôle | Interfaces principales |
| --- | --- | --- |
| [Soracloud](#soracloud) | Déploiement d’applications, services hébergés et contrôle du cycle de vie des services. | `/v1/soracloud/*`, `/api/*`, `iroha soracloud ...` |
| [Inrou](#inrou) | Environnement d’exécution HTTP hébergé pour les révisions de service Soracloud qui ont besoin d’un plan HTTP en direct. | Configuration d’exécution de Soracloud, annonces des capacités des hôtes, état d’exécution des réplicas |
| [SoraNet](#soranet) | Lectures en trois sauts de contenu SoraFS public épinglé, et VPN payant avec un seul relais de sortie. | `iroha app sorafs private-read`, `/v1/vpn/*` |
| [Disponibilité des données (DA)](#data-availability-da) | Engagements et intentions d’épinglage pour les charges utiles auxquelles se réfèrent les voies Nexus, les manifestes SoraFS et les flux de preuve. | `/v1/da/*`, `iroha app da`, `FindDaPinIntent*`, `[nexus.da]` |
| [SoraFS](#sorafs) | Stockage adressé par contenu pour les manifestes, les charges utiles CAR, le contenu épinglé, les récupérations par passerelle et les preuves de récupérabilité. | `/v1/sorafs/*`, `/sorafs/*`, `sorafs_cli`, `FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | Nommage déterministe et attestation des résolveurs pour les services et le contenu hébergés sur SORA. | `/v1/soradns/*`, `/soradns/*`, événements de l’annuaire des résolveurs |
| [Hébergement de contenu](#content-hosting) | Petits ensembles statiques stockés dans le registre et servis par Torii. | `/v1/content/*`, `iroha app content` |
| [Kaigi](#kaigi) | Enregistrements d’appels dans le registre : participation, utilisation et paiement. | `/v1/kaigi/*`, `iroha app kaigi` |
| [Taikai](#taikai) | Segments signés d’une diffusion en direct, publiés via DA. | `iroha app taikai`, `/v1/da/ingest` |
| [Aitai](#aitai) | Règlement en monnaie fiduciaire et en actifs au niveau de l’application, fondé sur des enregistrements de séquestre natif et non sur un registre distinct. | `OpenAssetEscrow`, `FindAssetEscrow*`, `EscrowEventFilter`, fonctions intégrées Kotodama `escrow_*` |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## Scénarios courants {#common-flows}

### Application hébergée en plusieurs composants {#hosted-split-application}

Une application typique à plans mixtes combine tous ces éléments :

<FlowScene name="hostedApp">

1. Un navigateur ouvre l’hôte public, par exemple `<app>.sora`, qui est enregistré via SoraDNS.
2. Les ressources statiques de l’interface proviennent de SoraFS, où elles ont été empaquetées et épinglées.
3. Soracloud route `/api/v1/search` vers un service HTTP Inrou.
4. Soracloud route `/api/auth` et `/api/v1/user` vers des gestionnaires IVM déterministes.

</FlowScene>

| Chemin | Plan sous-jacent | Raison |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | Contenu statique SoraFS | Racine de contenu reproductible et mise en cache par la passerelle |
| `/assets/*` | Contenu statique SoraFS | Ressources adressées par contenu et preuves de manifeste |
| `/api/auth*` | Soracloud IVM | État d’authentification et de défi de portefeuille protégé contre le rejeu |
| `/api/v1/user*` | Soracloud IVM | Modifications d’état sensibles pour la gouvernance |
| `/api/v1/search*` | Soracloud Inrou | Service HTTP en direct avec son propre cache ou index |

### Publication de contenu {#content-publication}

La publication SoraFS établit le stockage et la finalité avant qu’un nom ne pointe vers le contenu :

<FlowScene name="sorafsPublish">

1. L’éditeur empaquette le contenu et son manifeste.
2. L’éditeur enregistre un épinglage payant, et le registre attribue des fournisseurs.
3. L’éditeur envoie les fragments aux fournisseurs attribués.
4. Chaque fournisseur vérifie la charge utile complète et enregistre l’achèvement de son travail.
5. L’éditeur relit le contenu et vérifie chaque empreinte.

</FlowScene>

Voici la procédure complète :

1. Empaquetez la charge utile dans une archive CAR déterministe, un plan de fragments et un manifeste Norito.
2. Enregistrez l’épinglage payant et vérifiez l’attribution finalisée de ses fournisseurs par rapport à un point de contrôle du réseau configuré, dont la confiance est établie de façon indépendante.
3. Envoyez les fragments sources authentifiés aux fournisseurs attribués. Chaque fournisseur vérifie la charge utile complète et soumet son propre achèvement natif.
4. Vérifiez l’achèvement finalisé de chaque fournisseur attribué, puis relisez chaque ressource empaquetée et contrôlez son empreinte et sa longueur.
5. Enregistrez tout élément de preuve DA supplémentaire exigé par le profil cible et liez le contenu vérifié à un nom SoraDNS ou à une route d’interface statique Soracloud.

## Aitai {#aitai}

Aitai est le corridor applicatif de SORA pour les règlements de type place de marché, où un acheteur et un vendeur coordonnent un paiement hors chaîne tandis qu’Iroha contrôle la garde de l’actif sur la chaîne. Pour les nouveaux parcours de garde d’actifs numériques, il doit utiliser la famille d’instructions de séquestre natif plutôt qu’un compte de séquestre appartenant à un contrat.

Le séquestre natif conserve la garde dans le registre. Le vendeur ouvre une offre avec `OpenAssetEscrow`, l’acheteur l’accepte et marque le paiement hors chaîne avec `AcceptAssetEscrow` et `MarkEscrowPaymentSent`, puis le vendeur libère l’actif avec `ReleaseAssetEscrow` ou annule avant que le paiement ne soit marqué. Si l’acheteur et le vendeur sont en désaccord, l’un ou l’autre peut ouvrir un litige, et un arbitre doté de `CanResolveEscrowDispute` peut répartir le montant verrouillé.

Pour le cycle de vie complet, les verrous d’actifs génériques, le séquestre anonyme, les requêtes, les événements et les exemples Rust, voir [Séquestre natif d’actifs](/fr/blockchain/escrow.md).

| Interface Aitai | À utiliser pour |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow` | Offres transparentes d’actifs numériques, y compris les règlements libellés en XOR. |
| `OpenAnonymousAssetEscrow`, `AcceptAnonymousAssetEscrow`, `MarkAnonymousEscrowPaymentSent`, `ReleaseAnonymousAssetEscrow`, `CancelAnonymousAssetEscrow` | Offres protégées, avec des preuves jointes pour les mouvements d’approvisionnement et de clôture. |
| `OpenEscrowDispute`, `ResolveEscrowDispute`, `OpenAnonymousEscrowDispute`, `ResolveAnonymousEscrowDispute` | Ouverture d’un litige et résolution à la manière d’un tribunal. |
| `FindAssetEscrowById`, `FindAssetEscrowsBySeller`, `FindAssetEscrowsByBuyer`, `FindAssetEscrowsByStatus` | Pages de statut des applications, tâches de rapprochement et outils d’assistance. |
| `EscrowEventFilter` | Abonnements en direct au séquestre transparent par ID de séquestre, vendeur, acheteur, statut ou type d’événement. |
| Kotodama `escrow_open_offer`, `escrow_accept`, `escrow_mark_payment_sent`, `escrow_release`, `escrow_cancel`, `escrow_open_dispute`, `escrow_resolve_dispute` | Appels de contrat Kotodama qui s’appuient sur les appels système de séquestre V1. |

Pour un usage public sur Taira ou Minamoto, considérez le circuit de paiement hors chaîne et toute procédure d’assistance ou de tribunal comme une politique de l’application. Iroha enregistre l’état de la garde, les événements du cycle de vie, les hashs des justificatifs et le mouvement final de l’actif ; il ne vérifie pas par lui-même le règlement en monnaie fiduciaire.

## Vérifier un nœud cible {#check-a-target-node}

Avant d’utiliser les exemples de cette page, confirmez que la famille de routes existe sur le nœud que vous ciblez :

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` est le point de terminaison OpenAPI canonique. La disponibilité exacte des routes dépend des fonctionnalités de compilation et de la configuration du réseau. Ce document n’énumère pas les routes locales publiques de CID SoraFS ni les routes well-known ; vérifiez ces points de terminaison directement, comme décrit ci-dessous.

### Tests de fumée en lecture seule sur Taira {#taira-read-only-smoke-checks}

Le point de terminaison public de Taira est utile pour les vérifications en lecture, mais ne l’utilisez pas pour des exemples qui modifient l’état, sauf si vous exploitez un compte autorisé et que vous avez l’intention de modifier l’état du réseau de test public.

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

Taira peut exposer des routes de plan de contrôle propres au déploiement qui ne figurent pas dans la liste des chemins OpenAPI. Considérez `/openapi.json` comme la spécification générée des routes qu’il contient, puis confirmez directement les routes propres au déploiement et les routes locales publiques de SoraFS avant de les documenter comme disponibles.

## Soracloud {#soracloud}

Soracloud est le plan de contrôle des applications SORA. Il suit les ensembles de déploiement, les révisions de service, le routage, l’état des déploiements progressifs, les entrées de configuration faisant autorité, les secrets de service chiffrés, les enregistrements du registre de modèles et les reçus d’exécution.

Soracloud utilise deux plans d’exécution :

| Plan d’exécution | Environnement d’exécution | À utiliser pour |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | Authentification, état de coffre, lectures certifiées, gestionnaires ordonnés de boîte aux lettres, modifications sensibles pour la gouvernance |
| `HttpService` | `Inrou` | API HTTP en direct et services qui s’appuient sur un cache ou un index |

Le plan de contrôle fait autorité. Les commandes de déploiement, de mise à niveau, de retour en arrière, de configuration, de secret, de modèle et de statut passent par Torii et lisent l’état mondial finalisé ; elles ne dépendent pas d’un miroir séparé, local à la CLI. Le routage public se fait selon le préfixe le plus long ; un même hôte enregistré peut donc répartir le trafic entre des routes HTTP hébergées et des routes d’API déterministes.

Soracloud conserve aussi dans le registre des enregistrements pour les agents, les modèles, les tâches d’entraînement et les baux Hugging Face (`iroha soracloud agent`, `model` et `hf`). Ces commandes gèrent des enregistrements, des artefacts et des baux. Soracloud n’exécute pas d’inférence sur un modèle téléversé ni sur un modèle Hugging Face loué.

### Générer le squelette d’une application en plusieurs composants {#scaffold-a-split-app}

Le modèle d’application scindée (split-app) crée une interface statique, une API hébergée en direct et un service déterministe de coffre et d’API :

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` affiche la répartition des routes, les manifestes des services subordonnés, les chemins des scripts de l’espace de travail et le mode de publication prévu pour l’interface. `doctor` valide localement les exigences de la version avant de faire intervenir Torii.

### Déployer l’application et examiner son état {#deploy-and-inspect-app-state}

Réutilisez une même époque future de conservation SoraFS pour chaque nouvelle tentative de publication de la version. Comme le modèle d’application scindée contient un service Inrou, qualifiez son artefact exact dans les stockages de fournisseur hors ligne sélectionnés avant la modification en ligne :

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Répétez `--inrou-preseed-target` pour chaque stockage de fournisseur exigé par la politique de déploiement. `release` construit et synchronise les manifestes, lance le diagnostic de l’application, soumet une unique modification canonique de l’infrastructure applicative, réconcilie le statut faisant autorité et vérifie les cibles en direct déclarées. Une application comportant des artefacts Inrou nécessite soit le reçu de préchargement, soit un reçu signé par un validateur pour chaque hôte prévu, transmis avec `--inrou-host-receipt`.

Pour un service déjà déployé, utilisez les commandes propres au service :

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### Configuration et secrets {#config-and-secret-material}

Les entrées de configuration et de secret de Soracloud font partie de l’état de déploiement qui fait autorité. Le déploiement, la mise à niveau et le retour en arrière sont refusés par défaut lorsque des liaisons de configuration ou de secret requises manquent ou ne concordent pas avec les manifestes actifs.

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Consultez l’aide de la CLI pour connaître les options exactes d’identifiants d’accès exigées par votre profil :

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou {#inrou}

Inrou est l’environnement d’exécution HTTP hébergé utilisé par Soracloud. Un nœud Iroha doté de l’environnement d’exécution Soracloud intégré projette l’état Soracloud admis dans un plan de matérialisation local, démarre les réplicas de services hébergés qui lui sont attribués sous forme de services de bouclage local et reporte leur état d’exécution dans le modèle faisant autorité. L’hébergement est désactivé par défaut. Un opérateur l’active avec `[soracloud_runtime.inrou] enabled = true` sur un hôte capable d’exécuter les machines virtuelles invitées.

Utilisez Inrou pour les charges de travail qui ont besoin d’une interface HTTP en direct, comme les API de recherche et les gestionnaires qui s’appuient sur un cache. Un réplica répond aux requêtes mais ne peut pas ouvrir de connexions réseau sortantes ; il ne peut donc pas collecter de données sur d’autres sites. Une réponse `text/event-stream` ne fonctionne que si le réplica s’exécute sur le nœud qui reçoit la requête. Une application qui doit fonctionner à travers n’importe quel nœud doit plutôt interroger le service à intervalles réguliers.

### Exigences de l’environnement d’exécution {#runtime-requirements}

- L’environnement d’exécution du manifeste de conteneur doit être `Inrou`.
- Le plan d’exécution du manifeste de service doit être `HttpService`.
- `HttpService + Inrou` exige exactement un `PersistentRootLeaseVolume` monté sur `/`.
- Un service peut ajouter jusqu’à 32 volumes de données. Chacun est monté sous `/var/lib/soracloud/volumes/<volume_name>`, et son nom compte au plus 15 octets.
- Chaque volume appartient à un seul réplica. Les réplicas ne partagent aucun disque ; conservez donc dans un service déterministe l’état dont tous les réplicas ont besoin.
- Un service compte de un à quatre réplicas, et chaque réplica a besoin de son propre hôte.
- Les nœuds d’hébergement en production doivent annoncer une capacité Inrou réelle au lieu de fonctionner uniquement comme proxy.

### Fragment de manifeste {#manifest-fragment}

L’exemple ci-dessous montre la structure des deux manifestes. C’est un extrait, pas un ensemble de déploiement complet. `guest_images` doit contenir au moins un jeu d’instructions. `published_artifact` reste à `null` jusqu’à ce que l’étape de publication renseigne l’empreinte du manifeste et l’ID de contenu de l’image.

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

À l’exécution, chaque volume loué monté est exposé par des variables d’environnement dérivées du nom du volume :

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

SoraNet est un réseau de relais placés entre un client et un service. Il a deux usages : les lectures privées de contenu SoraFS public et un VPN payant. Les deux sont mis en œuvre mais fermés. Le client et le relais refusent d’ouvrir une connexion tant que le transport QUIC n’est pas qualifié pour une version publiée, et il n’existe pas de repli vers une connexion directe.

### Lectures privées {#private-reads}

Une lecture privée récupère un objet SoraFS public épinglé à travers un relais d’entrée, un relais intermédiaire et un relais de sortie. Le relais d’entrée voit qui lit, et le relais de sortie voit ce qui est lu. Aucun relais ne voit les deux à lui seul. Les trois relais réunis, ou un observateur qui compare les horaires et les volumes aux deux extrémités, peuvent tout de même relier le lecteur au contenu. SoraNet n’offre aucune garantie contre l’analyse du trafic.

Le registre contient un engagement sur l’annuaire de relais en vigueur dans le paramètre personnalisé `soranet_directory_v1`. Le client vérifie un annuaire à l’aide d’une preuve de ce paramètre à un bloc finalisé, puis conserve pendant 30 jours un petit ensemble de relais d’entrée, appelés gardes. Il utilise deux gardes par défaut.

La CLI comporte trois étapes :

| Commande | Ce qu’elle fait |
| --- | --- |
| `iroha app sorafs private-read evidence` | Récupère l’annuaire et sa preuve de finalité |
| `iroha app sorafs private-read update` | Vérifie ces éléments de preuve et met à jour l’archive locale de l’annuaire |
| `iroha app sorafs private-read fetch` | Lit un objet à travers les relais |

`fetch` prend l’empreinte de confiance du manifeste et un plan de fragments. La commande utilise un nouveau circuit pour le manifeste et pour chaque groupe de fragments, effectue une négociation hybride authentifiée avec chaque relais et vérifie les octets reçus. Un objet peut atteindre 64 MiB. Les applications Rust peuvent utiliser le crate `sorafs_orchestrator`.

Les appels directs à une passerelle SoraFS depuis une CLI ou un SDK rejettent les politiques `soranet-strict` et `upload-pq-only` avant tout accès réseau. Un `RoutePlan` ne fait qu’identifier des relais candidats.

### VPN payant {#paid-vpn}

Le VPN payant achemine le trafic IP d’un client par un seul relais vers l’Internet public. Ce relais est la sortie. Son opérateur voit chaque destination et peut la relier à l’adresse réseau du client et au paiement ; le VPN ne masque donc le trafic qu’aux réseaux situés avant la sortie.

1. Le client lit les conditions publiques avec `GET /v1/vpn/profile` et demande un prix avec `POST /v1/vpn/quotes`.
2. Le payeur verrouille les XOR du bail avec `OpenVpnLeaseEscrow`.
3. `POST /v1/vpn/sessions` renvoie un ticket pour le relais.
4. Le client signe des bons pour ce qu’il utilise.
5. L’opérateur soumet `SettleVpnLease` pour encaisser le montant utilisé et restituer le reste. S’il n’effectue pas ce règlement pendant le délai de grâce, 15 minutes par défaut, n’importe qui peut soumettre `RefundExpiredVpnLease` pour restituer la totalité des frais au payeur.

Le registre montre qui a payé quel opérateur, quand et combien, ainsi que le nombre total d’octets et la durée du service. Pour le VPN qui protège votre propre réseau de validateurs, voir [Réseaux privés virtuels](/fr/guide/security/vpn.md).

### Liste des vérificateurs des incitations aux relais {#relay-incentive-verifier-roster}

L’ingestion des incitations de relais refuse par défaut. Lorsque `incentives.enable` vaut true, `incentives.trusted_verifier_ids` doit contenir au moins un ID de compte canonique. La liste ne doit jamais dépasser 64 entrées, même lorsque les incitations sont désactivées. L’environnement d’exécution la stocke sous forme d’ensemble ordonné déterministe et rejette toute structure de liste non valide au démarrage du relais.

Chaque `RelayBandwidthProofV1` est décodée avec un budget fixe de trame et d’allocation et doit consommer la trame entière. Le compte vérificateur de la preuve doit figurer dans la liste configurée, et `RelayBandwidthProofV1::verify_signature()` doit réussir, avant que le relais ne verrouille ou ne modifie son accumulateur de performances. Un signataire non approuvé ou une preuve altérée ou dont la signature n’est pas valide n’apporte donc aucune mesure et ne peut pas produire d’instantané d’incitation.

## Disponibilité des données (DA) {#data-availability-da}

DA est la couche de preuves de disponibilité pour les charges utiles trop volumineuses, trop sensibles en matière de confidentialité ou trop propres à un service pour être placées directement dans l’état mondial. Elle enregistre des engagements déterministes et des obligations de récupération afin que les validateurs, les passerelles et les clients puissent s’accorder sur les octets promis et sur la politique applicable.

DA ne remplace ni Kura ni SoraFS :

- Kura stocke le flux des blocs finalisés et les données de récupération du consensus.
- SoraFS stocke et sert des octets adressés par contenu, des charges utiles CAR et des manifestes.
- DA enregistre les engagements, les politiques de preuve, les ouvertures de preuve et les intentions d’épinglage qui permettent de planifier et d’auditer ces octets et de les relier à l’état du registre.

Utilisez DA lorsqu’une application ou une voie Nexus a besoin d’une garantie, visible dans le registre, que des données hors chaîne restent récupérables. Exemples courants : les engagements de charge utile de voie pour des règlements, les intentions d’épinglage SoraFS pour du contenu publié, les dossiers de preuves à conserver pour une vérification ultérieure et les artefacts d’application dont l’état public doit être une empreinte plutôt que la charge utile complète.

### Cycle de vie {#lifecycle}

| Étape | Ce qui se passe |
| --- | --- |
| Intention | Le producteur signe une requête d’ingestion pour une voie, une époque et un numéro de séquence. Le nœud renvoie un reçu signé avec le périmètre d’épinglage exact qu’il demande au producteur d’approuver. |
| Engagement | Le producteur signe ce périmètre. Un bloc inclut ensuite un enregistrement d’engagement et une intention d’épinglage, et chaque validateur vérifie les deux. |
| Stockage | Les fournisseurs SoraFS stockent la charge utile et soumettent leurs propres enregistrements d’achèvement. |
| Requête | Les clients recherchent les intentions d’épinglage avec `FindDaPinIntentByTicket`, `FindDaPinIntentByManifest`, `FindDaPinIntentByAlias` ou `FindDaPinIntentByLaneEpochSequence`. |

L’ingestion DA est fermée tant que le réseau n’a pas défini le paramètre personnalisé `iroha:da_ingest_admission_policy_v1`, qui énumère les comptes autorisés à publier sur chaque voie et les époques pendant lesquelles ils peuvent le faire. Un compte doté de `CanSetParameters` le définit. Aucun modèle de réseau fourni ne le fait. Un flux [Taikai](#taikai) fait exception : il paie sa propre admission.

Un parcours typique de publication fondé sur DA est le suivant :

1. Construisez ou recevez la charge utile en dehors de la WSV, par exemple un fichier CAR SoraFS ou une charge utile de voie Nexus.
2. Envoyez-la avec `iroha app da submit` ou avec `POST /v1/da/ingest`. La première requête renvoie un reçu de statut `pending_pin_authorization`.
3. Vérifiez le reçu, signez le périmètre d’épinglage renvoyé et envoyez de nouveau la même requête avec cette signature. `iroha app da submit` effectue les deux requêtes.
4. Attendez un bloc qui inclut l’engagement et l’intention d’épinglage.
5. Interrogez l’intention d’épinglage ou l’engagement obtenu avant de promouvoir un alias, une preuve de règlement ou une route de passerelle qui dépend de la charge utile.

### Modèle algorithmique {#algorithmic-model}

DA transforme une charge utile en un engagement signé, protégé contre le rejeu et indexé par bloc. Les algorithmes importants sont déterministes, afin que les validateurs et les passerelles puissent recalculer les mêmes empreintes à partir des mêmes octets.

1. **Rendre canonique la charge utile soumise.** Torii accepte une requête d’ingestion avec l’ID de réseau, `(lane_id, epoch, sequence)`, les octets de la charge utile, les métadonnées de compression, la taille des fragments, le profil d’effacement, la politique de conservation, le compte propriétaire et la signature de l’émetteur de la requête. Le nœud décompresse sur demande les charges utiles gzip, deflate ou Zstandard, puis vérifie que la longueur canonique en octets est égale à `total_size`. Une charge utile compte au plus 64 MiB.
2. **Valider la voie et les paramètres de fragmentation.** La voie doit exister dans le catalogue de voies Nexus. `chunk_size` doit être une puissance de deux comprise entre 1 KiB et 2 MiB, et la charge utile peut compter au plus 1 024 fragments sources. Le profil d’effacement comporte de 1 à 64 fragments de données, de 2 à 64 fragments de parité et au plus 64 bandes de parité de ligne. Chaque voie utilise le schéma de preuve `sorafs_por_blake3`, une preuve de récupérabilité sur l’arbre de fragments BLAKE3.
3. **Appliquer la politique du réseau.** Le nœud impose le niveau minimal configuré de réplication et de conservation pour la classe de blob. Les métadonnées publiques doivent rester en clair ; les métadonnées réservées à la gouvernance sont chiffrées avec la clé de métadonnées de gouvernance configurée sur le nœud avant d’être écrites dans le manifeste.
4. **Fragmenter et engager.** La charge utile canonique est découpée en fragments selon un profil de taille fixe dérivé de `chunk_size`. Torii calcule l’empreinte de la charge utile, la racine de l’arbre de preuve de récupérabilité et les engagements de chaque fragment. Les fragments de données portent des engagements BLAKE3 sur leurs octets.
5. **Ajouter les engagements d’effacement.** Les fragments sont regroupés en bandes de `data_shards`. Les cellules manquantes de la dernière bande sont complétées par des zéros pour le calcul de parité. La parité RS(16) crée des fragments de parité de ligne et globaux ; `row_parity_stripes`, facultatif, ajoute une parité de bande de type colonne dans toute la matrice. Les engagements des fragments de parité sont des empreintes BLAKE3 de symboles `u16` petit-boutistes.
6. **Construire le manifeste.** `DaManifestV1` enregistre la voie, l’époque, la classe de blob, le codec, l’empreinte de la charge utile, la racine des fragments, la taille des fragments, le profil d’effacement, la politique de conservation, le devis de loyer, les engagements des fragments, l’engagement IPA facultatif, les métadonnées et l’heure d’émission. Le ticket de stockage est déterministe : le nœud hache d’abord un modèle de manifeste avec un ticket vide, puis y inscrit cette empreinte comme `storage_ticket` définitif.
7. **Rejeter les conflits de rejeu.** La clé de rejeu est `(lane_id, epoch, sequence, manifest_fingerprint)`. Un doublon avec la même empreinte est idempotent. Un numéro de séquence périmé, ou le même numéro avec une empreinte différente, est rejeté.
8. **Émettre les artefacts signés.** Torii calcule un engagement PDP et signe un `DaIngestReceipt`. Une fois que le producteur a signé le périmètre d’épinglage, Torii construit un `DaCommitmentRecord` et une intention d’épinglage, puis place les deux dans la file d’attente d’un bloc. Le curseur des reçus avance de façon monotone pour chaque `(lane_id, epoch)`.

Les blocs transportent les enregistrements d’engagement. Un enregistrement lie :

- la voie, l’époque et le numéro de séquence
- l’ID de blob de l’appelant et le hash canonique du manifeste
- le schéma de preuve de la voie
- la racine des fragments
- Empreinte de PDP ou de preuve, si elle est présente
- la classe de conservation et le ticket de stockage
- la signature d’acquittement DA de Torii

Avant qu’un bloc n’intègre des enregistrements DA, le processus d’assemblage du bloc valide l’ensemble :

- `(lane_id, epoch, sequence)` doit être unique au sein de l’ensemble.
- Les hashs de manifeste et les tickets de stockage doivent être non nuls et uniques au sein de l’ensemble.
- Le schéma de preuve de l’engagement doit correspondre à la politique configurée de la voie.
- Les enregistrements doivent être dans l’ordre canonique.
- Les intentions d’épinglage sont mises sous forme canonique, triées et filtrées selon la voie, le hash du manifeste, le ticket de stockage, le compte propriétaire et les règles de collision d’alias.

L’en-tête du bloc stocke des hashs pour les politiques de preuve, les engagements et les intentions d’épinglage DA. Le hash des engagements couvre une version, le nombre d’enregistrements et une racine de Merkle. Les feuilles sont des hashs de valeurs `DaCommitmentRecord` canoniques encodées en Norito. Les nœuds parents hachent les enfants gauche et droit sous une autre étiquette de domaine, et une feuille impaire passe telle quelle à la couche suivante.

### Vérification des preuves {#proof-verification}

`/v1/da/commitments/prove` peut produire une preuve pour un engagement contenu dans un bloc. La preuve contient l’engagement, la hauteur du bloc, l’indice dans l’ensemble, le hash de l’ensemble, la longueur de l’ensemble, la racine de Merkle et le chemin des nœuds frères. La vérification contrôle les points suivants :

1. Le hash de l’ensemble indiqué par la preuve correspond au hash des engagements DA de l’en-tête du bloc.
2. La hauteur de bloc indiquée par la preuve correspond à l’en-tête du bloc référencé.
3. L’indice est dans les bornes, et le chemin des nœuds frères a la forme exigée par cet indice et par la longueur de l’ensemble.
4. Les politiques de preuve correspondent au hash de l’en-tête du bloc, et la politique de la voie accepte l’engagement.
5. La combinaison du chemin des nœuds frères à partir de la feuille d’engagement reconstruit la racine fournie.
6. Le hachage combiné de la version, de la longueur de l’ensemble et de la racine donne le hash des engagements DA de l’en-tête du bloc.

Cela prouve qu’un engagement de disponibilité précis a été inclus dans la charge utile d’un bloc précis ; cela ne prouve pas que chaque réplica est en ligne. La récupérabilité effective est vérifiée séparément, par des récupérations auprès des fournisseurs SoraFS et des contrôles de preuve de récupérabilité.

### Interaction avec le consensus {#consensus-interaction}

Le consensus a sa propre règle de disponibilité des données pour les blocs, distincte des enregistrements DA de cette page. Un validateur ne vote pour un bloc qu’après en avoir obtenu le corps complet, et les nœuds qui ont signé un certificat fournissent ce corps à tout nœud qui ne l’a pas reçu. Aucun réglage ne désactive cette règle. Voir [Disponibilité des données et récupération des charges utiles](/fr/blockchain/consensus.md#data-availability-and-payload-recovery).

### Notes pour les opérateurs {#operator-notes}

Pour découvrir les routes, commencez par le document OpenAPI du nœud :

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

Consultez la [référence des requêtes](/fr/reference/queries.md#nexus-data-availability-and-packages) pour les noms actuels des requêtes DA, et le [modèle de configuration de pair](/fr/reference/peer-config/) pour les bornes d’ingestion, d’échantillonnage, d’audit et de récupération de `[nexus.da]` au niveau de l’application, ainsi que pour les limites locales de blocs et de file d’attente de Sumeragi.

## SoraFS {#sorafs}

SoraFS est l’infrastructure de stockage décentralisée, adressée par contenu. Elle empaquette les octets en fragments déterministes, en archives CAR et en manifestes Norito qui lient les racines de contenu, les profils de fragmentation, les politiques d’épinglage et les attestations de gouvernance. Les fournisseurs de stockage annoncent leur capacité et la disponibilité du contenu, tandis que les passerelles vérifient les manifestes et les engagements des fragments avant de servir le contenu.

Les usages typiques de SoraFS comprennent les ressources statiques d’applications, les builds de documentation, les ensembles de zones, les références de modèles ou d’artefacts et les dossiers de justificatifs de gouvernance. Le modèle de données d’Iroha expose les événements des passerelles SoraFS et une requête [`FindSorafsProviderOwner`](/fr/reference/queries.md#nexus-data-availability-and-packages) pour déterminer le propriétaire d’un fournisseur.

### Profil du réseau de test Taira {#taira-testnet-profile}

Taira est le réseau de test public canonique de SoraFS. Son profil de validateur versionné dans le dépôt utilise la chaîne `fc56984b-2be7-431d-840e-21514d1883f0` et le discriminant de chaîne `369`. Le `NetworkId` est dérivé de la genèse signée ; une réinitialisation de Taira peut donc le modifier alors que le libellé de la chaîne reste le même. Ne le dérivez jamais de l’UUID de la chaîne. Lisez la valeur que fournit le point de terminaison :

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

Comparez-la à une valeur issue d’un profil de déploiement de confiance avant de signer quoi que ce soit. Les réglages SoraFS effectifs de Taira sont :

- URL de base de la passerelle : `https://taira.sora.org`
- URL Torii d’épinglage : de `https://taira-validator-1.sora.org` à `https://taira-validator-4.sora.org`
- capacités de découverte : `torii_gateway`, `chunk_range_fetch` et `potr_mldsa`
- origine de contenu isolée : `https://{cid}.sorafs.taira.sora.org/{path}`
- politique d’épinglage public : sans permission et soumise à des frais, avec `require_council_signatures = false`

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

Les trois valeurs de passerelle de premier niveau et les tables `[sorafs.repair]` et `[sorafs.gc]` sont des valeurs par défaut héritées ; toutes les autres valeurs de l’extrait sont explicites dans le profil de Taira versionné dans le dépôt. Chaque requête servie doit comporter une enveloppe de manifeste, satisfaire à l’admission du fournisseur et utiliser une capacité annoncée.

Le stockage SoraFS intégré, la réparation et le ramasse-miettes sont désactivés sur les validateurs Taira. Leur capacité configurée reste prise en compte dans la vérification du budget disque du validateur ; cela ne signifie pas que le validateur est un fournisseur de stockage. Utilisez `GET /v1/sorafs/storage/peers?limit=4` pour lire les destinations de passerelle et d’épinglage actuellement configurées avant un test.

La configuration de schéma de Taira accepte les clés de suffixe d’hôte CID `live` et `taira`. Les manifestes du réseau de test public, les contrôles d’origine et les tests de navigateur doivent utiliser `sorafs.taira.sora.org` afin que leur origine soit visiblement liée à Taira ; l’acceptation de la clé `live` n’est pas une recommandation de publier du contenu de test sous une origine qui ressemble à la production. Les autres déploiements doivent utiliser leur propre identité de réseau, leurs clés de gouvernance, leurs points de terminaison d’épinglage et leur politique de capacité et de réparation.

### Passerelles publiques locales pour les CID et les sites {#public-local-cid-and-site-gateways}

Tout nœud Torii où SoraFS est activé expose ces routes publiques anonymes, même lorsque l’API d’application facultative n’est pas compilée :

| Méthode et point de terminaison | Usage |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | Renvoie le manifeste sélectionné par l’hôte canonique de la requête |
| `GET /v1/sorafs/cid/{cid}` | Renvoie les métadonnées locales bornées du manifeste et les entrées de fichiers d’un CID |
| `GET /sorafs/cid/{cid}` | Sert le document racine d’un site local adressé par contenu |
| `GET /sorafs/cid/{cid}/{*path}` | Sert un chemin normalisé, ou une plage d’octets bornée, sous ce CID |

Ces routes n’acceptent jamais `x-sorafs-stream-token` ni `x-sorafs-token-id`. La présence de l’un de ces en-têtes rend la requête incorrecte. Un manifeste canonique déjà présent dans le stockage local de référence du nœud constitue la capacité de lecture publique ; un défaut de cache n’autorise pas le chargement depuis un fournisseur distant. Les routes protégées de CAR et de fragments des fournisseurs restent des interfaces de protocole distinctes et authentifiées.

Avant de lire des octets, Torii valide l’encodage canonique du manifeste local, ses contraintes sémantiques, son empreinte et son CID racine. Il exige ensuite l’identité locale du fournisseur faisant autorité, l’admission par la gouvernance, ainsi que les contrôles de conformité et de retrait décidés par la gouvernance pour le manifeste, le CID et le fournisseur. La politique de débit et de bannissement de la passerelle utilise l’adresse effective du client et ne tient compte des adresses transmises que si elles passent par des proxys de confiance configurés. En l’absence d’état de politique, de conformité, de retrait, d’identité ou d’admission, la requête est refusée par défaut.

Une requête détient un permis de passerelle publique de bout en bout ; la limite à l’échelle du processus est de 64 lectures simultanées, et les requêtes excédentaires reçoivent `503 Service Unavailable` et `Retry-After: 1`. Les réponses de manifeste sont plafonnées à 16 MiB, les listes de fichiers comptent 50 entrées par défaut et en renvoient au plus 500, et un fichier complet ou une plage d’octets unique est plafonné à 8 MiB. L’analyse de la requête dépend du build. Le build publié avec `app_api` accepte un `limit` décodé en entier non signé de 32 bits, ignore les autres clés de requête, retient le dernier `limit` répété et ramène la valeur dans `1..=500`. Un build minimal sans `app_api` n’accepte qu’une seule paire canonique `limit=1..500` et rejette les formes inconnues, répétées, encodées en pourcentage ou non canoniques. Envoyez exactement une paire `limit=<1..500>` pour obtenir le même comportement avec tous les builds. Les CID, les hôtes, les chemins et les en-têtes de plage restent canoniques et à valeur unique dans les deux builds. Le contenu actif HTML, CSS, JavaScript, SVG, XML, PDF ou Wasm n’est servi que depuis une origine isolée configurée et dérivée du CID (ou redirigé vers elle), ce qui empêche l’origine partagée d’une passerelle à chemins d’exécuter du contenu non fiable.

### Contestations de modération {#moderation-challenges}

Les règles économiques des contestations de modération SoraFS font partie de l’état de consensus. La politique active désigne l’actif de vote de la gouvernance et les comptes de gouvernance utilisés pour le séquestre et les pénalités. Chaque contestation exige exactement 150 unités de cet actif ; son dépôt déplace la caution vers le séquestre de façon atomique. Un dossier rejette un identifiant de contestation en double, une seconde contestation du même compte ou une empreinte de justificatif réutilisée, sans modifier les soldes ni les compteurs de contestations. Une fois le dossier ouvert, son instantané complet de la politique fait foi pour l’approvisionnement et le règlement. Une révision ultérieure de la configuration de gouvernance ou de la politique active ne peut modifier ni l’actif, ni les comptes de garde, ni la caution, ni la pénalité, ni le délai de grâce de ce dossier.

L’échéance de soumission et l’échéance de résolution des contestations sont distinctes. La gouvernance dispose d’exactement 24 heures après la clôture des soumissions pour accepter ou rejeter une contestation en attente. Les contestations en attente ne bloquent la révélation des bulletins que jusqu’à cette échéance de résolution :

- une contestation acceptée arrête le dossier et rembourse la totalité de la caution ;
- une contestation rejetée laisse le dossier se poursuivre, envoie 25 % de la caution au destinataire des pénalités (arrondis à l’inférieur selon la précision de l’actif de vote) et rembourse le reste ; et
- une contestation non résolue expire après le délai de grâce, ne bloque plus le dossier et rembourse la totalité de la caution.

`ExpireSorafsModerationChallenge` ne demande aucune permission et est idempotente pour une contestation déjà expirée. La finalisation du dossier effectue le même règlement d’expiration en dernier recours ; l’absence d’un agent chargé de cette tâche (keeper) ne peut donc ni laisser des fonds verrouillés ni maintenir le blocage des révélations. Chaque règlement est atomique : si un volet de remboursement ou de pénalité échoue, le règlement entier est annulé.

Chaque contestation en attente s’ajoute au passif total du solde exact auquel elle se rapporte, défini par l’actif et le séquestre. Les transferts ordinaires, les destructions, les mouvements par lots et les autres libérations de garde du protocole, y compris par une route SCCP qui se chevauche, doivent laisser cette réserve combinée entièrement couverte. Seul le règlement typé de remboursement et de pénalité de la contestation peut consommer son principal. Les comptes et les définitions d’actifs sont conservés tant que l’état de modération actuel ou historique en a besoin pour valider ou régler la garde, même après la rotation de la politique active.

### Publier et vérifier l’achèvement {#publish-and-verify-completion}

Pour les épinglages payants approuvés automatiquement, utilisez l’exemple de déploiement avec une passerelle explicitement configurée avec `sorafs.gateway.require_manifest_envelope = false`. Les contrôles de paiement, d’admission, de capacité, de conformité et de finalité s’appliquent toujours.

La valeur par défaut `require_manifest_envelope = true` exige une enveloppe dont l’empreinte exacte a été enregistrée par une instruction `ApprovePinManifest` réussie. L’approbation native vérifie la liste des membres actifs du conseil et le quorum configurés. La vérification locale du contenu ne remplace pas l’approbation du conseil.

Dans `sorafs_manifest_builder`, `--manifest-signatures-out=PATH` exige un fichier de graine accessible uniquement à son propriétaire, fourni à l’exécution par `--council-signing-key-file=PATH` (32 octets Ed25519 bruts). L’outil signe l’empreinte canonique finale du manifeste, séparément des signatures intégrées qui portent sur le manifeste non signé. Conservez les octets JSON exacts approuvés pour les requêtes à la passerelle. La garde logicielle authentifiée n’exige pas de HSM ; la signature générée ne vaut pas à elle seule approbation.

Compilez l’outil de publication à partir du crate de l’orchestrateur et utilisez une configuration client pour le réseau visé :

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

Le point de contrôle est un `SumeragiFinalityCheckpoint` canonique obtenu par un canal authentifié de façon indépendante. Son `network_id`, dérivé de la genèse, doit correspondre à la configuration du client. Un point de contrôle renvoyé par un point de terminaison de publication non fiable n’est pas une ancre de confiance. Le point de contrôle doit désigner un bloc finalisé avant l’assertion de publication et dater d’au plus 256 époques de validateurs. `/v1/sorafs/publish/proof` ne renvoie la preuve qu’au compte qui a signé l’assertion ; l’éditeur n’a donc pas besoin d’une permission de lecture sur tout le registre. Il a en revanche besoin des permissions d’épinglage et du solde pour les frais exigés par le réseau. Le point de contrôle compact conserve la genèse signée, la liste initiale des membres sélectionnés, la tête certifiée et au plus deux décisions précédentes ; la vérification contrôle les certificats de finalisation intégrés et la `chain` configurée.

`deploy` vérifie les assertions natives d’attribution et d’achèvement en réponse à un défi, prépare des fragments sources de taille bornée, attend tous les achèvements natifs attribués et vérifie l’empreinte et la longueur de chaque ressource de passerelle empaquetée. La commande conserve dans le répertoire de sortie la preuve d’attribution, la preuve d’achèvement et le point de contrôle successeur vérifié. Une transaction soumise, un succès HTTP ou une requête de manifeste ne suffisent pas, à eux seuls, à établir que la publication est achevée. La publication a par défaut une échéance de dix minutes ; `--client-deadline-secs` accepte de 60 à 86 400 secondes. Le manifeste généré expire 48 heures après sa création, sauf si vous choisissez une autre expiration. Un stockage hors ligne ultérieur ne prolonge pas cette expiration. Les commandes de plus bas niveau `car pack`, `manifest build` et `manifest submit` produisent des artefacts ou soumettent un enregistrement, mais n’effectuent pas cette vérification complète.

Avec `--name=site`, le répertoire de sortie contient `site.car`, `site.plan.json` et `site.manifest.to`. Les fichiers de preuve sont `publication.assigned.proof.to` et `publication.completed.proof.to`, chacun à côté du fichier `.assertion.to` correspondant. Ne modifiez pas le répertoire source avant la fin de la commande, car `deploy` le relit pendant qu’il prépare les fragments.

Hors ligne, `sorafs_cli manifest build` exige `--pin-retention-epoch=UNIX_SECS` ; `iroha app sorafs toolkit pack` exige `--retention-epoch=UNIX_SECS`. Fournissez une expiration Unix absolue et positive, postérieure à l’enregistrement finalisé prévu augmenté de la totalité du SLA d’ingestion. Ces commandes ne lisent pas l’horloge, ce qui garde une sortie déterministe.

### Amorçage et récupération d’un fournisseur {#provider-bootstrap-and-recovery}

L’admission initiale est authentifiée par la genèse signée au moyen d’`InitializeSorafsProviderAdmissionV1`, qui lie au réseau réel des éléments du fournisseur indépendants du réseau. L’admission, le renouvellement et la révocation ultérieurs passent par la gouvernance native du Parlement. Une annonce locale ou une configuration d’opérateur n’accorde pas l’admission. Les fournisseurs ont aussi besoin d’une capacité approuvée par la gouvernance, de réserves approvisionnées, du propriétaire et de la politique d’achèvement en vigueur, ainsi que de la permission d’achever les attributions.

Le démon standard prend en charge la garde logicielle authentifiée. Sélectionnez-la avec `sorafs.storage.provider_ingest_runtime.native_completion_credential`, un fichier de clé privée à chemin absolu, accessible uniquement à son propriétaire, qui correspond à la liaison publique configurée et au propriétaire natif du fournisseur. Utilisez des identifiants d’accès distincts pour le consensus des validateurs et pour les rôles de transaction `proof_outcome`, `repair`, `reserve` et `orderbook` ; leurs liaisons acceptent `software_credential`. Les points de contrôle sur le système de fichiers assurent la durabilité en cas de plantage du processus et empêchent les écritures simultanées. La récupération authentifie toujours le rejeu du registre finalisé ; les fichiers logiciels n’offrent pas de scellement matériel contre le retour en arrière.

Les envois de l’éditeur utilisent `/v1/sorafs/publish/source` et restent en préparation, en dehors de l’index de diffusion, jusqu’à ce que l’ingestion ordinaire vérifie l’archive CAR complète et les engagements. L’option `native_source_origins` permet aux pairs attribués de récupérer un fragment vérifié à la fois par `/v1/sorafs/provider/source`. La réparation utilise la configuration distincte `sorafs.repair.source` et `/v1/sorafs/repair/source`, qui exige un bail de réparation autorisé et en cours de validité. Les deux chemins sources vérifient l’admission et la permission en vigueur, l’attribution native ou le bail exacts et l’ascendance finalisée, avant et après la lecture de la charge utile. En production, les origines utilisent HTTPS ; le HTTP en clair est limité à des adresses de bouclage numériques explicites pour les réseaux locaux.

Le paramètre facultatif `[sorafs.repair.recovery]` permet à `iroha3d` de commander le remplacement des réplicas d’origine listés une fois que le registre a certifié un échec ou une escalade de réparation. Utilisez un compte distinct doté de `CanIssueSorafsReplicationOrder`. Tant que son journal privé est intact, cet émetteur effectue au plus une tentative de soumission par réplica. Examinez manuellement les résultats incertains. L’émission d’un ordre ne confirme pas la réussite de l’ingestion.

Pour un remplacement automatique, le rapport de réparation et sa soumission au registre doivent tous deux être horodatés à une seconde postérieure à celle de l’achèvement du réplica d’origine. Examinez manuellement les rapports antérieurs ou datés de la même seconde. L’émetteur vérifie l’admission certifiée en vigueur du fournisseur de réserve et d’au moins un fournisseur qui conserve une copie achevée. Pendant la récupération, le destinataire vérifie de nouveau l’autorisation de chaque pair qui a fourni des métadonnées ou des fragments vérifiés, y compris les pairs de repli.

Au redémarrage, les charges utiles manquantes ou corrompues conservent leurs métadonnées de manifeste authentifiées et restent indisponibles pour la récupération et les preuves. La réparation native ne lève la quarantaine qu’après avoir reconstruit la charge utile et vérifié ses engagements. Le ramasse-miettes suit l’autorité de conservation finalisée ; un accès récent, information volatile, n’accorde aucune conservation. Une passerelle qui accepte des jetons de flux doit consigner chaque requête qu’elle admet. Pour cela, elle exige aussi les fournisseurs d’exécution configurés pour le quota atomique, le séquenceur et la réputation. Les signataires logiciels natifs ne suffisent pas à satisfaire ces exigences.

### Empaqueter, construire et soumettre {#pack-build-and-submit}

L’exemple de modification suivant utilise un point de terminaison d’épinglage, un seuil minimal de réplication et une politique de gouvernance de Taira. Définissez `TAIRA_NETWORK_ID` avec l’identité que vous avez vérifiée dans [Profil du réseau de test Taira](#taira-testnet-profile). Utilisez un compte de test approvisionné et un fichier de clé jetable, accessible uniquement à son propriétaire. Taira admet les épinglages sans permission et sans signature du conseil, mais facture tout de même les frais fixés par la gouvernance.

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

L’époque de conservation doit se situer au-delà de la fenêtre d’ingestion de 24 heures, sinon le registre refuse l’épinglage. L’exemple conserve le contenu pendant deux jours.

`manifest submit` nécessite `/v1/sorafs/pin/register`. Si le nœud cible ne route pas ce chemin, la commande échoue.

### Vérifier et récupérer {#verify-and-fetch}

Torii résout `/routing/v1/providers/{cid}` et `/routing/v1/peers/{peer_id}` en ligne à partir de l’état certifié du registre et des annonces actuelles des fournisseurs. Les réponses portent `Cache-Control: no-store`. Demandez une nouvelle route à chaque fois.

Le tuple de récupération protégée est propre au fournisseur. Obtenez son ID de fournisseur et son URL de base annoncée dans le catalogue de fournisseurs de Taira, puis obtenez la clé de passerelle et le jeton de flux par la procédure d’admission de ce fournisseur. Ces valeurs ne sont pas des réglages de stockage des validateurs. Le stockage intégré est désactivé sur les validateurs Taira du profil versionné ; ne remplacez donc pas l’URL d’un fournisseur par une URL d’épinglage de validateur.

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

`proof verify` a besoin de `--payload` avec le répertoire source d’origine lorsque l’archive contient plusieurs fichiers.

### Contrôles des preuves de récupérabilité {#proof-of-retrievability-checks}

Les opérateurs peuvent inspecter et exporter les résultats de preuve de récupérabilité, et en produire des rapports. Le pipeline de preuves du réseau planifie les défis ; la CLI présente leurs résultats.

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

SoraDNS est la couche de nommage déterministe des services et du contenu SORA. Il normalise les noms, ancre dans Iroha les mises à jour de l’annuaire des résolveurs et distribue par SoraFS des ensembles signés de zones ou de résolveurs. Les résolveurs et les passerelles vérifient les documents d’attestation des résolveurs avant de se fier aux métadonnées de découverte.

Pour l’accès par navigateur, SoraDNS dérive les hôtes de passerelle d’un FQDN enregistré. L’hôte personnalisé enregistré reste l’origine canonique de l’application, tandis que les profils de passerelle déployés exposent des routes pour navigateur et des routes de repli Torii pour cette origine.

### Formes des noms d’hôte {#host-forms}

| Forme | Exemple | Rôle |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| Origine personnalisée | `https://<fqdn>/<path>` | URL canonique de l’application, inscrite dans les manifestes et les notes de version |
| Passerelle de navigateur Taira | `https://<fqdn>.mon.taira.sora.net/<path>` | Passerelle publique de navigateur pour un alias actif |
| Chemin de repli Torii | `https://taira.sora.org/soradns/<fqdn>/<path>` | Route Torii de débogage et de repli pour un alias actif |
| Passerelle à hash canonique | `<base32(blake3(name))>.gw.sora.id` | Identité déterministe de la passerelle et vérification GAR |

La route de repli `/soradns/<alias>/...` n’est pas l’URL publique à privilégier. Les outils, les manifestes d’application et la configuration de l’interface doivent préférer l’hôte personnalisé lui-même. Si un alias n’est pas actif sur Taira, la passerelle de navigateur ou le chemin de repli peut renvoyer `404` ou échouer lors de la négociation TLS avant que le routage de l’application ne commence.

### Dériver les hôtes de passerelle {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

Les charges utiles GAR doivent couvrir l’hôte à hash canonique, le caractère générique canonique et l’hôte convivial sélectionné.

### Récupérer un instantané de l’annuaire des résolveurs {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

La clé du constructeur et la racine attendue sont vos ancres de confiance. Prenez-les dans une décision de gouvernance publiée, et non auprès du nœud que vous vérifiez.

Les passerelles doivent rejeter les résolveurs dont le document d’attestation est absent, expiré, non signé ou non ancré dans la dernière racine de Merkle de l’annuaire. Sur un réseau où aucun annuaire de résolveurs n’a encore été publié, `/v1/soradns/directory/latest` peut renvoyer `404` même si la route est activée.

Avec l’exécuteur intégré, les instructions qui publient un annuaire, gèrent les signataires des versions et révoquent des résolveurs ne s’exécutent que dans la genèse. Un réseau qui doit modifier son annuaire par la suite doit installer un exécuteur qui les admet.

### Délégation DNS publique {#public-dns-delegation}

La dérivation d’hôtes SoraDNS ne remplace pas la délégation DNS habituelle d’Internet. Si un nom DNS public doit pointer vers une passerelle SoraDNS :

- pour les sous-domaines, publiez un CNAME vers l’hôte convivial sélectionné
- pour les noms racines (apex), utilisez des enregistrements ALIAS/ANAME ou A/AAAA vers les adresses IP anycast de la passerelle
- gardez l’hôte à hash canonique sous le domaine de passerelle SoraDNS pour les vérifications GAR

## Hébergement de contenu {#content-hosting}

L’hébergement de contenu stocke un petit ensemble statique dans le registre, et Torii en sert les fichiers. Utilisez-le pour une petite page ou un jeu de documents que chaque nœud doit détenir. Utilisez [SoraFS](#sorafs) pour tout contenu plus volumineux. Un ensemble est une archive tar d’au plus 1 MiB et 128 fichiers par défaut, et son ID est le hash BLAKE2b de l’archive.

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

Les réponses comportent un `ETag` et prennent en charge les plages d’octets. Le manifeste fixe les règles de cache et les lecteurs autorisés : tout le monde, les détenteurs d’un rôle ou le compte associé à un UAID précis.

Avec l’exécuteur intégré, `PublishContentBundle` ne s’exécute que dans la genèse tant que la gouvernance n’a pas activé l’ajout `iroha.permission.content_publish.v1`. Ensuite, un compte doit aussi avoir reçu directement la permission `CanPublishContentBundle`. Voir [Gouvernance et mises à niveau de l’environnement d’exécution](/fr/blockchain/governance.md).

## Kaigi {#kaigi}

Kaigi tient la partie d’un appel qui relève du registre : qui l’organise, qui peut le rejoindre, qui en est membre et quelle quantité de service a été utilisée. Le registre, les validateurs et Torii ne transportent ni audio ni vidéo ; une application apporte donc son propre transport multimédia. La route multimédia chiffrée passant par un relais SoraNet est fermée pour la même raison que [SoraNet](#soranet).

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

Un appel utilise l’une des deux politiques de salle. Une salle authentifiée, la politique par défaut, exige une invitation de l’organisateur pour chaque membre. Dans une salle publique, un participant rejoint l’appel avec sa propre signature. Un appel compte au plus 4 096 membres à la fois et dure au plus 24 heures.

Un appel a aussi un mode de confidentialité. `Transparent` n’exige aucune preuve. `ZkRosterV1` exige une preuve à divulgation nulle de connaissance pour chaque action. Aucun des deux modes ne cache qui a signé une transaction ni quand.

Les membres peuvent payer un appel dès que la gouvernance a activé l’ajout `iroha.kaigi.sessions.v1` :

1. L’organisateur fixe un prix unique par minute et une fenêtre de réclamation avec `SetKaigiTariffV1`. Le prix ne peut pas changer pendant l’appel.
2. Un membre dépose des fonds avec `FundKaigiUsageV1`. Ce dépôt est le maximum que le membre peut perdre.
3. Pendant l’appel, le membre signe des bons pour le service qu’il a reçu.
4. L’organisateur soumet le bon le plus récent avec `ClaimKaigiUsageV1`.
5. Le reste revient au membre avec `RefundKaigiUsageV1`.

Sans cet ajout, un organisateur peut enregistrer l’utilisation avec `RecordKaigiUsage`, mais aucuns fonds ne sont transférés. Pour créer un client, voir [Intégrer l’autorisation Kaigi dans une application JavaScript](/fr/guide/tutorials/kaigi.md).

## Taikai {#taikai}

Taikai publie une diffusion en direct sous forme de segments multimédias signés que les spectateurs peuvent vérifier. N’importe qui peut ouvrir un flux. L’éditeur le paie avec une transaction ordinaire soumise à des frais, et le hash de cette transaction identifie le flux.

1. `iroha app taikai open-stream` soumet la transaction d’ouverture.
2. Un encodeur écrit dans un répertoire des fragments CMAF, qui sont de courts morceaux de vidéo ou d’audio.
3. `iroha app taikai ingest watch` empaquette chaque fragment dans une archive CAR et une enveloppe signée, puis l’envoie par `/v1/da/ingest`.
4. Un spectateur vérifie la signature de l’éditeur, le manifeste et l’archive avant de lire un segment.

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` empaquette un seul segment. Un reçu `published` confirme que le nœud destinataire a stocké le segment. Il ne prouve pas que d’autres fournisseurs en détiennent une copie. La [spécification de l’enveloppe de segment](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md) définit les formats.

## FHE et UAID {#fhe-and-uaid}

Un ID de compte universel (UAID) relie un compte à ses revendications d’identifiant et à ses droits dans chaque espace de données. Le chiffrement entièrement homomorphe (FHE) permet à un service de calculer sur des valeurs chiffrées. Cette version prend en charge les UAID. Elle n’offre pas le FHE : le profil de chiffrement BFV disponible n’est pas sûr ; tous les réseaux, sauf le réseau de test Taira, refusent donc les états, les politiques et les tâches FHE. Taira ne les accepte qu’avec une clé de test publique. N’utilisez le FHE sur Taira qu’avec des données synthétiques, car n’importe qui peut les déchiffrer.

### ID de compte universels {#universal-account-ids}

Un compte peut revendiquer un numéro de téléphone ou une adresse e-mail sans écrire la valeur dans le registre. Le propriétaire de la politique envoie la valeur normalisée à un nœud, le nœud dérive un `OpaqueAccountId` et signe un reçu, et `ClaimIdentifier` lie ce reçu à l’UAID du compte cible. Le propriétaire et le nœud voient tous deux la valeur. Voir [RAM-LFE](/fr/blockchain/ram-lfe.md) pour les étapes et le modèle de confiance.

L’UAID est l’ancre d’identité et de capacités de ce processus. Dans le modèle de données, `UniversalAccountId` est fondé sur un hash et s’affiche sous la forme `uaid:<hash>`, avec 64 chiffres hexadécimaux minuscules. Les analyseurs n’acceptent que cette forme. `Account` et `NewAccount` comportent les champs facultatifs `uaid` et `opaque_ids`. L’enregistrement effectué par l’environnement d’exécution impose un index biunivoque entre UAID et compte, rejette les identifiants opaques en double ou en collision et rejette les identifiants opaques sans UAID. Chaque fois que la liaison entre un UAID et un compte change, l’environnement d’exécution reconstruit les liaisons d’espaces de données de l’annuaire des espaces pour cet UAID.

Les manifestes de l’annuaire des espaces associent des capacités à un UAID. Un `AssetPermissionManifest` désigne l’UAID, l’espace de données, l’époque d’activation et, facultativement, celle d’expiration, ainsi que des entrées ordonnées d’autorisation et d’interdiction, délimitées par espace de données, programme, méthode, actif et rôle AMX. Lors de l’évaluation, l’interdiction l’emporte : la première règle d’interdiction correspondante rejette la requête ; sinon, la dernière règle d’autorisation correspondante est vérifiée par rapport à l’éventuelle limite de montant. Publiez, faites expirer et révoquez ces manifestes avec `iroha app space-directory manifest`. Le signataire doit détenir l’une des permissions suivantes :

| Permission | Portée |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | Tous les manifestes d’un espace de données |
| `CanPublishSpaceDirectoryManifestForUaid` | Un UAID dans un espace de données |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | Les comptes liés à un domaine d’alias dans un espace de données |

### État de service chiffré {#encrypted-service-state}

L’état des services Soracloud accepte des valeurs en clair et des valeurs que le client a chiffrées avant la soumission. Les schémas ci-dessous décrivent des charges de travail FHE. Vous pouvez les construire et les valider localement, et les utiliser sur Taira dans les limites indiquées ci-dessus :

| Schéma | Ce qu’il détermine |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SoraStateBindingV1` avec `FheCiphertext` | Déclare que les valeurs sous un préfixe de clé d’état sont des textes chiffrés FHE. |
| `FheParamSetV1` | Indique le schéma, le backend, la chaîne de modules, le degré du polynôme, le nombre d’emplacements, le niveau de sécurité visé, le cycle de vie et l’empreinte des paramètres. |
| `FheExecutionPolicyV1` | Borne la taille du texte chiffré, la taille du texte clair, le nombre d’entrées et de sorties, la profondeur de multiplication, les rotations, les bootstraps et le mode d’arrondi. |
| `FheGovernanceBundleV1` | Associe un jeu de paramètres à une politique d’exécution pour la validation à l’admission. |
| `FheJobSpecV1` | Décrit un travail déterministe `Add`, `Multiply`, `RotateLeft` ou `Bootstrap` sur des clés d’état et des engagements de textes chiffrés. |
| `CiphertextQuerySpecV1` | Interroge un état composé uniquement de textes chiffrés par service, liaison, préfixe de clé, limite de résultats, niveau de métadonnées et preuve d’inclusion facultative. |
| `DecryptionRequestV1` | Demande la divulgation d’un engagement de texte chiffré selon une politique d’autorité de déchiffrement. |

`FheJobSpecV1::validate_for_execution` vérifie que la tâche, la politique d’exécution et le jeu de paramètres concordent avant l’admission. Cette fonction applique aussi des règles propres à chaque opération : l’addition et la multiplication ont besoin d’au moins deux entrées, la rotation et le bootstrap d’exactement une entrée, et la profondeur demandée, le nombre de rotations, le nombre de bootstraps, le nombre d’entrées, les octets de charge utile et la taille déterministe de la sortie doivent rester dans les bornes de la politique. Les résultats d’une requête sur des textes chiffrés ne doivent pas renvoyer de lignes en clair.

L’UAID n’est ni le texte chiffré ni la politique FHE elle-même. C’est l’ancre stable des capacités d’un compte, qui sert à trouver le compte, les revendications d’identifiants opaques et les liaisons de l’annuaire des espaces qui autorisent un parcours de service ou d’espace de données. Les schémas FHE régissent séparément l’admission et l’exécution des charges utiles chiffrées, au moyen de jeux de paramètres, de politiques d’exécution, d’engagements de textes chiffrés et de politiques d’autorité de déchiffrement.

Les interfaces Torii concernées comprennent :

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

Les schémas définissent explicitement la limite des métadonnées publiques : peuvent être visibles les liaisons d’UAID, les enregistrements d’identifiants opaques, le cycle de vie des manifestes, les empreintes de clés d’état, les tailles des textes chiffrés, leurs engagements, les noms de politiques, les versions des jeux de paramètres, les opérations des tâches, les clés d’état de sortie et les métadonnées des demandes de divulgation. Les identifiants en clair, l’état déchiffré, les entrées et sorties de modèles et les clés secrètes FHE ne figurent pas dans ces enregistrements publics de requête.

## Liste de contrôle d’exploitation {#operational-checklist}

- Confirmez les familles de services générées avec `/openapi.json` sur le nœud Torii cible, et sondez directement les routes locales publiques de CID SoraFS et les routes well-known.
- Traitez les manifestes de déploiement Soracloud, les manifestes SoraFS, les enregistrements de l’annuaire des résolveurs SoraDNS, les enregistrements de l’annuaire de relais SoraNet et les intentions d’épinglage ou engagements de disponibilité DA comme des artefacts sensibles pour la gouvernance.
- Utilisez le même profil SORA Nexus sur tous les validateurs d’un réseau.
- Déclarez les volumes racine et de données Inrou dans les manifestes au lieu de dépendre de chemins improvisés, propres à un nœud.
- Vérifiez les preuves SoraFS avant de promouvoir des alias de contenu.
- Supervisez l’état des corps de bloc et la récupération des charges utiles manquantes dans Sumeragi, les refus des passerelles SoraFS, la fraîcheur des RAD de SoraDNS et la santé des déploiements progressifs Soracloud.
- Pour un usage public sur le réseau de test, utilisez le profil Taira et commencez par [Se connecter aux espaces de données SORA Nexus](/fr/get-started/sora-nexus-dataspaces.md).

Voir aussi :

- [Points de terminaison Torii](/fr/reference/torii-endpoints.md)
- [Filtres d’événements de données](/fr/blockchain/filters.md#data-event-filters)
- [Référence des requêtes](/fr/reference/queries.md#nexus-data-availability-and-packages)
- [Configuration canonique des validateurs Taira au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
