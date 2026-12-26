---
translation_locale: fr
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Dépannage {#troubleshooting}

Cette section vous aide si vous rencontrez des problèmes avec Iroha. En cas de dysfonctionnement, [vérifiez d’abord les clés](#check-the-keys). Si cela ne suffit pas, consultez les instructions de dépannage de chaque étape :

- [Problèmes d’installation](./installation-issues.md)
- [Problèmes de configuration](./configuration-issues.md)
- [Problèmes de déploiement](./deployment-issues.md)
- [Problèmes d’intégration](./integration-issues.md)

Si le problème que vous rencontrez n’est pas décrit ici, contactez-nous sur [Telegram](https://t.me/hyperledgeriroha).

## Vérifier les clés {#check-the-keys}

La plupart des problèmes viennent de clés qui ne correspondent pas. C’est pourquoi nous recommandons de suivre cette règle : **en cas de problème, vérifiez d’abord les clés**.

Voici une brève explication : il n’est pas possible de distinguer les messages d’erreur qui apparaissent lorsque les clés des pairs ne correspondent pas à celles du tableau des pairs de confiance, car cela exposerait la clé publique des pairs. Avant de rechercher des défaillances de plus haut niveau, comparez ces valeurs sur chaque pair :

- [`public_key`](/fr/reference/peer-config/params.md#param-public-key) et la clé du fichier `secrets/validator.key` du nœud
- [`trusted_peers`](/fr/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/fr/reference/peer-config/params.md#param-trusted-peers-pop), qui doit contenir une preuve de possession pour chaque validateur

`iroha3d --config <file> --check-config` signale une clé privée qui ne correspond pas à `public_key`.

En cas de doute, [générez une nouvelle paire de clés](/fr/guide/security/generating-cryptographic-keys.md).
