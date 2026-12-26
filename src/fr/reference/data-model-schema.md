---
translation_locale: fr
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Schéma du modèle de données {#data-model-schema}

Le schéma du modèle de données énumère tous les types qu’Iroha utilise dans les transactions, les requêtes, les événements et l’état stocké. Utilisez-le pour générer des types pour un client ou pour comparer deux builds.

## Obtenir le schéma complet {#get-the-full-schema}

Kagami écrit le schéma de son propre build au format JSON :

```bash
kagami advanced schema > iroha-data-model-schema.json
```

Compilez `kagami` à partir de la même révision des sources que le nœud visé par votre intégration, et conservez le fichier à côté du build qu’il décrit. Le dépôt contient aussi le fichier de cette révision : [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json).

Le fichier est un seul objet JSON. Chaque clé est un nom de type, et chaque valeur décrit comment le type est construit à partir d’autres types. Par exemple, trouvez les noms qui contiennent `Transfer`, puis affichez une définition :

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Ajoutez `--genesis-out <FILE>` pour écrire aussi le schéma du manifeste de genèse.

## Vérifier un nœud en cours d’exécution {#check-a-running-node}

Torii sert un résumé à `GET /v1/schema`. Il contient le nombre de types de chaque sorte et les 64 premiers noms de type par ordre alphabétique. Il ne contient pas les définitions des types.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Des nombres différents montrent que deux nœuds exécutent des modèles de données différents. Des nombres égaux ne prouvent pas que les modèles sont identiques ; pour vous en assurer, utilisez la même révision des sources.

La route fait partie du build `iroha3d` par défaut. Un build sans la fonctionnalité Cargo `schema-endpoint` renvoie `404`.

## Références connexes {#related-references}

Le schéma décrit des types, et non des routes HTTP. Pour les requêtes et les réponses, utilisez la [console de l’API Torii](./torii-api-console.md). Pour la forme binaire de ces types, voir [Norito](./norito.md).
