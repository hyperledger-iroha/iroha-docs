---
translation_locale: fr
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Déclencheurs {#triggers}

## Résultat {#outcome}

Stockez un petit programme dans le registre et exécutez-le plus tard. Vous enregistrerez un déclencheur qui peut s’exécuter trois fois, l’exécuterez une fois, attendrez la finalité Applied et confirmerez son achèvement réussi à partir de l’historique des blocs finalisés.

## Prérequis {#prerequisites}

- Un réseau local généré avec [Lancer Iroha](/fr/get-started/launch-iroha.md), son `./localnet/client.toml` et la CLI `iroha` actuelle.
- La clé d’opérateur du réseau, pour l’historique d’achèvement. Le réseau généré la stocke dans `./localnet/runtime/operator-signer.key`.

Un compte peut enregistrer, exécuter et supprimer ses propres déclencheurs sans permission particulière. Pour exécuter la recette sur Taira, utilisez `taira.client.toml` et lisez l’achèvement comme décrit à l’étape 3.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Étapes {#steps}

### 1. Enregistrer un déclencheur fondé sur une instruction {#_1-register-an-instruction-backed-trigger}

Un déclencheur comporte une action, un filtre qui indique quand il s’exécute, un nombre de répétitions et une autorité. `--emit-instructions` affiche les instructions d’une commande au lieu de les soumettre ; vous pouvez donc utiliser n’importe quelle écriture de la CLI comme action. Un message de journal garde cet exemple court :

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` crée un déclencheur qui ne s’exécute que lorsque quelqu’un l’appelle. Les autres filtres sont `time`, pour une heure de début et une période facultative, et `data`, pour les événements du registre comme la modification d’un compte ou d’un actif.

L’autorité du déclencheur autorise les instructions contenues dans l’action. Il s’agit du signataire, sauf si vous passez `--authority`.

### 2. Examiner la déclaration avant l’exécution {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Confirmez le principal d'autorisation I105, le filtre d'exécution, les répétitions restantes et l'instruction encodée unique dans `executable` avant de dépenser d'autres frais.

### 3. Exécuter et attendre la fin des deux couches {#_3-execute-and-wait-for-both-layers}

La transaction et l’action du déclencheur ont des résultats distincts. `--wait` attend que la transaction soit Applied. `--trace` lit en plus l’achèvement du déclencheur dans l’historique des blocs, ce qui nécessite la clé d’opérateur :

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

Sur un réseau dont vous n’êtes pas opérateur, omettez la clé et `--trace`. Lancez cette commande dans un second terminal avant d’exécuter le déclencheur :

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Les clients Rust construisent les deux mêmes instructions typées. Ici, `client` est un `iroha::blocking::Client` qui signe en tant que l’`AccountId` contenu dans `authority` :

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## Vérifier {#verify}

Lisez l’achèvement dans l’historique des blocs finalisés et examinez le nombre de répétitions décrémenté :

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Au moins un achèvement doit signaler une réussite. Le déclencheur doit rester actif avec deux exécutions restantes. Une soumission réussie sans achèvement réussi du déclencheur ne constitue pas une vérification suffisante.

Supprimez le déclencheur lorsque vous avez terminé :

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Dépannage {#troubleshooting}

- `Can't register trigger owned by another account` signifie que `--authority` désigne un compte autre que le signataire. Cela exige `CanRegisterTrigger` pour le compte désigné. Un autre compte a besoin de `CanExecuteTrigger` pour exécuter votre déclencheur et de `CanUnregisterTrigger` pour le supprimer.
- Une transaction peut atteindre Applied alors que l’action du déclencheur signale un échec. Lisez le résultat et l’erreur de l’achèvement, puis vérifiez que l’autorité du déclencheur possède les permissions nécessaires à chaque instruction intégrée.
- Un déclencheur introuvable signifie que l’enregistrement a été rejeté ou que vous utilisez un autre réseau.
- Une erreur sur l’autorité de l’opérateur signifie que le fichier de clé est absent, que son chemin n’est pas absolu ou que le nœud n’accepte pas la clé.
- Lorsque le nombre de répétitions atteint zéro, le réseau supprime le déclencheur. Ajoutez-en avant ce moment avec `trigger mint --id "$TRIGGER_ID" --repetitions 3`, ou enregistrez de nouveau le déclencheur.

## Sources et documentation connexe {#source-and-related-docs}

- [Tests d’intégration des déclencheurs à la demande au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Tests d’intégration des événements et des déclencheurs au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Exécution des instructions de déclencheur au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Déclencheurs](/fr/blockchain/triggers.md)
- [Exemples de déclencheurs](/fr/blockchain/trigger-examples.md)
- [Événements](./stream-events.md)
