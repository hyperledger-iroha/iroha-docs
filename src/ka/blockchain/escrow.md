---
translation_locale: ka
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# აქტივების ჩაშენებული ესქროუ {#native-asset-escrow}

ჩაშენებული ესქროუ რიცხვითი აქტივების შენახვის მექანიზმია, რომელსაც რეესტრი მართავს. აქტივების აპლიკაციის ანგარიშზე გაგზავნისა და ამ ანგარიშის დაცვის აპლიკაციის კოდისთვის მინდობის ნაცვლად, ესქროუს ISI ღირებულებას პროტოკოლის დეტერმინისტულ შემნახველ ანგარიშზე გადაიტანს და ესქროუს სასიცოცხლო ციკლს გლობალურ მდგომარეობაში აღრიცხავს.

ჩაშენებული ესქროუ გამოიყენეთ მარკეტპლეისის ანგარიშსწორებისთვის, ჯაჭვის გარეთ გადახდების Aitai-ს ტიპის კოორდინაციისთვის, ეტაპობრივი ჩაკეტვებისთვის და გადახდებისთვის, რომლებიც მაშინ გაიცემა, როცა დასახელებული ანგარიშები პირობების შესრულებას დაამოწმებენ. ყოველი ჩანაწერი რეესტრის საჯარო მდგომარეობაა.

## ცნებები {#concepts}

| ცნება | აღწერა |
| --- | --- |
| `EscrowId` | გამომძახებლის არჩეული იდენტიფიკატორი, რომელიც ჰეშს შეიცავს. ის უნიკალური უნდა იყოს ქსელის ყველა ესქროუსა და ჩაკეტვას შორის. |
| `AssetEscrowRecord` | ერთი ესქროუს ან ჩაკეტვის ჩანაწერი. მისი სახეა `Marketplace`, `Lock` ან `Conditional`. |
| შემნახველი ანგარიში | პროტოკოლის დეტერმინისტული ანგარიში, რომელიც ქსელის ID-დან, ესქროუს ID-დან და აქტივის განსაზღვრებიდან გამოითვლება. მისი გასაღები არავის აქვს. |
| მტკიცებულებების ჰეშები | მტკიცებულებების ჰეშებმა შეიძლება მიუთითოს ინვოისებზე, გადაწყვეტილებებზე, შეტყობინებებზე, საცავის მანიფესტებსა და ჯაჭვის გარეთ არსებულ სხვა მტკიცებულებებზე. თავად მტკიცებულების შიგთავსი ესქროუს ჩანაწერში არ ინახება. |

ჩანაწერები შეიცავს გამყიდველს, არასავალდებულო მყიდველს, აქტივის განსაზღვრებას, სრულ ოდენობას, შემნახველ ანგარიშს, სასიცოცხლო ციკლის სტატუსს, ქცევის სახეს, დარჩენილ ოდენობას, გაცემის არასავალდებულო უფლებამოსილ ანგარიშს, ვადის ამოწურვის არასავალდებულო დროს, მტკიცებულებების ჰეშებს, პირობებს, დროის ნიშნულებსა და გადაწყვეტის არასავალდებულო დეტალებს.

ესქროუს ოდენობა დადებითი რიცხვითი რაოდენობა უნდა იყოს და აქტივის განსაზღვრების რიცხვით სპეციფიკაციას უნდა შეესაბამებოდეს. სანამ ესქროუ ან ჩაკეტვა აქტიურია, აქტივების ზოგადი გადარიცხვები შემნახველ ანგარიშს ვერ დაცლის; იქიდან თანხა მხოლოდ ქვემოთ აღწერილი ესქროუს ISI-ით გადის. აქტივის განსაზღვრების რეგისტრაციის გაუქმება შეუძლებელია, სანამ მას აქტიური ესქროუ იყენებს.

## მარკეტპლეისის ესქროუ {#marketplace-escrow}

