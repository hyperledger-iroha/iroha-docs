---
translation_locale: fr
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Comptes et alias {#accounts-and-aliases}

## Résultat {#outcome}

Utilisez en toute sécurité les ID de compte I105 canoniques sans domaine et les alias lisibles liés séparément, comme `treasury@payments.universal`. Vous examinerez des comptes Taira, dériverez votre propre ID canonique et résoudrez des alias. Sur un réseau local, vous enregistrerez aussi un second compte et donnerez un alias au vôtre.

## Prérequis {#prerequisites}

- `curl`, `jq`, Python 3.11 ou ultérieur et la CLI `iroha` actuelle.
- Un `taira.client.toml` obtenu avec [Se connecter à Taira](./connect-to-taira.md) si vous examinez votre propre compte.
- Un compte provisionné par le faucet de Taira ou par le parcours d’intégration du réseau soumis à la gouvernance, condition pour qu’une lecture propre à un compte réussisse.
- Pour les étapes d’écriture, le réseau local de [Lancer Iroha](/fr/get-started/launch-iroha.md) et les binaires `kagami` et `musubi`.

## Étapes {#steps}

### 1. Examiner les comptes canoniques sur Taira {#_1-inspect-canonical-accounts-on-taira}

La liste publique des comptes renvoie toujours des ID I105 canoniques. Les alias sont facultatifs. Demandez-les avec `select` :

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

Un ID obtenu dans `.id` est valide pour les champs de compte stricts. N’y ajoutez pas de domaine. Un alias est une clé de recherche destinée aux utilisateurs, et non une autre identité canonique.

### 2. Dériver et normaliser votre ID I105 Taira {#_2-derive-and-normalize-your-taira-i105-id}

Ne lisez que la clé publique dans la configuration locale. La même clé publique est encodée différemment selon le profil de réseau public ; sélectionnez donc `taira` explicitement.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

La valeur normalisée doit être identique à `TAIRA_ACCOUNT_ID`. L’ID est un engagement sur la clé publique : il identifie le compte sans révéler la clé.

### 3. Lire le compte et ses actifs {#_3-read-the-account-and-its-assets}

Une fois le compte provisionné, interrogez-le directement et listez une page bornée d’actifs. Encodez la valeur I105 pour URL avant de l’utiliser dans un chemin.

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

`next_cursor` vaut `null` sur la dernière page. Sinon, renvoyez-le dans `cursor`.

### 4. Rechercher les alias liés au compte {#_4-look-up-aliases-bound-to-the-account}

Le résolveur inverse accepte un identifiant de compte canonique exact. Les lignes d'un espace de données public peuvent être lues sans en-têtes de signature de requête ; les espaces de données restreints nécessitent une requête signée autorisée.

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` est valide : un compte n’a pas besoin d’alias. Lorsqu’une liaison existe, résolvez son alias exact pleinement qualifié et comparez l’ID de compte renvoyé :

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. Enregistrer un compte sur un réseau local {#_5-register-an-account-on-a-local-network}

Kagami peut créer des configurations de client avec de nouvelles clés. Cette commande en crée une pour `alice` dans `./localnet/clients/alice.toml`. Le répertoire de sortie doit être nouveau ou vide ; utilisez donc un autre `--out-dir` lorsque vous créez d’autres configurations par la suite :

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` est le préfixe d’adresse d’un réseau local généré. Enregistrer un ID dont la clé privée a été perdue crée un compte inutilisable ; conservez donc `alice.toml` avec vos autres clés locales.

### 6. Lier un alias sur un réseau local {#_6-bind-an-alias-on-a-local-network}

Un alias est un nom pris à bail, comme un domaine. Obtenez d’abord un domaine pour l’accueillir :

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Décrivez ensuite l’alias `treasury@docs.universal` pour le compte client. La garde du devis plafonne le loyer et désigne la politique de prix que vous acceptez :

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` est l’ID de la politique de prix des alias de compte. Planifiez la modification, examinez le loyer indiqué dans le devis et appliquez le plan dans la minute :

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

L’`account_id` résolu est la valeur de `OWNER`.

::: warning Limite des permissions

Le faucet de Taira peut provisionner le compte de son demandeur, mais cela n’accorde pas le droit général d’enregistrer des comptes ou de gérer des alias. L’enregistrement d’un autre compte peut exiger `CanRegisterAccount`. Un alias nécessite aussi un bail actif et un droit sur son domaine ou son espace de données.

:::

## Vérifier {#verify}

Prouvez que la clé publique de la configuration, l’encodage I105 et la liaison de l’alias aboutissent tous au même ID de compte canonique :

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

Stockez les ID de compte canoniques. Utilisez les ID canoniques pour les signatures, les permissions et les instructions de transaction. Résolvez les alias à la frontière de l’application. Conservez l’ID de compte canonique utilisé pour l’opération.

## Dépannage {#troubleshooting}

- Une erreur d’analyse ou de préfixe signifie généralement qu’une adresse a été encodée pour un autre profil de réseau. Normalisez avec `--profile taira` et rejetez les valeurs qui ne correspondent pas.
- Un `404` pour un compte signifie que ce compte n’existe pas encore. Terminez la réclamation auprès du faucet avant d’envoyer une écriture.
- `total: 0` renvoyé par le résolveur inverse signifie qu’aucun alias visible n’est lié ; ce n’est pas un échec de la recherche du compte.
- `401` ou `403` provenant d'un chemin d'alias indique un espace de données restreint ou une permission de résolution exacte insuffisante. Ne pas utiliser une recherche de préfixe large comme solution de repli.
- Une valeur lisible `name@domain.dataspace` n’est pas acceptée partout où un ID I105 canonique est requis. Résolvez-la d’abord.
- Si l’enregistrement d’un compte réussit en local mais que Taira le rejette, la différence tient à l’autorisation. Obtenez `CanRegisterAccount` ; ne modifiez pas l’ID de compte pour contourner la validation.

## Sources et documentation connexe {#source-and-related-docs}

- [Implémentation des adresses de compte canoniques au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- [Tests de fumée des points de terminaison de comptes Torii](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) et [tests des routes d'alias](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs) au commit épinglé
- [Comptes](/fr/blockchain/accounts.md)
- [Alias du modèle de données](/fr/blockchain/data-model.md#aliases)
- [Conventions de nommage](/fr/reference/naming.md)
- [Jetons de permission](/fr/reference/permissions.md)
