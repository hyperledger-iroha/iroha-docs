---
translation_locale: fr
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Extraits de code {#code-snippets}

Les extraits générés gardent les exemples liés au code, à la configuration et aux schémas de la révision d’Iroha qui les a produits.

## Actualiser les artefacts d’Iroha {#refreshing-iroha-artifacts}

Les extraits dérivés d’Iroha sont versionnés dans le dépôt, de sorte que les compilations ordinaires du site ne nécessitent ni accès réseau ni dépôt voisin. Actualisez-les explicitement :

```bash
pnpm refresh:iroha --source /path/to/iroha
```

Le processus versionné `etc/refresh-iroha.ts` vérifie la copie de travail propre des sources par rapport à `provenance/iroha.json`, régénère `/src/snippets` et l’instantané OpenAPI de Torii, et met à jour les hashs SHA-256. Examinez ensemble les changements de contenu et de provenance. L’installation normale des dépendances et les compilations VitePress utilisent les fichiers versionnés sans récupérer une branche modifiable.

## Inclure des extraits {#including-snippets}

Utilisez la [syntaxe d’extraits de code de VitePress](https://vitepress.dev/guide/markdown#import-code-snippets) pour inclure des sources générées ou locales :

```md
<<< @/snippets/client.template.toml
```

Vous pouvez inclure une région de code nommée en ajoutant son nom à la fin :

```md
<<< @/example_code/lorem.rs#ipsum
```

Gardez courts les exemples écrits à la main. Préférez les artefacts actualisés issus des sources pour les interfaces publiques, les modèles de configuration, les schémas générés et la sortie des commandes.
