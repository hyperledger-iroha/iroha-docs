---
translation_locale: fr
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Actifs {#assets}

Un actif Iroha est un solde numérique détenu par un compte. Chaque solde concret renvoie à une `AssetDefinition`, et cette définition décrit comment l’actif peut être nommé, émis, affiché et partitionné.

## Définition d’actif {#asset-definition}

Une `AssetDefinition` contient :

- `id` : l’adresse canonique de la définition d’actif
- `name` : un nom d’affichage lisible
- `description` : une description lisible facultative
- `alias` : un alias facultatif de la forme `<name>#<domain>.<dataspace>` ou `<name>#<dataspace>`
- `spec` : la précision numérique et les contraintes des soldes
- `mintable` : la politique d’émission
- `logo` : une URI `SoraFS` facultative
- `metadata` : des métadonnées clé-valeur arbitraires
- `balance_scope_policy` : si les soldes sont globaux ou limités à l'espace de données
- `owning_domain` : le domaine auquel la définition appartient, le cas échéant
- `owned_by` : le compte qui a enregistré la définition ou qui en est propriétaire
- `total_quantity` : la quantité totale émise
- `confidential_policy` : la politique des opérations sur actifs protégés

Les ID de définition d’actif sont des adresses opaques canoniques. Lorsqu’une définition est construite à partir d’un domaine et d’un nom, Iroha peut conserver cette projection domaine/nom pour l’UX et les requêtes, mais la forme textuelle canonique est l’adresse générée.

## Solde d’actif {#asset-balance}

Un `Asset` contient :

- `id` : un `AssetId`, qui combine la définition d’actif, le compte détenteur et une portée de solde facultative
- `value` : un solde `Quantity`, qui ne peut pas être négatif

Le compte détenteur est canonique et sans domaine. La définition d’actif peut être projetée sous un domaine qualifié par un espace de données, par exemple `payments.universal`.

Le compte qui enregistre la définition de l’actif en est le premier propriétaire. Dans le bloc de genèse, attribuez cette définition à la trésorerie et le domaine à un dépositaire. Après la genèse, la trésorerie garde le droit d’émettre. Transférer le domaine ne confère aucun droit d’émission et ne déplace pas les soldes des clients.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Règle d’émission {#mintability}

Les définitions d’actifs prennent en charge ces règles d’émission :

| Mode | Signification |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Offre élastique. L’actif peut être émis et détruit à plusieurs reprises. |
| `Once` | Jeton à offre fixe. Il peut être émis une seule fois, puis détruit. |
| `Not` | Jeton à offre fixe qui peut être détruit, mais plus émis. |
| `Limited(n)` | La politique autorise l’émission de nouvelles unités de l’actif au cours d’un nombre limité d’opérations supplémentaires. |

Utilisez `Infinitely` pour les actifs élastiques ordinaires, et `Once` ou `Limited(n)` pour les actifs à offre fixe ou bornée. N’utilisez pas `Not` comme politique initiale, sauf si l’offre de l’actif est déjà établie.

## Portée du solde {#balance-scope}

`balance_scope_policy` détermine comment les soldes sont répartis en compartiments :

- `Global` : un seul compartiment de solde par compte et définition d’actif
- `DataspaceRestricted` : les soldes sont répartis par contexte d'espace de données

Les soldes restreints par espace de données sont utiles lorsque la même définition d'actif est utilisée dans plusieurs espaces de données SORA Nexus, mais que les soldes doivent rester isolés.

## Essayer sur Taira {#try-it-on-taira}

Ces appels en lecture seule montrent de véritables définitions d’actifs du réseau de test public Taira :

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Trouvez la définition actuelle de l’actif des frais XOR sur Taira :

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Recherchez les définitions qui portent des métadonnées :

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Les trois exemples sont des opérations de lecture. Pour émettre, détruire ou transférer des actifs sur Taira, utilisez un compte alimenté par le faucet et la procédure protégée décrite dans [Développer sur SORA Nexus avec Taira et Minamoto](/fr/get-started/sora-nexus-dataspaces.md).

Pour un exemple d’actif Taira soumis à des frais, alimentez d’abord le compte signataire avec la procédure de faucet préparée dans [Obtenir des XOR de test sur Taira](/fr/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira). Passez ensuite `--fee-payer authority` aux commandes `ledger asset mint`, `ledger asset burn` et `ledger asset transfer` ; la CLI calcule les frais exacts, exprimés dans l’actif de frais de Taira, avant la signature :

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## Instructions {#instructions}

Les instructions spéciales Iroha permettent d’enregistrer, d’émettre, de détruire et de transférer des actifs :

- [`Register` et `Unregister`](/fr/blockchain/instructions.md#un-register)
- [`Mint` et `Burn`](/fr/blockchain/instructions.md#mint-burn)
- [`Transfer`](/fr/blockchain/instructions.md#transfer)
- [`SetKeyValue` et `RemoveKeyValue`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Les règles suivantes s’appliquent par défaut :

| Action | Qui peut l’effectuer | Jetons de permission pour les autres comptes |
| --- | --- | --- |
| Enregistrer une définition dans un domaine | Propriétaire du domaine | Aucun |
| Émettre | Propriétaire de la définition | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Détruire | Détenteur du solde ou propriétaire de la définition | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Transférer un solde | Détenteur du solde | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

Le propriétaire de la définition peut aussi restreindre des comptes : bloquer les transferts, plafonner le montant sortant sur une période ou plafonner un solde. Voir [Contrôles de transfert d’actifs](/fr/blockchain/financial-instruments.md#asset-transfer-controls).

Voir aussi :

- [Guide de la CLI](/fr/get-started/operate-iroha-via-cli.md)
- [Tutoriel Rust](/fr/guide/tutorials/rust.md)
- [Tutoriel Python](/fr/guide/tutorials/python.md)
- [Tutoriel JavaScript/TypeScript](/fr/guide/tutorials/javascript.md)
- [Modèle de données](/fr/blockchain/data-model.md)
- [NFT](/fr/blockchain/nfts.md)
- [Séquestre natif d’actifs](/fr/blockchain/escrow.md)
- [Instruments financiers](/fr/blockchain/financial-instruments.md)
