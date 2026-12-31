---
translation_locale: fr
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Métadonnées {#metadata}

## Résultat {#outcome}

Lisez des métadonnées sur Taira, définissez et vérifiez une valeur de métadonnées de compte avec une transaction dont le paiement des frais est explicite, puis supprimez cette valeur. Les métadonnées sont une petite table associative de valeurs JSON stockée sur un compte, un domaine, une définition d’actif, un NFT ou un déclencheur.

## Prérequis {#prerequisites}

- `curl`, `jq`, Python 3.11 ou ultérieur et la CLI `iroha` actuelle.
- Un `taira.client.toml` approvisionné, obtenu avec [Se connecter à Taira](./connect-to-taira.md).
- L’autorité sur les métadonnées du compte cible. L’exemple cible l’autorité configurée elle-même ; un autre compte exige une permission exacte.

## Étapes {#steps}

### 1. Lire les métadonnées sans signataire {#_1-read-metadata-without-a-signer}

Les métadonnées sont une table associative vérifiée, de `Name` vers JSON. Une table vide et une sortie filtrée vide sont des résultats valides.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Utilisez les métadonnées pour de petits champs descriptifs ou d’indexation. Placez les charges utiles volumineuses hors du registre et stockez à la place une empreinte, une URI ou une référence SoraFS.

### 2. Dériver le compte cible {#_2-derive-the-target-account}

Ne lisez que la clé publique dans la configuration Taira et convertissez-la dans la forme I105 canonique sans domaine.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Définir une valeur JSON {#_3-set-one-json-value}

Le JSON lu sur l’entrée standard devient la valeur `cookbook_profile` du compte. Il doit s’agir de [JSON canonique](/fr/blockchain/metadata.md#json-input-for-the-cli) : clés triées, pas d’espaces et pas de saut de ligne à la fin. L’option globale `--metadata <PATH>` est différente : elle joint une table associative à la transaction elle-même, et non au compte.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

Le CLI établit le devis exact des frais, dans l'actif de frais de Taira, avant de signer, puis soumet la transaction et attend la finalité appliquée avant de rendre la main.

::: warning Limite des permissions

L’exécuteur du réseau décide qui peut modifier chaque objet. La mise à jour d’un autre compte exige normalement `CanModifyAccountMetadata` ; les domaines, les définitions d’actif, les NFT et les déclencheurs ont leurs propres permissions de métadonnées, spécifiques à la cible. Pour répéter l’opération en local, exécutez les mêmes commandes avec `./localnet/client.toml` et l’ID I105 canonique de ce compte.

:::

### 4. Supprimer la clé {#_4-remove-the-key}

Lisez d’abord la valeur inscrite au registre, puis soumettez une transaction de suppression distincte.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Pour les applications Python, les constructeurs typés correspondants sont `Instruction.set_account_key_value` et `Instruction.remove_account_key_value` ; soumettez-les avec la fonction utilitaire d’attente du [tutoriel Python](/fr/guide/tutorials/python.md#shared-setup).

## Vérifier {#verify}

Après la transaction de définition, `meta get` doit renvoyer l’objet avec `version: 1`. Après la suppression, une recherche directe ne doit plus renvoyer de valeur :

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

La lecture distincte du compte permet de distinguer une clé de métadonnées absente d’une défaillance du réseau ou du compte. Le code de production doit aussi vérifier la valeur JSON entière après l’avoir définie.

## Dépannage {#troubleshooting}

- L’entrée standard doit contenir une seule valeur JSON valide. Les chaînes ont besoin de guillemets JSON ; les objets et les tableaux doivent être bien formés.
- Les clés de métadonnées sont des valeurs `Name` et sont sensibles à la casse après l’analyse. Gardez un vocabulaire de clés stable au lieu de créer des clés versionnées à chaque changement de schéma.
- `--metadata` désigne les métadonnées de transaction ; cette option ne définit pas les métadonnées d’un objet du registre. Pour ces dernières, utilisez la sous-commande `meta set` de l’entité.
- Une ancienne valeur juste après une écriture peut signifier que la lecture a atteint un nœud en retard d’un bloc. Réessayez la requête avant de soumettre à nouveau.
- Un rejet lié aux permissions indique l’objet cible et la limite de l’autorité. Répétez l’opération en local ou demandez le jeton exact ; ne déplacez pas de données privées d’application dans un champ de métadonnées public pour éviter le contrôle d’accès.
- Ne stockez jamais de clés privées, d’identifiants personnels bruts, de jetons d’accès ou de gros documents dans les métadonnées.

## Sources et documentation connexe {#source-and-related-docs}

- [Tests d’intégration des requêtes de métadonnées au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Constructeurs de transactions du SDK Python au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Métadonnées](/fr/blockchain/metadata.md)
- [Choix de stockage : métadonnées et registre](/fr/guide/configure/metadata-and-store-assets.md)
- [Référence des instructions](/fr/reference/instructions.md)
- [Jetons de permission](/fr/reference/permissions.md)
