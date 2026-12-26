---
translation_locale: fr
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Conventions de nommage {#naming-conventions}

Les comptes, les domaines, les actifs et les autres objets suivent les mêmes règles de nommage. Cette page énumère les caractères qu’un nom peut contenir et montre comment les noms se combinent en alias et en identifiants.

## Règles applicables à un nom {#rules-for-a-name}

Un nom doit :

- contenir au moins 1 octet et au plus 255 octets d’UTF-8
- ne contenir ni caractère d’espacement, ni caractère de contrôle, ni caractère qui change la direction d’écriture
- ne contenir aucun des caractères réservés `@`, `#` et `$`
- utiliser déjà la forme Unicode composée, NFC. Iroha rejette `e` suivi d’un accent combinant et accepte le caractère unique `é`. Il ne convertit pas le texte à votre place.

Les noms sont sensibles à la casse.

Les étiquettes de domaine et d’espace de données obéissent à des règles plus strictes, car elles suivent celles des noms d’hôte Internet. Chaque étiquette compte de 1 à 63 caractères, est en minuscules et ne contient que des lettres ASCII, des chiffres et des traits d’union. Convertissez d’abord un nom international dans sa forme `xn--`.

## Séparateurs {#separators}

Les séparateurs réunissent des noms en un identifiant plus long :

| Séparateur | Utilisé pour | Forme | Exemple |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | Domaine dans un espace de données | `domain.dataspace` | `wonderland.universal` |
| `@` | Alias de compte | `name@dataspace` ou `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | Alias de définition d’actif | `name#dataspace` ou `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | Solde d’un actif dans un compte | `definition#account`, suivi de `#dataspace:<id>` pour un solde propre à un espace de données | Voir [Actifs](/fr/blockchain/assets.md) |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | Lot d’actifs du monde réel | `hash$domain.dataspace` | Voir [RWA](/fr/blockchain/rwas.md) |
| `::` | Alias de contrat | `name::dataspace` ou `name::domain.dataspace` | `router::dex.universal` |

Un alias est un libellé lisible qui désigne un objet. Le libellé peut passer à un autre objet, mais l’ID canonique ne peut pas changer :

- Un ID de compte est une [adresse I105](./i105.md), pas un nom.
- Un ID de définition d’actif est une chaîne Base58.

Stockez l’ID canonique lorsqu’un paiement ou une permission en dépend, et résolvez de nouveau l’alias chaque fois que vous en acceptez un d’une personne.

## Essayer sur Taira {#try-it-on-taira}

Résolvez un alias d’actif public vers son ID canonique de définition d’actif :

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

Comparez-le à la liste des définitions d’actif :

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

La première commande renvoie une erreur si aucun actif de Taira ne porte cet alias. Choisissez un alias dans la deuxième liste et réessayez.
