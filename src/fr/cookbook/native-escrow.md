---
translation_locale: fr
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Séquestre natif d’actifs {#native-asset-escrow}

## Résultat {#outcome}

Choisissez entre un séquestre de place de marché et un verrou d’actifs lié à une destination, exécutez le cycle de vie typé actuel en Rust ou en Python, liez chaque nouvelle tentative sur un verrou au montant restant que vous avez réellement observé et compilez depuis JavaScript l’interface de séquestre native de Kotodama.

## Prérequis {#prerequisites}

- Une définition d’actif numérique et un initiateur ou vendeur qui en possède une quantité suffisante.
- Un compte I105 approvisionné, à clé unique, pour chaque partie qui soumet une étape. Chaque partie paie les frais de réseau de ses propres transactions.
- Le SDK Rust ou Python actuel, issu du commit Iroha `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`.
- Pour l’exemple du compilateur JavaScript, Node.js 24 ainsi qu’un paquet `@iroha/iroha-js` compilé localement et son `iroha_js_host` natif ; suivez la [compilation du SDK JavaScript depuis les sources](/fr/guide/tutorials/javascript.md#build-from-source). Les builds pour navigateur doivent fournir `compilerUrl` au lieu de charger le module natif.
- Un réseau local généré avec [Lancer Iroha](/fr/get-started/launch-iroha.md), ou un autre réseau sur lequel les parties détiennent l’actif. Les propriétaires d’actifs peuvent utiliser le cycle de vie ordinaire lorsque la politique de leur actif l’autorise. La résolution d’un litige exige la permission globale `CanResolveEscrowDispute`.

Le séquestre de place de marché modélise le vendeur, l’acheteur, le paiement hors chaîne et la libération. Les verrous génériques désignent une destination et, éventuellement, une autorité de libération distincte ; ils prennent en charge le tirage partiel, l’annulation et l’expiration.

## Étapes {#steps}

### 1. Mener à bien un séquestre de place de marché avec Rust {#_1-complete-a-marketplace-escrow-with-rust}

Cette fonction reçoit de vrais ID typés et de vrais clients. Elle ouvre un séquestre de 40 unités, laisse l’acheteur l’accepter et signaler le paiement hors chaîne, puis laisse le vendeur libérer la garde. Chaque soumission désigne l’autorité comme payeur des frais au moyen de `FeePaymentIntent`, et `submit` rend la main une fois que la transaction est Applied.

```rust
use eyre::{Result, ensure};
use iroha::{
    blocking::Client,
    crypto::Hash,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};

fn complete_marketplace_escrow(
    seller: &Client,
    buyer: &Client,
    escrow_id: EscrowId,
    asset_definition: AssetDefinitionId,
) -> Result<AssetEscrowRecord> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition,
            Quantity::from(40_u64),
            vec![Hash::new("cookbook-fiat-invoice")],
        ),
        fee.clone(),
    )?;
    buyer.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    let record = seller
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?;
    ensure!(record.status == AssetEscrowStatus::Released);
    Ok(record)
}
```

`EscrowId::new(Hash::new("your-offer-name"))` dérive un ID de séquestre à partir d’un nom. Le compte de garde est géré par le registre. L’octroi d’une permission ordinaire de transfert d’actif ne permet pas de vider une garde active en dehors du cycle de vie du séquestre.

### 2. Créer un verrou générique et effectuer un tirage partiel avec Python {#_2-open-and-partially-draw-a-generic-lock-with-python}

L’autorité de libération interroge l’enregistrement natif signé avant d’effectuer un tirage. Passer ce `remaining_amount` exact assure un contrôle de concurrence optimiste : une demande parallèle périmée est rejetée au lieu de débiter la garde deux fois.

Créez le client pour un seul réseau exact, comme dans le [tutoriel Python](/fr/guide/tutorials/python.md) :

```python
import os

from iroha_python import LocalSigningContext, NetworkId, create_torii_client

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    chain_discriminant=753,
)
```

La fonction reçoit ce client, les ID de compte des parties et les octets bruts de leurs clés privées. Le SDK dérive l’ID de séquestre du registre en hachant le texte `escrow_id`.

```python
import secrets
import time
from decimal import Decimal


def escrow_status(record):
    status = record["status"]
    if isinstance(status, dict):
        return status.get("status", status.get("kind"))
    return str(status)


def open_and_draw_lock(
    *,
    client,
    network_id,
    opener,
    opener_private_key,
    release_authority,
    release_private_key,
    destination,
    asset_definition_id,
):
    escrow_id = f"cookbook_lock_{secrets.token_hex(12)}"

    client.open_asset_lock_and_wait(
        authority=opener,
        private_key=opener_private_key,
        escrow_id=escrow_id,
        asset_definition_id=asset_definition_id,
        destination=destination,
        amount="10",
        release_authority=release_authority,
        expires_at_ms=int(time.time() * 1000) + 3_600_000,
        wait=True,
    )

    before = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )
    client.drawdown_asset_lock_and_wait(
        authority=release_authority,
        private_key=release_private_key,
        escrow_id=escrow_id,
        amount="4",
        expected_remaining_amount=before["remaining_amount"],
        wait=True,
    )
    after = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )

    assert escrow_status(before) == "Locked"
    assert Decimal(str(before["remaining_amount"])) == Decimal("10")
    assert escrow_status(after) == "Locked"
    assert Decimal(str(after["remaining_amount"])) == Decimal("6")
    return escrow_id, after
```

Le compte signataire paie les frais, sauf si vous passez un `fee_payment`.

Le SDK Python peut effectuer la requête automatiquement lorsque `expected_remaining_amount` est omis, mais passer la valeur observée rend la condition économique signée visible dans le code de l’application.

Pour les parcours de verrou en Rust, les constructeurs actuels exigent aussi le montant observé :

```rust
let before = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
release_authority.submit(
    DrawdownAssetLock::new(
        lock_id,
        Quantity::from(4_u64),
        before.remaining_amount,
    ),
    FeePaymentIntent::authority(Vec::new(), None),
)?;

let current = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
opener.submit(
    CancelAssetLock::new(lock_id, current.remaining_amount),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

`DrawdownAssetLock::new` prend trois valeurs ; `CancelAssetLock::new` en prend deux. Les deux rejettent la demande lorsque le verrou détient un montant différent.

### 3. Compiler l’interface de séquestre Kotodama depuis JavaScript {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript n'a pas besoin d'inventer des instructions natives non typées. Le compilateur actuel expose les fonctions intégrées de séquestre du registre de la blockchain à Kotodama ; le déploiement suit ensuite [Créer et déployer un contrat intelligent](./smart-contracts.md). Le point d'entrée `open_offer` est `authorize(Admin)` ; l'exécuteur exige donc que son appelant détienne `CanUseContractPermission` pour l'adresse déployée et `permission: "Admin"`.

Enregistrez ceci sous le nom `native_escrow.ko` :

```kotodama
seiyaku NativeEscrowAitai {
    permission Admin;
    error enum EscrowError {
        NonPositiveAmount = 1,
    }

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        require(amount > 0, EscrowError::NonPositiveAmount);
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
```

Enregistrez le code suivant sous le nom `compile-native-escrow.mjs` et utilisez-le pour compiler ces sources exactes depuis Node.js :

```js
import { readFile } from 'node:fs/promises'
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = await readFile('./native_escrow.ko', 'utf8')

const result = await compileKotodamaProgram(source, {
  sourceName: 'native_escrow.ko',
})
if (!result.ok) {
  throw new Error(JSON.stringify(result.diagnostics, null, 2))
}
console.log({
  codeHashHex: result.output.codeHashHex,
  entrypoints: result.output.manifest.entrypoints.map(({ name }) => name),
})
```

Exécutez-le depuis l’environnement du paquet compilé à partir des sources, décrit dans les prérequis :

```bash
node ./compile-native-escrow.mjs
```

## Vérifier {#verify}

Pour le séquestre de place de marché, interrogez `FindAssetEscrowById` et les avoirs des deux parties dans l’actif après la libération. L’enregistrement doit être `Released`, désigner l’acheteur qui a accepté et ne montrer aucune garde restante. Pour le verrou Python ci-dessus, conservez l’ID renvoyé et répétez la requête signée :

```python
record = client.get_asset_escrow(
    escrow_id=escrow_id,
    network_id=network_id,
    authority=release_authority,
    private_key=release_private_key,
)
assert escrow_status(record) == "Locked"
assert Decimal(str(record["remaining_amount"])) == Decimal("6")
```

Interrogez aussi l’avoir de la destination dans l’actif et confirmez qu’il a augmenté de quatre unités. Un reçu de transaction sans l’enregistrement de séquestre ni l’état final de la destination constitue une vérification incomplète.

## Dépannage {#troubleshooting}

- `Not permitted` à l’ouverture signifie généralement que l’autorité ne peut pas transférer l’actif sélectionné vers la garde. La résolution des litiges est soumise à la permission globale distincte `CanResolveEscrowDispute`.
- `asset lock remaining amount changed since the drawdown was prepared` (ou `...since the cancellation was prepared`) est un conflit de concurrence optimiste. Interrogez à nouveau l'enregistrement, décidez si l'autre retrait/annulation était intentionnel, et signez une nouvelle instruction uniquement si le nouvel état est acceptable.
- Seule l’autorité de libération configurée peut effectuer un tirage sur un verrou de confiance. La destination ne peut pas le libérer au seul motif qu’elle recevra les fonds.
- La libération d’un séquestre de place de marché n’est valide qu’après l’acceptation et le passage à l’état de paiement envoyé ; l’annulation est limitée aux états antérieurs du cycle de vie.
- L’expiration utilise l’heure du registre, qui fait autorité. Ne considérez pas un délai mesuré avec l’heure système locale comme la preuve que `ExpireAssetLock` réussira.
- Un échec lié aux frais concerne la partie qui soumet cette étape du cycle de vie. Approvisionnez séparément l’acheteur, le vendeur ou initiateur et l’autorité de libération.

## Sources et documentation connexe {#source-and-related-docs}

- [Modèle d’instructions du séquestre natif au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Tests d’intégration du séquestre natif au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Méthodes de séquestre du client Python au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Exemple Kotodama de séquestre natif au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Séquestre natif d’actifs](/fr/blockchain/escrow.md)
- [Actifs fongibles](./fungible-assets.md)
- [Permissions et rôles](./permissions-and-roles.md)
