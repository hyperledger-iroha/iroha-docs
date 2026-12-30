---
translation_locale: fr
translation_source: /blockchain/assets.md
translation_source_hash: c8ace70cc5807e4aa1136323dd6d07c4e4183bede0016bc664005779167c589f
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Actifs {#assets}

Un actif Iroha est un solde numérique détenu par un compte. Chaque solde concret pointe vers un `AssetDefinition`, et la définition décrit comment cet actif peut être nommé, émis, affiché et réparti.

## Définition de l'actif {#asset-definition}

Un `AssetDefinition` contient :

- `id` : l'adresse de définition d'actif canonique
- `name` : un nom d'affichage lisible par un humain
- `description` : description lisible par l'humain facultative
- `alias` : alias optionnel sous la forme `<name>#<domain>.<dataspace>` ou `<name>#<dataspace>`
- `spec` : précision numérique et contraintes pour les soldes
- `mintable` : la politique d'émission d'actifs
- `logo` : facultatif `SoraFS` URI
- `metadata` : métadonnées clé-valeur arbitraires
- `balance_scope_policy` : si les soldes sont globaux ou limités à l'espace de données
- `owning_domain` : le domaine propriétaire d'une définition détenue par un domaine ; absent pour les définitions enregistrées directement dans un espace de données
- `owned_by` : le compte qui a enregistré ou possède la définition
- `total_quantity` : quantité totale émise
- `confidential_policy` : politique pour les opérations sur les actifs protégés

Les identifiants de définition d'actif sont des adresses opaques canoniques. Lorsqu'une définition est construite à partir d'un domaine et d'un nom, Iroha peut conserver cette projection domaine/nom pour UX et les requêtes, mais la forme textuelle canonique est l'adresse générée.

## Solde des actifs {#asset-balance}

Un `Asset` contient :

- `id` : un `AssetId`, qui combine la définition de l'actif, le compte du détenteur et l'éventuel périmètre du solde de l'actif
- `value` : un solde `Quantity`

Le compte détenteur est canonique et sans domaine. La définition d’actif peut être projetée sous un domaine qualifié par un espace de données, par exemple `payments.universal`.

Le compte qui enregistre la définition de l’actif en est le premier propriétaire. Dans le bloc de genèse, attribuez cette définition à la trésorerie et le domaine à un dépositaire. Après la genèse, la trésorerie garde le droit d’émettre. Transférer le domaine ne confère aucun droit d’émission et ne déplace pas les soldes des clients.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Politique d'émission d'actifs {#mintability}

Les définitions d'actifs prennent en charge ces modes de politique d'émission d'actifs :

|Mode|Sens|
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` |Offre élastique. L'actif peut être émis et détruit de manière répétée.|
| `Once`       |Jeton à offre fixe. Il peut être émis une seule fois puis brûlé.|
| `Not`        |Jeton à offre fixe qui peut être brûlé mais pas réémis.|
| `Limited(n)` |La politique permet l'émission de nouvelles unités d'actifs dans un nombre limité d'opérations supplémentaires.|

Utilisez `Infinitely` pour les actifs élastiques normaux et `Once` ou `Limited(n)` pour les actifs à offre fixe ou à offre limitée. N'utilisez pas `Not` comme politique initiale à moins que l'offre de l'actif ne soit déjà établie.

## Portée du solde des actifs {#balance-scope}

Le `balance_scope_policy` contrôle la façon dont les soldes sont répartis :

- `Global` : une partition de solde par compte et définition d'actif
- `DataspaceRestricted` : les soldes sont répartis par contexte d'espace de données

Les soldes restreints par espace de données sont utiles lorsque la même définition d'actif est utilisée dans plusieurs espaces de données SORA Nexus, mais que les soldes doivent rester isolés.

## Essayez-le sur Taira {#try-it-on-taira}

Ces appels en lecture seule montrent les définitions des actifs réels sur le testnet public Taira :

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Trouvez la définition actuelle de l'actif de frais Taira XOR :

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Recherchez des définitions qui contiennent des métadonnées :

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

Les actifs peuvent être enregistrés, émis, brûlés et transférés avec les opérations d'instruction Iroha :

- [`Register` et `Unregister`](/fr/blockchain/instructions.md#un-register)
- [`Mint` et `Burn`](/fr/blockchain/instructions.md#mint-burn)
- [`Transfer`](/fr/blockchain/instructions.md#transfer)
- [`SetKeyValue` et `RemoveKeyValue`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Voir aussi :

- [Guide de la CLI](/fr/get-started/operate-iroha-via-cli.md)
- [Rust tutoriel](/fr/guide/tutorials/rust.md)
- [Python tutoriel](/fr/guide/tutorials/python.md)
- [JavaScript/TypeScript tutoriel](/fr/guide/tutorials/javascript.md)
- [Modèle de données](/fr/blockchain/data-model.md)
- [NFTs](/fr/blockchain/nfts.md)
