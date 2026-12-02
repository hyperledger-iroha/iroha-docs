---
translation_locale: fr
translation_source: /guide/tutorials/index.md
translation_source_hash: c7bedbbdc2eea4c957ca345a09b53bb2b7fcdc80f116edc441223d195e5f0bad
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# SDK Tutoriels {#sdk-tutorials}

Ces pages résument les points d'entrée client Iroha 3 expédiés depuis l'espace de travail principal, y compris les noms de paquet canoniques, les chemins d'installation et les points de départ minimaux.

## Ordre recommandé {#recommended-order}

1. [Installer Iroha 3](/fr/get-started/install-iroha.md)
2. [Lancer Iroha 3](/fr/get-started/launch-iroha.md)
3. Choisissez un SDK :
   - [Rust](/fr/guide/tutorials/rust.md)
   - [Python](/fr/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/fr/guide/tutorials/javascript.md)
   - [Kotlin, Android, et Java](/fr/guide/tutorials/kotlin-java.md)
   - [Swift et iOS](/fr/guide/tutorials/swift.md)
4. Consultez le [applications d'exemple](/fr/guide/tutorials/sample-apps.md) lorsque vous souhaitez une référence complète de l'application client.
5. Utilisez [Intégrer Kaigi](/fr/guide/tutorials/kaigi.md) pour ajouter à votre application des réunions audio/vidéo adossées à un portefeuille.
6. Commencez la [visite guidée du langage Kotodama](/fr/guide/tutorials/kotodama.md) pour écrire des contrats, puis utilisez les [paquets Musubi](/fr/guide/tutorials/musubi.md) pour des bibliothèques de sources Kotodama réutilisables, avec des dépendances de registre sur la chaîne épinglées.

## Échantillons {#samples}

L'espace de travail en amont contient JavaScript recettes et Swift/projets d'exemples iOS. Pour Android, commencez avec les modules Kotlin SDK et leurs tests.

- [Aperçu des applications d'exemple](/fr/guide/tutorials/sample-apps.md)
- [Intégrer Kaigi dans une application JavaScript](/fr/guide/tutorials/kaigi.md)

## Source de vérité {#source-of-truth}

Toutes les pages SDK ici sont dérivées de l’espace de travail en amont actuel :

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (miroir Java de la surface Android du premier Kotlin)
- `IrohaSwift`
- `crates/musubi`

En cas de doute, préférez les README et les métadonnées du paquet dans ces répertoires ; elles décrivent la révision de la source que vous êtes en train de construire.
