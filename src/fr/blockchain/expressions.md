---
translation_locale: fr
translation_source: /blockchain/expressions.md
translation_source_hash: 4d8b08b24d706210d724dfdf68b033f0cf1943a749eb7e1d8c760b7503c6a442
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Expressions, conditions et logique {#expressions-conditionals-logic}

Les [instructions spéciales Iroha](./instructions.md) contiennent des valeurs exactes, pas des expressions. Un `Transfer` désigne une source, une destination et un montant ; soit il réussit, soit il échoue. Lorsque vous avez besoin d’un calcul, d’une condition ou d’une décision qui dépend de l’état du registre, choisissez l’un des outils de cette page.

| Vous voulez | Utilisez |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Exécuter plusieurs étapes de sorte que toutes s’appliquent, ou aucune | Une transaction avec plusieurs instructions, ou un `Batch` |
| Calculer une valeur ou choisir une branche sur la chaîne | Un [contrat intelligent](./smart-contracts.md) écrit en Kotodama |
| Réagir lorsque quelque chose se produit | Un [déclencheur](./triggers.md) avec un [filtre d’événements](./filters.md) |
| Conserver un actif jusqu’à ce qu’une condition soit remplie | Le [séquestre natif d’actifs](./escrow.md) |
| N’autoriser une action qu’à certains comptes | Les [permissions et rôles](./permissions.md) |
| Décider à partir de données extérieures au registre | Un calcul dans votre application, puis l’envoi d’instructions avec les valeurs exactes |

## Conditions sans contrat {#conditions-without-a-contract}

Une instruction vérifie ses propres préconditions. Un `Mint` vers une définition d’actif qui n’existe pas échoue, tout comme un `Transfer` supérieur au solde. Une instruction qui échoue fait rejeter toute la transaction ; placez donc dans la même transaction les instructions qui dépendent les unes des autres.

Ne lisez pas l’état avec une [requête](./queries.md) en supposant qu’il restera identique. Une autre transaction peut le modifier avant l’exécution de la vôtre. Laissez l’instruction ou le contrat vérifier la condition au moment de l’exécution.

## Conditions dans un contrat {#conditions-in-a-contract}

Kotodama dispose d’opérateurs arithmétiques, logiques et de comparaison, de `if` et de boucles. Ce contrat renvoie 10 points pour chaque café et refuse de compter un nombre négatif :

```kotodama
seiyaku CoffeeClub {
    fn points(int coffees) -> int {
        if coffees < 0 {
            return 0;
        }
        return coffees * 10;
    }

    view fn quote(int coffees) authorize(anyone) -> int {
        return points(coffees: coffees);
    }
}
```

`quote` est un point d’entrée en lecture seule : tout le monde peut l’appeler, et il ne change rien. Chaque validateur exécute le même bytecode avec les mêmes entrées ; tous parviennent donc au même résultat. Voir [Contrats intelligents](./smart-contracts.md) pour savoir comment compiler, déployer et appeler un contrat.
