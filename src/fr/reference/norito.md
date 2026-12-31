---
translation_locale: fr
translation_source: /reference/norito.md
translation_source_hash: 38f263305df28e815e6c35a8f6d34e3b1017de3626f7c86ded2a01d33a0ae1e9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Norito {#norito}

Norito est la couche de sérialisation canonique d’Iroha. C’est le format d’octets utilisé lorsque les pairs, les SDK, les outils CLI, Torii, Kura et les artefacts générés doivent s’accorder exactement sur la même charge utile.

Utilisez Norito lorsque les données interviennent dans le consensus, la signature, le hachage, la persistance ou l’interopérabilité entre SDK. Utilisez JSON lorsqu’un point de terminaison propose explicitement une projection lisible par une personne, pour les opérateurs, les tableaux de bord ou un débogage rapide.

Cette page explique comment une trame Norito est construite, comment les décodeurs la vérifient, et quels utilitaires et options les développeurs d’Iroha utilisent. Les développeurs d’applications peuvent normalement laisser un SDK produire et lire ces octets.

## Où Norito est utilisé {#where-norito-appears}

| Surface | Utilisation de Norito |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Transactions et requêtes | Les charges utiles des transactions et des requêtes signées, soumises par Torii, sont encodées en Norito. |
| Genèse | `kagami genesis sign` produit un bloc `.nrt` signé que les pairs chargent au démarrage. |
| Réponses typées de Torii | Les points de terminaison qui prennent en charge les réponses binaires typées utilisent `Accept: application/x-norito`. |
| SDK | Les clients Rust, Python, JavaScript, Kotlin/Java, Swift, Android et .NET utilisent des constructeurs ou des liaisons Norito plutôt que des octets assemblés à la main. |
| Stockage Kura | Les blocs, leurs enregistrements annexes et les journaux de récupération sont stockés sous forme de données Norito. |
| Manifestes | Les manifestes de SORA Nexus, de disponibilité des données, de SoraFS, de streaming et ceux destinés aux applications utilisent Norito lorsqu’ils doivent être signés ou hachés. |
| Streaming | Norito Streaming utilise des manifestes, des en-têtes de segment, des trames de contrôle et des données de test de conformité Norito. |

Norito n’est pas un langage de contrats intelligents. C’est l’enveloppe et le codec déterministes qui transportent les transactions, les appels de contrat, les manifestes et les charges utiles d’API typées.

## Modèle de charge utile {#payload-model}

Chaque charge utile Norito transmise ou stockée sur disque est mise en trame : un en-tête suivi des octets de la charge utile encodée. Les charges utiles sans en-tête, dites brutes, sont réservées au hachage interne, aux benchmarks et aux fonctions utilitaires d’API qui placent immédiatement le résultat derrière un en-tête avant le transport.

| Champ d’en-tête | Taille | Rôle |
| -------------- | -------: | ---------------------------------------------------------------------------- |
| Valeur magique | 4 octets | `NRT0` en ASCII, pour rejeter rapidement les données qui ne sont pas en Norito. |
| Majeure | 1 octet | Version majeure du format. Les charges utiles actuelles utilisent `0`. |
| Mineure | 1 octet | Disposition de la charge utile : `0x00` pour la disposition standard, `0x01` pour la disposition dense. |
| Hash du schéma | 16 octets | Identité de type que les décodeurs typés utilisent pour rejeter les charges utiles inattendues. |
| Compression | 1 octet | `0 = None`, `1 = Zstd`. Les valeurs inconnues sont rejetées. |
| Longueur de la charge utile | 8 octets | Longueur de la charge utile non compressée, en `u64` petit-boutiste. |
| CRC64 | 8 octets | Somme de contrôle CRC64-XZ de la charge utile non compressée, en petit-boutiste. |
| Indicateurs | 1 octet | Indicateurs de disposition de la disposition standard ; toujours `0x00` dans la disposition dense. |

<ByteLayout name="norito">

1. Les quatre premiers octets forment `NRT0`. Toute autre valeur n’est pas du Norito.
2. La version majeure est `0`.
3. La version mineure sélectionne la disposition de la charge utile : `00` pour la disposition standard.
4. Le hash du schéma désigne le type, de sorte qu’un décodeur ne lit jamais le mauvais.
5. L’octet de compression vaut `00` en l’absence de compression ou `01` pour Zstd.
6. La longueur de la charge utile compte les octets après décompression.
7. La somme de contrôle CRC64 détecte les octets endommagés de la charge utile.
8. Les indicateurs décrivent la disposition des préfixes de longueur.

</ByteLayout>

L’en-tête fait 40 octets. Les décodeurs valident la valeur magique, la version, le masque des indicateurs pris en charge, la longueur de la charge utile, la somme de contrôle et le hash du schéma avant de reconstruire la valeur typée. Une trame non compressée dans la disposition standard peut comporter des octets nuls entre l’en-tête et la charge utile, afin que celle-ci commence à l’alignement que son type exige. Les décodeurs vérifient le nombre exact de ces octets.

## Indicateurs de disposition {#layout-flags}

Norito stocke les choix de disposition dans le dernier octet de l’en-tête. Les fonctions utilitaires v1 par défaut émettent `COMPACT_LEN` (`0x02`) pour des préfixes de longueur compacts par valeur. Les préfixes de longueur explicites à largeur fixe restent lisibles lorsque l’appelant encode avec `flags = 0x00`.

| Indicateur | Hex | Effet |
| ------------- | -----: | -------------------------------------------------------------- |
| `COMPACT_LEN` | `0x02` | Utilise des varints canoniques non signés pour les préfixes de longueur de chaque valeur. |

Tous les autres bits sont réservés. Les encodeurs n’émettent jamais de bit réservé, et les décodeurs rejettent un en-tête qui en contient un.

Les indicateurs sont explicites. Les décodeurs ne déduisent pas la disposition de la forme de la charge utile ni d’heuristiques. Les combinaisons inconnues ou non valides sont rejetées, afin que tous les pairs interprètent une charge utile de la même manière.

### Disposition dense {#dense-layout}

La disposition dense est une deuxième disposition de charge utile, plus compacte. Une trame la sélectionne avec la version mineure `0x01` et les indicateurs `0x00`. Elle diffère de la disposition standard sur les points suivants :

- chaque préfixe de longueur et chaque nombre d’éléments de séquence, de map et d’ensemble est un varint dans sa forme la plus courte
- les tableaux d’octets de taille fixe et les séquences d’octets sont stockés comme octets bruts, sans longueur pour chaque octet
- l’étiquette d’une énumération est un varint au lieu d’un entier de 4 octets
- la trame n’a pas de remplissage d’alignement

Les encodeurs produisent la disposition standard, sauf si l’appelant demande la disposition dense, et une trame dans une disposition ne se décode jamais comme l’autre. L’utilitaire de stockage `to_storage_bytes` écrit des trames denses. Aucune définition du registre ne sélectionne la disposition dense ; les transactions, les requêtes et les blocs utilisent donc la disposition standard.

## Règles d’encodage {#encoding-rules}

Norito utilise des dispositions déterministes pour les formes de données courantes du modèle de données d’Iroha :

Les règles ci-dessous décrivent la disposition standard.

- Les chaînes ont la forme `[len][utf8-bytes]` ; `len` suit `COMPACT_LEN` lorsque cet indicateur est activé.
- Lorsque `COMPACT_LEN` est défini, la longueur de chaque valeur utilise un varint compact.
- Lorsque `COMPACT_LEN` est absent, la longueur de chaque valeur est un `u64` petit-boutiste de 8 octets.
- Les en-têtes de longueur des séquences sont des `u64` petit-boutistes fixes de 8 octets en v1.
- `Vec<u8>` est encodé sous la forme `[len_u64][raw-bytes]`, et non avec une longueur par octet.
- Les autres séquences stockent chaque élément sous la forme `[len][payload]`.
- Les structures stockent leurs champs dans l’ordre de déclaration, chacun sous la forme `[len][payload]`. La forme binaire ne contient ni noms de champs, ni nombre de champs, ni table de décalages.
- Une énumération est une étiquette `u32` petit-boutiste de 4 octets, suivie des champs de la variante.
- Les maps encodent le nombre d’entrées en `u64` fixe et utilisent un ordre de clés déterministe. Les entrées de `HashMap` sont triées par clé avant l’encodage ; `BTreeMap` utilise son ordre naturel.
- `BigInt` utilise la représentation minimale en complément à deux, en octets petit-boutistes, avec une longueur en octets `u32`. La valeur est un entier signé de 4 096 bits ; elle occupe donc au plus 512 octets.
- `Numeric` est encodé sous la forme `(mantissa, scale)`, où la mantisse stocke la valeur entière et l’échelle le nombre de décimales.

Ces règles comptent pour les signatures et les hashs. Deux SDK qui construisent la même transaction logique doivent produire les mêmes octets canoniques.

## Hashs de schéma {#schema-hashes}

Les charges utiles Norito typées portent dans l’en-tête un hash de schéma de 16 octets. Ce hash est le début d’une empreinte SHA-256 du nom de protocole déclaré pour le type, par exemple `iroha.numeric.QuantityValueV1`. Les types Rust déclarent ce nom avec `#[derive(NoritoSchema)]` et `#[norito_schema(name = "...")]` ; déplacer ou renommer un type Rust ne modifie donc pas ses trames.

Les décodeurs typés rejettent les schémas qui ne correspondent pas. Les clients ne risquent donc pas de décoder par erreur une trame Norito valide comme un autre type. C’est aussi l’échec habituel lorsque les données de test d’un SDK s’écartent du modèle de données du nœud.

## Compression et accélération {#compression-and-acceleration}

Norito prend en charge une compression explicite et une compression adaptative sans changer la charge utile logique :

| Fonctionnalité | Rôle |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `to_bytes` | Encoder un en-tête suivi d’une charge utile non compressée. |
| `to_compressed_bytes` | Encoder avec Zstd et inscrire l’étiquette de compression dans l’en-tête. |
| `to_bytes_auto` | Appliquer des heuristiques déterministes pour décider si la compression en vaut la peine. |
| Accélération CRC64 | Utiliser partout un CRC64-XZ portable, avec CLMUL sur x86_64 ou PMULL sur aarch64 lorsqu’ils sont disponibles. |
| `to_storage_bytes` | Encoder un enregistrement de stockage dans la disposition dense et conserver la plus petite des deux formes, brute ou Zstd. |
| CRC64 et compression sur GPU | Accélérer, avec des utilitaires facultatifs, les charges utiles volumineuses, puis se replier sur les chemins CPU. CRC64 prend en charge Metal et CUDA ; la compression prend en charge Metal. |

L’accélération matérielle ne change jamais le contenu décodé. Les accélérateurs CRC et JSON doivent donner un résultat identique au bit près à la sortie portable. Les octets d’une trame Zstd peuvent différer entre les encodeurs CPU et GPU, mais la charge utile décodée et les métadonnées de l’en-tête Norito restent déterministes pour la validation.

## Prise en charge de JSON {#json-support}

Norito comprend une pile JSON native pour les points de terminaison et les outils qui ont besoin de JSON sans quitter le système de types de Norito.

| Fonctionnalité JSON | Cas d’usage |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `norito::json::{to_json, from_json}` | Encodage et décodage JSON typés et déterministes. |
| Utilitaires de mise en forme et d’écriture | Sortie de la CLI, données de test et intégration en flux avec `std::io`. |
| Valeurs DOM | Manipulation par programme au moyen du modèle de valeurs JSON de Norito. |
| JSON typé rapide | Décodage et encodage fondés sur une bande structurelle, pour les types de réponse très sollicités. |
| Lecteur sans copie | Analyse des jetons qui emprunte les chaînes à l’entrée lorsque c’est possible. |
| Accélérateurs de l’étape 1 | Indexation structurelle facultative avec AVX2, NEON, Metal ou CUDA, et repli scalaire. |

Le code d’Iroha doit préférer les fonctions utilitaires `norito::json` pour les charges utiles d’API typées. Ajouter `serde_json` seul à des chemins de production risque de s’écarter du schéma et du traitement des champs attendus par les SDK et les extracteurs de Torii.

## Prise en charge de la dérivation {#derive-support}

Les types de données Rust utilisent généralement des macros derive plutôt qu’un codec écrit à la main. La couche derive peut générer des codecs binaires Norito, des schémas et des fonctions utilitaires JSON.

Les attributs de champ courants sont :

| Attribut | Effet |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `#[norito(rename = "other")]` | Utilise un nom stable dans le schéma et le JSON. La forme binaire ne stocke aucun nom de champ. |
| `#[norito(skip)]` | L’encodeur omet le champ. Le décodeur fournit sa valeur `Default`. |
| `#[norito(default)]` | Utilise `Default` lorsque le champ est absent du JSON. Le champ reste obligatoire dans la forme binaire. |
| `#[norito(skip_serializing_if = "...")]` | Omet le champ du JSON lorsque le prédicat est vérifié. |
| `#[norito(flatten)]` | Place les champs d’une structure imbriquée directement dans l’objet qui la contient. |
| `#[norito(with = "module")]` | Délègue l’encodage et le décodage JSON du champ à un module utilitaire. |

Les conteneurs acceptent aussi `rename_all`, `deny_unknown_fields`, `tag`, `content` et `validate`, qui désigne une fonction chargée de vérifier une valeur après le décodage binaire. L’ensemble est fermé : un attribut inconnu provoque une erreur de compilation.

Les macros derive exposent aussi des indications de longueur encodée et, si possible, des calculs de longueur exacte. Les encodeurs utilisent ces indications pour réserver des tampons et éviter des copies supplémentaires.

## Familles de fonctionnalités du crate {#crate-feature-families}

Lorsque vous compilez Iroha ou les liaisons d’un SDK depuis les sources, les fonctionnalités de Norito déterminent les fonctions utilitaires et les accélérateurs disponibles :

| Famille de fonctionnalités | Ce qu’elle active |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `node-codec` | Ensemble par défaut : compression, encodage en colonnes, lecteurs et écrivains JSON, accélération portable. |
| `base-codec` | Codec minimal, avec prise en charge de JSON. |
| `compression` | Prise en charge de Zstd pour les charges utiles encadrées par un en-tête. |
| `columnar` | Norito Column Blocks, codecs de lignes adaptatifs et vues empruntées pour les chemins qui parcourent beaucoup de données ; inclus dans l’ensemble de fonctionnalités par défaut `node-codec`. |
| `simd-accel` | Accélération CPU lorsqu’elle est disponible, avec repli déterministe. |
| `json` | Analyseur et écrivain JSON natifs, DOM, macros derive typées et chemins rapides. |
| `json-std-io` | Utilitaires de lecture et d’écriture construits sur la pile JSON. |
| `parallel-stage1-rayon` | Indexation structurelle du JSON sur plusieurs threads. |
| `metal-stage1`, `cuda-stage1` | Moteurs GPU facultatifs pour l’index structurel du JSON. |
| `metal-crc64`, `cuda-crc64` | Utilitaires CRC64 facultatifs sur GPU pour les charges utiles volumineuses. |
| `gpu-compression` | Accélération Zstd facultative avec Metal pour les charges utiles volumineuses. |
| `stage1-validate` | Validation de débogage qui compare les index structurels JSON accélérés à la sortie scalaire. |

Les fonctionnalités disponibles peuvent varier selon les SDK et les profils de version. Le format de transmission reste régi par l’en-tête et le schéma, et non par les options de compilation locales. Les macros derive, les longueurs compactes et les contrôles de panique autour des décodeurs faillibles sont toujours disponibles et n’exigent aucune fonctionnalité.

## Torii et Norito RPC {#torii-and-norito-rpc}

Torii expose du JSON pour de nombreuses routes d’opérateur, mais les routes binaires typées utilisent Norito. Le type de média des corps HTTP Norito typés actuels est `application/x-norito`.

Utilisez ces en-têtes lorsqu’un point de terminaison accepte ou renvoie du Norito typé :

```http
Content-Type: application/x-norito
Accept: application/x-norito
```

Lorsqu’un point de terminaison prend en charge les deux représentations, les clients peuvent envoyer une liste de préférences explicite :

```http
Accept: application/x-norito, application/json
```

Les échecs de décodage apparaissent sous forme d’erreurs Torii typées et sont comptés par la télémétrie. Les causes courantes sont une valeur magique non valide, une version non prise en charge, un indicateur de fonctionnalité non pris en charge, une somme de contrôle qui ne correspond pas, un texte UTF-8 mal formé, une étiquette d’énumération non valide et un schéma qui ne correspond pas.

Les réglages `torii.transport.norito_rpc` déterminent qui peut envoyer des corps de requête Norito. `stage = "ga"`, la valeur par défaut, admet tous les clients ; `"canary"` n’admet que les jetons de `allowed_clients` ; `"disabled"` refuse les corps Norito. Définissez `require_mtls` lorsqu’un proxy d’entrée doit présenter un certificat client. Les tableaux de bord des opérateurs doivent suivre la latence des requêtes, les échecs, les connexions actives, les octets de réponse et `torii_norito_decode_failures_total` séparément du trafic JSON.

## Norito Streaming {#norito-streaming}

Norito Streaming étend la même approche déterministe aux médias et au transport en temps réel. Ses éléments principaux sont :

| Fonctionnalité de streaming | Rôle |
| --- | --- |
| Manifestes | Déclarer les engagements des segments, les routes de confidentialité, les capacités, le profil de codec, la suite de chiffrement et les métadonnées des clés de contenu. |
| En-têtes de segment | Lier le numéro du segment, la durée, le nombre de fragments, la synchronisation, le mode d’entropie, le résumé audio et les racines de Merkle. |
| Engagements des fragments | Permettre aux spectateurs et aux relais de vérifier les fragments de la charge utile par rapport au manifeste avant de les servir ou de les décoder. |
| Trames de contrôle | Transporter les annonces de manifestes, les retours, les mises à jour de clés et la négociation des capacités. |
| Mises à jour de clés HPKE | Effectuer la rotation des secrets de transport avec la suite négociée et des compteurs strictement croissants. |
| Négociation des capacités | Calculer l’intersection des bits de fonctionnalité pris en charge, des limites de datagramme, de la cadence des retours et des exigences de confidentialité. |
| FEC et retours | Utiliser des rapports de réception et des décisions de parité déterministes pour les chemins en temps réel sujets aux pertes. |
| Vecteurs de conformité | Prouver, avec des données de test communes à plusieurs langages, que les SDK décodent les mêmes manifestes, segments et flux d’entropie. |

Les codecs et les profils d’entropie propres au streaming sont distincts du format principal des transactions et des requêtes Norito, mais leurs manifestes et leurs données de contrôle utilisent tout de même Norito, afin que les éléments de preuve relatifs au routage, à la facturation et aux audits puissent être reproduits.

## Conseils d’exploitation {#operational-guidance}

- Préférez les constructeurs des SDK et les liaisons générées aux octets Norito assemblés à la main.
- Considérez un schéma qui ne correspond pas comme un problème de version ou de données de test, et non comme une défaillance passagère du réseau.
- Archivez les artefacts `.nrt`, `.norito` et les manifestes dans le dossier de version ou d’incident qui les a produits.
- Utilisez Norito comme source de référence pour les données signées, hachées ou persistées. Utilisez les projections JSON pour les tableaux de bord et l’inspection manuelle.
- Lorsque vous ajoutez un nouveau point de terminaison Torii typé, documentez s’il accepte JSON, Norito ou les deux, et exposez les types de contenu pris en charge dans `/openapi.json`.
- Avant d’activer un accélérateur, exécutez des tests de parité par rapport à la sortie scalaire. Si un accélérateur échoue, utilisez la solution de repli scalaire déterministe. La sémantique de la charge utile doit rester inchangée.

## Pages connexes {#related-pages}

- [Points de terminaison Torii](/fr/reference/torii-endpoints.md)
- [Référence de la genèse](/fr/reference/genesis.md)
- [Schéma du modèle de données](/fr/reference/data-model-schema.md)
- [JavaScript / TypeScript SDK](/fr/guide/tutorials/javascript.md)
- [Python SDK](/fr/guide/tutorials/python.md)
- [SDK Swift et iOS](/fr/guide/tutorials/swift.md)

## Références du dépôt en amont {#upstream-references}

- [Spécification du format Norito](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/norito.md)
- [Norito crate README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/norito/README.md)
