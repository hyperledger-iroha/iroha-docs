---
translation_locale: fr
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Domaines {#domains}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Les domaines sont des espaces de noms enregistrés dans le `World`. Un domaine est qualifié par son espace de données parent ; l’identifiant canonique est donc :

```text
domain.dataspace
```

Par exemple, `payments.universal` nomme le domaine `payments` à l'intérieur de l'espace de données `universal`.

Dans un même espace de données, deux banques peuvent posséder des domaines distincts, tout comme leurs agences. Un programme de fidélité commun peut confier son domaine à un seul compte. Résolvez chaque alias séparément. Des noms locaux identiques ne prouvent pas qu’il s’agit du même compte.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## Structure {#structure}

Un `Domain` enregistré contient :

- `id` : le `DomainId` qualifié par l'espace de données
- `logo` : une URI `SoraFS` facultative pour le logo du domaine
- `metadata` : des métadonnées clé-valeur arbitraires
- `owned_by` : le compte propriétaire du domaine, normalement celui qui l’a enregistré

La charge utile d’amorçage qui sert à matérialiser un domaine est `NewDomain`. Elle contient l’`id`, le `logo` facultatif et les `metadata` initiales. L’environnement d’exécution renseigne `owned_by` à partir de l’autorité. Les clients ordinaires ne soumettent pas directement cette charge utile.

## Enregistrement {#registration}

La création ordinaire d’un domaine utilise le parcours déclaratif de configuration des alias. Celui-ci regroupe le bail SNS, les capacités du propriétaire, la garde du devis et l’enregistrement du domaine dans une seule transaction `EnsureAlias` atomique. `Register::Domain` ne fonctionne que dans le bloc de genèse, et la commande `ledger domain` n’a pas de sous-commande `register`.

Créez une intention `AliasSetupPlanRequestV1` sans secret avec un SDK ou un service d’intégration, puis faites-la planifier par la CLI par rapport à l’état en cours et soumettez ce plan exact :

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

L’intention indique `payments.universal`, son espace de données numérique, le propriétaire I105 canonique, la durée d’acquisition du bail et la garde actuelle du devis (politique et paiement). Le point de terminaison du planificateur est `POST /v1/aliases/setup/plan` ; le plan renvoyé est lié à un réseau, à une autorité, à un état et à une échéance. La suppression d’un domaine utilise toujours [`Unregister`](/fr/blockchain/instructions.md#un-register).

Le propriétaire du domaine peut supprimer le domaine, le transférer à un autre compte et y enregistrer des définitions d’actifs et des NFT. Les autres comptes ont besoin d’un [jeton de permission](/fr/reference/permissions.md), comme `CanUnregisterDomain`. Les métadonnées du domaine peuvent être modifiées avec [`SetKeyValue` et `RemoveKeyValue`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue) par le propriétaire ou par un compte qui détient `CanModifyDomainMetadata`.

## Essayer sur Taira {#try-it-on-taira}

Listez les domaines actuellement visibles sur le réseau de test public Taira :

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Associez les voies du catalogue public aux alias d’espaces de données :

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Utilisez la première commande lorsqu’une application doit vérifier l’existence d’un domaine. Utilisez le catalogue des voies pour inspecter celles qui sont associées à un espace de données, notamment la visibilité publique ou restreinte de chaque voie et son état de synchronisation par rapport à la voie principale.

La configuration d’un domaine est une écriture payante. Avant de l’essayer sur Taira, approvisionnez le signataire par le faucet comme décrit dans [Obtenir des XOR de test sur Taira](/fr/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) :

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Construisez l’intention avec un nom de domaine unique lors d’exécutions répétées sur le réseau de test, et utilisez la politique et la garde du devis pour l’actif des frais en vigueur sur Taira. Ne réutilisez pas un plan produit pour un réseau local ou pour Minamoto.

## Relations avec les autres entités {#relationship-to-other-entities}

Les domaines regroupent des objets du registre et fournissent un espace de noms aux données propres à un domaine. Une définition d’actif peut appartenir à un domaine, les identifiants de NFT et de RWA contiennent un domaine, et les requêtes peuvent lister les domaines ou trouver les objets rattachés à un domaine. Les identifiants de compte ne contiennent pas de domaine, mais les comptes peuvent posséder des domaines et détenir des actifs dont les définitions se trouvent dans des domaines.

Voir aussi :

- [Monde](/fr/blockchain/world.md)
- [Actifs](/fr/blockchain/assets.md)
- [Métadonnées](/fr/blockchain/metadata.md)
- [Règles de nommage](/fr/reference/naming.md)
