---
translation_locale: am
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# የደንበኛ ውቅር {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

የIroha CLI እና SDK ደንበኞች የTOML ውቅር ይጠቀማሉ። ወቅታዊው ነባሪ ውቅር በኮድ ማከማቻው ውስጥ በ`defaults/client.toml` ይገኛል። የአካባቢ አውታረ መረቦች ሲፈጠሩም ተዛማጅ `client.toml` በውጤት ማውጫቸው ውስጥ ይጻፋል።

::: details የደንበኛ ውቅር አብነት

<<< @/snippets/client.template.toml

:::

## የደንበኛ ውቅር ይገንቡ {#build-a-client-configuration}

አውታረ መረብ ይምረጡ እና የመነሻ አብነት ያውርዱ። ቦታ ያዥዎችን በራስዎ ማሽን ይተኩ። ሰንሰለቱን እና የአውታረ መረብ መለያዎችን ከኦፕሬተሩ ጋር ያረጋግጡ። የግል ቁልፉን በተለየ ፋይል ውስጥ ያስቀምጡ.

<ClientTemplate />

## ዋና መስኮች {#core-fields}

የደንበኛ ውቅር ቢያንስ ሰንሰለቱን፣ አውታረ መረቡን፣ የTorii ግንኙነት ነጥብንና ፈራሚውን መለያ ይለያል፦

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` የሚገቡት ግብይቶች የሚመለከቱትን ሰንሰለት ይመርጣል።
- `network_id_file` የተፈረመው የጀነሲስ ፋይል አጠገብ Kagami የሚጽፈውን `genesis.expected_hash` ፋይል ይጠቅሳል። እሴቱን በውቅር ፋይሉ ራሱ ውስጥ ለመጻፍ `network_id = "hash:..."` ይጠቀሙ። ከሁለቱ አንዱን ብቻ ያዋቅሩ። የአውታረ መረብ ID የሚገኘው ከጀነሲስ ብሎክ ስለሆነ ተመሳሳይ የሰንሰለት ID ያላቸውን ሁለት አውታረ መረቦች ይለያል።
- `network_id` ከgenesis የተመነጨ፣ እያንዳንዱ የተፈረመ ጥያቄ የሚያያዝበት የአውታረ መረብ ማንነት ነው። `network_id` ወይም `network_id_file` ከሁለቱ አንዱን ብቻ ያዋቅሩ፤ ኖድ እሴቱን በ`GET /v1/accounts/capabilities` ያሳውቃል።
- `torii_url` የአቻውን Torii HTTP API ያመለክታል።
- `[account].chain_discriminant` [የI105 መለያ አድራሻዎችን](/am/reference/i105.md) የአውታረ መረብ ቅድመ ቅጥያ ይመርጣል። ለይፋዊ የSORA አውታረ መረብ በምትኩ `profile = "taira"` ወይም `profile = "minamoto"` መጻፍ ይችላሉ።
- `[account].public_key` እና ተጓዳኙ የግል ቁልፍ ግብይቶችን ይፈርማሉ። ከ`private_key_file` እና `private_key` አንዱን ብቻ ያዋቅሩ። የቁልፍ ፋይሉ ባለቤቱ ብቻ ሊያነበው የሚችል መደበኛ ፋይል መሆን አለበት።

ያልታወቁ ቁልፎች ውድቅ ይደረጋሉ። የመለያ ID ጎራ ስለሌለው `[account]` የ`domain` መስክ የለውም።

መለያው ቀድሞውኑ በሰንሰለቱ ላይ መኖር አለበት። በነባሪው የአካባቢ አውታረ መረብ ላይ ይህን የሚያከናውነው አብሮ የሚቀርበው የጀነሲስ ገላጭ ፋይል ነው።

## መሠረታዊ የማንነት ማረጋገጫ {#basic-authentication}

አማራጩ የ`[basic_auth]` ክፍል በደንበኛው ጥያቄዎች ላይ የHTTP `Authorization` ራስጌ ይጨምራል። የIroha አቻዎች እነዚህን የማንነት ማረጋገጫዎች በቀጥታ አያነቡም። Torii እንደ Nginx ካለ ተገላቢጦሽ ፕሮክሲ ጀርባ ሲሆን ይጠቀሙባቸው።

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## የግብይት ቅንብሮች {#transaction-settings}

የግብይት አሠራርን በ`[transaction]` ክፍል ያዋቅራሉ፦

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` ግብይቱ የሚቆይበትን ጊዜ በሚሊሰከንድ ይገልጻል።
- `status_timeout_ms` ደንበኛው የግብይቱን ሁኔታ ለማወቅ ምን ያህል ጊዜ እንደሚጠብቅ ይወስናል።
- `nonce = true` የተደገሙ ግብይቶች የተለያዩ ሃሾች እንዲያስገኙ ደንበኛው ለአንድ ጊዜ ብቻ የሚያገለግል እሴት እንዲያካትት ይጠይቃል።

የሚታዩት እሴቶች ነባሪዎቹ ናቸው። `time_to_live_ms` ቢያንስ 1000 መሆን አለበት፣ `status_timeout_ms` ደግሞ ከ`time_to_live_ms` መርዘም አይችልም።

ውቅሩ የግብይት አገልግሎት ክፍያዎችን ማን እንደሚከፍል አይገልጽም። CLI ሲጠቀሙ ግብይት በሚያስገባ እያንዳንዱ ትእዛዝ ላይ ከፋዩን ይምረጡ፣ ለምሳሌ `--fee-payer authority` በመጠቀም።

## በአካባቢ ተለዋዋጮች የሚተኩ እሴቶች {#environment-overrides}

SDK እና CLI እነዚህን ተለዋዋጮች ያነባሉ። ለተለዋዋጭ እሴት ከተሰጠው በፋይሉ ውስጥ ካለው ይቀድማል፦

| ተለዋዋጭ | መስክ |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## የConnect ወረፋ ቅንብሮች {#connect-queue-settings}

የ`iroha` CLI ለአካባቢው ወረፋ ሁኔታ የሚያገለግል አማራጭ የ`[connect]` ክፍልም ያነባል፦

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI ይህን ማውጫ የሚጠቀመው የ[Iroha Connect](/am/cookbook/wallet-connect.md) ወረፋ ችግር መለያ ውሂብን ለመፈተሽና ወደ ውጭ ለመላክ ነው። ነባሪው `~/.iroha/connect` ነው። ክፍሉ የCLI ብቻ ነው። ያንኑ ፋይል በRust SDK የሚጭን ፕሮግራም በቅድሚያ ክፍሉን ማስወገድ አለበት።

## ውቅሮችን ማመንጨት {#generating-configurations}

ለጊዜያዊ የአካባቢ አውታረ መረቦች Kagami ይመረጣል። እርስ በርሳቸው የሚጣጣሙ የIroha 3 ውቅሮችን፣ የጀነሲስ ብሎክን፣ ስክሪፕቶችንና README ይጽፋል፦

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

አቻዎቹን በ`bash ./localnet/start.sh` ያስነሱ፣ ከዚያም የተፈጠረውን `./localnet/client.toml` ከCLI ጋር ይጠቀሙ፦

```bash
iroha --config ./localnet/client.toml ledger domain list
```

በተለያዩ ኮምፒውተሮች ላይ ለሚሠራ አውታረ መረብ `kagami network create` ለኦፕሬተሩ መለያ `client.toml` ይጽፋል። [አውታረ መረብ ለማሰማራት የሚያስፈልጉ ቁልፎችን](/am/guide/configure/keys-for-network-deployment.md) ይመልከቱ።
