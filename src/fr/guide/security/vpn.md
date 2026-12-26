---
translation_locale: fr
translation_source: /guide/security/vpn.md
translation_source_hash: 10d5236f3c1b252f5b90347791580363e4fae1e5d306fc2aacdfffdf8cf94e9e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Réseaux privés virtuels {#virtual-private-networks}

Un <abbr title="Virtual Private Network">VPN</abbr> est une mesure de sécurité réseau qui limite les personnes et les systèmes pouvant atteindre les services Iroha. Il est surtout utile aux déploiements privés et de consortium, où les validateurs, les backends d’application et les opérateurs doivent communiquer par des adresses privées plutôt que par des routes ouvertes sur Internet.

Un VPN ne remplace ni les clés de pair, ni les clés de compte, ni les permissions Iroha, ni les règles de pare-feu, ni la supervision, ni le stockage sécurisé des clés. Considérez-le comme une couche du périmètre de déploiement : le VPN restreint l’accessibilité réseau, tandis que la configuration et la gouvernance d’Iroha décident quels pairs et quels comptes sont de confiance.

## Quand utiliser un VPN {#when-to-use-a-vpn}

Utilisez un VPN dans les cas suivants :

- les validateurs sont exploités par des organisations différentes ou dans des environnements d’hébergement différents
- Torii ne doit être joignable que par les backends d’application, les opérateurs ou les clients de confiance
- les métriques, les journaux, SSH et les autres points de terminaison d’administration doivent rester sur un réseau privé d’opérateurs
- un réseau de test ou de préproduction doit ressembler à la production pour les contrôles d’accès, sans exposer de points de terminaison publics

Un VPN n’est pas nécessaire pour tous les déploiements. Des réseaux publics peuvent exposer volontairement Torii derrière une passerelle publique, un répartiteur de charge ou un proxy inverse. Même dans ce cas, gardez autant que possible le trafic pair à pair des validateurs et les points de terminaison d’administration sur un réseau restreint.

::: tip

Un VPN de navigateur ne protège que le trafic de ce navigateur. Il ne protège pas le trafic de `iroha3d`, de la CLI, du SDK, de SSH, des métriques ou des sauvegardes, sauf si ces processus passent par le même réseau privé.

:::

## Modèle de déploiement {#deployment-pattern}

Pour un maillage privé de validateurs, donnez à chaque validateur une adresse VPN stable ou un nom DNS privé. Indiquez l’adresse VPN lorsque vous créez chaque nœud :

```bash
kagami node init --dir ./node \
  --public-address 10.20.0.11:1337 --api-address 10.20.0.11:8080
```

`kagami network create` place ensuite toutes les adresses VPN dans le `network.toml` partagé :

```toml
trusted_peers = [
  "PUBLIC_KEY_1@10.20.0.11:1337",
  "PUBLIC_KEY_2@10.20.0.12:1337",
  "PUBLIC_KEY_3@10.20.0.13:1337",
  "PUBLIC_KEY_4@10.20.0.14:1337",
]
```

Dans le `config.toml` propre à chaque nœud, liez aussi l’écoute pair à pair à l’adresse VPN. `kagami node init` la lie à toutes les interfaces, `0.0.0.0` :

```toml
[network]
address = "10.20.0.11:1337"
public_address = "10.20.0.11:1337"

[torii]
address = "10.20.0.11:8080"
```

Utilisez l’adresse attribuée au pair actuel dans `network.address` et `network.public_address`. Les adresses de `trusted_peers` doivent être joignables depuis la table de routage VPN de chaque pair.

Les configurations du client et de la CLI doivent pointer vers un point de terminaison Torii joignable par le VPN ou par une passerelle interne contrôlée :

```toml
torii_url = "http://10.20.0.11:8080"
```

Si Torii doit être disponible hors du VPN, placez-le derrière un proxy inverse ou un répartiteur de charge qui assure TLS, l’authentification, la limitation de débit et la journalisation. Évitez d’exposer directement sur l’Internet public les ports pair à pair bruts ou les points de terminaison d’administration.

## Règles de pare-feu {#firewall-rules}

Utilisez les règles de pare-feu de l’hôte et du cloud même en présence d’un VPN :

| Service | Accès recommandé |
| --- | --- |
| Port pair à pair | Adresses VPN des autres validateurs uniquement |
| Torii | Backends d’application, opérateurs ou plages VPN des clients de confiance |
| Métriques et contrôles d’état | Systèmes de supervision sur le réseau des opérateurs |
| SSH et administration | Hôte bastion, plage VPN des opérateurs privilégiés ou procédure d’accès d’urgence |
| Sauvegardes et réplication du stockage | Systèmes de sauvegarde sur un réseau privé |

Des règles qui interdisent par défaut sont plus faciles à auditer que des règles d’autorisation larges. Lorsqu’un nouveau pair rejoint le réseau, mettez d’abord à jour l’appartenance au VPN et la liste d’autorisation du pare-feu, puis démarrez le pair.

## Liste de contrôle d’exploitation {#operational-checklist}

- Choisissez une solution VPN auditée et activement maintenue, comme WireGuard, IPsec ou un réseau privé géré approuvé par votre organisation.
- Utilisez des identifiants d’accès VPN uniques pour chaque hôte et chaque opérateur. Ne partagez pas de clés VPN entre validateurs.
- Gardez les identifiants d’accès VPN séparés des clés privées Iroha et des clés de signature de la genèse.
- Surveillez la latence du VPN, la perte de paquets, les reconnexions et les changements de route. Le consensus est sensible à une instabilité prolongée du réseau.
- Testez la MTU effective. La fragmentation des paquets peut ressembler à des défaillances intermittentes des pairs ou de Torii.
- Documentez les plages VPN autorisées à atteindre les points de terminaison pair à pair, Torii, de métriques, SSH et de sauvegarde.
- Effectuez une rotation des identifiants d’accès VPN lorsqu’un hôte, un compte d’opérateur ou une organisation quitte le réseau.
- Évitez qu’une passerelle VPN unique soit la seule route entre les validateurs. Prévoyez des passerelles redondantes ou des routes de site à site pour les réseaux de production.
- Incluez les pannes de VPN dans les exercices de réponse aux incidents, afin que les opérateurs sachent distinguer une partition du réseau d’une défaillance du processus Iroha.

## Pages connexes {#related-pages}

- [Principes de sécurité](/fr/guide/security/security-principles.md)
- [Sécurité opérationnelle](/fr/guide/security/operational-security.md)
- [Clés pour le déploiement d’un réseau](/fr/guide/configure/keys-for-network-deployment.md)
- [Gestion des pairs](/fr/guide/configure/peer-management.md)
- [Référence de la configuration des pairs](/fr/reference/peer-config/index.md)
