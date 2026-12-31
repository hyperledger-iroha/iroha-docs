---
translation_locale: fr
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Actifs fongibles {#fungible-assets}

## Résultat {#outcome}

Créez votre propre jeton. Examinez des définitions d’actif en service sur Taira, puis enregistrez, émettez, transférez et détruisez un actif sur un réseau local généré, et vérifiez les soldes. La recette utilise des ID de définition d’actif canoniques en Base58 sans préfixe, des alias qualifiés par un domaine, des ID de compte I105 sans domaine et un paiement explicite des frais.

## Prérequis {#prerequisites}

- `curl`, `jq`, Node.js 24 et les binaires actuels `iroha`, `kagami` et `musubi`.
- Un accès en lecture seule à Taira.
- Pour le parcours d’écriture, un réseau local généré avec [Lancer Iroha](/fr/get-started/launch-iroha.md), avec `./localnet/client.toml` et Torii sur `http://127.0.0.1:8080`.

## Étapes {#steps}

### 1. Examiner les définitions de Taira sans signataire {#_1-inspect-taira-definitions-without-a-signer}

Les définitions d'actifs comportent un identifiant Base58 opaque, un nom d'affichage, une politique d'émission d'actifs, une échelle numérique, un alias facultatif, un propriétaire, un domaine ou espace de données propriétaire facultatif, une politique de solde et une quantité totale. Le solde concret inclut également son compte titulaire et une portée d'espace de données facultative.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

Exécutez la version JavaScript avec `node taira-assets.mjs`. Les ID d’actif publics sont de simples valeurs Base58 ; une valeur lisible comme `cookbook_credit#docs.universal` est un alias qui se résout vers l’un de ces ID.

### 2. Préparer l’autorité locale et la destination {#_2-prepare-the-local-authority-and-destination}

Chaque définition d’actif appartient à un domaine dont son créateur est propriétaire. Obtenez un domaine pour le compte client local :

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Dérivez l’ID de compte du client à partir de sa clé publique, puis créez un second compte qui recevra l’actif. Aucune clé privée n’est affichée.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Si vous avez déjà exécuté une autre recette sur ce réseau, ignorez les commandes `musubi`, `kagami` et `account register`, et définissez seulement les variables.

### 3. Enregistrer une définition numérique {#_3-register-a-numeric-definition}

Un alias comme `cookbook_credit#docs.universal` permet d’utiliser un nom lisible au lieu de l’ID Base58. Le propriétaire d’un domaine peut s’accorder la permission de gérer les alias d’actif dans ce domaine :

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

La CLI n’accepte le `payload` que sous forme de [JSON canonique](/fr/blockchain/metadata.md#json-input-for-the-cli), sans espaces.

Enregistrez la définition. L’échelle `2` autorise deux chiffres après la virgule ; sans `--mint-once`, la politique par défaut `Infinitely` s’applique.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

Cet ID est un exemple pour un réseau privé. Une définition sur Taira a besoin de son propre ID et d’un domaine que votre compte y détient à bail. En Rust, `AssetDefinitionId::derive_from_components(domain, name)` dérive un ID valide de votre domaine et du nom de l’actif.

### 4. Émettre, transférer et détruire {#_4-mint-transfer-and-burn}

Toutes les commandes d’écriture désignent explicitement l’autorité comme payeur des frais. La CLI établit le devis de la transaction exacte avant la signature et attend par défaut.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

Après la destruction, le solde source doit être de `64.50`, le solde de destination de `25.50` et la quantité totale de `90.00`.

::: warning Limite des permissions

Sur Taira, utilisez `--fee-payer authority` pour chaque écriture ; le CLI établit le devis exact des frais, dans l'actif de frais de Taira, avant de signer. L'enregistrement nécessite de posséder le `--domain` de la définition, et un alias nécessite aussi `CanManageAssetDefinitionAlias`. L'émission nécessite de posséder la définition ou de détenir `CanMintAssetWithDefinition` ou `CanMintAssetToAccount` ; le transfert et la destruction nécessitent l'autorité sur le solde source. Un compte financé par le service de financement du testnet n'est pas automatiquement un émetteur.

:::

## Vérifier {#verify}

Lisez les deux soldes concrets, puis la définition. Ces requêtes sur l’état obtenu constituent le critère de réussite ; un reçu de soumission ne suffit pas à lui seul. La dernière commande liste tous les détenteurs :

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Les assertions d’une application doivent comparer les valeurs numériques comme des décimaux à virgule fixe, et non comme des valeurs binaires à virgule flottante, et vérifier l’ID de définition en plus du compte.

## Dépannage {#troubleshooting}

- Un ID qui contient `#` est un alias ou la forme littérale d’un solde concret, pas un ID canonique de définition d’actif. Utilisez la valeur Base58 seule avec `--definition`, ou passez un alias lié avec `--definition-alias`.
- Les erreurs `Scale` signifient qu’une quantité comporte plus de décimales que la définition ne l’autorise.
- Un rejet `Mintability` signifie que la règle `Once`, `Not` ou `Limited(n)` est épuisée ou interdit l’émission. Ne réécrivez pas l’historique ; utilisez la règle renvoyée par la requête sur la définition.
- Par défaut, un transfert vers un ID de compte qui n’est pas enregistré crée le compte. Un réseau peut désactiver ce comportement ; l’étape 2 enregistre donc d’abord la destination.
- `Can't register asset definition` signifie que le signataire n’est pas propriétaire du domaine indiqué dans `--domain`. Une erreur qui mentionne `CanManageAssetDefinitionAlias` signifie que l’octroi pour l’alias est absent.
- Un rejet lié aux frais survient avant l’exécution de l’instruction. Sélectionnez le payeur et vérifiez son solde XOR.
- Si la définition locale fixe existe déjà après une exécution antérieure, lancez un nouveau réseau local généré ou continuez avec l’état existant. Ne remplacez jamais l’ID Base58 par une chaîne aléatoire mal formée.

## Sources et documentation connexe {#source-and-related-docs}

- [Tests d’intégration du cycle de vie des actifs au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Exemples Rust de construction d’actifs au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Actifs](/fr/blockchain/assets.md)
- [Instructions](/fr/blockchain/instructions.md)
- [Jetons de permission](/fr/reference/permissions.md)
- [JavaScript et TypeScript](/fr/guide/tutorials/javascript.md)
