---
translation_locale: am
translation_source: /guide/tutorials/rust.md
translation_source_hash: 4995a45ab8562c7edc4ae28152c5cbc44be30c66cdc7a0c122f0fcd62af80512
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Rust {#rust}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

የ Rust አተገባበር በዋናው የስራ ቦታ ላይ ይኖራል እና ከ Iroha 3 ኮድ ቤዝ ጋር ለመስራት በጣም ቀጥተኛ መንገድ ሆኖ ይቆያል።

## ምን አገኛችሁ {#what-you-get}

የላይኛው ማከማቻ በአሁኑ ጊዜ የሚከተሉትን ያጋልጣል -

- የ `iroha` Rust የደንበኛ ሶፍትዌር ጥቅል
- `iroha` CLI በጣም የተሟላ የማጣቀሻ ደንበኛ
- በ SDK ንብርብር ጥቅም ላይ የሚውለው የተጋራ የውሂብ ሞዴል፣ ክሪፕቶ እና Norito የሶፍትዌር ፓኬጆች

## የሚመከር መነሻ ነጥብ {#recommended-starting-point}

ለፕሮጀክቱ ወቅታዊ ሁኔታ በማጣቀሻው CLI እና በስራ ቦታው ይጀምሩ -

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

የማጣቀሻ ደንበኛውን በተመዘገበው ነባሪ የደንበኛ ውቅር ያሂዱ -

```bash
iroha --config ./defaults/client.toml ledger domain list --all
```

## ይሞክሩ Taira ተነባቢ-ብቻ {#try-taira-read-only}

ከተመሳሳዩ የስራ ቦታ ቼክ መውጣት፣ ይፋዊ Taira የምርመራ አጋዥን ይሞክሩ -

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

ለመንገድ ደረጃ ቼኮች፣ Torii ን JSON API በቀጥታ ይጠቀሙ -

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

`taira.client.toml`ን ከፈጠሩ በኋላ፣ ያው ሁለትዮሽ ፕሮግራም በ`iroha taira account` መለያን ማስመዝገብና ገንዘብ መሙላት እንዲሁም መደበኛ የተፈረሙ የብሎክቼይን መዝገብ ትዕዛዞችን ወደ Taira ማስገባት ይችላል። እነዚያን ከተራ አሃድ ሙከራዎች ይለዩ፣ ምክንያቱም ከፋውሴት ገንዘብ የተሞላለት መለያ እና የቀጥታ የቴስትኔት መገኘት ስለሚያስፈልጋቸው ነው።

## የ Rust የደንበኛ ሶፍትዌር ጥቅልን በመጠቀም {#using-the-rust-client-crate}

በአውታረ መረብዎ የሚጠቀመውን Iroha Git ክለሳ ይሰኩት

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "<IROHA_COMMIT>", package = "iroha" }
```

የ Rust ንጣፎች በተግባር እንዴት ጥቅም ላይ እንደሚውሉ በጣም የተሟላ ምሳሌዎችን ከፈለጉ -

- `crates/iroha_cli`
- `crates/iroha/README.md`
- `crates/iroha_cli/README.md`

በብሎክቼይን መዝገብ ለሚተዳደሩ escrow የስራ ፍሰቶች፣ [ቤተኛ ንብረት Escrow](/am/blockchain/escrow.md#rust-sdk) ይመልከቱ። የ Rust የውሂብ ሞዴል በአሁኑ ጊዜ ለገበያ ቦታ escrow፣ ለአጠቃላይ የንብረት መቆለፊያዎች፣ ለሁኔታዊ escrow፣ ለመጠይቆች እና ለክስተቶች በጣም የተሟላ የተተየበ ሽፋን አለው።

የአካባቢያዊ CLI የእገዛ ነጥብ-በጊዜ ውሂብ እይታን በሚከተሉት መልኩ ማደስ ይችላሉ -

```bash
iroha tools markdown-help > crates/iroha_cli/CommandLineHelp.md
```

## ማስታወሻዎች {#notes}

- CLI በአሁኑ ጊዜ ከገለልተኛ የሶፍትዌር ጥቅል ሰነዶች የተሻለ ሽፋን ይሰጣል።
- ለኦፕሬተር-ስታይል ፍሰቶች፣ የ CLI ሰነድ በጣም የአሁኑ ምንጭ ነው።
