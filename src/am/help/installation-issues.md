---
translation_locale: am
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የመጫን ችግሮችን መፍታት {#troubleshooting-installation-issues}

ይህ ክፍል Iroha 3 ሲጭኑ የሚያጋጥሙ ችግሮችን ለመፍታት የሚረዱ ምክሮችን ይሰጣል። ያጋጠመዎት ችግር እዚህ ካልተገለጸ በ[Telegram](https://t.me/hyperledgeriroha) ያግኙን።

## ፈጣን ፍተሻዎች {#quick-checks}

የመጫን ሂደቱ የማይሳካው ብዙውን ጊዜ ከሚከተሉት አራት ምክንያቶች በአንዱ ነው፦

- የRust መሣሪያዎች ስብስብ ስሪት ለዋናው የኮድ ማከማቻ ከተወሰነው ስሪት የቆየ መሆን
- `cargo` ወይም `rustc` ሲያስኪዱ ጥቅም ላይ የሚውለው ቅጂ `rustup` ከሚጠቀመው የተለየ መሆን
- እንደ C ኮምፓይለር፣ `pkg-config` ወይም CMake ያሉ የግንባታ መሣሪያዎች በሥርዓቱ ላይ አለመኖር
- የምንጭ ኮድ ክለሳን ከቀየሩ በኋላ ቀድሞ የተመነጩ የኮድ ቅንጫቢዎች ወይም በአካባቢዎ የተገነቡ ፋይሎች ሳይታደሱ መቅረት

በIroha ምንጭ ኮድ የሥራ ቅጂ ማውጫ ውስጥ በሚከተለው ይጀምሩ፦

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

`cargo metadata` ካልተሳካ `pnpm refresh:iroha --source /path/to/iroha` ከማስኬድዎ በፊት በአካባቢዎ ያለውን የመሣሪያዎች ስብስብ ያስተካክሉ። ምክንያቱም የማደሱ ሂደት የውሂብ ሞዴሉን ወቅታዊ የመዋቅር መግለጫ ለማመንጨት Kagami ሊጠራ ይችላል።

## የRust መሣሪያዎች ስብስብ ችግሮችን መፍታት {#troubleshooting-rust-toolchain}

አንዳንዴ ነገሮች እንዳሰቡት አይሄዱም። በተለይ ከጥቂት ጊዜ በፊት `rust` በሥርዓትዎ ላይ ጭነው ሳያሻሽሉት ከቆዩ ይህ ሊያጋጥምዎት ይችላል። በPython ላይም ተመሳሳይ ችግር ሊከሰት ይችላል። ሁኔታው ምን ሊመስል እንደሚችል የሚያሳይ ታዋቂ የXKCD ምሳሌ እነሆ፦

<div class="flex justify-center">

![የPython አካባቢ ችግሮችን ስለመፍታት የሚያሳይ አስቂኝ ሥዕላዊ ታሪክ](/img/install-troubles.png)

</div>

### የRust ስሪትን መፈተሽ {#check-rust-version}

በሥራ ቦታው `rust-toolchain.toml` ፋይል ውስጥ Rust 1.99.1 እንዲውል ተወስኗል። ይህን ስሪት ለመጫንና ለማረጋገጥ ከIroha ምንጭ ኮድ ማውጫ ውስጥ የሚከተሉትን ትእዛዞች ያስኪዱ።

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

ሌላ ስሪት ገቢር ከሆነ የ`RUSTUP_TOOLCHAIN` ዋጋን እና የ`rustup override list` ውጤትን ያረጋግጡ።

## የPython መሣሪያዎች ስብስብ ችግሮችን መፍታት {#troubleshooting-python-toolchain}

[የPython ደንበኛን ሲያዘጋጁ](/am/guide/tutorials/python.md) የPython Wheel ጥቅልን በpip ሲጭኑ እንደ `iroha_python-*.whl is not a supported wheel on this platform` ያለ ስህተት ሊያጋጥምዎት ይችላል።

ይህ ስህተት የwheel ጥቅሉ ከሥርዓትዎ ጋር እንደማይጣጣም ወይም የpip ስሪቱ በጣም የቆየ በመሆኑ ጥቅሉን መለየት እንዳልቻለ ያሳያል። Python 3.10 ወይም ከዚያ በኋላ የወጣ ስሪት እንደተጫነና የwheel ጥቅሉ ለእርስዎ ሥርዓተ ክወናና የCPU ዓይነት እንደተገነባ ያረጋግጡ። የwheel ጥቅሉን ከሌላ ኮምፒውተር የቀዱት ከሆነ በዚህኛው ላይ እንደገና ይገንቡት።

ሁለቱም ከተዛመዱ ገቢር በሆነው ምናባዊ አካባቢ ውስጥ `pip` ያዘምኑ።

```bash
python -m pip install --upgrade pip
```

ችግሩ ከቀጠለ [ያግኙን](/am/help/) እና የትእዛዞቹን ውጤቶች ያሳውቁን።

```bash
python --version
python -m pip --version
```