მარკეტპლეისის ესქროუ აქტივის ჯაჭვზე გაცემას ჯაჭვის გარეთ გადახდის ან მიწოდების პროცესთან ათანხმებს.

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | ვინ აგზავნის | შედეგი |
| --- | --- | --- |
| `OpenAssetEscrow` | გამყიდველი | კეტავს გამყიდველის რიცხვით აქტივს პროტოკოლის შენახვაში და ქმნის მარკეტპლეისის ჩანაწერს სტატუსით `Open`. |
| `AcceptAssetEscrow` | მყიდველი | აღრიცხავს მყიდველს და `Open` სტატუსს `Accepted`-ით ცვლის. გამყიდველს საკუთარი ესქროუს მიღება არ შეუძლია. |
| `MarkEscrowPaymentSent` | მიღებული მყიდველი | `Accepted` სტატუსს `PaymentSent`-ით ცვლის მას შემდეგ, რაც მყიდველი თანხას ჯაჭვის გარეთ გადაიხდის. |
| `ReleaseAssetEscrow` | გამყიდველი | `PaymentSent` სტატუსს `Released`-ით ცვლის და ესქროუში არსებულ სრულ ოდენობას მყიდველს გადაურიცხავს. |
| `CancelAssetEscrow` | გამყიდველი | `Open` ან `Accepted` სტატუსს `Cancelled`-ით ცვლის და გამყიდველს თანხას უბრუნებს; ეს მხოლოდ გადახდის მონიშვნამდეა შესაძლებელი. |
| `OpenEscrowDispute` | გამყიდველი ან მიღებული მყიდველი | `Accepted` ან `PaymentSent` სტატუსს `Disputed`-ით ცვლის და მტკიცებულებების ჰეშებს ამატებს. |
| `ResolveEscrowDispute` | ანგარიში, რომელსაც `CanResolveEscrowDispute` აქვს | `Disputed` სტატუსს `Resolved`-ით ცვლის და ოდენობას მყიდველსა და გამყიდველს შორის ყოფს. |

დავის გადაწყვეტისას ოდენობები უარყოფითი არ უნდა იყოს და `buyer_amount + seller_amount` ესქროუს ოდენობას უნდა უდრიდეს. ნულოვანი ნაწილები დასაშვებია, მაგრამ მთლიანი განაწილება ჩაკეტილ ბალანსს სრულად უნდა ფარავდეს.

### Rust მაგალითი {#rust-example}

ეს მაგალითი გულისხმობს, რომ გამყიდველისა და მყიდველის ანგარიშები უკვე არსებობს, აქტივის განსაზღვრება რიცხვითად არის რეგისტრირებული და გამყიდველს საკმარისი ბალანსი აქვს. თითოეული ანგარიში საკუთარი ტრანზაქციის საკომისიოს იხდის. `submit` შედეგს მას შემდეგ აბრუნებს, რაც ტრანზაქცია საბოლოო გახდება.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

