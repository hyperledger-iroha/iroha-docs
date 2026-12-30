---
translation_locale: dz
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+claude-opus-5-6+human-reviewed
---

# SDK སྦྱོང་ཚན་ཚུ {#sdk-tutorials}

ཤོག་ལེབ་འདི་ཚུ་ནང་ ལཱ་གི་ས་སྒོ་ངོ་མ་ལས་བཀྲམ་སྤེལ་འབད་མི་ Iroha 3 ཞབས་ཏོག་ལེན་མིའི་འཛུལ་ས་ཚུ་གི་བཅུད་བསྡུས་བཀོད་ཡོད། དེ་ནང་ཐུམ་སྒྲིལ་གྱི་ཚད་ལྡན་མིང་དང་གཞི་བཙུགས་འབད་ཐངས་ འགོ་བཙུགས་ནི་ལུ་ཉུང་མཐའ་དགོ་པའི་དཔེ་ཚུ་ཚུདཔ་ཨིན།

## འོས་སྦྱོར་འབད་བའི་གོ་རིམ {#recommended-order}

1. [Iroha 3 གཞི་བཙུགས་འབད་ནི](/dz/get-started/install-iroha.md)
2. [Iroha 3 འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md)
3. SDK གཅིག་གདམ་ཁ་རྐྱབ:
   - [Rust](/dz/guide/tutorials/rust.md)
   - [Python](/dz/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/dz/guide/tutorials/javascript.md)
   - [Kotlin དང་ Android དེ་ལས་ Java](/dz/guide/tutorials/kotlin-java.md)
   - [Swift དང་ iOS](/dz/guide/tutorials/swift.md)
   - [C# དང་ .NET](/dz/guide/tutorials/csharp.md)
4. ཞབས་ཏོག་ལེན་མིའི་གློག་རིམ་ཆ་ཚང་ཅིག་གཞི་བསྟུན་འབད་དགོཔ་ད་ [དཔེ་སྟོན་གློག་རིམ་ཚུ](/dz/guide/tutorials/sample-apps.md) བསྐྱར་ཞིབ་འབད།
5. བདེན་ཁུངས་དང་བསྡམས་ཡོད་པའི་ཞལ་འཛོམས་འཁོར་རིམ་གྱི་བྱ་བ་ཚུ་ ངོ་རྟགས་བདེན་དཔྱད་འབད་ཡོད་པའི་རྩིས་དེབ་ཀྱི་གནས་སྟངས་དང་གཅིག་ཁར་མཉམ་སྦྲེལ་འབད་ནི་ལུ་ [Kaigi དབང་ཆ་སྤྲོད་ནི](/dz/guide/tutorials/kaigi.md) ལག་ལེན་འཐབ།
6. གན་རྒྱ་འབྲི་ནིའི་དོན་ལུ་ [Kotodama སྐད་ཡིག་གི་སྐོར་བསྐྱོད་](/dz/guide/tutorials/kotodama.md) འགོ་བཙུགས། དེ་ལས་ སྡེབ་ཐག་ཐོ་མཛོད་ནང་གཏན་སྦྱར་འབད་ཡོད་པའི་རྟེན་ཆ་ཚུ་ལག་ལེན་འཐབ་མི་ ལོག་སྤྱོད་བཏུབ་པའི་ Kotodama འབྱུང་ཁུངས་དཔེ་མཛོད་ཚུ་གི་དོན་ལུ་ [Musubi ཐུམ་སྒྲིལ་ཚུ་](/dz/guide/tutorials/musubi.md) ལག་ལེན་འཐབ།

## SDK གདམ་ནི {#choose-an-sdk}

SDK རེ་རེ་ ཁྱོད་ཀྱིས་མཐུད་མི་མཐུད་མཚམས་དང་འབྱུང་ཁུངས་ཀོཌི་གི་བསྐྱར་བཅོས་གཅིག་པ་ལས་བཟོ་སྐྲུན་འབད།

| SDK | ཐུམ་སྒྲིལ | དགོས་མཁོ | མིང་རྟགས་བཀོད་ནིའི་ལྡེ་མིག་ཨཱལ་གོ་རི་དམ |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` བཟོ་སྐྲུན་གྱིས་ལྕོགས་ཅན་བཟོ་མི་ག་ར |
| Python | `iroha-python` | Python 3.10 ཡན་ཆད | འཐུས་ཀྱི་སྔོན་རྩིས་ཅན་གྱི་ཚོང་འབྲེལ་ལུ་ Ed25519 དང་ གསང་ཡིག་རིག་པའི་གྲོགས་རམ་ཐོག་ལས་ཨཱལ་གོ་རི་དམ་གཞན་ཚུ |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | སྔོན་སྒྲིག་ ML-DSA-65 དང་ Ed25519 ལ་སོགས་པ |
| Kotlin དང་ Java | `core-jvm`, `client-android` | Java 8 API གནས་རིམ་ཡང་ན་ Android API 24 | ML-DSA-65 དང་ Ed25519 ལ་སོགས་པ |
| Swift | `IrohaSwift` | iOS 15 ཡང་ན་ macOS 12, Swift ལག་ཆས་ 5.9 | སྔོན་སྒྲིག་ ML-DSA-65 དང་ Ed25519 ལ་སོགས་པ |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Ed25519 རྐྱངམ་ཅིག |

Rust ཀྲེཊི་མ་གཏོགས་ SDK ག་ར་གིས་རྩིས་ཐོ་དང་ ཨེན་ཀོཌི་ མིང་རྟགས་བཀོད་ནི་གི་ལཱ་ལ་ལུ་ཅིག་ཡང་ན་ཆ་མཉམ་ལུ་ Iroha འབྱུང་ཁུངས་ལས་བཟོ་སྐྲུན་འབད་མི་རང་ལུགས་དཔེ་མཛོད་ལག་ལེན་འཐབ་ཨིན། ཤོག་ལེབ་རེ་རེ་ནང་ག་ཅི་ལུ་དེ་དགོཔ་ཨིན་ན་ཐོ་བཀོད་ཡོད།

## ཐུན་མོང་གི་དཔེ {#the-shared-example}

SDK ཤོག་ལེབ་ག་ར་ནང་ལས་རིམ་ཆུང་ཀུ་གཅིག་ར་ལག་ལེན་འཐབ་ཨིན།

1. Torii མཐུད་ས་གཅིག་ལུ་མཐུད།
2. མཐུད་མཚམས་ཀྱི་གནས་ཚད་དང་རྩིས་ཐོ་ཅིག་གི་ལྷག་ལུས་ཚུ་ལྷག།
3. རྒྱུ་དངོས་ཅིག་གི་ཆ་ཕྲན་གཅིག་སྤོ་སོར་འབད།
4. ཚོང་འབྲེལ་ `Applied` མ་འགྱོ་ཚུན་བསྒུག།
5. ཐོབ་མི་གསརཔ་གི་རྩིས་ལྷག་ `1 XOR` ཨིནམ་ངེས་དཔྱད་འབད།

ཚོང་འབྲེལ་ནང་ཡོངས་འབྲེལ་ག་འདི་གི་དོན་ལུ་ཨིན་ན་བཀོདཔ་ལས་ ཞབས་ཏོག་ལེན་མི་ལུ་མཐུད་སའི་ཁ་སྐོང་ལུ་གནས་གོང་གསུམ་དགོ། དེ་ཚུ་ཡོངས་འབྲེལ་གྱི་ ID དང་ སྒེར་གྱི་ལྡེ་མིག་ ལྡེ་མིག་དེ་གིས་ཚད་འཛིན་འབད་མི་རྩིས་ཐོ་ཨིན། ཡོངས་འབྲེལ་གྱི་ ID དེ་ཡོངས་འབྲེལ་དེ་གི་འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཧེཤ་ཨིན། ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ནང་གི་ `chain` UUID མེན།

### སྤོ་སོར་འབད་ནི {#run-the-transfer}

དང་པ་ SDK བཟོ། JavaScript གི་དོན་ལུ་ རང་བཞིན་ཆ་ཤས་བཟོ་སྐབས་ འགྱུར་བ་མ་འབད་བའི་འབྱུང་ཁུངས་ཐོ་བཀོད་འབད་ཚུགས་ནི་ལུ་ མཛོད་ཁང་གི་འདྲ་བཤུས་གཙང་ཏོག་ཏོ་ཅིག་ལག་ལེན་འཐབ། CLI ལག་ལེན་འཐབ་པ་ཅིན་ SDK བཟོ་ནི་འདི་གོམ་འགྱོ།

[བཟོ་ཡོད་པའི་ཡོངས་འབྲེལ་](/dz/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)འགོ་བཙུགས། ཡིག་མཛོད་འདི་ Iroha མཛོད་ཁང་གི་རྩ་བའི་སྣོད་འཛིན་ནང་སྲུངས།

[འབྱུང་ཁུངས་ཀོཌ་དང་བཅས་པའི་ལས་འགུལ་ཚུ་ཕབ་ལེན་འབད་ནི](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Python 3.11 ཡང་ན་དེ་ལས་གསརཔ་གིས་ མཆོང་ལྡེ་གཅིག་གི་བརྡ་བཀོད་ཚུ་གཡོག་བཀོལ། ཐེངས་རེ་གཡོག་བཀོལཝ་ད་ ཐོབ་མི་གསརཔ་ཅིག་ལུ་ `1 XOR` གཏངམ་ཨིན།

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

མཇུག་གི་གྲལ་ཐིག་གཉིས་ཞིབ་དཔྱད་འབད། རྩིས་ལྷག་སོ་སོར་ངེས་དཔྱད་འབད་ནི་ལུ་ `<RECIPIENT>` གི་ས་གནས་ལུ་ ཐོན་ཡོད་མི་ཁ་བྱང་བཙུགས།

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### ས་གནས་ཡོངས་འབྲེལ་གྲ་སྒྲིག་འབད་ནི {#prepare-a-local-network}

འོག་གི་སྒྲིག་སྟངས་འདི་ ཀོཌ་ཀྱི་ཆ་ཤས་ཚུ་རེ་རེ་བཞིན་གཡོག་བཀོལ་ནི་ལུ་རྐྱངམ་ཅིག་དགོ།

[ས་གནས་ཡོངས་འབྲེལ་བཟོ་སྟེ་འགོ་བཙུགས](/dz/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)། དེ་ལས་ཐོབ་མིའི་ལྡེ་མིག་བཟོ་སྟེ་ དཔེ་ཚུ་གིས་ལྷག་མི་གནས་གོང་ཚུ་ཕྱིར་འདྲེན་འབད། བཟོ་ཡོད་མི་ཞབས་ཏོག་ལེན་མི་ལུ་ Ed25519 ལྡེ་མིག་དང་མ་དངུལ་བཙུགས་ཡོད་པའི་ XOR ལྷག་ལུས་ཡོད།

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

རིམ་སྒྲིག་ནང་ `802620` གིས་ Ed25519 སྒེར་གྱི་ལྡེ་མིག་དང་ `ed0120` གིས་ Ed25519 མི་མང་ལྡེ་མིག་མཚོནམ་ཨིན། སྔོན་རྟགས་རེ་རེའི་ཤུལ་གྱི་བཅུ་དྲུག་གཞི་ཅན་གྱི་ཨང་ཡིག་ 64 དེ་ SDK གིས་ངོས་ལེན་འབད་མི་ལྡེ་མིག་ངོ་མ་ཨིན། རྒྱུ་དངོས་དེ་ XOR ཨིནམ་དང་ཡོངས་འབྲེལ་འདི་གི་འཐུས་ཡང་འདི་གིས་སྤྲོདཔ་ཨིན། རྩིས་ཐོའི་སྔོན་སྒྲིག་སྲིད་བྱུས་ལྟར་ སྤོ་སོར་འབདཝ་ད་ཐོབ་མིའི་རྩིས་ཐོ་བཟོཝ་ཨིན།

::: warning
མཐའ་འཁོར་འགྱུར་ཅན་ནང་ལག་ལེན་འཐབ་སྟེ་བཀོ་བཏུབ་པའི་ལྡེ་མིག་རྐྱངམ་ཅིག་བཙུགས། ལག་ལེན་ངོ་མའི་གློག་རིམ་གྱིས་རང་གི་ལྡེ་མིག་དེ་ལྡེ་མིག་མཛོད་ཡང་ན་གསང་བ་འཛིན་སྐྱོང་འབད་མི་ལས་མངོན་གསལ་འབདཝ་ཨིན།
:::

### གྲུབ་ཡོདཔ་ཟེར་མིའི་གོ་དོན {#what-done-means}

HTTP ཞུ་བ་ངོས་ལེན་འབད་མི་དེ་ཚོང་འབྲེལ་མཇུག་བསྡུ་ཡོདཔ་མེན། མཐུད་མཚམས་ཀྱི་སྤྱིའི་གནས་སྟངས་ནང་ཚོང་འབྲེལ་དེ་སྡེབ་ཚན་ཅིག་ནང་ `Applied` སྦེ་སྟོན་ཞིནམ་ལས་རྐྱངམ་ཅིག་ SDK ག་ར་གིས་མཐར་འཁྱོལ་བའི་སྙན་ཞུ་འབདཝ་ཨིན། `Rejected` དང་ `Expired` གཉིས་འཐུས་ཤོར་མཐའ་བཅད་ཡོད་པའི་གནས་ཚད་ཨིན།

ཕུལ་ཞིནམ་ལས་མཐུད་ལམ་ཆད་པ་ཅིན་ཚོང་འབྲེལ་གྱི་གྲུབ་འབྲས་ག་ཅི་ཨིན་ན་མི་ཤེས། ཚོང་འབྲེལ་གྱི་ཧེཤ་ཉར་བཞག་སྟེ་ ཚོང་འབྲེལ་དེ་གི་གནས་ཚད་ཞུ། ཚོང་འབྲེལ་གཉིས་པ་བཟོ་སྟེ་མ་གཏང་། ཚོང་འབྲེལ་གཉིས་ཆ་ར་ལག་བསྟར་འབད་སྲིད།

## དཔེ་སྟོན་ཚུ {#samples}

འབྱུང་ཁུངས་ངོ་མའི་ལཱ་གི་ས་སྒོ་ནང་ JavaScript ལག་ལེན་དཔེ་མཚོན་དང་ Swift/iOS དང་ Android གི་དཔེ་ཚད་ལས་འགུལ་ དེ་ལས་ C# ཀོན་སོལ་དཔེ་ཚད་ཚུ་ཡོད།

- [དཔེ་སྟོན་གློག་རིམ་ཚུ་གི་སྤྱི་མཐོང་](/dz/guide/tutorials/sample-apps.md)
- [JavaScript གློག་རིམ་ནང་ Kaigi དབང་ཆ་སྤྲོད་ནི](/dz/guide/tutorials/kaigi.md)
- [Kotodama ནང་གྲུབ་འབྲས་ངེས་གཏན་དང་གང་འབྱུང་གནས་གོང](/dz/guide/tutorials/randomness.md)

## ཁུངས་གཏུག་ས {#source-of-truth}

ནཱ་ཡོད་པའི་ SDK ཤོག་ལེབ་ཆ་མཉམ་ད་ལྟོའི་འབྱུང་ཁུངས་ངོ་མའི་ལཱ་གི་ས་སྒོ་ལས་བཏོན་ཡོད:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (Kotlin ལུ་གཙོ་བོར་བཏོན་ཡོད་པའི་ Android འབྲེལ་མཐུད་ཀྱི་ Java འདྲ་བཤུས)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

ཐེ་ཚོམ་ཡོད་པ་ཅིན་ སྣོད་ཐོ་དེ་ཚུ་ནང་གི་ README དང་ཐུམ་སྒྲིལ་གྱི་མེ་ཊ་ཌེ་ཊ་ལུ་གཙོ་རིམ་བྱིན། དེ་ཚུ་ནང་ཁྱོད་ཀྱིས་བཟོ་སྐྲུན་འབད་མི་འབྱུང་ཁུངས་ཀོཌི་གི་ཐོན་རིམ་སྐོར་བཀོད་ཡོད།
