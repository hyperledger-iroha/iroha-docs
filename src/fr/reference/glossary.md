---
translation_locale: fr
translation_source: /reference/glossary.md
translation_source_hash: 9516ffb8fe005631849cfba38eeb5dc96a05e393634438bf7813ff8fc712d4f8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Glossaire <!-- omit in toc --> {#glossary}

Définitions courtes des termes utilisés dans cette documentation. Chaque entrée renvoie à la page qui explique le terme en détail.

- [Réseau et consensus](#network-and-consensus)
- [Composants du nœud](#node-components)
- [Objets du registre](#ledger-objects)
- [Transactions et programmes](#transactions-and-programs)
- [SORA Nexus et applications](#sora-nexus-and-applications)

## Réseau et consensus {#network-and-consensus}

### Registres blockchain {#blockchain-ledgers}

Un registre blockchain est un enregistrement que de nombreux ordinateurs tiennent ensemble. Les transactions sont regroupées en blocs, et chaque bloc indique le hash du bloc précédent. Modifier un ancien bloc change son hash, si bien que les autres ordinateurs s’en aperçoivent.

### Pair {#peer}

Dans Iroha, un pair est une instance de processus Iroha à laquelle d’autres processus Iroha et des applications clientes peuvent se connecter. Le programme est `iroha3d`. Une même machine peut héberger plusieurs pairs Iroha.

D’autres blockchains appellent parfois ce même concept un nœud.

Un pair peut être un processus sur son système hôte. Il peut aussi se trouver dans un conteneur Docker et dans un pod Kubernetes.

### Validateur {#validator}

Pair qui vote sur les blocs. Un pair qui suit la chaîne sans voter est un _observateur_. Voir [Quorum et observateurs](/fr/blockchain/consensus.md#quorum-and-observers).

### Bloc de genèse {#genesis-block}

Premier bloc d’un réseau. Il crée les premiers comptes, actifs et réglages. Tous les pairs ont besoin du même bloc de genèse signé. Voir [Bloc de genèse](/fr/guide/configure/genesis.md).

### ID de réseau {#network-id}

Hash du bloc de genèse. Les requêtes et les transactions signées le contiennent, de sorte qu’une signature destinée à un réseau n’est pas valide sur un autre. Un réseau possède aussi un _ID de chaîne_, qui est un libellé issu de la configuration, et un _discriminant de chaîne_, qui est le nombre déterminant le préfixe de ses adresses de compte.

### Tolérance aux pannes byzantines (BFT) {#byzantine-fault-tolerance-bft}

Capacité à fonctionner correctement lorsque certains validateurs tombent en panne ou agissent de façon malhonnête. Un comité de `3f + 1` validateurs tolère `f` validateurs défaillants : 1 sur 4, 2 sur 7 ou 3 sur 10.

### Quorum {#quorum}

Nombre de validateurs qui doivent être d’accord pour qu’une étape soit terminée : `2f + 1` sur `3f + 1`.

### Hauteur {#height}

Position d’un bloc dans la chaîne. Le bloc de genèse a la hauteur 1.

### Vue {#view}

Une tentative d’accord sur le bloc à une hauteur donnée.

### Changement de vue {#view-change}

Processus qui a lieu lorsqu’une tentative de consensus échoue. Le validateur suivant dans l’ordre devient le [leader](#leader) de la vue suivante. Voir [Changements de vue et récupération](/fr/blockchain/consensus.md#view-changes-and-recovery).

### Leader {#leader}

Validateur qui construit le bloc dans une vue. Pour chaque époque, tous les validateurs calculent le même ordre à partir de données aléatoires partagées. La position de leader avance selon cet ordre à chaque hauteur et après chaque vue qui échoue.

### Époque {#epoch}

Plage de hauteurs dotée d’un comité de validateurs et d’une graine aléatoire fixes. Voir [Époques et élections](/fr/blockchain/consensus.md#epochs-and-elections).

### NPoS {#npos}

Preuve d’enjeu par nomination (Nominated Proof-of-Stake). Dans ce mode, les jetons mis en jeu décident quels validateurs rejoignent le comité. Dans le mode à permissions, ce sont les membres du réseau qui décident. Voir [Staking](/fr/blockchain/staking.md).

## Composants du nœud {#node-components}

### Sumeragi (empereur) {#sumeragi-emperor}

Module d’Iroha responsable du [consensus](/fr/blockchain/consensus.md).

### Torii (porte) {#torii-gate}

Serveur HTTP d’un [pair](#peer). Il reçoit les transactions et les requêtes, diffuse les événements en continu et sert les routes de statut et d’opérateur. Voir [Points de terminaison Torii](./torii-endpoints.md).

### Kura (entrepôt) {#kura-warehouse}

Stockage persistant des blocs. Kura stocke sur disque les blocs signés, les hashs de blocs, les index par hauteur, les fichiers annexes de récupération et les métadonnées de la liste des membres du comité de finalisation. La [vue de l’état mondial](#world-state-view-wsv) est reconstruite à partir des blocs de Kura lorsqu’un instantané de l’état est indisponible ou en retard sur le stockage local des blocs. Voir [Stockage Kura](/fr/blockchain/world.md#kura-storage).

### Vue de l’état mondial (WSV) {#world-state-view-wsv}

Représentation en mémoire de l’état actuel de la blockchain. La WSV contient le `World`, les hashs des blocs finalisés, les index des transactions, la topologie du consensus et les index dérivés utilisés par les requêtes. Seuls les blocs finalisés la mettent à jour, et elle peut être reconstruite à partir de [Kura](#kura-warehouse). Voir [Vue de l’état mondial](/fr/blockchain/world.md#world-state-view-wsv).

### Kagami (maître et modèle, et/ou miroir) {#kagami-teacher-and-exemplar-and-or-looking-glass}

Outil de l’opérateur. Il crée des clés, des blocs de genèse et des réseaux locaux complets, et il inspecte les blocs et les schémas. Voir [Utiliser les binaires d’Iroha](./binaries.md).

### Norito {#norito}

Format binaire des transactions, des blocs, du stockage et de la plupart des corps de requête et de réponse Torii. Voir [Norito](./norito.md).

### Gestion des versions {#versioning}

La première version d’Iroha 3 prend en charge une seule version canonique du format de transmission des blocs. Le point d’accès `/v1/api/version` renvoie `SignedBlock::WIRE_VERSION` après l’application de la genèse et une réponse d’indisponibilité avant celle-ci. Il indique le format de transmission pris en charge ; il ne négocie pas la compatibilité entre des dispositions de protocole différentes et n’autorise pas une mise à niveau du réseau.

### Arbre de Merkle (arbre de hachage) {#merkle-tree-hash-tree}

Arbre de hashs. Il prouve qu’un élément appartient à un grand ensemble sans envoyer l’ensemble entier. L’en-tête d’un bloc contient la racine de Merkle de ses transactions, ce qui permet à un client de vérifier qu’une transaction figure dans le bloc. Voir [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) pour plus de détails.

## Objets du registre {#ledger-objects}

### Compte {#account}

Identité qui possède des actifs et signe des transactions. Une clé ou un groupe de clés la contrôle. Voir [Comptes](/fr/blockchain/accounts.md).

### ID de compte et I105 {#account-id-and-i105}

Un ID de compte est une valeur de 50 octets calculée à partir des règles qui contrôlent le compte. I105 est sa forme textuelle, qui indique aussi le réseau. Voir [Adresses de compte I105](./i105.md).

### Alias {#alias}

Libellé lisible qui désigne un compte, une définition d’actif ou un contrat, par exemple `alice@wonderland.universal`. Voir [Conventions de nommage](./naming.md).

### Domaine {#domain}

Groupe nommé d’actifs et d’autres objets, doté d’un propriétaire. Son nom complet comprend un espace de données, par exemple `wonderland.universal`. Voir [Domaines](/fr/blockchain/domains.md).

### Actif {#asset}

Dans le contexte des blockchains, un actif est la représentation d’un objet de valeur sur la blockchain.

Des informations complémentaires sur les actifs sont disponibles [ici](/fr/blockchain/assets.md).

### Actifs fongibles {#fungible-assets}

Ces actifs s’échangent facilement contre d’autres actifs du même type, car ils sont interchangeables. Par exemple, toutes les unités d’une même devise ont la même valeur.

### Actifs non fongibles {#non-fungible-assets}

Un actif non fongible (NFT) est un objet unique qui a son propre contenu et un seul propriétaire. Voir [NFT](/fr/blockchain/nfts.md).

### Actifs du monde réel {#real-world-assets}

Un enregistrement d’actif du monde réel (RWA) représente une quantité de quelque chose qui existe hors du registre, comme des marchandises dans un entrepôt. Voir [RWA](/fr/blockchain/rwas.md).

### Règle d’émission {#mintability}

Réglage d’une définition d’actif qui indique combien de fois de nouvelles unités peuvent être créées : sans limite, une seule fois, un nombre fixe de fois ou jamais. Voir [Règle d’émission](/fr/blockchain/assets.md#mintability).

### Métadonnées {#metadata}

Valeurs JSON nommées, attachées à un compte, un domaine, une définition d’actif ou un autre objet. Voir [Métadonnées](/fr/blockchain/metadata.md).

### Permission et rôle {#permission-and-role}

Une permission autorise un compte à effectuer un type d’action. Un rôle est un groupe nommé de permissions. Voir [Permissions](/fr/blockchain/permissions.md).

## Transactions et programmes {#transactions-and-programs}

### Transaction {#transaction}

Demande signée de modification du registre. Elle contient des instructions ou un programme. Toutes ses modifications s’appliquent, ou aucune. Voir [Transactions](/fr/blockchain/transactions.md).

### Instructions spéciales Iroha (ISI) {#iroha-special-instructions-isi}

Opérations intégrées qui modifient l’état du registre, comme `Register`, `Mint` et `Transfer`. Pour en savoir plus sur les ISI, cliquez [ici](/fr/blockchain/instructions.md).

### Instruction spéciale Iroha personnalisée {#custom-iroha-special-instruction}

Instruction dont le contenu est défini par l’_exécuteur_ propre au réseau. L’exécuteur est le programme qui vérifie et exécute les instructions ; tous les pairs doivent utiliser le même.

### Requête Iroha {#iroha-query}

Demande de lecture de la vue de l’état mondial sans modification de cette vue. Pour en savoir plus sur les requêtes, voir [ici](/fr/blockchain/queries.md).

### Événement {#event}

Notification indiquant que quelque chose s’est produit sur le registre, comme un transfert ou un bloc finalisé. Les clients peuvent s’abonner aux événements. Voir [Événements](/fr/blockchain/events.md).

### Contrats intelligents {#smart-contracts}

Programmes stockés sur le registre et exécutés dans des transactions ou des déclencheurs. Voir [Contrats intelligents](/fr/blockchain/smart-contracts.md).

### Kotodama {#kotodama}

Langage d’écriture des contrats intelligents Iroha. Le compilateur produit un fichier `.to` qui s’exécute dans la machine virtuelle d’Iroha.

### IVM {#ivm}

Machine virtuelle d’Iroha. Elle exécute les contrats compilés en limitant leur travail, afin que tous les validateurs obtiennent le même résultat.

### Déclencheurs {#triggers}

Un déclencheur exécute des instructions ou un contrat lorsqu’un événement se produit : une modification des données du registre, un bloc, une heure ou un appel direct. Pour en savoir plus sur les déclencheurs, cliquez [ici](/fr/blockchain/triggers.md).

### Musubi {#musubi}

Gestionnaire de paquets des bibliothèques source Kotodama. Voir [Paquets Musubi](/fr/guide/tutorials/musubi.md).

### Hijiri {#hijiri}

Enregistrements sur la chaîne qui attribuent aux comptes une valeur de risque et définissent un multiplicateur de frais pour chaque plage de risque. Le registre stocke et vérifie ces enregistrements, mais aucun calcul de frais ne les utilise. Ils n’influencent ni le classement des pairs ni le vote de consensus.

## SORA Nexus et applications {#sora-nexus-and-applications}

### Espace de données {#data-space}

Environnement doté de ses propres noms, soldes, permissions et politique. Voir [Voies et espaces de données](/fr/blockchain/lanes-and-dataspaces.md).

Un espace de données est un environnement SORA Nexus destiné à l'état, à l'autorité, à la gouvernance, à la politique de confidentialité et d'accès ainsi qu'aux applications d'une institution ou d'une application. `DataSpaceId` l'identifie, et le catalogue des espaces de données (`[[nexus.dataspace_catalog]]`) le définit. Les voies font référence aux entrées du catalogue des espaces de données, mais ne les créent jamais.

Un espace de données et ses [voies](#lane) sont distincts : plusieurs voies peuvent desservir un même espace de données, et l'ajout d'une voie ne crée pas d'espace de données. La [configuration SORA Nexus par défaut](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/defaults/nexus/config.toml), par exemple, attribue les voies `core`, `governance` et `zk` à l'espace de données `universal`.

Chaque espace de données est rattaché à SORA Nexus, même lorsque sa finalité est locale. Un espace de données à finalité locale possède sa propre racine : une frontière d'exécution distincte, avec sa propre genèse signée, son propre état (State) et sa propre instance de consensus. La genèse désigne la chaîne globale comme parente de cette racine. Une entrée du catalogue des espaces de données ne crée pas à elle seule une telle racine. Voir [Consensus multivoie](/fr/blockchain/consensus.md#multilane-consensus).

### Voie {#lane}

Une voie est un mécanisme de routage, de diffusion et de certification d'un [espace de données](#data-space). Le catalogue des voies (`[[nexus.lane_catalog]]`) définit les voies. Dans la `LaneConfig` de chaque voie, `id` est son `LaneId` et `dataspace_id` est le `DataSpaceId` de son espace de données. Les deux identifiants ne sont pas interchangeables, même dans un déploiement comportant une voie par espace de données.

La chaîne globale ordonne directement la voie `0` ; les autres voies publiques actives certifient des lots ordonnés que la chaîne globale fusionne et exécute sur l'état partagé. Un certificat de voie ne modifie pas l'état (State) et ne constitue pas la finalité de l'état. Voir [Consensus multivoie](/fr/blockchain/consensus.md#multilane-consensus).

Une entrée de `lane_catalog` ne démarre pas de voie de certification. C’est le paramètre de la chaîne `sumeragi_lane_policy` qui le fait. Voir [Configurer les voies](/fr/blockchain/lanes-and-dataspaces.md#configure-lanes).

### UAID {#uaid}

ID de compte universel, qui s’écrit `uaid:` suivi d’un hash en hexadécimal. Il relie une identité à ses comptes dans plusieurs espaces de données. Voir [FHE et UAID](/fr/blockchain/sora-nexus-services.md#fhe-and-uaid).

### Kagemusha {#kagemusha}

Portefeuille de paiement hors ligne. Deux appareils peuvent échanger de la valeur sans connexion à un nœud.

### Kaigi {#kaigi}

Appels audio et vidéo privés dont la participation et le paiement sont enregistrés sur le registre. Voir [Autorisation Kaigi](/fr/guide/tutorials/kaigi.md).

### SoraFS {#sorafs}

Stockage de fichiers en dehors des blocs. Le contenu se retrouve grâce à son hash, et les fournisseurs prouvent qu’ils le détiennent toujours. Voir [SoraFS](/fr/blockchain/sora-nexus-services.md#sorafs).

### Soracloud {#soracloud}

Hébergement d’applications sur les nœuds SORA Nexus. Voir [Soracloud](/fr/blockchain/sora-nexus-services.md#soracloud).

### SoraNet {#soranet}

Réseau de relais qui masque quel client communique avec quel service. Voir [SoraNet](/fr/blockchain/sora-nexus-services.md#soranet).
