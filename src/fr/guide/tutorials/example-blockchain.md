---
translation_locale: fr
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Réseau d’exemple : un club et ses membres {#example-network-a-members-club}

Ce tutoriel crée une petite application complète sur un réseau local. Un club a des membres qui paient des cotisations, une trésorerie que deux personnes contrôlent, et sa propre règle sur les personnes qui peuvent devenir membres.

Vous utiliserez ensemble ces éléments d’Iroha :

| Besoin du club | Élément d’Iroha |
| --- | --- |
| Quelqu’un met le club en place | [Un compte d’administrateur](#_1-start-the-network) |
| Personne ne peut dépenser l’argent seul | [Une trésorerie multisignature](#_3-create-the-treasury) |
| Les membres paient chaque mois sans rappel | [Un contrat avec un déclencheur temporel](#_4-collect-the-dues) |
| Les membres font des échanges entre eux sans devoir se faire confiance | [Un échange atomique](#_5-exchange-two-assets) |
| Le club a sa propre règle d’accès | [Une permission de contrat](#_6-add-your-own-access-rule) |

Cette vidéo montre les étapes 1 à 5 en deux minutes et demie. Elle n’a pas de son et son texte est en anglais :

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Il vous faut les binaires `iroha`, `iroha3d`, `kagami` et `musubi`, ainsi que `jq`. Voir [Installer Iroha](/fr/get-started/install-iroha.md). Exécutez toutes les commandes dans un seul terminal et dans un seul nouveau répertoire.

## 1. Démarrer le réseau {#_1-start-the-network}

Kagami crée quatre validateurs et un compte déjà approvisionné. Ce compte est l’administrateur du club :

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Si un ordinateur lent a besoin de plus de temps, utilisez `kagami localnet up --timeout 600`.

::: tip Où se trouvent les clés

Le registre ne contient jamais de clé privée. Chaque clé reste dans le fichier ou sur l’appareil de son propriétaire, et le réseau ne voit que des signatures. Ne placez ni clé, ni mot de passe, ni document personnel dans les [métadonnées](/fr/blockchain/metadata.md) : chaque nœud les stocke, et vous ne pouvez pas les retirer de l’historique. Voir [Stocker des clés cryptographiques](/fr/guide/security/storing-cryptographic-keys.md).

:::

## 2. Créer les personnes {#_2-create-the-people}

Créez un fichier client pour chaque personne. Le transfert leur fournit des fonds pour les frais et enregistre leurs comptes :

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice et Bob sont membres. Carol et Dan s’occupent de la trésorerie.

## 3. Créer la trésorerie {#_3-create-the-treasury}

La trésorerie est un [compte multisignature](/fr/cookbook/multisig.md). Elle n’a pas de clé privée. L’argent n’en sort que lorsque les deux dépositaires sont d’accord :

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

Un rôle est une autre façon de partager le travail. Chaque détenteur d’un rôle peut agir **seul**. Utilisez un rôle pour les tâches quotidiennes, et un compte multisignature pour les actions qui exigent plusieurs personnes.

## 4. Percevoir les cotisations {#_4-collect-the-dues}

Ce contrat tient la liste des membres. Un déclencheur temporel appelle `collect` toutes les minutes, afin que vous puissiez le voir fonctionner. Un vrai club utiliserait 30 jours :

<<< @/public/examples/contracts/dues.ko{kotodama}

Un déclencheur temporel ne s’exécute que dans un bloc, et un réseau inactif ne produit pas de blocs. Avec `native_progress_attempts`, les validateurs produisent un bloc lorsqu’un prélèvement arrive à échéance. Voir [Calendriers sur un réseau inactif](/fr/blockchain/triggers.md#schedules-on-an-idle-network).

Dans Iroha 3, un compte n’a pas de domaine ; la notion de « tous les comptes d’un domaine » n’existe donc pas. Le contrat tient plutôt sa propre liste. C’est aussi plus sûr : une personne ne devient membre qu’avec sa propre signature.

Enregistrez le contrat sous le nom `dues.ko`. [Musubi](/fr/guide/tutorials/musubi.md) le compile, le déploie et lui envoie des appels. Le nom d’un contrat appartient à un domaine ; l’administrateur en prend donc d’abord un à bail. Les deux fonctions vous évitent de la saisie par la suite :

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

Chaque appel réserve d’abord les frais correspondant à toute sa limite de gaz, soit environ 75 XOR ici. Il ne paie ensuite que le gaz qu’il a utilisé, soit moins de 1 XOR.

Déployez le contrat et définissez son état initial :

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` crée aussi un test pour son propre exemple. Remplacez ce test avant d’exécuter `musubi test`.

Le contrat agit avec son propre compte. Il a besoin de deux droits, et chacun est accordé par la personne à qui appartient l’objet concerné :

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

Ici, toutes les personnes partagent un même terminal. Dans un vrai club, chaque membre a sa propre copie du paquet et uniquement son propre fichier client.

Attendez plus d’une minute, puis lisez le résultat :

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` affiche deux membres et le nombre de prélèvements, y compris ceux qui ont eu lieu avant l’arrivée du premier membre. Avec deux membres, la trésorerie augmente de 10 XOR à chaque fois. Un membre qui veut arrêter de payer appelle `leave` et révoque la permission.

::: warning Une permission sans limite

`CanTransferAsset` n’a pas de montant maximal. Les membres font confiance au code du contrat, et son propriétaire peut remplacer ce code. Confiez la propriété d’un tel contrat à un compte multisignature, et publiez le code source.

:::

## 5. Échanger deux actifs {#_5-exchange-two-assets}

Alice et Bob veulent faire un échange sans qu’une troisième personne détienne les deux actifs. Dans ce contrat, `accept` effectue les deux transferts en une seule transaction. Si l’un d’eux échoue, aucun n’a lieu :

<<< @/public/examples/contracts/exchange.ko{kotodama}

L’administrateur crée d’abord un deuxième actif, les points du club, et en donne 10 à Alice :

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Enregistrez le contrat sous le nom `exchange.ko` et déployez-le. Il n’a pas de fonction `hajimari` ; vous pouvez donc l’utiliser immédiatement. Alice vend 3 points pour 6 XOR. Chaque partie n’autorise le contrat à déplacer que l’actif qu’elle cède :

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

Bob a maintenant 3 points, et Alice en a 7 :

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Pour voir la protection, faites en sorte qu’Alice propose plus de points qu’elle n’en a. Le réseau rejette l’appel `accept` de Bob. Il garde ses 6 XOR et ne paie que les frais. Pour les échanges entre institutions, utilisez les [instructions de règlement](/fr/blockchain/payments.md#settle-trades). Elles ne nécessitent aucun contrat.

## 6. Ajouter votre propre règle d’accès {#_6-add-your-own-access-rule}

Le club veut sa propre règle : seuls les membres peuvent entrer. Vous n’avez pas besoin de modifier le réseau pour cela. Un contrat avec sa propre permission suffit :

<<< @/public/examples/contracts/club.ko{kotodama}

[Laisser un contrat gérer l’accès](/fr/blockchain/executor.md#let-a-contract-manage-access) explique comment le contrat accorde `Member`. En revanche, une règle pour **toutes** les transactions du réseau nécessite un nouvel exécuteur. [Remplacer l’exécuteur](/fr/blockchain/executor.md#replace-the-executor) présente la commande, les risques et l’examen à effectuer.

## Métadonnées ou clés {#metadata-or-keys}

Le club stocke trois types de données à trois endroits :

| Données | Emplacement | Raison |
| --- | --- | --- |
| Clés privées | L’appareil ou le fichier de chaque personne | Quiconque possède la clé contrôle le compte |
| La liste des membres, les offres ouvertes | L’état d’un contrat | Les règles du contrat doivent protéger chaque modification |
| Un nom d’affichage, un lien vers les règles du club | [Métadonnées](/fr/blockchain/metadata.md) d’un compte ou d’un domaine | Elles décrivent un objet, et toute personne disposant d’un accès en lecture peut les voir |

## Arrêter le réseau {#stop-the-network}

```bash
kagami localnet down
```

Le registre reste sur le disque. `kagami localnet up` reprend là où vous vous êtes arrêté, et `kagami localnet reset local` met ce registre définitivement hors service.

## Pages connexes {#related-pages}

- [Multisignature pondérée](/fr/cookbook/multisig.md)
- [Compiler et déployer un contrat intelligent](/fr/cookbook/smart-contracts.md)
- [Déclencheurs](/fr/blockchain/triggers.md)
- [Permissions et rôles](/fr/cookbook/permissions-and-roles.md)
