---
translation_locale: dz
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed
---

# ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/dz/reference/binaries.md)

Iroha CLI དང་ SDK ཞབས་ཏོག་ལེན་མི་ཚུ་གིས་ TOML རིམ་སྒྲིག་ལག་ལེན་འཐབ་ཨིན། ཀོཌི་མཛོད་ནང་ད་ལྟོའི་སྔོན་སྒྲིག་འདི་ `defaults/client.toml` ལུ་བྱིན་ཡོད། གསར་བཟོ་འབད་མི་ས་གནས་ཡོངས་འབྲེལ་ཚུ་གིས་ཡང་དེ་དང་མཐུན་མི་ `client.toml` རང་སོའི་ཕྱིར་འདོན་སྣོད་ཐོ་ནང་འབྲིཝ་ཨིན།

::: details ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་དཔེ་གཞི

<<< @/snippets/client.template.toml

:::

## མཁོ་སྤྲོད་འབད་མི་རིམ་སྒྲིག་ཅིག་བཟོ་བསྐྲུན་འབད། {#build-a-client-configuration}

ཡོངས་འབྲེལ་གདམ་ཁ་རྐྱབས་ཞིནམ་ལས་ འགོ་བཙུགས་ཊེམ་པེལེཊི་ཕབ་ལེན་འབད། ཁྱོད་རའི་འཕྲུལ་ཆས་གུ་ས་གནས་འཛིན་མི་ཚུ་ཚབ་བཙུགས། བཀོལ་སྤྱོད་པ་དང་གཅིག་ཁར་ རིམ་སྒྲིག་དང་ཡོངས་འབྲེལ་ངོས་འཛིན་འབད་མི་ཚུ་བདེན་དཔྱད་འབད། སྒེར་གྱི་ལྡེ་མིག་འདི་ཡིག་སྣོད་སོ་སོ་ཅིག་ནང་བཞག།

<ClientTemplate />

## ས་སྒོ་གཙོ་བོ {#core-fields}

