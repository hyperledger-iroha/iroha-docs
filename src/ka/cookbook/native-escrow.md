---
translation_locale: ka
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# აქტივების ჩაშენებული ესქროუ {#native-asset-escrow}

## შედეგი {#outcome}

აირჩიეთ მარკეტპლეისის ესქროუ ან მიმღებზე მიბმული აქტივის ჩაკეტვა, შეასრულეთ მიმდინარე ტიპიზებული სასიცოცხლო ციკლი Rust-ით ან Python-ით, ჩაკეტვის ყოველი ხელახალი ცდა თქვენს მიერ ნანახ დარჩენილ ოდენობას მიაბით და Kotodama-ს ესქროუს ჩაშენებული ფუნქციები JavaScript-დან დააკომპილირეთ.

## წინაპირობები {#prerequisites}

- აქტივის რიცხვითი განსაზღვრება და ჩაკეტვის შემქმნელი ან გამყიდველი, რომელიც საკმარის რაოდენობას ფლობს.
- ერთგასაღებიანი დაფინანსებული I105 ანგარიში ყოველი მხარისთვის, რომელიც ნაბიჯს აგზავნის. თითოეული მხარე საკუთარი ტრანზაქციების ქსელურ საკომისიოს თავად იხდის.
- მიმდინარე Rust ან Python SDK Iroha-ს კომიტიდან `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`.
- JavaScript კომპილატორის მაგალითისთვის — Node.js 24, ლოკალურად აწყობილი პაკეტი `@iroha/iroha-js` და მისი ნატიური `iroha_js_host`; მიჰყევით გვერდს [JavaScript SDK-ის საწყისი კოდიდან აწყობა](/ka/guide/tutorials/javascript.md#build-from-source). ბრაუზერის აწყობებმა ნატიური ჰოსტის ჩატვირთვის ნაცვლად `compilerUrl` უნდა მიუთითოს.
- გენერირებული ლოკალური ქსელი გვერდიდან [Iroha-ს გაშვება](/ka/get-started/launch-iroha.md) ან სხვა ქსელი, სადაც მხარეები აქტივს ფლობენ. აქტივის მფლობელებს ჩვეულებრივი სასიცოცხლო ციკლის გამოყენება შეუძლიათ, თუ აქტივის პოლიტიკა ამას უშვებს. დავის გადასაწყვეტად საჭიროა გლობალური უფლება `CanResolveEscrowDispute`.

მარკეტპლეისის ესქროუ აღწერს გამყიდველს, მყიდველს, ჯაჭვის გარეთ გადახდასა და გაცემას. ზოგადი ჩაკეტვა ასახელებს მიმღებს და, სურვილისამებრ, გაცემის ცალკე უფლებამოსილ ანგარიშს; ის უჭერს მხარს თანხის ნაწილობრივ გაცემას, გაუქმებასა და ვადის ამოწურვას.

## ნაბიჯები {#steps}

### 1. მარკეტპლეისის ესქროუს დასრულება Rust-ით {#_1-complete-a-marketplace-escrow-with-rust}

ეს ფუნქცია რეალურ ტიპიზებულ ID-ებსა და კლიენტებს იღებს. ის ხსნის ესქროუს 40 ერთეულზე, მყიდველს აძლევს საშუალებას მიიღოს შეთავაზება და მონიშნოს ჯაჭვის გარეთ შესრულებული გადახდა, შემდეგ კი გამყიდველს — შენახული თანხა გასცეს. ყოველი გაგზავნა `FeePaymentIntent`-ით ასახელებს, რომ საკომისიოს უფლებამოსილი ანგარიში იხდის, `submit` კი შედეგს მას შემდეგ აბრუნებს, რაც ტრანზაქცია Applied ხდება.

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

`EscrowId::new(Hash::new("your-offer-name"))` ესქროუს ID-ს სახელიდან გამოიყვანს. შენახვის ანგარიშს რეესტრი მართავს. აქტივის გადარიცხვის ჩვეულებრივი ტოკენის მინიჭება აქტიურად შენახული თანხის ესქროუს სასიცოცხლო ციკლის გვერდის ავლით გატანის საშუალებას არ იძლევა.

### 2. ზოგადი ჩაკეტვის შექმნა და თანხის ნაწილობრივი გაცემა Python-ით {#_2-open-and-partially-draw-a-generic-lock-with-python}

გაცემის უფლებამოსილი ანგარიში თანხის ნაწილობრივ გაცემამდე რეესტრის ჩანაწერს ხელმოწერილი მოთხოვნით კითხულობს. ზუსტად ამ `remaining_amount`-ის გადაცემა ოპტიმისტურ პარალელურობას უზრუნველყოფს: მოძველებული პარალელური მოთხოვნა უარიყოფა და შენახულ თანხას ორჯერ აღარ ჩამოეჭრება.

შექმენით კლიენტი ერთი კონკრეტული ქსელისთვის, როგორც გვერდზე [Python-ის პრაქტიკული გაკვეთილი](/ka/guide/tutorials/python.md):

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

ფუნქცია იღებს ამ კლიენტს, მხარეების ანგარიშების ID-ებსა და პირადი გასაღებების დაუმუშავებელ ბაიტებს. რეესტრში გამოყენებულ ესქროუს ID-ს SDK ტექსტის `escrow_id` დაჰეშვით გამოიყვანს.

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

საკომისიოს ხელმომწერი ანგარიში იხდის, თუ `fee_payment`-ს არ გადასცემთ.

თუ `expected_remaining_amount` გამოტოვებულია, Python SDK-ს მოთხოვნის ავტომატურად გაგზავნა შეუძლია, მაგრამ ნანახი მნიშვნელობის გადაცემა ხელმოწერილ ეკონომიკურ წინაპირობას აპლიკაციის კოდში თვალსაჩინოს ხდის.

Rust-ში ჩაკეტვებთან მუშაობისას მიმდინარე კონსტრუქტორებსაც სჭირდება ნანახი ოდენობა:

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

`DrawdownAssetLock::new` სამ მნიშვნელობას იღებს; `CancelAssetLock::new` — ორს. ორივე უარყოფს მოთხოვნას, თუ ჩაკეტილი თანხა მითითებულისგან განსხვავდება.

### 3. Kotodama-ს ესქროუს ინტერფეისის კომპილაცია JavaScript-იდან {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript-ს არ სჭირდება ტიპიზაციის გარეშე ნატიური ინსტრუქციების მოგონება. მიმდინარე კომპილატორი Kotodama-ს რეესტრის ესქროს ჩაშენებულ ფუნქციებს აწვდის; განთავსება შემდეგ მიჰყვება გვერდს [ჭკვიანი კონტრაქტის აგება და განთავსება](./smart-contracts.md). `open_offer` შესასვლელი წერტილი არის `authorize(Admin)`, ამიტომ აღმასრულებელი მოითხოვს, რომ მის გამომძახებელს ჰქონდეს `CanUseContractPermission` განთავსებული მისამართისა და `permission: "Admin"`-ისთვის.

შეინახეთ ეს ფაილში `native_escrow.ko`:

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

შემდეგი კოდი შეინახეთ ფაილში `compile-native-escrow.mjs` და ზუსტად ეს საწყისი კოდი Node.js-დან მისი მეშვეობით დააკომპილირეთ:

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

გაუშვით ის საწყისი კოდიდან აწყობილი პაკეტის გარემოში, რომელიც წინაპირობებშია აღწერილი:

```bash
node ./compile-native-escrow.mjs
```

## შემოწმება {#verify}

მარკეტპლეისის ესქროუსთვის გაცემის შემდეგ მოითხოვეთ `FindAssetEscrowById` და ორივე მხარის აქტივების ბალანსები. ჩანაწერი უნდა იყოს `Released`, ასახელებდეს მყიდველს, რომელმაც პირობები მიიღო, და შენახული ნაშთი აღარ უნდა ჰქონდეს. ზემოთ მოცემული Python-ის ჩაკეტვისთვის შეინახეთ დაბრუნებული ID და გაიმეორეთ ხელმოწერილი მოთხოვნა:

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

ასევე მოითხოვეთ მიმღების აქტივის ბალანსი და დარწმუნდით, რომ ის ოთხი ერთეულით გაიზარდა. ტრანზაქციის ქვითარი ესქროუს ჩანაწერისა და მიმღების მიღებული მდგომარეობის გარეშე არასრული შემოწმებაა.

## პრობლემების აღმოფხვრა {#troubleshooting}

- გახსნისას `Not permitted` ჩვეულებრივ ნიშნავს, რომ უფლებამოსილ ანგარიშს არჩეული აქტივის შესანახად გადარიცხვა არ შეუძლია. დავის გადაწყვეტას ცალკე გლობალური უფლება `CanResolveEscrowDispute` სჭირდება.
- `asset lock remaining amount changed since the drawdown was prepared` (ან `...since the cancellation was prepared`) ოპტიმისტური კონკურენტულობის კონფლიქტია. ჩანაწერი ხელახლა მოითხოვეთ, გადაწყვიტეთ, იყო თუ არა სხვა გამოტანა/გაუქმება განზრახული, და ახალ ინსტრუქციას ხელი მოაწერეთ მხოლოდ მაშინ, თუ ახალი მდგომარეობა მისაღებია.
- სანდო ჩაკეტვიდან თანხის ნაწილობრივ გაცემა მხოლოდ გაცემის კონფიგურირებულ უფლებამოსილ ანგარიშს შეუძლია. მიმღები მას მხოლოდ იმიტომ ვერ გასცემს, რომ თანხას თავად მიიღებს.
- მარკეტპლეისის ესქროუს გაცემა მხოლოდ მიღებისა და გადახდის გაგზავნის მდგომარეობის შემდეგ არის დასაშვები; გაუქმება სასიცოცხლო ციკლის უფრო ადრეული მდგომარეობებით შემოიფარგლება.
- ვადის ამოწურვა რეესტრის ავტორიტეტულ დროს ეყრდნობა. ლოკალური სისტემური საათის ტაიმაუტი ნუ მიგაჩნიათ იმის მტკიცებულებად, რომ `ExpireAssetLock` წარმატებით შესრულდება.
- საკომისიოს შეცდომა იმ მხარეს ეხება, რომელიც სასიცოცხლო ციკლის ამ ნაბიჯს აგზავნის. მყიდველი, გამყიდველი ან ჩაკეტვის შემქმნელი და გაცემის უფლებამოსილი ანგარიში ცალ-ცალკე დააფინანსეთ.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [ჩაშენებული ესქროუს ინსტრუქციების მოდელი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [ჩაშენებული ესქროუს ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Python კლიენტის ესქროუს მეთოდები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Kotodama-ს ჩაშენებული ესქროუს ნიმუში დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [აქტივების ჩაშენებული ესქროუ](/ka/blockchain/escrow.md)
- [ურთიერთჩანაცვლებადი აქტივები](./fungible-assets.md)
- [უფლებები და როლები](./permissions-and-roles.md)
