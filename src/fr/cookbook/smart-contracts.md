---
translation_locale: fr
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Compiler et déployer un contrat intelligent {#build-and-deploy-a-smart-contract}

## Résultat {#outcome}

Écrivez un petit contrat Kotodama, testez-le sur votre ordinateur, déployez-le sur un réseau local et appelez-le. Le contrat compte des salutations dans l’état du registre.

## Prérequis {#prerequisites}

- Une copie de travail des sources d’Iroha au commit `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, avec `kagami`, `iroha3d` et `iroha` issus de la même compilation dans votre `PATH`. Voir [Installer Iroha](/fr/get-started/install-iroha.md).
- Le compilateur `koto`, obtenu sur la même page.
- `jq`.

Vous n’avez pas besoin d’un compte approvisionné. `kagami` crée un réseau local avec un compte de développeur approvisionné lorsque vous déployez.

Ces outils se partagent le travail :

| Outil | Utilisation |
| --- | --- |
| `koto` | vérifier, tester, formater et compiler des fichiers Kotodama individuels |
| `kagami contract` | déployer et appeler des contrats sur un réseau local |
| `musubi` | gérer un contrat sous forme de paquet et le déployer sur Taira ou un autre réseau |
| `iroha contract` | déboguer du bytecode en local et lire des contrats sur n’importe quel réseau |

## Étapes {#steps}

### 1. Écrire le contrat {#_1-write-the-contract}

Créez un répertoire dans votre dépôt Git et enregistrez ce fichier sous `contracts/hello.ko`. Il s’agit de l’[exemple `hello`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) du dépôt Iroha :

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| Mot-clé | Signification |
| --- | --- |
| `seiyaku` | un contrat |
| `state` | une valeur que le registre conserve entre les appels |
| `hajimari` | la fonction qui définit le premier état ; elle s’exécute une seule fois |
| `kotoage fn` | une fonction publique qu’une transaction appelle ; elle peut modifier l’état |
| `view fn` | une fonction publique qui ne fait que lire l’état ; elle ne nécessite pas de transaction |
| `authorize(anyone)` | qui peut appeler la fonction ; chaque fonction publique doit l’indiquer |

Kotodama se compile en bytecode pour la machine virtuelle Iroha (IVM). Ce n’est pas un langage source pour WASM ni pour l’EVM.

### 2. Le tester {#_2-test-it}

Les tests se trouvent dans un module distinct qui désigne le contrat. Enregistrez ce fichier sous `tests/hello.test.ko` :

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

Vérifiez le contrat, puis exécutez le test. Le test exécute le contrat compilé dans une IVM locale, sans réseau :

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Compiler et examiner le bytecode {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` compile pour vous. Compilez vous-même le fichier lorsque vous voulez examiner l’artefact exact ou exécuter un point d’entrée dans le débogueur :

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

Le fichier `.to` est le bytecode. Le manifeste énumère les points d’entrée, leurs arguments et qui peut les appeler. Pour confirmer plus tard que les deux fichiers correspondent toujours à la source, répétez la commande avec `--verify` ; elle n’écrit alors rien.

### 4. Le déployer sur un réseau local {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` compile la source, envoie le bytecode, enregistre le manifeste et crée l’instance du contrat. La commande signe chaque transaction sur votre ordinateur et attend qu’elle soit Applied. Le contrat reçoit l’alias `Hello::universal`, son nom dans l’espace de données `universal`.

Si un déploiement s’arrête en cours de route, `kagami contract saved` affiche son journal. Exécutez `kagami contract deploy --resume <JOURNAL>` pour continuer avec les mêmes transactions signées.

### 5. L’initialiser et l’appeler {#_5-initialize-and-call-it}

Le déploiement n’exécute pas `hajimari`. Le contrat refuse tout autre appel tant que vous ne l’avez pas exécuté :

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Chaque appel est une transaction qui paie des frais. `--max-fee` fixe le montant maximal que vous acceptez de payer ; la valeur par défaut est de 1000 unités de l’actif des frais du réseau. `--readback` exécute une vue une fois l’appel Applied et affiche son résultat.

Passez les arguments sous forme d’un seul objet JSON. Écrivez les valeurs `int` sous forme de chaînes décimales, par exemple `--args '{"step":"2"}'`.

### 6. Déployer sur Taira {#_6-deploy-to-taira}

`kagami` gère vos propres réseaux. Pour Taira, placez le contrat dans un paquet Musubi, qui le lie à un portefeuille et à un alias de contrat dans un domaine dont vous êtes propriétaire :

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

Un compte approvisionné ordinaire peut déployer ; aucun octroi de l’opérateur n’est nécessaire. Un domaine coûte un loyer annuel ; lisez donc le devis. Voir [Paquets Musubi](/fr/guide/tutorials/musubi.md) pour les appels, les vues et les mises à niveau.

## Vérifier {#verify}

Lisez le compteur sans transaction :

```bash
kagami contract view Hello::universal --entrypoint count
```

Le résultat est `"1"` après une salutation. Lisez ensuite le même contrat avec la CLI `iroha`, qui fonctionne avec n’importe quel réseau et n’importe quelle configuration de client :

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

L’alias doit se résoudre vers l’adresse indiquée dans `build/deployment.json`. Arrêtez le réseau avec `kagami localnet down` ; le registre est conservé.

## Dépannage {#troubleshooting}

- `koto` indique un code avec chaque erreur du compilateur. `koto explain <CODE>` explique ce qu’elle signifie et comment la corriger.
- Un appel refusé avant l’initialisation signifie que `hajimari` n’a pas été exécuté. La sortie du déploiement affiche la commande exacte.
- Un appelant sans permission est refusé lorsque le point d’entrée en déclare une, comme `authorize(Increment)`. Le propriétaire du contrat l’accorde avec `CanUseContractPermission` ; voir [Contrats intelligents](/fr/blockchain/smart-contracts.md).
- Un contrat qui déplace des actifs ou modifie d’autres objets du registre agit avec son propre compte. Accordez les permissions et les soldes nécessaires à ce compte, et non à l’appelant.
- `kagami` et `iroha3d` doivent être issus de la même compilation. Si `localnet up` refuse le registre stocké après une recompilation, exécutez `kagami localnet reset local`.
- `deployment authority lacks CanManageAccountAlias`, ou le message de l'exécuteur `authority is not permitted to manage contract alias`, signifie que le compte ne peut pas lier cet alias. Utilisez un alias dans un domaine que vous possédez, ou obtenez du propriétaire de cette portée l'octroi exact de l'alias ou celui de son domaine ou espace de données ; sur un réseau local, accordez-le dans la genèse.
- Une incompatibilité du manifeste ou de l’ABI signifie que le bytecode, le manifeste et l’environnement d’exécution du nœud ne décrivent pas le même artefact. Reconstruisez au commit épinglé, puis relancez la compilation avec `--verify`.
- Un réseau peut protéger un espace de noms. Les contrats y sont alors déployés par une proposition de gouvernance approuvée, et un déploiement direct est refusé.

## Sources et documentation connexe {#source-and-related-docs}

- [Exemples de contrats au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Commande de la chaîne d’outils Kotodama au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Guide de Kagami au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Spécification du déploiement de contrats au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Tests d’intégration des contrats au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Contrats intelligents](/fr/blockchain/smart-contracts.md)
- [Référence de la CLI](/fr/get-started/operate-iroha-via-cli.md)