ཉུང་མཐའ་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ནང་སྡེབ་ཐག་དང་ཡོངས་འབྲེལ་ Torii མཐུད་ས་དང་མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་ངོས་འཛིན་འབད་དགོ།

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` གིས་ཕུལ་མི་ཚོང་འབྲེལ་ཚུ་གཏོགས་སའི་སྡེབ་ཐག་གདམ་ཨིན།
- `network_id_file` གིས་ Kagami གིས་མིང་རྟགས་ཅན་གྱི་འགོ་ཐོག་སྡེབ་ཚན་སྦོ་ལོགས་ཁར་འབྲི་མི་ `genesis.expected_hash` ཡིག་སྣོད་ཀྱི་མིང་བཀོདཔ་ཨིན། རིམ་སྒྲིག་ཡིག་སྣོད་ནང་ར་གནས་གོང་འབྲི་ནི་ལུ་ `network_id = "hash:..."` ལག་ལེན་འཐབ། གཉིས་ལས་གཅིག་རྐྱངམ་ཅིག་སྒྲིག། ཡོངས་འབྲེལ་གྱི་ ID འགོ་ཐོག་སྡེབ་ཚན་ལས་ཐོབ་ཨིནམ་ལས་སྡེབ་ཐག་གི་ ID གཅིག་པ་ཡོད་མི་ཡོངས་འབྲེལ་གཉིས་སོ་སོ་སྦེ་ངོ་ཕྱེ་ཚུགས།
- `network_id` འདི་ འགོ་ཐོག་གནས་སྟངས་ལས་བཏོན་པའི་དྲ་ལམ་ངོ་རྟགས་ཨིནམ་དང་ མིང་རྟགས་ཅན་གྱི་ཞུ་བ་རེ་རེ་འདི་ལུ་བཅིངསཔ་ཨིན། `network_id` ཡང་ན་ `network_id_file` གཅིག་རྐྱངམ་ཅིག་རིམ་སྒྲིག་འབད། མཐུད་གནས་ཀྱིས་གནས་གོང་འདི་ `GET /v1/accounts/capabilities` ལུ་ཁྱབ་བསྒྲགས་འབདཝ་ཨིན།
- `torii_url` གིས་མཉམ་རོགས་ཀྱི་ Torii HTTP API ལུ་གཏདཔ་ཨིན།
- `[account].chain_discriminant` གིས་ [I105 རྩིས་ཐོའི་ཁ་བྱང་](/dz/reference/i105.md) གི་ཡོངས་འབྲེལ་མགོ་རྟགས་གདམ་ཨིན། མི་མང་ SORA ཡོངས་འབྲེལ་ལུ་དེའི་ཚབ་ལུ་ `profile = "taira"` ཡང་ན་ `profile = "minamoto"` འབྲི་ཚུགས།
- `[account].public_key` དང་དེའི་སྒེར་གྱི་ལྡེ་མིག་གིས་ཚོང་འབྲེལ་གུ་མིང་རྟགས་བཀོདཔ་ཨིན། `private_key_file` དང་ `private_key` ལས་གཅིག་རྐྱངམ་ཅིག་སྒྲིག། ལྡེ་མིག་ཡིག་སྣོད་འདི་ཇོ་བདག་རྐྱངམ་ཅིག་གིས་ལྷག་ཚུགས་པའི་ཡིག་སྣོད་སྤྱིར་བཏང་ཅིག་ཨིན་དགོ།

ངོ་མ་ཤེས་མི་ལྡེ་མིག་ཚུ་ངོས་ལེན་མི་འབད། རྩིས་ཐོའི་ ID ལུ་མངའ་ཁོངས་མེདཔ་ལས་ `[account]` ནང་ `domain` ས་སྒོ་མེད།

རྩིས་ཐོ་འདི་ཧེ་མ་ལས་སྡེབ་ཐག་གུ་ཡོད་དགོ། སྔོན་སྒྲིག་ས་གནས་ཡོངས་འབྲེལ་ལུ་འདི་མཉམ་སྦྲགས་འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཁ་གསལ་ཡིག་སྣོད་ཀྱིས་འབདཝ་ཨིན།

## གཞི་རིམ་ངོ་རྟགས་བདེན་དཔྱད {#basic-authentication}

གདམ་ཁ་ཅན་གྱི་དབྱེ་ཚན་ `[basic_auth]` གིས་ཞབས་ཏོག་ལེན་མིའི་ཞུ་བ་ལུ་ HTTP `Authorization` མགོ་ཡིག་ཁ་སྐོང་རྐྱབ་ཨིན། Iroha མཉམ་རོགས་ཚུ་གིས་ངོ་སྤྲོད་གནད་སྡུད་འདི་ཚུ་ཐད་ཀར་དོན་འགྲེལ་མི་འབད། Torii འདི་ Nginx བཟུམ་གྱི་ལྡོག་ཕྱོགས་ངོ་ཚབ་ཀྱི་རྒྱབ་ཁར་ཡོདཔ་ད་འདི་ཚུ་ལག་ལེན་འཐབ།

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## ཚོང་འབྲེལ་སྒྲིག་སྟངས {#transaction-settings}

ཚོང་འབྲེལ་གྱི་ལཱ་འབད་ཐངས་འདི་དབྱེ་ཚན་ `[transaction]` གིས་རིམ་སྒྲིག་འབདཝ་ཨིན:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` འདི་ཚོང་འབྲེལ་གྱི་ཆ་གནས་དུས་ཡུན་མི་ལི་སྐར་ཆ་ནང་ཨིན།
- `status_timeout_ms` གིས་ཞབས་ཏོག་ལེན་མི་གིས་ཚོང་འབྲེལ་གནས་ཚད་ལུ་བསྒུག་ཡུན་ཚད་འཛིན་འབདཝ་ཨིན།
- `nonce = true` གིས་ཚོང་འབྲེལ་བསྐྱར་ཟློས་ལས་ཧེཤ་སོ་སོ་ཐོན་ཐབས་ལུ་ ཞབས་ཏོག་ལེན་མི་ལུ་ཐེངས་གཅིག་ལག་ལེན་གྱི་གནས་གོང་བཙུགས་བཅུགཔ་ཨིན།

