use std::env;

use iroha::{
    blocking::Client,
    client::{AccountTransactionDraft, FeeQuoteRequest},
    config::Config,
    data_model::{
        prelude::{AccountId, AssetDefinitionId, AssetId, InstructionBox, Transfer},
        transaction::FeePaymentIntent,
    },
};

fn main() -> eyre::Result<()> {
    let client = Client::new(Config::load_file("localnet/client.toml")?)?;
    let account = client.account_client();
    let sender = client.client().account().clone();
    let asset: AssetDefinitionId = env::var("IROHA_ASSET_DEFINITION")?.parse()?;
    let recipient = AccountId::parse_encoded(&env::var("IROHA_RECIPIENT")?)?;
    let transfer = Transfer::asset_quantity(AssetId::new(asset, sender), 1_u32, recipient);
    let instructions: Vec<InstructionBox> = vec![transfer.into()];

    let mut payload = account.prepare_transaction(AccountTransactionDraft::new(
        instructions,
        FeePaymentIntent::authority(Vec::new(), None),
        Default::default(),
    ))?;
    let quote = client.quote_fees(FeeQuoteRequest::AccountSignature { payload: &payload })?;
    payload.fee_payment = quote.intent;

    let signed = account.sign_transaction(payload)?;
    println!("Submitting {}", signed.hash());
    client.submit_transaction_and_wait(&signed)?;
    Ok(())
}