შედეგის წასაკითხად იხილეთ [მოთხოვნები და მოვლენები](#queries-and-events).

## აქტივების ზოგადი ჩაკეტვები {#generic-asset-locks}

აქტივების ჩაკეტვა იმავე ტიპის შენახვის ჩანაწერს იყენებს, მაგრამ ის მყიდველისა და გამყიდველის შეთავაზება არ არის. ის თანხას მიმღები ანგარიშისთვის კეტავს და სურვილისამებრ თანხის ნაწილობრივ გასაცემად გაცემის ცალკე უფლებამოსილ ანგარიშს მოითხოვს.

| ISI | ვინ აგზავნის | შედეგი |
| --- | --- | --- |
| `OpenAssetLock` | წყარო ანგარიში | კეტავს დადებით ოდენობას, მიმღებს ჩანაწერში მყიდველად წერს და აყენებს სტატუსს `Locked`. |
| `DrawdownAssetLock` | გაცემის უფლებამოსილი ანგარიში, ხოლო თუ ის დაყენებული არ არის, მიმღები | შენახული ოდენობის დარჩენილ ნაწილს მთლიანად ან ნაწილობრივ მიმღებს გადაურიცხავს. |
| `CancelAssetLock` | ანგარიში, რომელმაც ჩაკეტვა შექმნა | აუქმებს აქტიურ ჩაკეტვას და დარჩენილ ოდენობას ამ ანგარიშს უბრუნებს. |
| `ExpireAssetLock` | ბოლო ვადის შემდეგ ტრანზაქციის ნებისმიერი უფლებამოსილი ანგარიში | ხურავს ვადაგასულ ჩაკეტვას, როცა ბლოკის დრო `expires_at_ms`-ს მიაღწევს, და დარჩენილ ოდენობას ჩაკეტვის შემქმნელს უბრუნებს. ჩაკეტვას, რომელსაც `expires_at_ms` არ აქვს, ვადა ვერ გაუვა. |

`DrawdownAssetLock` და `CancelAssetLock` ორივე შეიცავს დარჩენილ ოდენობას, რომელსაც ხელმომწერი ელოდება. თუ ჩაკეტვა მანამდე სხვა ტრანზაქციამ შეცვალა, ოდენობები არ ემთხვევა და ინსტრუქცია შეცდომით სრულდება. ამიტომ ხელახალი ცდა ორჯერ ვერ გადაიხდის.

სანამ რაიმე ოდენობა რჩება, `DrawdownAssetLock` ჩანაწერს `Locked` სტატუსში ტოვებს. როცა დარჩენილი ოდენობა ნულს მიაღწევს, სტატუსი ხდება `DrawnDown` და ჩანაწერი იხურება.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

ბოლო ვადის მქონე ჩაკეტვისთვის მისი შექმნისას გადაეცით `Some(expires_at_ms)`. ამ დროის შემდეგ ნებისმიერ ანგარიშს შეუძლია `ExpireAssetLock::new(lock_id)`-ის გაგზავნა.

## პირობითი ესქროუ {#conditional-escrow}

პირობითი ესქროუ თანხას კეტავს მანამ, სანამ დასახელებული ანგარიშები, ე.წ. დამმოწმებლები, პირობების სიას არ დაადასტურებენ. თანხის ხელით გაცემა არცერთ მხარეს არ სჭირდება: ბოლო შესაბამისი დამოწმება მთელ თანხას ბენეფიციარს უხდის.

| ISI | ვინ აგზავნის | შედეგი |
| --- | --- | --- |
| `OpenConditionalEscrow` | წყარო ანგარიში | კეტავს დადებით ოდენობას და იწერს ბენეფიციარს, პირობებსა და ვადის ამოწურვის დროს. სტატუსია `Locked`. |
| `AttestEscrowCondition` | პირობაში დასახელებული დამმოწმებელი | იწერს მომდევნო პირობის მნიშვნელობას. ბოლო პირობა სრულ ოდენობას ბენეფიციარს გადასცემს და აყენებს `Released`-ს. |
| `ExpireConditionalEscrow` | ბოლო ვადის შემდეგ ტრანზაქციის ნებისმიერი უფლებამოსილი ანგარიში | სრულ ოდენობას ესქროუს შემქმნელს უბრუნებს და აყენებს `Expired`-ს. |

<FlowScene name="conditionalEscrow">

1. ესქროუს შემქმნელი თანხას კეტავს შემნახველ ანგარიშზე, რომლის სახელითაც ხელს ვერავინ აწერს.
2. თითოეული დამმოწმებელი თავის პირობას რიგის მიხედვით ადასტურებს.
3. ბოლო დადასტურება მთელ თანხას ბენეფიციარს უხდის.
4. თუ მანამდე ბოლო ვადა გავიდა, ესქროუს შემქმნელისთვის თანხის დაბრუნების გაშვება ნებისმიერს შეუძლია.

</FlowScene>

პირობა ორი სახისაა:

- `Oracle` ასახელებს ერთ დამმოწმებელს, რიგით ნომერსა და შემოწმებას. შემოწმებაა `Equals`, რომელიც ლოგიკურ, ტექსტურ ან რაოდენობრივ მნიშვნელობას ადარებს, ან `QuantityAtMost`, რომელიც რაოდენობას მითითებულ ლიმიტამდე იღებს.
- `Within` ადგენს დროის შუალედს, რომელიც ესქროუს შემქმნელი ბლოკიდან აითვლება. ესქროუს ასეთი პირობა მაქსიმუმ ერთი შეიძლება ჰქონდეს.

მოქმედებს შემდეგი წესები:

- ესქროუს აქვს 1-დან 64-მდე პირობა უნიკალური ID-ებით, რომელთაგან ერთი მაინც არის `Oracle`. მას შეიძლება მტკიცებულებების მაქსიმუმ 64 ჰეში ახლდეს.
- რიგითი ნომრები 1-დან იწყება და გამოტოვების გარეშე გრძელდება. დამმოწმებლებმა სწორედ ამ თანმიმდევრობით უნდა იმოქმედონ.
- დამოწმება, რომლის მნიშვნელობაც შემოწმებას ვერ გადის, უარიყოფა და არაფერს ცვლის.
- ბოლო ვადაა `expires_at_ms` ან `Within` შუალედის დასასრული, იმის მიხედვით, რომელი უფრო ადრეა. მის შემდეგ დამოწმებები უარიყოფა.
- ესქროუს შემქმნელს მისი გაუქმება ან შეცვლა არ შეუძლია.

ამ მაგალითში საწყობი მიწოდებას ადასტურებს, შემდეგ კი ინსპექტორი იტყობინება, რომ ტემპერატურა 8 გრადუსს არ აღემატება:

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

პირობითი ესქროუ ატომური ანგარიშსწორების ერთი ნაწილიც შეიძლება იყოს. იხილეთ [ფინანსური ინსტრუმენტები](/ka/blockchain/financial-instruments.md#settlement).

## კონტრაქტის კონტროლქვეშ მყოფი ჩაკეტვები {#contract-controlled-locks}

სმარტ-კონტრაქტს შეუძლია ჰქონდეს ჩაკეტვა, რომლის გადაადგილებაც მხოლოდ ამ კონტრაქტს შეუძლია. გადამხდელი ხელს აწერს კონტრაქტის გამოძახებას, კონტრაქტი კი ჩაკეტვას იმავე ტრანზაქციაში ქმნის. ამის შემდეგ ვერც გადამხდელი და ვერც მიმღები პირდაპირ ვერ შეძლებს თანხის ნაწილის გაცემას, ჩაკეტვის გაუქმებას ან ვადის ამოწურვით დახურვას: ყოველი ცვლილება იმავე განთავსებული კონტრაქტიდან უნდა მოდიოდეს.

Kotodama კონტრაქტები ამ ფუნქციებს იყენებს:

| ფუნქცია | შედეგი |
| --- | --- |
| `ledger::asset_lock::open` | კეტავს ოდენობას გასაღებით, რომელსაც კონტრაქტი ირჩევს. |
| `ledger::asset_lock::drawdown` | დარჩენილ ოდენობას სრულად ან ნაწილობრივ მიმღებს უხდის. |
| `ledger::asset_lock::cancel` | დარჩენილ ოდენობას გადამხდელს უბრუნებს. |
| `ledger::asset_lock::expire` | დარჩენილ ოდენობას `expires_at_ms`-ის შემდეგ აბრუნებს. |

`release_until_ms` ადგენს ბოლო დროს, როცა კონტრაქტს თანხის გაცემა შეუძლია. `cancel_not_before_ms` ადგენს პირველ დროს, როცა მას გაუქმება შეუძლია. ორივე ჩაკეტვის შექმნისას ფიქსირდება. შესაბამისი ISI, მაგალითად `OpenControlledAssetLockV1`, უარიყოფა, როცა მათ ანგარიში კონტრაქტის გამოძახების გარეთ აგზავნის.

## დავები {#disputes}

მარკეტპლეისის ესქროუ დავაში `Accepted` ან `PaymentSent` სტატუსიდან შეიძლება გადავიდეს. დავის გახსნა მხოლოდ ჩანაწერში მითითებულ გამყიდველს ან მყიდველს შეუძლია. გადაწყვეტას სჭირდება `CanResolveEscrowDispute`, რომელიც დავის გადამწყვეტ ანგარიშს პირდაპირ აქვს მინიჭებული ან როლით აქვს მიღებული.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## SDK-ის გამოყენება {#sdk-usage}

SDK ჩაშენებული ესქროუს სხვადასხვა ნაწილს ფარავს. მონაცემთა სრული ტიპიზებული მოდელი Rust-ს აქვს.

| SDK | რა გამოიყენოთ | მოცულობა |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | ესქროუსა და ჩაკეტვის ყველა ინსტრუქცია, მოთხოვნა და მოვლენა. |
| [Python](#python-asset-locks) | `TransactionDraft`-ის მეთოდები და კლიენტის დამხმარე ფუნქციები `*_and_wait` | აქტივების ზოგადი ჩაკეტვები და პირობითი ესქროუ, ასევე ჩანაწერების მოთხოვნები. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | ფუნქციები `build*Instruction` და `compileKotodamaProgram` პაკეტიდან `@iroha/iroha-js/kotodama-compiler` | პირობითი ესქროუ, აქტივის ჩაკეტვის გაუქმება და ესქროუს გამოძახებები Kotodama კონტრაქტებში. |
| [Kotlin / JVM](#kotlin-and-jvm) | `InstructionTemplate` კლასები პაკეტში `org.hyperledger.iroha.sdk.core.model.instructions` | მარკეტპლეისის ესქროუ. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` და დამხმარე ფუნქციები `IrohaSDK.build*Escrow*` | მარკეტპლეისის ესქროუ და აქტივის ჩაკეტვის გაუქმება. |

ქვემოთ მოცემული მაგალითები ინსტრუქციების აგებას ეძღვნება. ანგარიშის დაფინანსება, ხელმოწერების მართვა და ტრანზაქციის გაგზავნა თითოეული SDK-ის ჩვეულებრივ პროცესს მიჰყვება.

### Rust SDK {#rust-sdk}

Rust SDK გამოიყენეთ, როცა ჩაშენებული შესაძლებლობების სრული მოცულობა ან მოთხოვნებისა და მოვლენების მხარდაჭერა გჭირდებათ. ზემოთ მოცემული მაგალითები `iroha::data_model::isi::escrow`-ით აჩვენებს მარკეტპლეისის თანხის გაცემას, ზოგადი ჩაკეტვიდან თანხის ნაწილობრივ გაცემას, პირობით გაცემასა და დავის გადაწყვეტას.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById`-ს `CanReadAllLedgerData` უფლება სჭირდება. გამყიდველს ან მყიდველს, რომელსაც ის არ აქვს, საკუთარი ჩანაწერებისთვის `FindAssetEscrowsBySeller`-ის ან `FindAssetEscrowsByBuyer`-ის გამოყენება შეუძლია.

### აქტივების ჩაკეტვა Python-ით {#python-asset-locks}

Python SDK აქტივების ზოგადი ჩაკეტვებისთვის სრულფასოვან დამხმარე ფუნქციებს იძლევა. გამოიყენეთ ისინი ეტაპობრივი გადახდებისთვის, გაცემის უფლებამოსილი ანგარიშის მიერ თანხის ნაწილობრივ გაცემისთვის, ჩაკეტვის შემქმნელის მიერ გაუქმებისა და ვადის ამოწურვისას თანხის დაბრუნებისთვის. ქსელს კლიენტის კონფიგურაცია ირჩევს, საკომისიოს გადამხდელს კი `fee_payment` განსაზღვრავს.

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

ორმხრივი ჩაკეტვისთვის გამოტოვეთ `release_authority`; მაშინ `drawdown_asset_lock`-ის გაგზავნა მიმღებ ანგარიშს შეეძლება. თუ თანხის ნაწილობრივ გაცემისას `expected_remaining_amount`-ს გამოტოვებთ, კლიენტი ჯერ ჩანაწერს კითხულობს და მის მიმდინარე მნიშვნელობას იყენებს. `cancel_asset_lock_and_wait` ამ არგუმენტს ყოველთვის მოითხოვს.

პირობითი ესქროუსთვის გამოიყენეთ `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` და `expire_conditional_escrow_and_wait`. პირობები ააგეთ `OracleCondition`-ითა და `DeadlineCondition`-ით მოდულიდან `iroha_python.settlement`.

### Kotodama JavaScript-სა და TypeScript-ში {#javascript-and-typescript-kotodama}

JavaScript SDK პირობითი ესქროუს ინსტრუქციებს პირდაპირ აგებს:

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` აგებს ბოლო ვადის შემდეგ თანხის დაბრუნების ინსტრუქციას, `buildCancelAssetLockInstruction` კი აქტივის ზოგად ჩაკეტვას აუქმებს.

მარკეტპლეისის ესქროუსთვის დააკომპილირეთ Kotodama კონტრაქტი, რომელიც `ledger::escrow`-ს იძახებს:

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

დანარჩენი ფუნქციებია `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` და `resolve_dispute`. მარკეტპლეისის სრულ სასიცოცხლო ციკლს [ჩაშენებული ესქროუს ნიმუში](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) მოიცავს.

კომპილატორი თითოეული შესვლის წერტილის წვდომის მეტამონაცემებს მისი ოპერაციებიდან აგენერირებს, ამიტომ წყარო კოდი წვდომის მინიშნებებს არ შეიცავს. ყოველი `kotoage` შესვლის წერტილი ასახელებს `authorize(...)` პოლიტიკას. შესვლის წერტილის გამოძახება არ ანიჭებს რეესტრის იმ ნებართვებს, რომლებიც ესქროს თითოეულ ოპერაციას სჭირდება; ისინი ცალკე მოწმდება.

### Kotlin და JVM {#kotlin-and-jvm}

Kotlin/JVM SDK ჩაშენებულ ესქროუს ინსტრუქციების მორგებული შაბლონებით აღწერს. თითოეული შაბლონი სავალდებულო ველებს ამოწმებს და იძლევა არგუმენტების კანონიკურ ასახვას, რომელსაც ტრანზაქციის ამგები იყენებს.

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

Android-ის Java კოდს შეუძლია Android არტეფაქტის შესაბამისი ამგები ფუნქციების, `NativeEscrowInstructions.*`-ის, გამოყენება.

### Swift და iOS {#swift-and-ios}

Swift SDK ესქროუს ინსტრუქციებს Norito JSON შიგთავსის სახით აგებს. `NativeEscrowInstructionBuilders` პირდაპირ გამოიყენეთ ან გამოიძახეთ შესაბამისი დამხმარე ფუნქცია `IrohaSDK.build*Escrow*`, როცა თქვენს აპლიკაციას `IrohaSDK` ეგზემპლარი უკვე აქვს.

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` აქტივის ზოგად ჩაკეტვას აუქმებს. დავის გადამწყვეტის უფლების ტოკენი ხელმისაწვდომია როგორც `NativeEscrowPermissions.canResolveEscrowDispute`.

## მოთხოვნები და მოვლენები {#queries-and-events}

ესქროუს მოთხოვნები გამოიყენეთ სტატუსის გვერდებისთვის, შეჯერების დავალებებისა და მხარდაჭერის ინსტრუმენტებისთვის:

| მოთხოვნა | დანიშნულება | ვის შეუძლია გაშვება |
| --- | --- | --- |
| `FindAssetEscrowById` | ერთი ესქროუს ან ჩაკეტვის წაკითხვა `EscrowId`-ით. | `CanReadAllLedgerData`-ს მქონე ანგარიშს |
| `FindAssetEscrows` | ესქროუსა და ჩაკეტვის ჩანაწერების ჩამოთვლა. | `CanReadAllLedgerData`-ს მქონე ანგარიშს |
| `FindAssetEscrowsByStatus` | ჩანაწერების ჩამოთვლა `AssetEscrowStatus`-ის მიხედვით. | `CanReadAllLedgerData`-ს მქონე ანგარიშს |
| `FindAssetEscrowsBySeller` | გამყიდველის ან ჩაკეტვის შემქმნელი ანგარიშის მიერ გახსნილი ჩანაწერების ჩამოთვლა. | ამ გამყიდველს |
| `FindAssetEscrowsByBuyer` | მყიდველის მიერ მიღებული მარკეტპლეისის ესქროუების ან იმ ჩაკეტვებისა და პირობითი ესქროუების ჩამოთვლა, რომლებიც მიმღებს უხდის. | ამ მყიდველს |
| `FindAssetEscrowsByAssetDefinitionV1` | ყველა ესქროუს ჩამოთვლა, რომელიც აქტივის ერთ განსაზღვრებას შეიცავს. | აქტივის განსაზღვრების მფლობელს |

პირველ `FindAssetEscrowsByAssetDefinitionV1` მოთხოვნამდე მფლობელი აქტივის ამ განსაზღვრებისთვის ერთხელ აგზავნის `InitializeAssetEscrowReadScopeV1`-ს.

`EscrowEventFilter`-ით ესქროუსა და ჩაკეტვის მოვლენების გამოწერა შესაძლებელია ესქროუს ID-ის, გამყიდველის, მყიდველის, სტატუსისა და მოვლენათა ნაკრების ნიღბის მიხედვით. მოვლენების ოჯახში შედის `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` და `Resolved`. ჩაკეტვიდან თანხის ნაწილობრივი გაცემა `Released` მოვლენას წარმოქმნის.

## საექსპლუატაციო შენიშვნები {#operational-notes}

- დიდი ინვოისები, ჩატის ჟურნალები, გადაწყვეტილებები და აუდიტის მასალა ესქროუს ჩანაწერის გარეთ შეინახეთ და მათი ჰეშები მტკიცებულებად დაურთეთ.
- აპლიკაციებში `EscrowId` სტაბილური წესით გამოთვალეთ, რომ ხელახალმა ცდებმა ერთი და იმავე შეთავაზებისთვის განმეორებული ესქროუ ვერ შექმნას.
- `CanResolveEscrowDispute` მხოლოდ იმ ანგარიშებსა და როლებს მიანიჭეთ, რომლებიც დავების პროცესს მართავს.
- ჯაჭვის გარეთ გადახდის შემოწმება აპლიკაციის პოლიტიკად მიიჩნიეთ. Iroha აღრიცხავს შენახვასა და სასიცოცხლო ციკლის ეტაპებს; ფიატით გადახდებსა და გარე საგადახდო სისტემებს ის თავად არ ამოწმებს.
