---
translation_locale: fr
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Instructions spéciales Iroha {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Lorsque nous avons expliqué [comment fonctionne Iroha](/fr/blockchain/iroha-explained), nous avons dit que les instructions spéciales d’Iroha (ISI) modifient l’état mondial. Les contrats intelligents le modifient au moyen des mêmes instructions. Si vous avez lu les guides propres à chaque langage dans ce tutoriel, vous avez déjà vu quelques instructions : `Register<Account>` et `Mint<Quantity, Asset>`.

Cette page présente les instructions que la plupart des applications utilisent. La [référence des instructions](/fr/reference/instructions.md) répertorie toutes les instructions et indique celles qu’un réseau accepte par défaut.

| Instruction | Description |
| --------------------------------------------------------- | ------------------------------------------------ |
| [(Dés)enregistrer](#un-register) | Donner un ID à une nouvelle entité sur la blockchain. |
| [Mint/Burn](#mint-burn) | Émettre ou détruire des actifs numériques ou des répétitions de déclencheur. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Mettre à jour les métadonnées des objets de la blockchain. |
| [SetParameter](#setparameter) | Définir un paramètre valable pour toute la chaîne. |
| [Grant/Revoke](#grant-revoke) | Accorder ou retirer des permissions et des rôles. |
| [Transfer](#transfer) | Transférer la propriété ou la valeur d’un actif. |
| [Séquestre natif et verrous d’actifs](#native-escrow-and-asset-locks) | Verrouiller des actifs numériques sous la garde du protocole. |
| [Instructions financières](#financial-instructions) | Régler des échanges, gérer des obligations et des pensions livrées, fixer des limites. |
| [Règlement privé atomique](#atomic-private-settlement) | Gouverner les pools confidentiels et les lots atomiques. |
| [ExecuteTrigger](#executetrigger) | Exécuter des déclencheurs. |
| [Log/Custom/Upgrade](#other-instructions) | Journaliser, étendre ou mettre à niveau le comportement de l’environnement d’exécution. |

Commençons par un résumé des instructions spéciales Iroha : les objets auxquels chaque instruction peut s’appliquer et les instructions disponibles pour chaque objet.

## Résumé {#summary}

Pour chaque instruction, une liste indique les objets sur lesquels elle peut s’exécuter. Par exemple, les variantes de transfert couvrent les objets du registre qui peuvent avoir un propriétaire et les actifs numériques, tandis que l’émission couvre les actifs numériques et les répétitions de déclencheur.

Certaines instructions exigent une destination. Par exemple, si vous transférez des actifs, vous devez toujours indiquer le compte vers lequel vous les transférez. En revanche, lorsque vous enregistrez quelque chose, il vous suffit de l’objet à enregistrer.

| Instruction | Objets | Destination |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | configuration de domaines ordinaires, d’alias d’espace de données et d’alias de compte | |
| [(Dés)enregistrer](#un-register) | comptes, définitions d’actifs, NFT, rôles, déclencheurs, pairs ; suppression de domaines | |
| [Mint/Burn](#mint-burn) | actifs numériques, répétitions de déclencheur | comptes ou déclencheurs |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | objets qui possèdent des [métadonnées](./metadata.md) : domaines, comptes, définitions d’actifs, NFT, RWA, déclencheurs | |
| [SetParameter](#setparameter) | paramètres de la chaîne | |
| [Grant/Revoke](#grant-revoke) | [rôles, jetons de permission](/fr/blockchain/permissions.md) | comptes ou rôles |
| [Transfer](#transfer) | domaines, définitions d’actifs, actifs numériques, NFT | comptes |
| [Séquestre natif et verrous d’actifs](#native-escrow-and-asset-locks) | séquestres d’actifs numériques, verrous d’actifs, séquestres conditionnels | acheteurs, destinations ou répartitions en cas de litige |
| [Instructions financières](#financial-instructions) | volets de règlement, obligations, accords de pension livrée, contrôles des transferts d’actifs | comptes |
| [Règlement privé atomique](#atomic-private-settlement) | pools confidentiels propres à une route, rotations de politique, lots finalisés et marqueurs d’annulation | |
| [ExecuteTrigger](#executetrigger) | déclencheurs | |
| [Log/Custom/Upgrade](#other-instructions) | journaux, charges utiles propres à l’exécuteur, mises à niveau de l’exécuteur | |

On peut aussi considérer les ISI selon l’objet du registre qu’elles touchent :

| Cible | Instructions |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Compte | enregistrer/désenregistrer des comptes, recevoir des actifs, mettre à jour les métadonnées du compte, accorder/révoquer des permissions et des rôles |
| Domaine | assurer la configuration du domaine, désenregistrer des domaines, transférer la propriété d’un domaine, mettre à jour les métadonnées du domaine |
| Définition d’actif | enregistrer/désenregistrer des définitions, transférer la propriété, mettre à jour les métadonnées |
| Actif | émettre/détruire une quantité numérique, transférer une quantité numérique |
| Séquestre | ouvrir, accepter, marquer le paiement comme envoyé, libérer, annuler, contester, trancher, attester, prélever ou faire expirer des enregistrements de garde native |
| NFT | enregistrer/désenregistrer des NFT, transférer la propriété, mettre à jour les métadonnées |
| RWA | enregistrer des lots, transférer une quantité, retenir/libérer, geler/dégeler, racheter, fusionner, mettre à jour les métadonnées et les contrôles |
| Déclencheur | enregistrer/désenregistrer, émettre/détruire des répétitions, exécuter le déclencheur, mettre à jour ses métadonnées |
| Monde | enregistrer/désenregistrer des pairs et des rôles, définir des paramètres, mettre à niveau l’exécuteur |

## Exemples avec la CLI {#cli-examples}

Les exemples de cette page utilisent le binaire `iroha` et la configuration client d’un [réseau local](/fr/get-started/launch-iroha.md) :

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Toute commande qui soumet une transaction exige `--fee-payer`. La valeur `authority` signifie que le compte signataire paie les frais. Remplacez les valeurs fictives ci-dessous par celles de votre réseau :

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Pour exécuter les exemples sur le réseau de test public Taira, utilisez une configuration client Taira et demandez d’abord des XOR de test. Voir [Obtenir des XOR de test sur Taira](/fr/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

## EnsureAlias {#ensurealias}

`EnsureAlias` crée les domaines et leurs baux Sora Name Service (SNS). Cette instruction déclarative lie exactement l’espace de données, le propriétaire, la durée du bail et la garde du devis, puis crée ou répare tout l’état requis de façon atomique. Utilisez le point de terminaison authentifié `POST /v1/aliases/setup/plan` ou les commandes équivalentes de la CLI :

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

L’intention et le plan ne contiennent aucun secret, mais l’étape d’application signe et soumet une transaction ordinaire avec le compte configuré. Un plan est lié à son réseau, à son autorité, à son ancrage dans l’état en cours et à son échéance ; ne le réutilisez jamais sur un autre réseau.

## (Dés)enregistrer {#un-register}

L’enregistrement et le désenregistrement sont les instructions qui servent à donner un ID à une nouvelle entité sur la blockchain.

Tout ce qui peut être enregistré est à la fois `Registrable` et `Identifiable`, mais tout ce qui est `Identifiable` n’est pas `Registrable`. La plupart des objets sont enregistrés directement, mais la représentation de certains dans la blockchain contient beaucoup plus de données. Pour des raisons de sécurité et de performance, nous utilisons des constructeurs pour ces structures de données (par exemple `NewAccount`), et l’enregistrement des pairs a sa propre instruction avec preuve de possession. En général, tout ce qui peut être enregistré peut aussi être désenregistré, mais cette règle n’est pas absolue.

Vous pouvez enregistrer des comptes, des définitions d’actifs, des NFT, des pairs, des rôles et des déclencheurs. La configuration des domaines utilise `EnsureAlias` ; la charge utile brute `Register::Domain` est réservée à la genèse et à l’amorçage. L’enregistrement des pairs utilise `RegisterPeerWithPop`, qui contient une preuve de possession de la clé du pair. Consultez nos [conventions de nommage](/fr/reference/naming.md) pour connaître les restrictions applicables aux noms des entités.

Les lots RWA sont créés avec l’instruction dédiée `RegisterRwa`. Il n’existe pas d’instruction `UnregisterRwa` ; utilisez `RedeemRwa` pour retirer la quantité représentée. L’exécuteur par défaut rejette les instructions RWA ; un réseau doit donc installer un exécuteur qui les admet. Voir [Actifs du monde réel](/fr/blockchain/rwas.md).

::: info

Tout compte enregistré peut enregistrer un autre compte. Iroha peut aussi créer un compte lorsque celui-ci reçoit un actif pour la première fois. La politique d’admission des comptes du réseau détermine si cette création a lieu, combien de comptes une transaction peut créer et quels frais s’appliquent. Voir [Comptes](/fr/blockchain/accounts.md).

:::

::: info

Pour ajouter un pair qui ne faisait pas partie de l’ensemble initial de pairs de confiance, enregistrez-le.

:::

Utilisez le guide propre à votre langage pour enregistrer des objets de la blockchain :

| Langage | Guide |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | Utilisez l’outil [Iroha CLI](/fr/get-started/operate-iroha-via-cli.md) pour configurer des domaines et enregistrer des comptes et des actifs. |
| Rust | Utilisez le [tutoriel Rust](/fr/guide/tutorials/rust.md). |
| Kotlin/Java | Utilisez le [tutoriel Kotlin/Java](/fr/guide/tutorials/kotlin-java.md). |
| Python | Utilisez le [tutoriel Python](/fr/guide/tutorials/python.md). |
| JavaScript/TypeScript | Utilisez le [tutoriel JavaScript/TypeScript](/fr/guide/tutorials/javascript.md). |

Planifiez et appliquez la configuration d’un domaine ordinaire, puis désenregistrez le domaine lorsqu’il n’est plus nécessaire :

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Enregistrez et désenregistrez des comptes. Pour désenregistrer `BOB`, le signataire doit détenir `CanUnregisterAccount` pour ce compte, permission que `BOB` peut accorder ; voir [Enregistrement et permissions](/fr/blockchain/accounts.md#registration-and-permissions) :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Enregistrez et désenregistrez des définitions d’actifs. Seul le propriétaire du domaine peut y enregistrer une définition :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

Enregistrez et désenregistrez des NFT. L’enregistrement d’un NFT lit son contenu JSON sur l’entrée standard :

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Enregistrez et désenregistrez des rôles :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Enregistrez et désenregistrez des déclencheurs. L’enregistrement d’un déclencheur exige soit du bytecode IVM compilé, soit une liste d’instructions sérialisée. Cet exemple construit une instruction `Log` avec la CLI et la transmet par un pipe à l’enregistrement du déclencheur. Le déclencheur s’exécute toutes les heures, 24 fois :

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Enregistrez et désenregistrez des pairs. Le signataire doit détenir `CanManagePeers`, que seule la genèse peut accorder ; un réseau local généré ne la contient pas. Générez la clé BLS et la PoP avec `kagami` si vous ne les avez pas encore :

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Émettre/détruire {#mint-burn}

L’émission et la destruction peuvent porter sur des actifs numériques et sur des déclencheurs dont le nombre de répétitions est limité. La définition d’actif fixe combien de fois son actif peut être émis : sans limite, une seule fois, un nombre fixe de fois ou jamais.

Le propriétaire de la définition d’actif peut émettre vers n’importe quel compte, tout comme un compte qui détient une [permission d’émission](/fr/reference/permissions.md). Le compte qui détient le solde, le propriétaire de la définition ou un compte doté d’une permission de destruction peut détruire l’actif. Les quantités d’actifs ne sont jamais négatives ; vous ne pouvez donc pas détenir `$-1.0` d’un actif, ni détruire une quantité négative pour obtenir une émission.

Utilisez le guide propre à votre langage pour émettre des actifs sur la blockchain :

- [CLI](/fr/get-started/operate-iroha-via-cli.md)
- [Rust](/fr/guide/tutorials/rust.md)
- [Kotlin/Java](/fr/guide/tutorials/kotlin-java.md)
- [Python](/fr/guide/tutorials/python.md)
- [JavaScript/TypeScript](/fr/guide/tutorials/javascript.md)

Voici des exemples de destruction d’actifs :

- [CLI](/fr/get-started/operate-iroha-via-cli.md)
- [Rust](/fr/guide/tutorials/rust.md)

Émettez et détruisez des actifs numériques :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Émettez et détruisez des répétitions de déclencheur :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Transférer {#transfer}

Les transferts déplacent la propriété ou la valeur d’un compte à un autre. Les variantes génériques de transfert couvrent les domaines, les définitions d’actifs, les actifs numériques et les NFT. Le déplacement de quantités RWA utilise les instructions dédiées `TransferRwa` et `ForceTransferRwa`, décrites dans [Actifs du monde réel](/fr/blockchain/rwas.md).

Un compte peut transférer ses propres soldes. Pour déplacer un solde détenu par un autre compte, il a besoin d’une [permission de transfert](/fr/reference/permissions.md). Consultez un exemple de transfert d’actifs avec la [CLI](/fr/get-started/operate-iroha-via-cli.md) ou en [Rust](/fr/guide/tutorials/rust.md).

Transférez des actifs numériques :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Transférez la propriété de domaines, de définitions d’actifs et de NFT :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Séquestre natif et verrous d’actifs {#native-escrow-and-asset-locks}

Les instructions de séquestre natif verrouillent des actifs numériques sous la garde du protocole, gérée par le registre. Elles servent aux règlements de type place de marché, aux verrous d’actifs génériques et aux paiements conditionnels.

Le séquestre de place de marché utilise `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` et `ResolveEscrowDispute`. Les verrous d’actifs génériques utilisent `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` et `ExpireAssetLock`. Le séquestre conditionnel utilise `OpenConditionalEscrow`, `AttestEscrowCondition` et `ExpireConditionalEscrow`.

La CLI n’a pas de commandes typées pour ces ISI. Utilisez les constructeurs typés du SDK ou des charges utiles d’instructions sérialisées, et consultez [Séquestre natif d’actifs](/fr/blockchain/escrow.md) pour le cycle de vie, les permissions, les requêtes, les événements et des exemples en Rust.

## Instructions financières {#financial-instructions}

Iroha propose des instructions natives pour les opérations financières courantes :

- `DvpIsi`, `PvpIsi` et `SettleAtomic` échangent plusieurs soldes en une seule étape : soit tous les volets sont exécutés, soit aucun ne l’est.
- `RepoIsi` et les instructions associées ouvrent, vérifient et clôturent des pensions livrées.
- `RegisterBond` et les instructions associées émettent une obligation, puis paient ses coupons et son remboursement.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` et `SetAssetHoldingLimit` permettent à l’émetteur d’un actif de suspendre les transferts d’un compte, de plafonner ses sorties par jour, par semaine ou par mois, ou de plafonner son solde.

Voir [Instruments financiers](/fr/blockchain/financial-instruments.md) pour le cycle de vie et l’autorisation de chacun.

## Règlement privé atomique {#atomic-private-settlement}

La famille d’instructions de règlement privé atomique, soumise à la gouvernance, est distincte de l’AMX natif transparent. `ActivatePrivateSettlementPoolV1` établit un pool confidentiel propre à une route, à partir d’une projection de gouvernance expurgée et d’engagements d’origine canoniques. `RegisterAtomicPrivateSettlementPrepareV1` verrouille l’état utilisé par un lot préparé, avant que les comités ne votent sa finalisation. `FinalizeAtomicPrivateSettlementV1` applique de façon atomique un lot complet certifié par les comités, tandis que `AbortAtomicPrivateSettlementV1` publie uniquement le marqueur terminal public autorisé par le sponsor.

`RotatePrivateSettlementPoolPolicyV1` est réservée à la gouvernance de la confidentialité. Elle exige l’empreinte de gouvernance exacte en vigueur, préserve la route, le pool, l’engagement de liaison des actifs, la frontière d’état, les ensembles de protection contre le rejeu et les reçus finalisés, augmente la révision publique de un et utilise une époque de clé d’auditeur plus récente. La rotation prend effet à la hauteur où elle est incluse et ne peut pas partager cette hauteur avec un reçu de la même route ou du même pool. La lignée des révisions publiques garantit que les reçus finalisés avant la rotation restent valides après un redémarrage, et le rejeu exact d’un tel reçu est rejeté sans modifier l’état. Une rotation est refusée tant qu’un lot préparé est enregistré sur le pool. Les opérateurs doivent conserver les anciennes clés de déchiffrement des capsules stockées, ou bien soumettre à la gouvernance et tester la réencapsulation des capsules avant de détruire ces clés.

Ce parcours ne fait rien tant que la gouvernance n’a pas activé un pool de règlement dans chaque espace de données, et il n’est pas qualifié pour la production. Voir [Exécuter un règlement privé atomique entre espaces de données](/fr/get-started/atomic-private-settlement) pour les exigences de configuration, d’autorité, d’audit, de récupération et de publication.

## Accorder/révoquer {#grant-revoke}

Les instructions d’octroi et de révocation servent à gérer les [permissions et rôles](permissions.md) des comptes.

`Grant` accorde à un compte soit une permission unique, soit un groupe de permissions (un « rôle »). L’octroi reste en vigueur jusqu’à ce qu’une instruction `Revoke` le retire, ou jusqu’à ce que l’objet désigné par la permission soit désenregistré. Accordez les permissions avec prudence.

Accordez et révoquez un rôle sur un compte :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Accordez et révoquez des jetons de permission. Les commandes de permission lisent un objet de permission sur l’entrée standard :

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Accordez et révoquez des permissions sur un rôle :

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Ces instructions mettent à jour les [métadonnées](/fr/blockchain/metadata.md) d’un objet. Utilisez `SetKeyValue` pour insérer ou remplacer une entrée de métadonnées et `RemoveKeyValue` pour en supprimer une.

Les commandes de métadonnées `set` lisent la valeur JSON sur l’entrée standard :

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

Le même modèle s’applique aux comptes, aux définitions d’actifs, aux NFT, aux RWA et aux déclencheurs :

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` modifie les paramètres valables pour toute la chaîne qu’exposent le modèle de données et l’exécuteur actifs.

Définissez un paramètre en passant un unique objet JSON de paramètre sur l’entrée standard. L’objet désigne le groupe de paramètres et un paramètre de ce groupe. Cet exemple limite un bloc à 512 transactions :

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Cette instruction sert à exécuter des [déclencheurs](./triggers.md).

Seul un déclencheur à la demande, doté d’un filtre `ExecuteTrigger`, peut être exécuté de cette façon. Vous pouvez passer un objet JSON comme arguments :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Autres instructions {#other-instructions}

Iroha expose aussi des instructions de plus bas niveau pour l’intégration avec l’environnement d’exécution et l’exécuteur :

- `Log` : écrire une entrée de journal pendant l’exécution
- `CustomInstruction` : transporter des charges utiles JSON propres à l’exécuteur. L’exécuteur par défaut n’accepte que ses propres charges utiles de multisignature.
- `Upgrade` : installer un [exécuteur](/fr/blockchain/permissions.md#runtime-validators) compilé en bytecode IVM. Le compte doit détenir `CanUpgradeExecutor`.

Soumettez une instruction `Log` avec l’utilitaire ping :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Soumettez une instruction personnalisée destinée à un exécuteur que vous avez installé, sous forme de `InstructionBox` sérialisée. La structure de la charge utile dépend de l’exécuteur ; générez donc l’instruction avec le SDK ou les outils d’exécuteur correspondants :

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Mettez à niveau l’exécuteur à partir d’un fichier de bytecode IVM compilé :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
