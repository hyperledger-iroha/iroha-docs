# Using Iroha

Iroha records who owns an asset and which transfers succeeded. A wallet lets you review requests and authorize them with your account. You can practice here without creating an account or moving funds.

## Choose a network

Use Taira for practice with test XOR. Minamoto uses real XOR. Each network has separate balances. Check the network in both wallets before you send anything.

In a wallet that supports Taira, create a separate test account. If the wallet offers a faucet, use it to request test XOR. Check the network and amount before you sign. Wait for the balance to appear.

[Claim testnet XOR · CLI](/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Receive a payment

Open the receiving account in your wallet and share its public I105 address. Copy the entire address exactly, including uppercase letters and Japanese characters. Never share a private key or a recovery phrase.

An alias is a readable name for an account. Ask the sender to compare the address their wallet resolves with yours.

<AddressInspector />

The colors separate the network prefix, account identifier and checksum. This diagram only shows the parts. Use your wallet to validate the address and confirm the recipient separately.

## Connect a wallet and send

1. Open a trusted app. Check its name and requested permissions before you accept a connection.
2. Choose the asset and amount. Compare the full recipient address and network in the wallet with the intended destination.
3. Check who pays the fee and the maximum charge. Decline any unexpected request. Approving a connection and approving a payment are separate decisions.
4. Approve once and save the transaction hash. Disconnect the app when you finish.

A fee pays for processing the request. If you send 1 XOR and pay a fee of 0.01 XOR, you spend 1.01 XOR and the recipient gets 1 XOR.

## Practice a transfer

Choose an outcome and walk through a simulated transfer of one test token. The balances and fees are examples. No request leaves this page.

<PaymentPractice />

## Did my payment arrive?

Look up the original hash on the correct network. Check the transaction result and the balance of the exact asset in the receiving account. If the wallet loses its connection, check that same hash before sending again.

[Check a test transaction](/get-started/explore.md#read-a-block)

[Get help with a failed payment](/help/overview.md)

[Learn how accounts and aliases work](/blockchain/accounts.md)
