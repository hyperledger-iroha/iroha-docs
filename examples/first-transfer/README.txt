First transfer on the generated Iroha localnet
https://docs.iroha.tech/guide/tutorials/#run-the-transfer

1. Use the Iroha checkout named by REVISION in run.py. Build iroha3d,
   iroha and kagami and add their directory to PATH. Use Python 3.11+.
2. For an SDK, follow its installation guide first. Build the JavaScript
   native host in a clean checkout before adding this archive or generating
   ./localnet. The host records the source tree at build time.
3. Start the default four-peer ./localnet at http://127.0.0.1:8080 with
   its disposable client. Extract this archive at the checkout root.
4. Run "python3 first-transfer/run.py cli" from the root. For an SDK,
   replace cli with one of

   rust        cargo builds the project against the local crates
   javascript  build the Node.js 24 native host and dist first
   python      activate the environment containing the SDK and native wheel
   kotlin      publish core-jvm to Maven Local and build the release bridge
   csharp      install .NET 10 and build the release bridge
   swift       use macOS with the validated local NoritoBridge and set
               MOBILE_SDK_APPLE_ARTIFACT_DIR as in the Swift guide

Each run sends 1 XOR plus fees from the generated client to a fresh account.
The recipient's disposable key is discarded. Python, Kotlin and Swift cap fees
at 1 XOR. The other clients request a fee quote. Use only the disposable local
network. Success requires both Applied and an exact recipient balance of
1 XOR. Elapsed time includes sample compilation, submission and verification.
It excludes node and SDK installation and localnet startup.

If a submission times out, check its printed hash before sending anything else.
  iroha --config ./localnet/client.toml tx status --hash '<HASH>' --wait --timeout-ms 60000
