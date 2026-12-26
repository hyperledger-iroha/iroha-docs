---
translation_locale: fr
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Interfaces de fonctions étrangères (FFI) {#foreign-function-interfaces-ffi}

Les SDK Swift, Kotlin, Java et .NET appellent le code Rust d’Iroha au moyen d’une seule bibliothèque native, `connect_norito_bridge`. Cette page explique ce que fait la bibliothèque, comment chaque SDK la charge et comment l’appeler depuis votre propre code compatible avec le C.

La plupart des applications n’appellent jamais directement la bibliothèque. Utilisez un [SDK](/fr/guide/tutorials/index.md) lorsqu’il en existe un pour votre langage.

## Pourquoi la FFI {#why-ffi}

Une interface de fonctions étrangères (FFI) permet au code écrit dans un langage d’appeler du code écrit dans un autre. Iroha l’utilise afin que tous les SDK exécutent la même mise en œuvre en Rust des opérations pour lesquelles une petite différence poserait un problème de sécurité :

- vérifier les adresses de compte, les noms de domaine et d’autres noms
- encoder des instructions et signer des transactions
- créer et vérifier des preuves à divulgation nulle de connaissance pour les transferts privés et les appels Kaigi privés
- exécuter le portefeuille hors ligne Kagemusha

Un SDK qui ne peut pas charger la bibliothèque signale une erreur pour ces opérations. Il ne se replie pas sur une autre mise en œuvre.

## Comment chaque SDK charge le code natif {#how-each-sdk-loads-native-code}

| SDK | Bibliothèque native | Mode de chargement |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | `NoritoBridge.xcframework` statique, lié par Swift Package Manager |
| Kotlin et Java | `connect_norito_bridge` | JNI. Les paquets Android la contiennent ; les tests JVM sur la machine hôte lisent le répertoire indiqué par `IROHA_NATIVE_LIBRARY_PATH` |
| C# / .NET | `connect_norito_bridge` | P/Invoke. Le paquet NuGet contient des builds pour `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` et `win-x64` |
| JavaScript / TypeScript | `iroha_js_host` | Addon Node.js compilé avec `npm run build:native` ; les points d’entrée pour navigateur ne l’utilisent pas |
| Python | `iroha_native._crypto` | Module d’extension Python dans le wheel distinct `iroha-native` |
| Rust | Aucune | Les applications utilisent directement les crates Rust |

Les bibliothèques JavaScript et Python sont des crates Rust distincts. Le reste de cette page porte sur `connect_norito_bridge`.

## Compiler le pont {#build-the-bridge}

Compilez-le à partir de la même révision des sources que le SDK et le nœud :

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

La compilation produit une bibliothèque dynamique, une bibliothèque statique et une bibliothèque Rust. Les déclarations C se trouvent dans [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h). Pour les plateformes Apple, utilisez [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh), qui empaquette la bibliothèque pour Swift Package Manager.

## Vérifier d’abord la version {#check-the-version-first}

La bibliothèque et son en-tête partagent une même version d’ABI (interface binaire d’application). Comparez-les avant tout autre appel, et arrêtez-vous si elles diffèrent :

```c
#include <stdio.h>
#include "connect_norito_bridge.h"

int main(void) {
    if (connect_norito_bridge_abi_version() != CONNECT_NORITO_BRIDGE_ABI_VERSION) {
        fprintf(stderr, "bridge and header do not match\n");
        return 1;
    }
    return 0;
}
```

Dans cette révision, la version est `34`. Ce numéro ne prouve pas à lui seul qu’une fonction est présente ; un programme qui charge la bibliothèque à l’exécution doit donc aussi rechercher chaque fonction dont il a besoin.

## Règles d’appel {#calling-rules}

Les fonctions C suivent toutes le même modèle :

- **Valeur de retour.** `0` signifie la réussite. Un nombre négatif est un code d’erreur. L’en-tête nomme les codes et décrit toute fonction qui se comporte autrement.
- **Entrée.** Passez un pointeur et une longueur. Les chaînes sont en UTF-8 et n’ont pas besoin d’un octet nul final.
- **Sortie.** Passez l’adresse d’un pointeur et l’adresse d’une longueur. En cas de réussite, la bibliothèque alloue un tampon et renseigne les deux.
- **Propriété.** Un tampon renvoyé vous appartient, et vous devez le libérer avec `connect_norito_free`. N’utilisez pas la fonction C `free`.
- **Données privées.** Libérez les tampons des fonctions `iroha_privacy_*` avec `iroha_privacy_free_buffer`, qui efface aussi la mémoire.

::: warning

La bibliothèque ne peut pas vérifier qu’un pointeur est valide. Une longueur erronée, un tampon utilisé après sa libération ou une sortie qui chevauche une entrée entraîne un comportement indéfini.

:::

## Exemple {#example}

Cette fonction vérifie une adresse de compte pour un seul réseau et lit son ID de compte de 50 octets :

```c
#include <stdint.h>
#include <string.h>
#include "connect_norito_bridge.h"

int read_account_id(const char *address, uint16_t network, uint8_t account_id[50]) {
    uint8_t *canonical = NULL, *error = NULL;
    unsigned long canonical_len = 0, error_len = 0;
    uint16_t prefix = 0;

    int32_t status = connect_norito_account_address_parse(
        address, strlen(address), network, 1,
        &canonical, &canonical_len, &prefix, &error, &error_len);

    int ok = status == 0 && canonical_len == 50;
    if (ok) {
        memcpy(account_id, canonical, 50);
    }
    connect_norito_free(canonical);
    connect_norito_free(error);
    return ok ? 0 : -1;
}
```

Le quatrième argument indique que `network` est le discriminant de chaîne attendu. Si l’adresse est incorrecte, la fonction renvoie `-200`, et `error` contient une description JSON. Voir [Adresses de compte I105](./i105.md) pour le format.

## Fonctions courantes {#common-functions}

| Tâche | Fonction |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Lire ou écrire une adresse de compte | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Vérifier une clé publique avant d’en dériver un compte | `connect_norito_account_public_key_admit_v1` |
| Vérifier un nom `domain.dataspace` | `connect_norito_domain_id_validate_v1` |
| Vérifier un nom | `connect_norito_name_validate_v1` |
| Signer une charge utile de transaction encodée | `connect_norito_sign_transaction_payload_v1` |
| Afficher une transaction signée au format JSON | `connect_norito_decode_signed_transaction_json_v1` |
| Convertir une instruction entre les deux dispositions Norito | `connect_norito_transcode_instruction_v1` |

Les fonctions qui dépendent de la [disposition Norito](./norito.md) la reçoivent en argument : `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) ou `CONNECT_NORITO_LAYOUT_DENSE` (`1`). La bibliothèque ne déduit jamais la disposition à partir des octets.

L’en-tête déclare aussi des fonctions pour les frais des paiements de détail, les vérifications de transactions finalisées, les règlements privés, Kaigi, les bulletins de vote du Parlement, SoraFS et le portefeuille Kagemusha. Le [README du pont](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) décrit leurs règles de sécurité.
