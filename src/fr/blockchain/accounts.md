---
translation_locale: fr
translation_source: /blockchain/accounts.md
translation_source_hash: 69b907f86a37311116f259ff4f3309fce4729a5e5d3e4bae8d2fac1c4ce7226c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Comptes {#accounts}

Un compte est une autorité qui peut signer des transactions et posséder un état du registre. `AccountId` est canonique et ne contient pas de domaine : il est dérivé du contrôleur du compte et encodé canoniquement sous forme [I105](/fr/reference/i105.md). Le contexte lisible, domaine et espace de données, relève de liaisons d’alias de compte distinctes.

## Structure {#structure}

Un `Account` enregistré contient :

- `id` : l’`AccountId` canonique
- `metadata` : des métadonnées de compte arbitraires
- `label` : un alias stable facultatif
- `uaid` : un Universal Account ID (ID de compte universel) facultatif, utilisé par les parcours Nexus
- `opaque_ids` : les identifiants opaques liés à l’UAID du compte

La charge utile de transaction qui sert à créer un compte est `NewAccount`. Elle contient les mêmes champs d’identité, de métadonnées, de libellé, d’UAID et d’ID opaque que le compte enregistré, ainsi qu’un `controller` facultatif.

`uaid` complète l’`AccountId` canonique ; il ne le remplace pas. Utilisez-le lorsque les services Nexus ont besoin d’une référence stable à un utilisateur ou à une organisation dans plusieurs espaces de données, d’une inscription qui protège la vie privée ou d’une recherche des capacités d’un service. L’environnement d’exécution tient un index où chaque UAID correspond à un seul compte, exige que les identifiants opaques soient rattachés par un UAID et rejette les identifiants opaques en double ou en collision. Voir [FHE et UAID](/fr/blockchain/sora-nexus-services.md#fhe-and-uaid) pour le parcours de la couche de services Nexus.

## Contrôleurs de compte {#account-controllers}

Le contrôleur définit comment le compte autorise ses actions. Il en existe deux types :

| Contrôleur | Mode de signature |
| --- | --- |
| Clé unique | Une seule paire de clés signe pour le compte. La configuration client par défaut utilise Ed25519. |
| Multisignature | Plusieurs clés signent. Chaque clé a un poids, et une transaction a besoin de signatures dont les poids atteignent un seuil. |

L’ID de compte est un engagement sur le contrôleur : une valeur de longueur fixe qui identifie la clé ou la politique sans la révéler. Le réseau enregistre la clé d’un compte à clé unique lorsque ce compte signe pour la première fois. Un compte multisignature doit déclarer sa politique au moment de son enregistrement. Voir [Comptes multisignatures](/fr/cookbook/multisig.md).

La configuration du client stocke l’autorité signataire séparément de la configuration du pair :

```toml
[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key = "802620..."
```

Consultez la [configuration du client](/fr/guide/configure/client-configuration.md) et la [génération des clés](/fr/guide/security/generating-cryptographic-keys.md) pour les formats de clé.

Un compte peut aussi changer la façon dont il est contrôlé :

- `AddSignatory`, `RemoveSignatory` et `SetAccountQuorum` modifient une politique multisignature. C’est le compte lui-même qui les signe.
- `SetAccountRecoveryPolicy` désigne des gardiens pour un compte qui a un alias. Si le propriétaire perd la clé, un nombre suffisant de gardiens peut en approuver une nouvelle. Le changement prend effet après un délai d’attente, pendant lequel le compte peut l’annuler.
- `SetAccountSigningKeyV1` ajoute une seconde clé qui signe les requêtes d’API, mais jamais les transactions. Un réseau doit d’abord activer cette fonctionnalité.

Voir la [référence des instructions](/fr/reference/instructions.md#accounts-and-aliases).

## Essayer sur Taira {#try-it-on-taira}

Listez quelques ID de compte canoniques du réseau de test public Taira :

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

Pour examiner les actifs d’un compte, copiez un ID de compte renvoyé par le premier appel et encodez-le pour URL avant de le placer dans le chemin. Cet extrait Python le fait pour le premier compte listé :

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

Ce sont des lectures publiques. La création ou la mise à jour d’un compte est une transaction signée et exige la configuration Taira financée par le faucet, décrite dans [Se connecter aux espaces de données SORA Nexus](/fr/get-started/sora-nexus-dataspaces.md).

## Enregistrement et permissions {#registration-and-permissions}

Les comptes sont enregistrés et désenregistrés avec les instructions génériques [`Register` et `Unregister`](/fr/blockchain/instructions.md#un-register). Par défaut, tout compte enregistré peut enregistrer un autre compte.

Seul le compte lui-même, ou un compte qui détient `CanUnregisterAccount` pour celui-ci, peut le désenregistrer. Un compte ne peut pas payer les frais de sa propre suppression, car celle-ci emporte aussi le solde qui paie les frais. Utilisez un sponsor des frais, ou accordez `CanUnregisterAccount` à un autre compte et laissez ce compte envoyer l’instruction.

Iroha peut aussi créer un compte lorsqu’il reçoit pour la première fois un actif ou un NFT. Le paramètre de chaîne `iroha:default_account_admission_policy` contrôle ce comportement :

| Paramètre | Signification | Valeur par défaut |
| --- | --- | --- |
| `mode` | `ImplicitReceive` crée les comptes dès leur premier actif reçu. `ExplicitOnly` exige un enregistrement. | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | Nombre maximal de comptes qu’une transaction peut créer ainsi | 16 |
| `max_implicit_creations_per_block` | Nombre maximal de comptes qu’un bloc peut créer ainsi | Aucune limite |
| `implicit_creation_fee` | Frais pour chaque compte créé ainsi | Aucun |
| `min_initial_amounts` | Montant minimal du premier actif reçu, pour chaque définition d’actif | Aucun |
| `default_role_on_create` | Rôle attribué au nouveau compte | Aucun |

Après son enregistrement, un compte peut :

- signer des transactions
- détenir des actifs et des NFT
- posséder des domaines, des définitions d’actifs, des déclencheurs et des contrats
- recevoir des rôles et des jetons de permission
- stocker des métadonnées
- participer aux parcours d’alias, de changement de clé, de récupération et d’identité Nexus lorsque ces fonctions sont activées

## Résoudre les problèmes d’identité {#troubleshooting-identity-issues}

Si une transaction est rejetée de façon inattendue, vérifiez que :

- la clé publique du client correspond à la clé privée utilisée pour signer
- le compte existe : il a été enregistré, ou il a reçu un actif
- l’autorité possède les permissions exigées par l’instruction
- les champs de compte stricts utilisent l’ID de compte I105 canonique, tandis que les noms lisibles sont résolus par une liaison d’alias de compte active

Voir aussi :

- [Permissions](/fr/blockchain/permissions.md)
- [Métadonnées](/fr/blockchain/metadata.md)
- [Configuration du client](/fr/guide/configure/client-configuration.md)
- [Espaces de données SORA Nexus](/fr/get-started/sora-nexus-dataspaces.md)