སྟོན་མི་གནས་གོང་ཚུ་སྔོན་སྒྲིག་ཨིན། `time_to_live_ms` ཉུང་མཐའ་ 1000 དགོཔ་དང་ `status_timeout_ms` འདི་ `time_to_live_ms` ལས་རིངམ་འོང་མི་ཆོག།

རིམ་སྒྲིག་ནང་ཚོང་འབྲེལ་འཐུས་ག་གིས་སྤྲོདཔ་ཨིན་ན་མ་བཀོད་པས། CLI ལག་ལེན་འཐབ་ད་ཚོང་འབྲེལ་ཕུལ་མི་བརྡ་བཀོད་རེ་ནང་འཐུས་སྤྲོད་མི་གདམ་ཁ་རྐྱབ། དཔེར་ན་ `--fee-payer authority` ཨིན།

## མཐའ་འཁོར་ལས་ཚབ་བཙུགས་ནི {#environment-overrides}

SDK དང་ CLI གིས་འགྱུར་ཅན་འདི་ཚུ་ལྷགཔ་ཨིན། འགྱུར་ཅན་སྒྲིག་ཡོད་པ་ཅིན་ཡིག་སྣོད་ལས་འདི་ལུ་གཙོ་རིམ་བྱིནམ་ཨིན།

| འགྱུར་ཅན | ས་སྒོ |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect གྱལ་རིམ་སྒྲིག་སྟངས {#connect-queue-settings}

`iroha` CLI གིས་ས་གནས་གྱལ་རིམ་གྱི་གནས་སྟངས་ལུ་གདམ་ཁ་ཅན་གྱི་ `[connect]` དབྱེ་ཚན་ཡང་ལྷགཔ་ཨིན།

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI གིས་ [Iroha Connect](/dz/cookbook/wallet-connect.md) གྱལ་རིམ་གྱི་སྐྱོན་བརྟག་གནད་སྡུད་བལྟ་ནི་དང་ཕྱིར་འདྲེན་འབད་ནི་ལུ་སྣོད་ཐོ་འདི་ལག་ལེན་འཐབ་ཨིན། སྔོན་སྒྲིག་འདི་ `~/.iroha/connect` ཨིན། དབྱེ་ཚན་འདི་ CLI གི་ཨིནམ་ལས་ Rust SDK ཐོག་ལས་ཡིག་སྣོད་དེ་རང་མངོན་གསལ་འབད་མི་ལས་རིམ་གྱིས་དབྱེ་ཚན་འདི་ཧེ་མ་བཏོན་དགོ།

## རིམ་སྒྲིག་བཟོ་ནི {#generating-configurations}

གནས་སྐབས་ཀྱི་ས་གནས་ཡོངས་འབྲེལ་ལུ་ Kagami གདམ། འདི་གིས་ཕན་ཚུན་མཐུན་མི་ Iroha 3 རིམ་སྒྲིག་དང་འགོ་ཐོག་སྡེབ་ཚན་ ཡིག་ཚུགས་དང་ README འབྲིཝ་ཨིན:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

`bash ./localnet/start.sh` གིས་མཉམ་རོགས་ཚུ་འགོ་བཙུགས་ཏེ་ གསར་བཟོ་འབད་མི་ `./localnet/client.toml` འདི་ CLI དང་གཅིག་ཁར་ལག་ལེན་འཐབ།

```bash
iroha --config ./localnet/client.toml ledger domain list
```

གློག་རིག་སོ་སོའི་ཡོངས་འབྲེལ་ལུ་ `kagami network create` གིས་བཀོལ་སྤྱོད་པའི་རྩིས་ཐོ་ལུ་ `client.toml` འབྲིཝ་ཨིན། [ཡོངས་འབྲེལ་བཀྲམ་སྤེལ་གྱི་ལྡེ་མིག](/dz/guide/configure/keys-for-network-deployment.md) ལུ་བལྟ།
