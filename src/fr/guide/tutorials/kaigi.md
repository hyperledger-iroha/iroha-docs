---
translation_locale: fr
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ajouter des appels Kaigi à une application {#add-kaigi-calls-to-an-application}

Kaigi enregistre un appel sur Iroha : qui l’organise, qui y participe, combien de temps le service a duré et quand il s’est terminé. Utilisez-le pour contrôler qui peut rejoindre une réunion, pour prouver l’appartenance et pour déclarer l’utilisation. Le registre ne transporte jamais d’audio ni de vidéo.

Un appel a l’un des deux modes de confidentialité. Dans un appel `Transparent`, une signature suffit pour chaque action. Le mode `ZkRosterV1` exige aussi une preuve pour chaque action du cycle de vie et chaque enregistrement d’utilisation. La signature du portefeuille authentifie la transaction, et la preuve montre que le signataire connaît le secret associé à ce membre et à cet appel.

Les signataires des transactions, les comptes d’origine des participants, les engagements de la liste des membres, le moment des actions, la durée et le gaz facturé restent visibles dans le registre. Ces preuves ne rendent pas anonyme la soumission des transactions, ne masquent ni l’appartenance ni les montants facturés, et n’attestent pas qu’un flux audio ou vidéo donné a existé.

## Fonctionnement d’un appel {#how-a-call-works}

<FlowScene name="kaigiCall">

1. L’organisateur crée l’appel sur le registre.
2. L’organisateur invite un participant.
3. Le participant rejoint l’appel.
4. L’organisateur déclare la durée écoulée de l’appel.
5. Le participant quitte l’appel.
6. L’organisateur met fin à l’appel.

</FlowScene>

| Étape | Qui signe | Instruction | Résultat |
| --- | --- | --- | --- |
| Créer | Organisateur | `CreateKaigi` | L’appel existe pendant 24 heures au plus |
| Inviter | Organisateur | `JoinKaigi` qui désigne le participant | Une permission de rejoindre l’appel |
| Rejoindre | Participant | `JoinKaigi` | Le participant est membre |
| Déclarer l’utilisation | Organisateur | `RecordKaigiUsage` | La durée et le gaz s’ajoutent aux totaux |
| Quitter | Participant | `LeaveKaigi` | Le participant n’est plus membre |
| Retirer | Organisateur | `LeaveKaigi` qui désigne le participant | Le membre ou l’invitation est retiré |
| Terminer | Organisateur | `EndKaigi` | L’appel est clos |

Une salle `Authenticated`, le mode par défaut, exige l’invitation. Dans une salle `Public`, tout le monde peut entrer, et un compte retiré reste banni jusqu’à ce que l’organisateur l’invite. Après 24 heures, n’importe quel compte enregistré peut mettre fin à l’appel.

L’organisateur doit être propriétaire du domaine de l’appel, ou détenir `CanModifyDomainMetadata` pour ce domaine.

## Essayer un appel privé avec la CLI {#try-a-private-call-with-the-cli}

Sur un [réseau local](/fr/guide/tutorials/index.md#prepare-a-local-network) généré, les appels privés fonctionnent sans autre configuration, et le compte client de ce réseau peut organiser des appels dans `universal.universal`. Créez d’abord la configuration de client du participant et envoyez-lui des XOR. Une étape privée comporte une preuve à divulgation nulle de connaissance et coûte environ 20 XOR sur un réseau local ; 100 XOR suffisent donc pour un appel :

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

L’organisateur crée l’appel et invite le participant :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

Le participant rejoint puis quitte l’appel avec sa propre configuration de client et son propre fichier de secret :

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

L’organisateur déclare l’utilisation et met fin à l’appel. La durée déclarée ne peut pas dépasser la durée écoulée de l’appel :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

La CLI crée le fichier de secret à la première utilisation. Conservez-le : vous avez besoin du même secret pour quitter l’appel ou y mettre fin. `app kaigi show` affiche l’appel, et `app kaigi standing` affiche votre propre participation.

Dans le dépôt Iroha, `scripts/kaigi_demo.sh` exécute un appel privé complet sur un réseau temporaire.

## Préparer l’intégration {#prepare-the-integration}

Le reste de cette page utilise le SDK JavaScript. Python, Swift, Kotlin, Java, C# et Rust disposent des mêmes fonctions de preuve et d’instruction. En Rust, partez du module `iroha::kaigi`. Dans les autres langages, partez de `KaigiPrivateCallsV1`, `KaigiBlindingV1` et `KaigiSessionCallsV1`.

Utilisez le SDK JavaScript et l’addon natif issus de la même révision des sources que le nœud. [Compilez d’abord le paquet](/fr/guide/tutorials/javascript.md) avec son addon natif.

`buildKaigiAuthorizationProofV1` et `buildKaigiUsageProofV1` nécessitent le module natif de Node. Le code de navigateur doit appeler un composant d’application local de confiance, responsable de la génération des preuves et de la signature. Le point d’entrée pour navigateur ne génère pas ces preuves.

Un réseau qui accepte les appels privés possède deux clés de vérification : une pour les actions du cycle de vie et une pour l’utilisation. Le paramètre sur la chaîne `zk_validity_policy_v1` les désigne dans `proofs.kaigi_authorization_vk` et `proofs.kaigi_usage_vk`. Installez les deux clés dans le bloc de genèse. Elles ne font pas partie de la configuration du nœud.

## Lire le contexte faisant autorité {#read-the-authoritative-context}

Une preuve n’est valide que pour l’état exact de l’appel. Lisez cet état depuis Torii juste avant de créer la preuve :

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` est la forme textuelle `<domain>:<call-name>`, par exemple `universal.universal:standup`. La requête est signée, et la réponse ne porte que sur le compte qui la signe. La méthode renvoie `null` pour un appel inconnu.

| Champ | Utilisation |
| --- | --- |
| `admission_granted` | Indique si l’appel permet à ce compte de le rejoindre |
| `original_account_id` | Le `subjectId` de la preuve |
| `sequence` | La `participationSequence` de la preuve |
| `active_commitment_hex` | Votre engagement stocké, nécessaire pour quitter l’appel ou y mettre fin |
| `roster_root_hex` | La `preRosterRoot` des preuves de fin d’appel et d’utilisation de l’organisateur |

`host_account_id` n’est présent que pour l’organisateur et les membres. Une personne qui rejoint l’appel pour la première fois trouve l’ID de compte de l’organisateur dans l’invitation.

Chaque action lie une partie différente de l’état :

| Action | État lié | Quand la preuve devient périmée |
| --- | --- | --- |
| `hostCreate` | Séquence zéro et racine de liste des membres vide `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | Un autre appel prend le nom |
| `join` | La séquence du participant, sans engagement stocké | Votre propre participation change |
| `leave` | La séquence et l’engagement stocké du participant | Votre propre participation change |
| `hostEnd` | Séquence zéro, engagement stocké de l’organisateur et racine de la liste des membres | La racine de la liste des membres change |

Un participant commence à la séquence un. Quitter l’appel consomme cette séquence, et le rejoindre de nouveau utilise la suivante. Le changement de clé d’un compte conserve le sujet et la séquence d’origine. Le compte successeur actif signe la transaction et passe son premier ID de compte dans `originalAccountId`.

## Générer et attacher une preuve d’entrée dans l’appel {#generate-and-attach-a-join-proof}

La fonction suivante construit l’instruction pour rejoindre l’appel. La couche portefeuille signe la transaction avec le paiement de ses frais, la soumet et attend la finalité.

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` est le secret du membre. `generateKaigiBlindingV1()` en crée un. Conservez-le dans le stockage protégé du portefeuille, car le même secret est nécessaire pour quitter l’appel. La fonction de preuve efface le tableau qu’elle reçoit ; l’exemple lui passe donc une copie.

L’engagement, le nullificateur et l’autorisation renvoyés sont des octets canoniques de scalaires Pasta. Les types enveloppants d’engagement ne contiennent que `commitment` ; ceux de nullificateur ne contiennent que `digest`. JSON représente chaque scalaire par un tableau d’exactement 32 octets. Conservez tous les bits et rejetez les valeurs non canoniques. Ne convertissez pas les scalaires produits au moyen du type `Hash` du registre, ne réduisez pas des octets arbitraires modulo le corps et n’ajoutez pas d’indices d’identité à ces types enveloppants.

## Compléter le cycle de vie {#complete-the-lifecycle}

Les instructions privées `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` et `EndKaigi` exigent chacune les quatre éléments au complet : engagement, nullificateur, racine de la liste des membres et preuve. Utilisez l’action correspondante dans `buildKaigiAuthorizationProofV1` et joignez les artefacts renvoyés au constructeur d’instruction correspondant :

- La création utilise `privacyMode: { mode: "ZkRosterV1" }`.
- Le départ exige aussi `activeCommitment`, les octets de `active_commitment_hex`.
- La fin d’appel par l’organisateur exige aussi `hostCommitment`, les octets de l’`active_commitment_hex` de l’organisateur, et `preRosterRoot`. Signer une instruction de fin sans sa preuve ne suffit pas.

Une invitation et un retrait effectués par l’organisateur ne comportent pas de preuve.

Si l’appel a changé après la création de votre preuve, le réseau rejette la transaction et prélève tout de même ses frais. `kaigiStaleStateV1(error)` renvoie une valeur pour une preuve d’organisateur périmée : relisez le contexte et générez une nouvelle preuve. En cas de soumission incertaine, retrouvez la finalité de la transaction d’origine et l’état qui en résulte avant de décider si une autre action est nécessaire.

`torii.streamKaigiCallEvents(callId)` signale `roster_updated`, `ended`, `relay_manifest_updated` et `usage_updated`. Utilisez ces événements pour actualiser votre vue de l’appel.

## Enregistrer l’utilisation avec l’ouverture de l’organisateur {#record-usage-with-the-host-opening}

L’utilisation privée exige une preuve distincte, issue du circuit d’utilisation. Elle lie la même ouverture stockée de l’organisateur au réseau, à l’appel, à l’organisateur d’origine, à la racine actuelle, à l’index de segment tenu par le registre, à la durée positive, au gaz facturé et à l’engagement d’utilisation. Lisez l’engagement stocké de l’organisateur et l’index du segment suivant dans l’état authentifié. Utilisez des valeurs `bigint` exactes pour la durée et le gaz facturé publics :

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

L’organisateur fournit l’ouverture protégée d’origine par `context.blinding` ; la fonction consomme et efface cette vue modifiable à chaque appel. Le générateur natif rejette une ouverture qui ne correspond pas à `context.hostCommitment` et vérifie la preuve complète avant de la renvoyer. Soumettez avec l’identité de signature active de l’organisateur et les mêmes métriques publiques. L’admission par le registre détermine si la racine actuelle, le segment, la politique de vérificateur et les règles de facturation permettent l’enregistrement.

L’utilisation déclarée est une statistique de l’organisateur. Elle ne déplace pas d’argent.

## Appels typés : clés multimédias et paiement {#typed-calls-media-keys-and-payment}

Un réseau peut adopter l’ajout `iroha.kaigi.sessions.v1` par une décision de gouvernance. Cet ajout n’est pas actif par défaut. Les appels créés après cette décision sont des appels typés. Pour un appel typé, `getKaigiCall` renvoie `instance_hex`. Un appel typé ajoute :

| Fonctionnalité | Ce qu’elle fait |
| --- | --- |
| Clé multimédia | Chaque membre enregistre le hash d’une clé distincte pour les données multimédias chiffrées |
| Tarif | L’organisateur fixe un prix unique par minute, qui ne peut pas changer |
| Dépôt | Un membre paie d’avance ; il ne peut pas perdre plus que cette somme |
| Bon | Le membre signe le nombre de millisecondes de service reçues |
| Réclamation | L’organisateur est payé pour la durée reconnue, dans la limite du temps passé dans l’appel |
| Remboursement | Le reste du dépôt revient au membre |
| Suppression | Un appel clos reste lisible pendant sept jours, puis tout le monde peut le supprimer |

Un membre ouvre un dépôt avec exactement le tarif et l’instance que Torii indique, puis signe des bons pour ce dépôt :

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

Affichez le tarif à la personne avant de soumettre le dépôt. `call.tariff` est absent tant que l’organisateur n’a pas fixé de prix. `cumulativeMs` est la durée totale de service depuis le dépôt ; chaque nouveau bon remplace donc le précédent. Envoyez le bon à l’organisateur ; celui-ci le soumet avec `buildClaimKaigiUsageInstruction`.

## Transporter l’audio et la vidéo {#carry-audio-and-video}

Votre application fournit le codec audio et vidéo. La connexion multimédia chiffrée dépend du SDK :

- Le SDK Rust en dispose. `iroha::kaigi::live::KaigiLive` suit les membres d’un appel typé, crée et remplace les clés, et chiffre chaque trame. Avec la fonctionnalité `kaigi-soranet`, les données multimédias transitent par un relais SoraNet jusqu’à un hub du crate `iroha_kaigi_route`. Le hub ne détient jamais de clé multimédia.
- Les autres SDK n’en disposent pas. Ils créent les instructions et les preuves destinées au registre, et votre application fournit la connexion multimédia et la signalisation.

L’échange de clés utilise X25519, qui ne protège pas contre un futur ordinateur quantique.

Le registre des relais (`RegisterKaigiRelay`, `SetKaigiRelayManifest` et `ReportKaigiRelayHealth`) consigne les opérateurs de relais et les routes de trois à huit relais. Le SDK n’envoie pas de données multimédias par une telle route.

## Limites et qualification pour le déploiement {#limits-and-deployment-qualification}

Sur un réseau sans l’ajout des appels typés, un appel a ces limites :

| Ressource | Maximum |
| --- | --- |
| Participants simultanés | `4096` |
| Sujets privés conservés | `4096` |
| Nullificateurs d’action | `8194` |
| Engagements d’utilisation | `4096` |
| Enregistrement encodé | `1 MiB` |
| Durée de vie | 24 heures |

L’enregistrement encodé doit aussi respecter la limite de métadonnées configurée. L’admission réserve de l’espace et des nullificateurs pour chaque départ encore à venir et pour la fin d’appel par l’organisateur. L’historique conservé n’est pas évincé pour permettre d’autres actions. Le nom d’un tel appel ne peut plus jamais être réutilisé.

Un appel typé admet aussi 4 096 membres à la fois et dure au plus 24 heures. Il ne tient pas de liste de nullificateurs et conserve jusqu’à 65 536 entrées d’appartenance.

Chaque circuit possède exactement une colonne d’entrées publiques :

| Circuit | Schéma | Taille du domaine | Lignes |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Les nœuds comparent chaque ligne publique au contexte faisant autorité et appliquent la politique de vérificateur fixée par la gouvernance.

Les appels Kaigi privés ne sont pas qualifiés pour la production. Les preuves nécessitent encore un audit cryptographique indépendant, et le cycle de vie complet doit être exécuté dans un déploiement à quatre validateurs.
