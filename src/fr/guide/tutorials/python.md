---
translation_locale: fr
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[Exécuter le transfert](/fr/guide/tutorials/index.md#run-the-transfer)

`iroha-python` est le SDK Python. Utilisez-le pour lire l’état du registre, construire et signer des transactions, attendre la finalité et suivre les événements en continu. Il nécessite Python 3.10 ou ultérieur. Compilez-le à partir de la même révision des sources que le nœud, afin que les deux utilisent le même format de transmission.

Le [démarrage rapide](#quickstart) s’exécute sur un réseau local. Les exemples suivants ciblent le Taira public à l’adresse `https://taira.sora.org`. Une route peut être en lecture seule et exiger tout de même une signature de compte canonique ou une signature d’opérateur liée à ce réseau exact ; ces exemples sont signalés séparément. Les exemples qui modifient l’état sont des modèles de transaction. Avant de pouvoir les soumettre, il faut une véritable autorité Taira, une clé privée, une intention typée de paiement des frais, assez de XOR du réseau de test et l’authentification exigée par la route cible.

Utilisez les exemples dans cet ordre :

| Étape | À exécuter sur le Taira public ? | Ce dont vous avez besoin |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Appels de lecture anonymes | Oui | Les wheels du SDK installés et un accès au réseau |
| Lectures authentifiées par un compte ou un opérateur | Uniquement avec votre propre identité admise | Le `NetworkId` exact de Taira et la clé de compte ou d’opérateur correspondante |
| Signature locale et constructeurs d’instructions | Aucun appel réseau avant `submit()` | L’extension native et vos clés |
| Transactions et appels de service qui modifient l’état | Uniquement avec votre propre compte approvisionné | Le compte autorité, la clé privée, le `NetworkId` exact de Taira, l’intention de frais typée, le solde de l’actif des frais et les jetons de route |
| Codecs de trames Connect, cryptographie et utilitaires GPU | En local uniquement | L’extension native ; les utilitaires GPU nécessitent aussi un backend compatible CUDA |

## Installer {#install}

Compilez les deux wheels depuis la racine du dépôt Iroha, à la révision qu’exécute votre nœud. Le wheel natif nécessite la chaîne d’outils Rust épinglée :

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r python/iroha_python/requirements-ci.lock
cd python/iroha_native
IROHA_PYTHON_SKIP_RUNTIME_LINK=1 maturin build --release --out ../../dist/python-native
cd ../..
python -m pip install --no-build-isolation python/norito_py python/iroha_torii_client
python -m pip wheel --no-build-isolation --no-deps python/iroha_python -w dist/python-sdk
python -m pip install dist/python-native/*.whl dist/python-sdk/*.whl
```

Le suivi en continu par WebSockets nécessite aussi le paquet `websocket-client`, que l’extra `ws` installe. Vérifiez que les exports natifs se chargent :

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Les constructeurs de compte, les analyseurs I105 exacts, les constructeurs d’instructions, la signature, la cryptographie, les utilitaires natifs SoraFS, les utilitaires GPU et les codecs de trames Connect exigent le wheel natif. La validation des comptes accepte tous les algorithmes de clé de cette version et les politiques multisignatures pondérées complètes ; elle rejette les espaces au début ou à la fin et les clés mal formées. L’absence de validation native provoque un échec explicite. Le paquet distinct `iroha-torii-client` peut envoyer des requêtes HTTP anonymes sans le wheel natif, mais ses opérations sur les comptes en ont toujours besoin.

## Démarrage rapide {#quickstart}

Ce programme utilise les variables définies dans [Préparer un réseau local](/fr/guide/tutorials/index.md#prepare-a-local-network).

### Se connecter {#connect}

```python
import os

from iroha_python import (
    Ed25519KeyPair,
    F,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
    create_torii_client,
)

CHAIN_DISCRIMINANT = 753

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
pair = Ed25519KeyPair.from_private_key_hex(os.environ["IROHA_PRIVATE_KEY_HEX"])
account_id = pair.account_id(discriminant=CHAIN_DISCRIMINANT)

client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    canonical_request_auth=ToriiCanonicalRequestAuth(
        network_id=network_id.literal,
        account_id=account_id,
        signer=pair.sign,
        public_key=pair.public_key,
    ),
    chain_discriminant=CHAIN_DISCRIMINANT,
)
```

`chain_discriminant` est le nombre que les ID de compte portent comme préfixe d’adresse. Il vaut 753 sur un réseau local généré et 369 sur Taira.

### Lire {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Soumettre et confirmer {#submit-and-confirm}

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=network_id,
        authority=account_id,
        fee_payment=authority_fee_payment(
            charge_limits=[{"kind": "nexus", "asset_definition_id": definition, "max_amount": "1"}]
        ),
        chain_discriminant=CHAIN_DISCRIMINANT,
    )
)
draft.transfer_asset_quantity(
    f"{definition}#{account_id}", "1", os.environ["IROHA_RECIPIENT"]
)

envelope = draft.sign(pair.private_key)
tx_hash = envelope.hash_hex()
print("submitting", tx_hash)

final = client.submit_transaction_envelope_and_wait(envelope, timeout=60)
print("applied in block", final["status"]["block_height"])
```

`quote_and_sign` exige HTTPS. Sur ce réseau local en HTTP, `charge_limits` plafonne les frais à 1 XOR. Utilisez `draft.sign` avec la clé privée Ed25519 pour signer ce plafond.

`submit_transaction_envelope_and_wait` rend la main lorsque la transaction est `Applied`. Enregistrez le hash avant de soumettre. Si la connexion est coupée ou si l’attente expire, relisez le statut au lieu d’envoyer une nouvelle transaction :

```python
print(client.get_transaction_status(tx_hash))
```

### Suivre les événements en continu {#stream-events}

::: warning
Le flux est uniquement en direct. Il n’envoie pas les événements survenus avant son ouverture ; ouvrez-le donc dans un autre thread avant de soumettre.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Gérer les erreurs {#handle-errors}

| Exception | Signification |
| --- | --- |
| `ToriiError` | Torii a rejeté la requête. Lire `status`, `code`, `message` et `reject_code`. |
| `ToriiQueryError`, `ListQueryError` | La requête de collection est invalide. |
| `TransactionStatusError` | La transaction a été rejetée ou a expiré. Lire `hash_hex` et `status`. |
| `SseStreamError` | Le flux d’événements s’est terminé par une erreur. Lire `code` et `dropped_messages`. |

Une erreur levée après l’envoi d’une transaction signée possède l’attribut `signed_transaction_hash_hex`. Utilisez-le pour rechercher le résultat.

## Configuration commune {#shared-setup}

Utilisez cette préparation pour les modèles qui modifient l’état. Remplacez chaque valeur fictive par une autorité Taira, une clé privée, un jeton et des ID d’actif ou de compte de votre déploiement avant de soumettre.

`authority` est le compte qui signe la transaction, et `private_key` doit lui correspondre. Les exemples dérivent l’ID de compte de la clé. Les transactions sont liées au `NetworkId` exact de Taira, dérivé de la genèse ; l’UUID de la chaîne est une étiquette de déploiement, pas une identité de transaction. Les frais utilisent une intention de paiement typée et un devis exact en direct, indépendamment des métadonnées de l’application. Les valeurs fictives ci-dessous sont volontairement invalides, afin de ne pas être soumises par accident.

Une réinitialisation de Taira change l’ID de réseau. Comparez votre valeur avec celle que le réseau indique et avec l’annonce de l’opérateur :

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

```python
from iroha_python import (
    Ed25519KeyPair,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiClient,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

TORII_URL = "https://taira.sora.org"
# The network_id that the command above prints. It starts with "hash:".
TAIRA_NETWORK_ID = NetworkId.parse("<TAIRA_NETWORK_ID>")
TAIRA_DISCRIMINANT = 369
AUTH_TOKEN = None

# Replace these placeholders with the real signing keys for your accounts.
alice_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<alice-private-key-hex>"))
bob_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<bob-private-key-hex>"))

# The authority string must identify the same account as the private key.
alice = alice_pair.account_id(discriminant=TAIRA_DISCRIMINANT)
bob = bob_pair.account_id(discriminant=TAIRA_DISCRIMINANT)

canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=alice,
    signer=alice_pair.sign,
    public_key=alice_pair.public_key,
)

# An asset definition ID is a Base58 string. A balance adds the owner's account.
ROSE_DEFINITION = "<rose-asset-definition-id>"
ROSE_ASSET = f"{ROSE_DEFINITION}#{alice}"
WONDERLAND = "wonderland.universal"
BADGE_NFT = f"badge${WONDERLAND}"

APP_METADATA = {"source": "python-docs"}
# Torii replaces the empty maxima with an exact, validated live fee quote before
# anything is signed. The payer remains the transaction authority.
BASE_FEE_PAYMENT = authority_fee_payment(charge_limits=[])

client = ToriiClient(
    TORII_URL,
    local_signing_context=LocalSigningContext(TAIRA_NETWORK_ID),
    canonical_request_auth=canonical_auth,
    auth_token=AUTH_TOKEN,
    chain_discriminant=TAIRA_DISCRIMINANT,
)


def submit(*instructions):
    draft = TransactionDraft(
        TransactionConfig(
            network_id=TAIRA_NETWORK_ID,
            authority=alice,
            fee_payment=BASE_FEE_PAYMENT,
            chain_discriminant=TAIRA_DISCRIMINANT,
            metadata=APP_METADATA,
        )
    )
    draft.extend_instructions(instructions)

    # Freeze one payload, obtain its exact fee limits, and sign that same payload.
    envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
    status = client.submit_transaction_envelope_and_wait(envelope)
    return envelope, fee_quote, status
```

Les appels `Instruction.*` ne font que construire des charges utiles d’instructions. C’est dans `submit()` que le SDK obtient le devis de frais en direct, signe la charge utile exacte du devis, l’envoie à Torii et attend un statut.

## Frais et gaz {#fees-and-gas}

Les transactions d’écriture nécessitent une `FeePaymentIntent` typée et un solde approvisionné de l’actif des frais. Sur Taira, le faucet public fournit des XOR de test. Le SDK Python envoie à Torii la charge utile fixe non signée pour obtenir un devis de frais exact, vérifie que le devis n’a remplacé ni le payeur ni la charge utile, puis signe l’intention du devis. Ne placez pas le choix des frais dans les métadonnées de la transaction.

La fonction utilitaire `submit()` ci-dessus part d’une intention payée par l’autorité, dont les limites de frais sont volontairement vides. `quote_and_sign()` les remplit à partir du devis en direct avant la signature :

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=authority_fee_payment(charge_limits=[]),
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata={"source": "python-fee-example"},
    )
)
draft.add_instruction(
    Instruction.set_account_key_value(
        alice,
        "python_fee_example",
        "ready",
    )
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
status = client.submit_transaction_envelope_and_wait(envelope)

for limit in fee_quote["intent"]["value"]["charge_limits"]:
    print(limit["asset_definition_id"], limit["max_amount"])
```

Avant d’envoyer des écritures, assurez-vous que le compte autorité possède une quantité suffisante de l’actif des frais. L’ID d’actif est propre au réseau ; voici celui du XOR sur Taira :

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Vérifiez que le devis en direct impute les frais sur `FEE_ASSET_DEFINITION` ; la transaction ne sélectionne pas cet actif au moyen des métadonnées.

Les métadonnées d’application sont facultatives et n’ont aucun effet sur les frais :

```python
APP_METADATA = {"source": "python-docs"}

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
```

Si vous omettez l’intention de frais, acceptez un devis pour un actif inattendu, modifiez la charge utile après le devis ou signez avec un compte non approvisionné, la transaction ne doit pas être soumise.

## Lectures anonymes sur Taira {#anonymous-taira-reads}

Ces appels utilisent des routes Taira que le catalogue ouvre aux lectures anonymes :

```python
public_client = create_torii_client("https://taira.sora.org", chain_discriminant=369)

# Use raw requests for endpoints that do not need a typed wrapper.
status = public_client.request_json("GET", "/status", expected_status=(200,))
parameters = public_client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Collections parse pages and records into dataclasses.
accounts = public_client.accounts.list(limit=1)
domains = public_client.domains.list(limit=1)
definitions = public_client.asset_definitions.list(limit=1, include_total=True)

# These calls inspect live node subsystems without mutating state.
time_now = public_client.get_time_now()

print(status["build"]["version"])
print(parameters["sumeragi"]["block_cadence_ms"])
print(len(accounts.items), len(domains.items), definitions.total)
print(time_now.now_ms)
```

Une page ne possède un `total` que si la requête définit `include_total=True`.

`/v1/time/status` et chaque instantané d’opérateur `/v1/sumeragi/*` exigent une signature d’opérateur liée à ce réseau exact, même s’ils ne modifient pas l’état. Utilisez `request_json("GET", "/status")` pour la charge utile anonyme du statut du nœud, et la préparation d’opérateur ci-dessous pour le diagnostic du consensus ou de l’horloge locale du nœud. Le statut d’une session Connect est une route de protocole distincte et exige le jeton de gestion de cette session.

## Constructeurs d’instructions {#instruction-builders}

Le SDK expose des constructeurs typés pour les familles d’instructions les plus courantes. Les autres instructions peuvent être [importées](#json-escape-hatch) depuis la CLI ou un autre SDK. Les extraits suivants sont des modèles de transactions qui modifient le registre. Ils n’ont pas été soumis au réseau de test public Taira, car cela exige un compte signataire.

Préférez les fonctions utilitaires typées lorsqu’elles existent : elles normalisent les valeurs Python et échouent tôt sur les formes invalides. N’utilisez `Instruction.from_json` que lorsque vous avez besoin d’une variante d’instruction sans fonction utilitaire Python.

| Famille d’instructions | Interface Python |
| --- | --- |
| Enregistrer | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call` ; `register_domain` est réservé aux outils de genèse et d’amorçage |
| Désenregistrer | `unregister_trigger` |
| Émettre/détruire | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| Transférer | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Métadonnées et contrôles | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| Permissions | `grant_account_permission`, `revoke_account_permission` |
| Cycle de vie des RWA | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Extensions de pension livrée et de règlement | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| Verrous d’actifs natifs | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, ainsi que les utilitaires client `*_and_wait` |
| Séquestre conditionnel | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, ainsi que les utilitaires client `*_and_wait` |
| Appels de contrat | `TransactionDraft.add_contract_call` |
| Rôles, enregistrement de NFT, paramètres et autres variantes | `Instruction.from_json` avec une instruction encodée |

Pour les paiements conditionnels de type séquestre, voir [Séquestre natif d’actifs](/fr/blockchain/escrow.md#python-asset-locks). Python dispose de fonctions utilitaires pour les verrous d’actifs génériques et le séquestre conditionnel, mais pas pour le séquestre de place de marché.

### Configurer les domaines, puis enregistrer les comptes et les actifs {#set-up-domains-then-register-accounts-and-assets}

La création ordinaire d’un domaine passe par le planificateur déclaratif d’alias, afin que le bail SNS, les capacités du propriétaire, la garde du devis et l’état du domaine soient vérifiés ensemble. Créez une intention `AliasSetupPlanRequestV1` sans secret avec votre SDK ou votre service d’intégration, puis utilisez `iroha app alias setup plan` et `iroha app alias setup apply`. L’exécuteur par défaut rejette `Instruction.register_domain` après la genèse.

Une fois le plan de création du domaine finalisé, enregistrez les objets qui appartiennent au domaine. Sur un réseau partagé tel que Taira, utilisez un domaine et un espace de noms de comptes qui vous sont attribués.

```python
# The domain and its SNS lease already exist before this transaction.
submit(
    Instruction.register_account(bob, {"display_name": "Bob"}),
    Instruction.register_asset_definition(
        ROSE_DEFINITION,
        owning_domain=WONDERLAND,
        balance_scope_policy="Global",
        name="Rose",
        scale=2,
        mintable="Infinitely",
        metadata={"symbol": "ROS"},
    ),
)
```

L’autorité de la transaction est propriétaire de la nouvelle définition. `balance_scope_policy` vaut `Global` ou `DataspaceRestricted`. `mintable` accepte les valeurs `Infinitely`, `Once`, `Not` ou `Limited(n)` admises par le modèle de données. Omettez `scale` pour un actif numérique sans contrainte d’échelle.

### Émettre, détruire et transférer des actifs {#mint-burn-and-transfer-assets}

Ces appels utilisent un ID d’actif existant. Enregistrez d’abord la définition d’actif, puis construisez l’ID d’actif concret du compte qui possède l’actif : `<definition-id>#<account-id>`, suivi de `#dataspace:<id>` pour un solde restreint à un seul espace de données.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Transférer la propriété {#transfer-ownership}

Un transfert de propriété change la personne qui contrôle le domaine, la définition d’actif ou le NFT. Utilisez le propriétaire actuel comme autorité de la transaction.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Définir et supprimer des métadonnées {#set-and-remove-metadata}

Les valeurs de métadonnées doivent être sérialisables en JSON. Lorsque vous utilisez `TransactionDraft`, l’autorité de `TransactionConfig` devient le compte cible par défaut.

```python
# Values are encoded as JSON metadata under the target account.
submit(
    Instruction.set_account_key_value(
        alice,
        "profile",
        {"display_name": "Alice", "tier": "operator"},
    )
)

# Removing the key deletes the metadata entry from the account.
submit(Instruction.remove_account_key_value(alice, "profile"))
```

La fonction utilitaire de brouillon de haut niveau cible par défaut l’autorité de la transaction :

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
# With a draft, account metadata methods default to the draft authority.
draft.set_account_key_value("nickname", "Queen Alice")
draft.remove_account_key_value("nickname")
```

### Actifs du monde réel {#real-world-assets}

L’exécuteur par défaut rejette les instructions RWA ; ces exemples nécessitent donc un réseau dont l’exécuteur les admet. Voir [Actifs du monde réel](/fr/blockchain/rwas.md).

Les fonctions utilitaires RWA utilisent des charges utiles sérialisables en JSON pour les métadonnées propres à l’actif, la provenance et la politique du contrôleur. `register_rwa` n’accepte ni `id` ni `owner` : l’environnement d’exécution génère le `RwaId`, et l’autorité de la transaction devient le propriétaire initial.

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Register the lot in a domain. Store business identifiers in primary_reference
# or metadata, then query the generated RWA ID after the transaction commits.
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "commodity": "copper",
            "warehouse": "DXB-01",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": True,
            "redeem_enabled": True,
        },
    }
)
```

Une fois la transaction d’enregistrement finalisée, utilisez `FindRwas`, `/v1/rwas`, un événement RWA ou les routes de l’explorateur pour découvrir l’ID généré :

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

Les opérations suivantes utilisent l’ID `hash$domain` généré :

```python
registered_rwa_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Transfer, hold, release, freeze, and redeem model the lot lifecycle.
draft.transfer_rwa(
    registered_rwa_id,
    quantity="10",
    destination=bob,
)
draft.hold_rwa(registered_rwa_id, quantity="5")
draft.release_rwa(registered_rwa_id, quantity="5")
draft.freeze_rwa(registered_rwa_id)
draft.unfreeze_rwa(registered_rwa_id)
draft.redeem_rwa(registered_rwa_id, quantity="1")

# RWA metadata and controls are separate from account metadata.
draft.set_rwa_key_value(registered_rwa_id, "auditor", "alice")
draft.remove_rwa_key_value(registered_rwa_id, "auditor")
draft.set_rwa_controls(
    registered_rwa_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)

# Merge consumes quantities from parent lots with the same domain and spec. The
# child lot gets a generated ID.
draft.merge_rwas(
    {
        "parents": [
            {"rwa": registered_rwa_id, "quantity": "40"},
            {
                "rwa": "fedcba9876543210fedcba9876543210"
                "fedcba9876543210fedcba9876543210$commodities.universal",
                "quantity": "60",
            },
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {"merge_reason": "same custodian and quality grade"},
    }
)

# Force transfer requires a configured controller and force_transfer_enabled.
draft.force_transfer_rwa(
    registered_rwa_id,
    quantity="1",
    destination=bob,
)
```

Un transfert total peut changer `owned_by` sur le lot existant. Les transferts partiels et les fusions créent des lots enfants générés.

### Déclencheurs {#triggers}

Utilisez les fonctions utilitaires d’enregistrement de déclencheurs lorsque l’exécutable est une autre séquence d’instructions :

```python
# The trigger executable is just another instruction payload.
reward = Instruction.mint_asset_quantity(ROSE_ASSET, "1")

# Time triggers run on a schedule once registered.
register_hourly = Instruction.register_time_trigger(
    "hourly_reward",
    alice,
    [reward],
    start_ms=1_800_000_000_000,
    period_ms=3_600_000,
    repeats=24,
    metadata={"purpose": "docs"},
)
submit(register_hourly)

# Precommit triggers run during the transaction pipeline.
register_precommit = Instruction.register_precommit_trigger(
    "precommit_reward",
    alice,
    [reward],
    repeats=10,
    metadata={"purpose": "pipeline test"},
)
submit(register_precommit)

# Repetition changes and removal are also transactions.
submit(Instruction.mint_trigger_repetitions("hourly_reward", 5))
submit(Instruction.burn_trigger_repetitions("hourly_reward", 1))
submit(Instruction.unregister_trigger("hourly_reward"))
```

`Instruction.execute_trigger(trigger_id, args=...)` n’exécute qu’un déclencheur à la demande. Le registre refuse cette instruction pour les déclencheurs temporels et de pré-finalisation. Python n’a pas de fonction utilitaire pour enregistrer un déclencheur à la demande ; enregistrez-le donc avec la CLI, comme le montre la [recette sur les déclencheurs](/fr/cookbook/triggers.md).

Torii n’a pas de route qui liste les déclencheurs enregistrés. L’opérateur d’un nœud peut lire l’historique des exécutions terminées avec un [client d’opérateur](#governance-runtime-and-admin-surfaces) :

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` vaut `Success` ou `Failure`. Utilisez la CLI ou le SDK Rust pour interroger les déclencheurs enregistrés.

### Instructions de pension livrée et de règlement {#repo-and-settlement-instructions}

Les fonctions utilitaires de pension livrée et de règlement bilatéral ajoutent des variantes d’instruction propres à leur domaine, sans construire à la main des charges utiles Norito :

```python
from iroha_python import (
    RepoCashLeg,
    RepoCollateralLeg,
    RepoGovernance,
    SettlementAtomicity,
    SettlementExecutionOrder,
    SettlementLeg,
    SettlementPlan,
)

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # Keep repo and settlement examples bounded by a short TTL.
    ttl_ms=120_000,
    metadata=APP_METADATA,
)
draft = TransactionDraft(config)

CASH = "<cash-asset-definition-id>"
BOND = "<bond-asset-definition-id>"

# Each repo leg describes one side of the financing agreement.
cash = RepoCashLeg(asset_definition_id=CASH, quantity="1000")
collateral = RepoCollateralLeg(
    asset_definition_id=BOND,
    quantity="1050",
    metadata={"isin": "ABC123"},
)
governance = RepoGovernance(
    haircut_bps=1500,
    margin_frequency_secs=86_400,
    allow_early_repayment=True,
)

# Domain-specific draft methods append the corresponding instructions.
draft.repo_initiate(
    agreement_id="daily_repo",
    initiator=alice,
    counterparty=bob,
    cash_leg=cash,
    collateral_leg=collateral,
    rate_bps=250,
    maturity_timestamp_ms=1_900_000_000_000,
    governance=governance,
)

# Later transactions refer to the agreement by its ID. Unwind uses the immutable
# counterparties, legs, and maturity stored on-chain:
#   Instruction.repo_margin_call("daily_repo")
#   Instruction.repo_unwind("daily_repo")

# DVP/PVP settlement plans encode ordering and atomicity for both legs.
delivery = SettlementLeg(
    asset_definition_id=BOND,
    quantity="10",
    from_account=alice,
    to_account=bob,
    metadata={"isin": "ABC123"},
)
payment = SettlementLeg(
    asset_definition_id=CASH,
    quantity="1000",
    from_account=bob,
    to_account=alice,
)
plan = SettlementPlan(
    order=SettlementExecutionOrder.PAYMENT_THEN_DELIVERY,
    atomicity=SettlementAtomicity.ALL_OR_NOTHING,
)

draft.settlement_dvp(
    settlement_id=f"trade_dvp${alice}",
    delivery_leg=delivery,
    payment_leg=payment,
    plan=plan,
    metadata={"desk": "rates"},
)
draft.settlement_pvp(
    settlement_id=f"trade_pvp${bob}",
    primary_leg=payment,
    counter_leg=delivery,
)

envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Un ID de règlement a la forme `<reference>$<account>`, où le compte est l’un de ceux que le règlement débite. Avant la soumission, chaque autre compte débité doit accorder à l’autorité une permission `CanExecuteSettlement` pour les conditions exactes.

### Solution de repli JSON {#json-escape-hatch}

Lorsqu’aucune fonction utilitaire Python n’est disponible, construisez l’instruction avec un autre outil et importez-la. `Instruction.from_json` accepte la forme encodée que la CLI affiche avec `--emit-instructions` : une chaîne JSON qui contient l’instruction encodée en Base64. Cette méthode n’accepte pas un objet JSON écrit à la main pour `Grant`, `Register` ou `SetParameter`.

```python
import json
import subprocess

# Any `iroha` command that builds instructions works here.
command = ["iroha", "--emit-instructions", "<ledger-command>", "<arguments>"]
output = subprocess.run(command, check=True, capture_output=True, text=True)

instructions = [
    Instruction.from_json(json.dumps(item), chain_discriminant=TAIRA_DISCRIMINANT)
    for item in json.loads(output.stdout)
]
submit(*instructions)
```

`Instruction.from_norito_bytes` accepte la même instruction encodée sous forme d’octets. N’importez des instructions que d’un outil auquel vous faites confiance : la forme encodée ne montre pas ce qu’elle fait.

Gardez le parcours par brouillon typé là où l’application crée ses transactions : il préserve le `NetworkId` exact, l’intention de paiement des frais et la règle selon laquelle le devis précède la signature. L’utilisation directe de `TransactionBuilder` exige les mêmes valeurs, ainsi que la validation explicite d’un devis en direct ; ce n’est donc pas un raccourci pour le code d’application.

Pour les instructions générées ou opaques, effectuez un aller-retour par JSON avant de stocker les données de test :

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Déroulement des transactions {#transaction-workflows}

Utilisez `TransactionDraft` pour les applications qui construisent plusieurs instructions avant de signer. Un brouillon permet de garder au même endroit les paramètres de la transaction, comme `ttl_ms`, `nonce` et les métadonnées, puis de signer une seule fois :

```python
config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # TTL and nonce are transaction-level properties shared by all instructions.
    ttl_ms=120_000,
    nonce=1,
    metadata=APP_METADATA,
)

draft = TransactionDraft(config)
# Draft methods append instructions but do not submit anything yet. Domain
# setup is a separate alias-planner flow and has already committed here.
draft.register_account(bob, metadata={"role": "user"})
draft.register_asset_definition(
    ROSE_DEFINITION,
    owning_domain=WONDERLAND,
    balance_scope_policy="Global",
    name="Rose",
    scale=2,
    mintable="Infinitely",
)
draft.mint_asset_quantity(ROSE_ASSET, "100")
draft.transfer_asset_quantity(ROSE_ASSET, "25", bob)

# Quoting freezes the draft, validates exact fee limits, and signs that payload.
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
receipt = client.submit_transaction_envelope(envelope)
status = client.wait_for_transaction_status(envelope.hash_hex(), timeout=30)
print(receipt, status)
```

Exportez un manifeste déterministe pour la revue, l’audit ou la remise au portefeuille :

```python
import json
from pathlib import Path

# Manifests are review artifacts; they are not submitted by themselves.
manifest = draft.to_manifest_dict(include_creation_time=True)
print(json.dumps(manifest, indent=2))

Path("transaction_manifest.json").write_text(
    draft.to_manifest_json(indent=2, include_creation_time=True),
    encoding="utf-8",
)
```

Joignez une preuve de confidentialité de la voie avant de signer lorsque la voie cible l’exige :

```python
# Attach the proof before signing so it is covered by the transaction hash.
draft.add_lane_privacy_merkle_proof(
    commitment_id=7,
    leaf=bytes.fromhex("aa" * 32),
    leaf_index=3,
    audit_path=[bytes.fromhex("bb" * 32), bytes.fromhex("cc" * 32)],
    proof_backend="halo2/ipa",
    proof_bytes=b"...proof bytes...",
    verifying_key_name="lane_privacy_vk",
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
```

## Requêtes {#queries}

Les collections renvoient des dataclasses au lieu de dictionnaires JSON bruts. Chacune possède les mêmes méthodes :

| Méthode | Résultat |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | une page, avec `items` et `next_cursor` |
| `iter(...)` | toutes les lignes correspondantes, page par page |
| `rows(select=, aggregate=, ...)` | une page d’objets JSON avec des champs sélectionnés ou agrégés |
| `count(filter)` | le nombre de lignes correspondantes |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

Le client possède les collections `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` et `contract_events`. Les collections d’historique, comme `transactions`, ont un ordre fixe, du plus récent au plus ancien, et rejettent `sort` et `include_total`.

Utilisez les fonctions de requête génériques lorsqu’un point de terminaison Torii n’a pas de fonction typée :

```python
from urllib.request import Request, urlopen

# Read raw JSON from an endpoint that has no typed helper.
payload = client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Prometheus exposition is served at `/metrics` when telemetry is `extended`
# or `full`; it is text, not a `/v1` JSON resource.
request = Request(f"{TORII_URL}/metrics", headers={"Accept": "text/plain"})
with urlopen(request, timeout=5) as response:
    metrics = response.read().decode("utf-8")
```

Un compte possède ses propres collections. Passez un ID de compte I105 canonique :

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` liste les comptes qui détiennent un actif.

## Événements {#events}

`stream_events` renvoie un enregistrement typé pour chaque événement, comme `TransactionEvent`, `BlockEvent` ou `ProofVerifiedEvent`. Les autres types arrivent sous forme de `GenericEvent`. Passez `with_metadata=True` lorsque vous avez besoin du nom de l’événement SSE, de son id, de l’indication de nouvelle tentative et de la charge utile brute. Le flux canonique `/v1/events/sse` est uniquement en direct : il n’émet pas d’ID de rejeu et ne conserve pas de journal de rejeu ; ces fonctions n’exposent donc ni curseur ni argument de reprise. Une reconnexion démarre un nouvel abonnement et peut laisser une lacune ; utilisez `/v1/blocks/stream` à partir d’une hauteur connue lorsque vous avez besoin de l’historique complet du registre.

Un filtre peut utiliser les champs `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` et `proof_envelope_hash`. Il n’existe pas de filtre pour les événements de déclencheur. Ces exemples attendent des événements en direct ; exécutez-les donc avec un nœud où le flux est activé et actif.

```python
from iroha_python import F, SseStreamError

# Narrow the stream to one proof backend.
try:
    for event in client.stream_events(
        filter=F.proof_backend == "halo2/ipa", with_metadata=True
    ):
        print(event.id, event.event, event.data)
        break
except SseStreamError as error:
    print(error.code, error.dropped_messages, error.replay_available)

for event in client.stream_events(filter=F.tx_status.in_("Approved", "Rejected")):
    print(event.hash, event.status, event.rejection_code)
    break

for event in client.stream_events(filter=F.block_status == "Committed"):
    print(event.status)
    break
```

## Clés et adresses {#keys-and-addresses}

Le SDK expose des fonctions de signature locale pour chaque algorithme de signature compilé dans l’extension native. Ces fonctions n’appellent pas Taira, mais elles nécessitent l’extension native :

```python
from iroha_python import (
    ED25519_ALGORITHM,
    derive_confidential_keyset_from_hex,
    derive_keypair_from_seed,
    hash_blake2b_32,
    verify,
)
from iroha_python.address import AccountAddress

# Key derivation and signing are local; no network call is made here.
ed_pair = derive_keypair_from_seed(b"alice", ED25519_ALGORITHM)
signature = ed_pair.sign(b"payload")
assert verify(ED25519_ALGORITHM, ed_pair.public_key, b"payload", signature)

# The account ID is derived only from the controller key.
address = AccountAddress.from_account(
    public_key=ed_pair.public_key,
    algorithm=ED25519_ALGORITHM,
)
print(address.canonical_hex())
print(address.to_i105(0x02F1))

# Confidential key helpers derive local viewing/spending material.
confidential = derive_confidential_keyset_from_hex("01" * 32)
print(confidential.as_hex())
print(hash_blake2b_32(b"payload").hex())
```

`generate_keypair()`, `derive_keypair_from_seed()` et `AccountAddress.from_account()` utilisent ML-DSA-65 (`ml-dsa`), sauf si vous indiquez un autre algorithme. `draft.quote_and_sign()` et `draft.sign()` n’acceptent que des clés Ed25519.

Utilisez `supported_crypto_algorithms()` pour voir ce que votre wheel prend en charge. Les fonctions génériques utilisent les libellés canoniques des algorithmes et fonctionnent avec Ed25519, secp256k1, ML-DSA, GOST, BLS et SM2 lorsque ces algorithmes sont compilés :

```python
from iroha_python import (
    CryptoKeyPair,
    derive_keypair_from_seed,
    load_keypair,
    parse_private_key_multihash,
    parse_public_key_multihash,
    private_key_multihash,
    public_key_multihash,
    sign,
    supported_crypto_algorithms,
    verify,
)

message = b"iroha multi-algorithm signing"

# Iterate the algorithms compiled into the installed native extension.
for algorithm in supported_crypto_algorithms():
    keypair = derive_keypair_from_seed(f"docs:{algorithm}".encode(), algorithm)
    signature = keypair.sign(message)

    # Both the object method and the generic helper verify the same signature.
    assert keypair.verify(message, signature)
    assert verify(algorithm, keypair.public_key, message, signature)

    # Loading a private key should reconstruct the same public key.
    loaded = load_keypair(keypair.private_key, algorithm)
    assert loaded.public_key == keypair.public_key
    assert sign(algorithm, loaded.private_key, message) != b""

    # Prefixed multihashes carry the algorithm label with the key bytes.
    public_multihash = public_key_multihash(
        algorithm,
        keypair.public_key,
        prefixed=True,
    )
    private_multihash = private_key_multihash(
        algorithm,
        keypair.private_key,
        prefixed=True,
    )

    public_algorithm, public_key = parse_public_key_multihash(public_multihash)
    private_algorithm, private_key = parse_private_key_multihash(private_multihash)
    restored = CryptoKeyPair.from_private_key_multihash(private_multihash)

    # Round-trip checks catch mismatched algorithm labels or key encodings.
    assert public_algorithm == algorithm
    assert public_key == keypair.public_key
    assert private_algorithm == algorithm
    assert private_key == keypair.private_key
    assert restored == keypair
```

### Cryptographie chinoise SM {#chinese-sm-cryptography}

Le SDK Python expose à la fois des fonctions SM2 génériques et des fonctions simplifiées propres à SM2. Utilisez l’annonce des capacités du nœud pour choisir l’identifiant distinctif SM2 attendu par le réseau cible :

```python
from iroha_python import (
    SM2_ALGORITHM,
    SM2_DEFAULT_DISTINGUISHED_ID,
    derive_keypair_from_seed,
    derive_sm2_keypair_from_seed,
    sign,
    sign_sm2,
    verify,
    verify_sm2,
)

capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Use the node's default SM2 distinguishing ID when the node advertises one.
distid = sm.sm2_distid_default if sm else SM2_DEFAULT_DISTINGUISHED_ID

# The SM2-specific helper accepts the distinguishing ID explicitly.
pair = derive_sm2_keypair_from_seed(bytes.fromhex("11" * 32), distid=distid)
message = b"iroha-sm2-example"
signature = pair.sign(message)

assert pair.verify(message, signature)
assert verify_sm2(pair.public_key, message, signature, distid=distid)
assert sign_sm2(pair.private_key, message, distid=distid) != b""

# The generic API works when you only need the canonical `sm2` label.
generic_pair = derive_keypair_from_seed(bytes.fromhex("22" * 32), SM2_ALGORITHM)
generic_signature = sign(SM2_ALGORITHM, generic_pair.private_key, message)
assert verify(SM2_ALGORITHM, generic_pair.public_key, message, generic_signature)

print(pair.public_key_sec1_hex)
print(pair.public_key_multihash)
```

`crypto.sm.enabled` indique si le nœud accepte les algorithmes de la famille SM dans sa politique actuelle. La même annonce contient la politique de hachage SM et l’état de l’accélération, ce qui est utile pour décider d’activer ou non des parcours propres à SM2 :

```python
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

# `enabled` is the submit-time policy flag, not just local SDK support.
if capabilities.crypto and capabilities.crypto.sm.enabled:
    sm = capabilities.crypto.sm
    print(sm.default_hash)
    print(sm.allowed_signing)
    print(sm.acceleration.policy)
else:
    print("SM crypto is not enabled by this node")
```

Considérez la charge utile authentifiée des capacités comme la source faisant autorité pour le nœud déployé. Ne soumettez une transaction signée avec SM2 que si `crypto.sm.enabled` vaut true et que la politique de signature annoncée l’admet.

### Clés GOST et post-quantiques {#gost-and-post-quantum-keys}

Utilisez l’API cryptographique générique pour les jeux de paramètres GOST R 34.10-2012 et les signatures post-quantiques ML-DSA (`ml-dsa`). Le même objet de paire de clés gère la signature, la vérification et l’export multihash :

```python
from iroha_python import (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
    ML_DSA_ALGORITHM,
    derive_keypair_from_seed,
    verify,
)
from iroha_python.address import AccountAddress

CHAIN_DISCRIMINANT = 0x02F1
message = b"iroha gost and post-quantum example"

GOST_ALGORITHMS = (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
)

# Derive and verify one local keypair for every GOST parameter set.
for crypto_algorithm in GOST_ALGORITHMS:
    keypair = derive_keypair_from_seed(
        f"docs:{crypto_algorithm}".encode(),
        crypto_algorithm,
    )
    signature = keypair.sign(message)

    assert verify(crypto_algorithm, keypair.public_key, message, signature)

    address = AccountAddress.from_account(
        public_key=keypair.public_key,
        algorithm=crypto_algorithm,
    )
    print(crypto_algorithm)
    print(address.canonical_hex())
    print(address.to_i105(CHAIN_DISCRIMINANT))
    print(keypair.prefixed_public_key_multihash)

# ML-DSA follows the same generic signing and address flow.
mldsa_keypair = derive_keypair_from_seed(b"docs:ml-dsa", ML_DSA_ALGORITHM)
mldsa_signature = mldsa_keypair.sign(message)
assert verify(ML_DSA_ALGORITHM, mldsa_keypair.public_key, message, mldsa_signature)
post_quantum_address = AccountAddress.from_account(
    public_key=mldsa_keypair.public_key,
    algorithm=ML_DSA_ALGORITHM,
)
print(post_quantum_address.canonical_hex())
print(post_quantum_address.to_i105(CHAIN_DISCRIMINANT))
print(mldsa_keypair.prefixed_public_key_multihash)
```

Conditionnez les parcours GOST et post-quantiques à l’annonce authentifiée et typée des capacités du nœud :

```python
capabilities = client.get_node_capabilities_typed(
    canonical_auth=canonical_auth,
)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Nodes advertise the signing algorithms they will accept for transactions.
allowed = set(sm.allowed_signing if sm else ())

# Local support is not enough; submit only when the node advertises support.
supports_gost = bool(allowed.intersection(GOST_ALGORITHMS))
supports_post_quantum = "ml-dsa" in allowed
supports_sm2 = "sm2" in allowed and bool(sm and sm.enabled)

print(supports_gost, supports_post_quantum, supports_sm2)
```

Si un nœud n’annonce pas l’algorithme dont vous avez besoin, n’utilisez la clé que pour des opérations locales ou hors ligne. Ne soumettez pas à ce nœud de transactions signées avec cet algorithme.

## Créer un client à partir d’une configuration {#config-aware-client-creation}

Utilisez `resolve_torii_client_config` lorsque votre application lit les paramètres du nœud dans un fichier, mais a tout de même besoin de valeurs de remplacement propres à l’environnement ou aux tests :

```python
import json
from iroha_python import create_torii_client, resolve_torii_client_config

with open("iroha_config.json", "r", encoding="utf-8") as handle:
    raw_config = json.load(handle)

# Override only the fields that vary by environment.
resolved = resolve_torii_client_config(
    config=raw_config,
    overrides={"timeout_ms": 2_000, "max_retries": 5},
)

# Pass the resolved config into the same client constructor used elsewhere.
client = create_torii_client(
    raw_config.get("torii", {}).get("address", TORII_URL),
    resolved_config=resolved,
)
```

## Abonnements {#subscriptions}

Les lectures d’abonnements et les constructeurs de brouillons sont hérités du client Torii partagé qu’utilise `iroha_python.ToriiClient`. Chaque modification est admise avec une signature de compte canonique liée au corps de la requête, et renvoie un brouillon non signé. Torii n’accepte jamais de clé privée et ne soumet pas le brouillon à votre place.

```python
# A plan ID is an asset definition ID. A subscription ID is an NFT ID.
PLAN_ID = "<plan-asset-definition-id>"
SUBSCRIPTION_ID = "compute-001$subscriptions.universal"

# The plan defines billing cadence, retry policy, and usage pricing.
usage_plan = {
    "provider": alice,
    "billing": {
        "cadence": {
            "kind": "monthly_calendar",
            "detail": {"anchor_day": 1, "anchor_time_ms": 0},
        },
        "bill_for": {"period": "previous_period", "value": None},
        "retry_backoff_ms": 86_400_000,
        "max_failures": 3,
        "grace_ms": 604_800_000,
    },
    "pricing": {
        "kind": "usage",
        "detail": {
            "unit_price": "0.024",
            "unit_key": "compute_ms",
            "asset_definition": CASH,
        },
    },
}

# The provider authorizes preparation of a plan-registration draft.
plan_draft = client.create_subscription_plan(
    authority=alice,
    plan_id=PLAN_ID,
    plan=usage_plan,
    canonical_auth=canonical_auth,
)

bob_canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=bob,
    signer=bob_pair.sign,
    public_key=bob_pair.public_key,
)

# The subscriber authorizes preparation of a subscription-creation draft.
subscription_draft = client.create_subscription(
    authority=bob,
    subscription_id=SUBSCRIPTION_ID,
    plan_id=PLAN_ID,
    canonical_auth=bob_canonical_auth,
)

# Usage and charge-now operations also return unsigned transaction drafts.
usage_draft = client.record_subscription_usage(
    SUBSCRIPTION_ID,
    authority=alice,
    unit_key="compute_ms",
    delta="3600000",
    canonical_auth=canonical_auth,
)
charge_draft = client.charge_subscription_now(
    SUBSCRIPTION_ID,
    authority=alice,
    canonical_auth=canonical_auth,
)

# Plan and usage drafts carry a complete unsigned transaction.
for prepared in (plan_draft, usage_draft):
    assert prepared.submitted is False
    print(prepared.transaction_payload_b64, prepared.signing_message_b64)

# Creation and lifecycle drafts carry only the instructions.
for prepared in (subscription_draft, charge_draft):
    print(prepared.action, prepared.tx_instructions)
```

Pour un brouillon de plan ou d’utilisation, transmettez la charge utile exacte et le message à signer au portefeuille local du compte correspondant, vérifiez-y l’opération demandée, assemblez la transaction signée et soumettez-la par le pipeline de transactions normal. Le SDK Python vérifie que le message à signer est le hash canonique de la charge utile renvoyée, mais il incombe toujours au portefeuille de décoder et d’approuver la transaction avant de la signer. Le SDK Python n’a pas de fonction utilitaire qui ajoute à une transaction les `tx_instructions` des autres brouillons.

## Connect {#connect-1}

Construisez et analysez les URI Connect localement. Une identité Connect lie le SID au `NetworkId` exact, à la clé publique de l’application et au nonce :

```python
from iroha_python.connect import create_connect_session_preview, parse_connect_uri

# Generate consistent SID, key, nonce, and URI values as one bundle.
preview = create_connect_session_preview(
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
parsed = parse_connect_uri(preview.wallet_uri)

assert parsed.sid == preview.sid_base64url
assert parsed.network_id.literal == TAIRA_NETWORK_ID.literal
assert parsed.app_public_key == preview.app_key_pair.public_key
```

N’enregistrez cet aperçu exact que si le nœud cible expose Connect. La création de session renvoie quatre jetons d’accès, chacun propre à un rôle. La route de statut par session exige le jeton de gestion ; le statut agrégé est une route d’opérateur.

```python
from iroha_python import (
    ConnectControlClose,
    ConnectControlOpen,
    ConnectDirection,
    ConnectFrame,
    ConnectPermissions,
    bootstrap_connect_preview_session,
    decode_connect_frame,
    encode_connect_frame,
)

bootstrap = bootstrap_connect_preview_session(
    client,
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
info = bootstrap.session
tokens = bootstrap.tokens
assert info is not None and tokens is not None

session_status = client.request_json(
    "GET",
    "/v1/connect/status",
    params={"sid": info.sid},
    headers={"Authorization": f"Bearer {tokens.management}"},
    expected_status=(200,),
)
print(info.app_uri, session_status)

# Control frames negotiate permissions before encrypted messages are sent.
frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=1,
    control=ConnectControlOpen(
        app_public_key=bootstrap.preview.app_key_pair.public_key,
        network_id=TAIRA_NETWORK_ID,
        permissions=ConnectPermissions(methods=["SIGN_REQUEST_TX"], events=[]),
    ),
)
payload = encode_connect_frame(frame)
assert decode_connect_frame(payload) == frame

# Closing the control channel is explicit and also travels as a frame.
close_frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=2,
    control=ConnectControlClose(
        role="App", code=4100, reason="finished", retryable=False
    ),
)
close_payload = encode_connect_frame(close_frame)
```

Le portefeuille répond par une trame `ConnectControlApprove` qui contient un texte chiffré ML-KEM-768. Vérifiez d’abord la signature du portefeuille. Retrouvez ensuite les clés de session avec la clé privée de l’aperçu, et chiffrez les messages avec une session à état :

```python
from iroha_python import (
    ConnectSession,
    ConnectSessionKeys,
    ConnectSignRequestRawPayload,
)
from iroha_python.connect import verify_connect_approval_signature


def open_session(bootstrap, approval):
    preview = bootstrap.preview
    if not verify_connect_approval_signature(
        network_id=preview.network_id,
        sid=preview.sid_bytes,
        app_public_key=preview.app_key_pair.public_key,
        nonce=preview.nonce,
        wallet_ciphertext=approval.wallet_ciphertext,
        account_id=approval.account_id,
        account_public_key=approval.account_public_key,
        permissions=approval.permissions,
        proof=approval.proof,
        relay_token=bootstrap.tokens.relay,
        algorithm=approval.algorithm,
        signature=approval.signature,
    ):
        raise ValueError("the wallet approval is not valid")

    keys = ConnectSessionKeys.decapsulate(
        private_key=preview.app_key_pair.private_key,
        wallet_ciphertext=approval.wallet_ciphertext,
        sid=preview.sid_bytes,
    )
    return ConnectSession(sid=preview.sid_bytes, keys=keys)


def request_signature(session, message: bytes):
    # Encrypt application payloads after the session is approved.
    encrypted = session.encrypt_app_to_wallet(
        ConnectSignRequestRawPayload(domain_tag="SIGN", payload=message)
    )
    # Keep the counters, so that a restarted app never reuses a sequence number.
    return encrypted, session.snapshot_state().to_dict()
```

## Interfaces de gouvernance, d’environnement d’exécution et d’administration {#governance-runtime-and-admin-surfaces}

Les lectures de gouvernance sont authentifiées par un compte. Avec l’autorité et la paire de clés de la [Préparation commune](#shared-setup), liez chaque appel de fonction utilitaire au `NetworkId` exact de Taira, dérivé de la genèse :

```python
# Governance reads return either current settings or typed not-found wrappers.
protected = client.get_protected_namespaces(canonical_auth=canonical_auth)
referendum = client.get_governance_referendum_typed(
    "ref-1", canonical_auth=canonical_auth
)
tally = client.get_governance_tally_typed("ref-1", canonical_auth=canonical_auth)
locks = client.get_governance_locks_typed("ref-1", canonical_auth=canonical_auth)
unlock_stats = client.get_governance_unlock_stats_typed(
    canonical_auth=canonical_auth
)

print(protected, referendum.found)
print(tally.approve, list(locks.locks), unlock_stats.expired_locks_now)

# Account-authenticated runtime reads use the same canonical request proof.
abi = client.get_runtime_abi_active_typed(canonical_auth=canonical_auth)
# The ABI hash itself is a public read.
abi_hash = client.get_runtime_abi_hash_typed()
runtime_metrics = client.get_runtime_metrics_typed(canonical_auth=canonical_auth)
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

print(abi, abi_hash, runtime_metrics)
print(capabilities.abi_version)
```

Créez un client distinct pour les lectures d’opérateur. Chargez à l’exécution la clé d’opérateur inscrite sur la liste d’autorisation et liez-la au `NetworkId` exact de Taira ; les jetons d’accès et `x-api-token` ne remplacent pas cette signature :

```python
import os

from iroha_python import Ed25519KeyPair, NetworkId, OperatorSigningContext

operator_pair = Ed25519KeyPair.from_private_key(
    bytes.fromhex(os.environ["IROHA_OPERATOR_PRIVATE_KEY_HEX"])
)
operator_client = create_torii_client(
    TORII_URL,
    operator_signing_context=OperatorSigningContext(
        TAIRA_NETWORK_ID,
        operator_pair,
    ),
)
```

Un réseau modifie son environnement d'exécution au moyen d'ensembles de modifications que le Parlement SORA planifie. Le client signe ces requêtes d'opérateur avec son `OperatorSigningContext`. Les appels de liste et de consultation de la version renvoient des rapports. Les appels de proposition, d'annulation et d'attestation ne font que préparer des instructions : signez et soumettez les `tx_instructions` renvoyées dans une transaction distincte.

```python
import json
from pathlib import Path

# The committed selection, its validator committee, and every recorded change set.
upgrades = operator_client.list_runtime_upgrades_typed()
print(upgrades.selection_id_hex, len(upgrades.committee), len(upgrades.items))
# The node's release and whether it executes each committed or scheduled selection.
print(operator_client.get_runtime_release())

# The predecessor is the selection projected for this change set's effective
# height. The proposal supplies endorsements separately (an empty list when the
# root has no provenance policy).
change_set = json.loads(Path("change-set.json").read_text())
endorsements = json.loads(Path("endorsements.json").read_text())
proposal = operator_client.propose_runtime_upgrade_typed(change_set, endorsements)
print(proposal.tx_instructions)

# For a scheduled change set: draft its withdrawal, or have this node sign its
# support with its own validator key.
scheduled = next(
    (item for item in upgrades.items if item.status.kind == "Scheduled"), None
)
if scheduled is not None:
    cancellation = operator_client.cancel_runtime_upgrade_typed(scheduled.id_hex)
    attestation = operator_client.attest_runtime_upgrade_typed(scheduled.id_hex)
```

La signature d’opérateur n’accorde aucune permission sur la chaîne. Le compte qui soumet une proposition doit détenir `CanProposeRuntimeChangeSet`. Le nœud n’atteste qu’une sélection suivante que sa version exécute, et seulement tant que sa clé est celle d’un membre du comité. Il n’existe pas d’appel d’activation : le réseau active lui-même un lot de changements approuvé. Pour le préavis, les signatures d’approbation et les règles d’activation, voir [Étapes d’un lot de changements](/fr/blockchain/governance.md#stages-of-a-change-set).

## Statut, consensus et télémétrie du réseau {#status-consensus-and-network-telemetry}

```python
# `/status` is the public node snapshot endpoint on Taira.
status = client.request_json("GET", "/status", expected_status=(200,))
print(status["blocks"], status["txs_approved"])

# Sumeragi and time-status endpoints use the operator client configured above.
sumeragi = operator_client.get_sumeragi_status_typed()
print(sumeragi.height, sumeragi.view, sumeragi.committed_height)

time_now = client.get_time_now()
time_status = operator_client.get_time_status()
for sample in time_status.samples:
    print(sample.peer, sample.last_offset_ms, sample.last_rtt_ms)
print(time_now.now_ms)

# Connect aggregate status is operator-authenticated. Individual sessions use
# `/v1/connect/status?sid=...` with their management bearer token instead.
connect_status = operator_client.get_connect_status_typed()
if connect_status is not None:
    print(connect_status.enabled, connect_status.sessions_active)
```

## Utilitaires SoraFS, UAID et Kaigi {#sorafs-uaid-and-kaigi-helpers}

Ces utilitaires sont disponibles lorsque le nœud cible expose les points de terminaison SORA Nexus correspondants. Considérez une liste vide comme une réponse valide : le testnet public Taira peut avoir activé la route sans disposer de données pour le manifeste d’exemple ou l’UAID.

```python
# SoraFS status queries are reads scoped by manifest and status. The result is
# the Norito-encoded response.
por_status = client.get_sorafs_por_status(manifest_hex="ab" * 32, status="verified")
print(len(por_status), "bytes")

# UAID helpers inspect wallet and data space bindings for one identifier.
uaid = "uaid:" + "aabb" * 16
bindings = client.get_uaid_bindings_typed(uaid)
print(len(bindings.dataspaces))

for record in client.uaid_manifests(uaid).iter(filter=F.dataspace_id == 11):
    print(record.manifest_hash, record.status)

# Kaigi relay health is an operator snapshot, even though it is read-only.
health = operator_client.get_kaigi_relays_health_typed()
print(health.healthy_total, health.failovers_total)
```

## Utilitaires Norito RPC et GPU {#norito-rpc-and-gpu-helpers}

Utilisez `NoritoRpcClient` lorsque vous disposez déjà d’octets Norito et devez appeler un point de terminaison Torii binaire. L’exemple nécessite une enveloppe signée provenant d’un modèle de transaction précédent :

```python
from iroha_python import NoritoRpcClient, NoritoRpcConfig

# Use the binary RPC client for endpoints that expect Norito bytes.
with NoritoRpcClient(NoritoRpcConfig(TORII_URL, timeout=5.0)) as rpc:
    response_bytes = rpc.call(
        "/v1/pipeline/transactions",
        envelope.signed_transaction_versioned,
    )
    print(len(response_bytes))
```

Les fonctions utilitaires CUDA renvoient `None` lorsque le backend n’est pas disponible, ce qui permet aux applications de se replier sur des implémentations scalaires :

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Couverture actuelle {#current-coverage}

Le SDK Python comprend des fonctions utilitaires pour :

- les parcours de soumission, de statut, de requête et d’administration Torii
- des constructeurs d’instructions typés pour les ISI courantes et les extensions propres à un domaine
- les brouillons de transaction, les manifestes, la signature et le traitement des enveloppes de transactions signées
- les flux d’événements en direct et les filtres typés ; les flux de blocs finalisés fournissent l’historique complet
- les lectures d’abonnements et les brouillons d’abonnement non signés
- les constructeurs d’appels Kaigi privés et typés ; voir [Kaigi](/fr/guide/tutorials/kaigi.md)
- les adresses de compte, les fonctions de signature pour tous les algorithmes, les allers-retours multihash, SM2, GOST, ML-DSA, BLS et la gestion des clés confidentielles
- les URI, les sessions, les trames, les fonctions de chiffrement et l’administration du registre de Connect
- des surcouches pour les points de terminaison de gouvernance, de mise à niveau de l’environnement d’exécution, Sumeragi, d’administration du nœud, SoraFS, UAID et Kaigi, lorsque le nœud expose ces fonctionnalités

Il n’a ni portefeuille d’espèces hors ligne Kagemusha, ni constructeurs de séquestre de place de marché, ni fonction utilitaire qui obtienne un devis et signe avec une clé autre qu’Ed25519.

## Références du dépôt en amont {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Ces fichiers sont la source de référence de l’interface Python dans la révision épinglée de l’espace de travail.
