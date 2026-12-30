---
translation_locale: fr
translation_source: /blockchain/trigger-examples.md
translation_source_hash: 6f9f1486ea263d24b9f8a6e8b7cc60ac4cc2809de153aa1f6cc6e9dd7d33cc71
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Exemple de déclencheur d’événement {#event-trigger-example}

Cet exemple planifie pas à pas un déclencheur de données. Un déclencheur de données exécute une action lorsqu’un objet du registre change. Les ID de compte de l’exemple ne contiennent pas de domaine.

Supposons qu’un réseau contienne :

- un compte canonique contrôlé par la clé d’Alice
- un compte canonique contrôlé par la clé de Mad Hatter
- une définition d’actif projetée sous le nom `tea` dans `wonderland.universal`
- un solde de cet actif détenu par chaque compte

L’objectif est d’enregistrer un déclencheur qui observe le solde de thé d’Alice et transfère du thé depuis le compte de Mad Hatter lorsque l’événement de données correspondant est émis.

## 1. Préparer les comptes et les actifs {#_1-prepare-accounts-and-assets}

Enregistrez d’abord les comptes participants et la définition d’actif. Un ID de compte provient du contrôleur du compte, par exemple de sa clé. Les domaines utilisent la forme `domain.dataspace` :

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

La définition d’actif a tout de même une adresse opaque canonique. Stockez cette adresse ou interrogez-la après l’enregistrement, et utilisez-la dans l’action du déclencheur.

## 2. Choisir l’autorité du déclencheur {#_2-choose-the-trigger-authority}

L’autorité du déclencheur est le compte au nom duquel le déclencheur s’exécute. Pour un déclencheur de données, l’autorité détermine aussi ce que le déclencheur peut observer. Elle doit posséder l’objet exact que le filtre désigne.

Pour observer le solde de thé d’Alice, l’autorité peut être :

- le compte d’Alice, car il détient le solde
- le compte propriétaire de la définition `tea`

Aucun autre compte, par exemple un compte technique dédié, ne peut observer ce solde. L’exception est une autorité à laquelle le Parlement a accordé `CanRegisterGlobalDataTrigger`. Voir [Portée des déclencheurs de données](/fr/blockchain/triggers.md#data-trigger-scope-and-capacity).

Cet exemple utilise le propriétaire de la définition `tea`. Ce compte ne détient pas le thé de Mad Hatter ; il a donc besoin d’une permission pour le transférer. Mad Hatter accorde à l’autorité `CanTransferAsset` pour ce solde exact.

## 3. Définir l’exécutable {#_3-define-the-executable}

L’exécutable est la suite d’instructions que le déclencheur soumet lorsque le filtre d’événements correspond. Dans cet exemple, il contient un seul transfert :

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

Utilisez les constructeurs typés du SDK pour la charge utile finale de la transaction. Analysez ou interrogez les ID canoniques avant de construire l’exécutable.

## 4. Définir le filtre d’événements {#_4-define-the-event-filter}

Utilisez un filtre d’événements de données qui restreint les événements à l’objet qui vous intéresse :

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

Ne faites correspondre que l’événement dont vous avez besoin, par exemple l’ajout ou le retrait d’actifs. Ce transfert modifie lui-même le solde d’Alice. Si le filtre correspond aussi à cette modification, le déclencheur s’exécute encore et encore jusqu’à atteindre la limite de profondeur, et toute la transaction échoue. Ici, ne faites correspondre que les retraits d’actifs, afin que le transfert qui ajoute du thé ne corresponde pas.

Un filtre qui correspond à tous les événements de données exige `CanRegisterGlobalDataTrigger`.

## 5. Enregistrer le déclencheur {#_5-register-the-trigger}

Enregistrez le déclencheur avec :

- un `TriggerId` stable
- la suite d’instructions exécutable
- `Repeats::Indefinitely` ou `Repeats::Exactly(n)`
- l’autorité du déclencheur
- le filtre d’événements
- des métadonnées facultatives

L’enregistrement du déclencheur est lui-même une transaction normale. L’autorité du déclencheur peut la signer. Un autre compte doit détenir `CanRegisterTrigger` pour cette autorité.

## Ordre d’exécution {#execution-order}

Un déclencheur de données s’exécute à l’intérieur de la transaction qui a provoqué l’événement :

1. Les instructions de la transaction s’exécutent et émettent des événements de données.
2. Chaque événement est comparé aux déclencheurs de données enregistrés.
3. Un déclencheur correspondant s’exécute immédiatement. Ses instructions peuvent émettre d’autres événements, qui peuvent activer d’autres déclencheurs. Par défaut, cette chaîne peut avoir une profondeur de trois déclencheurs.
4. La transaction et tous les déclencheurs réussissent ou échouent ensemble. Si Mad Hatter n’a plus de thé, le déclencheur échoue, et la transaction qui a modifié le solde d’Alice échoue aussi.

Si un déclencheur utilise `Repeats::Exactly(n)`, Iroha le supprime après la dernière exécution. Émettez d’autres répétitions avant cela, ou enregistrez de nouveau le déclencheur.
