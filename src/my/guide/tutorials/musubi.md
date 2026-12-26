---
translation_locale: my
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama အိတ်များ {#musubi-kotodama-packages}

Musubi သည် Kotodama source package များအတွက် ပထမထုတ်ဝေမှု၏ package manager ဖြစ်သည်။ ၎င်းသည် ကွင်းဆက်ပေါ်ရှိ dependency ဂရပ်အတိအကျကို ဖြေရှင်းပေးပြီး SoraFS source archive များကို အထောက်အထားစစ်ဆေးကာ ရွေးချယ်ထားသော workspace ကို compile လုပ်၍ စမ်းသပ်ပြီး canonical CAR archive များကို တည်ဆောက်ကာ ပြောင်းလဲ၍မရသော ထုတ်ဝေမှုများကို Iroha မှတစ်ဆင့် ထုတ်ပြန်သည်။ ၎င်းသည် စာချုပ် target များကို ဖြန့်ချိခြင်း၊ အသက်သွင်းခြင်းနှင့် ၎င်းတို့၏ entrypoint များကို ခေါ်ဆိုခြင်းတို့ကိုလည်း ပြုလုပ်သည်။ ဘာသာစကားကိုယ်တိုင်အတွက် [Kotodama ဘာသာစကား လမ်းညွှန်ခရီး](/my/guide/tutorials/kotodama.md) ကို ကြည့်ပါ။

Musubi ကို အသုံးပြုပါ-

- Kotodama စာချုပ် project တစ်ခုကို ဖန်တီး၊ စမ်းသပ်၊ ဖြန့်ချိပြီး ခေါ်ဆိုပါ။
- Compile လုပ်ထားသော စာချုပ်အတွက် typed TypeScript၊ Swift သို့မဟုတ် Kotlin client များကို ထုတ်ပါ။
- ပြန်လည်အသုံးပြုနိုင်သော Kotodama စာကြည့်တိုက်များကို ထုတ်ဝေပါ။
- `Musubi.lock` တွင် တိကျသော အပြောင်းအလဲ ဂရပ်တစ်ခုကို ရိုက်ထည့်ပါ။
- နောက်ဆုံးသတ်မှတ်ထားသော SoraFS Archive cryptographic commitment တန်ဖိုးများမှ မှီခိုမှု အရင်းအမြစ်ကို ပြန်လည်ပြုပြင်ပါ။
- Package တစ်ခု (သို့) multi-package အလုပ်ခွင်ကို တည်ဆောက်ပြီး စမ်းသပ်ပါ။
- ဘလော့ခ်ချိန်းပေါ်ရှိ မှတ်ပုံတင်စာရင်းမှတစ်ဆင့် ပက်ကေ့ချ်များကို စစ်ဆေး၊ ထုတ်ဝေ၊ ပြန်ရုပ်သိမ်း၊ ထိန်းသိမ်း သို့မဟုတ် alias သတ်မှတ်နိုင်သည်

## Package အမည်များ {#package-names}

Single Protocol Standard Package Selectors တွေကို သုံးပါတယ်။

```text
namespace/package
```

တိကျသော ထုတ်ပြန်ချက် မှတ်သားစရာများတွင် မူကွဲတစ်ခု ထည့်သွင်းပါ-

```text
namespace/package@version
```

အမည်နယ်ပယ် (namespace) ၏ ရှေ့တွင် `@` မပါပါ။ အမည်နယ်ပယ်သည် `universal` ကဲ့သို့သော data space root တစ်ခု သို့မဟုတ် `dex.universal` ကဲ့သို့သော domain ဖြင့် သတ်မှတ်ထားသော အမည်နယ်ပယ်တစ်ခု ဖြစ်သည်။ Package တစ်ခုကို ပိုင်ဆိုင်ကြောင်း တောင်းဆိုနိုင်မီ လယ်ဂျာက ထိုဖွဲ့စည်းပုံဆိုင်ရာ အမည်နယ်ပယ်ကို တည်ငြိမ်သော မူလ data space တစ်ခုနှင့် ချိတ်ဆက်သည်။

## Technical Manifesto နှင့် Lockfile {#manifest-and-lockfile}

Package တစ်ခုမှာ ပိတ်ထားတဲ့ ပထမထုတ်ဝေမှုကို သုံးပါတယ်။ `Musubi.toml` Schema: Technical Manifesto မှာ ကြေညာဖို့လိုပါတယ်။ `manifest-version = 1`, Kotodama ထုတ်ပြန်ချက် `"1"`, နှင့် IVM ABI မူကွဲ `1`; အခြားနည်းပညာထုတ်ပြန်ချက်မရှိဘူး ABI ပုံစံပါ။

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

မှီခိုမှုများတွင် တိကျသောဗားရှင်း၊ caret သို့မဟုတ် tilde လိုအပ်ချက်၊ `1.*` ကဲ့သို့ wildcard နှင့် `>=1.0.0,<2.0.0` ကဲ့သို့ ကော်မာခြားနှိုင်းယှဉ်စည်းကမ်းအစုများကို အသုံးပြုနိုင်သည်။ မှီခိုမှုဇယားကီးသည် မိခင်ပက်ကေ့ချ်အတွင်း import လုပ်ရန် alias ဖြစ်ပြီး `package` သည် မှတ်ပုံတင်စာရင်း၏ စံသတ်မှတ်ရွေးချယ်မှုဖြစ်သည်။

`Musubi.lock` သည် ဂရပ်ကို ကနဦးဘလောက်မှ ဆင်းသက်လာသော `NetworkId` အတိအကျနှင့် အပြီးသတ်အတည်ပြုထားသော မှတ်ပုံတင်စာရင်း မိတ္တူတစ်ခုသို့ ချိတ်ဆက်ပေးသည်။ ၎င်းတွင် ရွေးချယ်ထားသော အလုပ်နယ်ပယ်အမြစ်များနှင့် မပြောင်းလဲနိုင်သော ထုတ်ဝေမှုနိုဒ်များကို မှတ်တမ်းတင်ထားပြီး ထုတ်ဝေမှု၊ ရင်းမြစ်၊ အင်တာဖေ့စ်၊ မော်ကွန်း၊ ABI နှင့် မှီခိုမှုဆက်စပ်အနားများအတွက် ကတိပြုတန်ဖိုးအတိအကျများ ပါဝင်သည်။ ဖြေရှင်းပြီးသော ဂရပ်က လိုအပ်သည့်အခါ ဗားရှင်းအများအပြားကို ပြိုင်တူအသုံးပြုခွင့်ရှိသည်။

## သဘောတူစာချုပ် စီမံကိန်း ဖန်တီးခြင်း {#create-a-contract-project}

စာချုပ်ဥပမာများသည် တူညီသော Iroha revision မှ တည်ဆောက်ထားသော `musubi`၊ `koto` နှင့် `iroha` executable များကို ခေါ်သည်။ အောက်ပါ package ဥပမာများကဲ့သို့ `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` သည် တူညီသော Musubi CLI ကို မည်သည့်ဖိုင်တွဲမှမဆို လည်ပတ်စေသည်။

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

ပုံသေ စာချုပ် template သည် အောက်ပါတို့ကို ဖန်တီးသည်:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

`Counter` seiyaku တွင် integer counter တစ်ခု၊ `hajimari` အသက်သွင်း hook တစ်ခု၊ ကြေညာထားသော `Increment` ခွင့်ပြုချက်ဖြင့် ကာကွယ်ထားသော `increment` entrypoint တစ်ခုနှင့် အများသုံး `current` view တစ်ခု ပါဝင်သည်။ စမ်းသပ်မှု လေးခုသည် အသက်သွင်းခြင်း၊ အောင်မြင်သော update များ၊ nominal စာချုပ် error တစ်ခုနှင့် ခွင့်ပြုချက်မရှိသော ခေါ်ဆိုသူကို ပယ်ချခြင်းတို့ကို စစ်ဆေးသည်။ ၎င်းတို့၏ စမ်းသပ်ဒေတာသည် instance ခွင့်ပြုချက်နှင့် သက်တမ်းစက်ဝန်း ခွင့်ပြုချက်ကို အတိအလင်း ပေးအပ်သောကြောင့် ဒေသတွင်း စမ်းသပ်မှုများအတွက် wallet၊ registry သို့မဟုတ် လည်ပတ်နေသော ကွန်ရက် မလိုအပ်ပါ။

ရှိပြီးသား ဖိုင်တွဲအတွက် `musubi init .` ကို သုံးပါ။ ၎င်းသည် ရှိပြီးသား source ဖိုင်များကို ထိန်းထားသည်။ `--name` သည် ဖိုင်တွဲမှ ခန့်မှန်းယူထားသော package အမည်ကို အစားထိုးသည်။ ထုတ်ပေးထားသော manifest မှာ:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

စာချုပ် target တစ်ခုစီသည် `.ko` source ဖိုင်တစ်ခုကို အမည်ဖော်ပြပြီး artifact တစ်ခုကို ထုတ်ပေးသည်။ စမ်းသပ်မှု target တစ်ခုသည် စမ်းသပ်ဖိုင်တစ်ခု သို့မဟုတ် စမ်းသပ်ဖိုင်များ ပါသော ဖိုင်တွဲတစ်ခုကို အမည်ဖော်ပြသည်။ Scaffold ၏ စမ်းသပ်မော်ဂျူးသည် ၎င်း၏ စာချုပ်ကို `koto_test { target: "../contracts/counter.ko" }` ဖြင့် ရွေးချယ်ပြီး ၎င်း၏ ခေါ်ဆိုမှုများသည် `arguments: { step: 2 }` ကဲ့သို့ typed argument record များကို ပေးပို့သည်။

ဒေသတွင်း build များသည် `dev` profile ကို သုံးပြီး artifact၊ ၎င်း၏ manifest နှင့် ၎င်း၏ အများသုံး interface ကို `target/kotodama/local/counter/dev/` အောက်တွင် ရေးသည်။ `--profile NAME` သည် အခြား output ဖိုင်တွဲကို ရွေးချယ်သည်။ ဖြန့်ချိမှုနှင့် ခေါ်ဆိုမှုများသည် `production` ဖြင့် build လုပ်သည်။ နေရာယူ namespace `local` သည် ဒေသတွင်း အလုပ်အတွက် ဖြစ်သည်- `musubi publish` သည် သင်ထုတ်ဝေခွင့်ရှိသော registry namespace ကို `[package] namespace` က အမည်ဖော်ပြသည်အထိ ၎င်းကို ငြင်းပယ်သည်။

## စစ်ဆေးခြင်း၊ စမ်းသပ်ခြင်းနှင့် စိစစ်ခြင်း {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

Workspace တစ်ခုတွင် `--workspace` သည် အဖွဲ့ဝင်တိုင်းကို ရွေးချယ်ပြီး `-p namespace/package` သည် package တစ်ခုကို ရွေးချယ်သည်။ `--manifest-path PATH` သည် အထက်ဖိုင်တွဲများမှ ရှာဖွေခြင်းအစား manifest တစ်ခုကို အတိအလင်း အမည်ဖော်ပြသည်။ `--format json` သည် ဗားရှင်းတပ်ထားသော စာရွက်စာတမ်းတစ်ခုကို ရေးသည်။ `--format sarif` သည် `check`၊ `build` နှင့် `test` တို့နှင့် သက်ဆိုင်ပြီး တူညီသော Kotodama စစ်ဆေးတွေ့ရှိချက်များကို သယ်ဆောင်သည်။

Kotodama lint များသည် ပုံသေအားဖြင့် သတိပေးချက်ပေးသည်။ `[lints]` ဇယားသည် lint အမည်တစ်ခုစီအတွက် အဆင့်ကို သတ်မှတ်သည်:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

ကိုယ်ပိုင်ဇယား မရှိသော package သည် ၎င်း၏ workspace root ၏ ဇယားကို သုံးသည်။ `musubi check`၊ `build` နှင့် `test` တို့သည် လည်ပတ်မှုတစ်ကြိမ်အတွက် `--deny-warnings` ကို လက်ခံသည်။ `koto explain --list` သည် စစ်ဆေးတွေ့ရှိချက် ကုဒ်များနှင့် lint များကို စာရင်းပြုစုပြီး `koto explain K5013` သည် တစ်ခုကို ရှင်းပြသည်။ [Kotodama စစ်ဆေးတွေ့ရှိချက်များ](/my/reference/kotodama-diagnostics.md) ကိုလည်း ကြည့်ပါ။

Language Server Protocol ကို ပံ့ပိုးသော editor အတွက် အောက်ပါတို့ကို စတင်ပါ:

```bash
musubi lsp --manifest-path Musubi.toml
```

Server သည် build များနှင့် တူညီသော package နှင့် lock အချက်အလက်များကို သုံးသည်။ ၎င်းသည် စာချုပ်နှင့် library target များ၊ မသိမ်းဆည်းရသေးသော source နှင့် manifest buffer များ၊ စစ်ဆေးတွေ့ရှိချက်များ၊ navigation နှင့် test lens များကို ဝန်ဆောင်မှုပေးသည်။ မျှဝေသုံး source တစ်ခုသည် စာချုပ်များစွာနှင့် သက်ဆိုင်ပါက ၎င်း၏ semantic target ကို `--contract NAME` ဖြင့် ရွေးချယ်ပါ။ ပြန်လည်တင်ခြင်းသည် dependency များကို ဘယ်သောအခါမျှ မပြောင်းလဲပါ- editor ကို ပြန်မတင်မီ dependency ပြောင်းလဲမှုများကို သိမ်းဆည်းပြီး `musubi check` ကို လုပ်ဆောင်ပါ။

ဒေသတွင်း `check`၊ `build` နှင့် `test` တို့သည် ပုံသေအားဖြင့် အကောင့်လိပ်စာ chain discriminant `753` ကို သုံးသည်။ Workspace ကွန်ရက် binding၊ `--network taira` ကဲ့သို့ တပ်ဆင်ပြီးသား profile၊ `--config` ဖြင့် ပေးထားသော client ပြင်ဆင်သတ်မှတ်မှု သို့မဟုတ် အတိအလင်း `--chain-discriminant` က အခြားတန်ဖိုးကို ရွေးချယ်နိုင်သည်။ `--zk` သည် ရွေးချယ်ထားသော စာချုပ်များနှင့် စမ်းသပ်မှုများအတွက် Kotodama ZK မျက်နှာပြင်ကို ဖွင့်ပေးသည်။ Editor server သည် တူညီသော option ကို လက်ခံသည်။

## Typed Client များကို ဖန်တီးရန် {#generate-typed-clients}

`musubi build` ပြီးနောက် artifact အပြည့်အစုံမှ client တစ်ခုကို ထုတ်ပါ:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

ဖိုင်တစ်ခုစီကို ကိုက်ညီသော Iroha SDK ဖြင့် သုံးပါ။ ထုတ်ပေးခြင်းသည် artifact ကို စစ်ဆေးအတည်ပြုပြီး ၎င်း၏ အထောက်အထားစစ်ဆေးထားသော argument နှင့် return schema များကို ဖတ်သည်။ သီးခြားလွတ်နေသော manifest ကို လက်မခံပါ။ မတူသော package များမှ nominal type များသည် ကွဲပြားစွာ ရှိနေသည်။ ထုတ်ပေးထားသော builder တစ်ခုစီသည် ကုဒ်ဟက်ရှ်၊ entrypoint နှင့် schema အတိအကျကို သယ်ဆောင်ပြီး စစ်ဆေးထားသော ရလဒ် decoder ပါသည့် ကွဲပြားသော view၊ call၊ အသက်သွင်းခြင်း (`hajimari`) သို့မဟုတ် အဆင့်မြှင့်ခြင်း (`kaizen`) တောင်းဆိုမှု type ကို ပြန်ပေးသည်။

Builder များသည် လက်မှတ်မထိုးပါ၊ အခကြေးငွေ မရွေးချယ်ပါ၊ ဖြန့်ချိမှုလိပ်စာကိုလည်း မရွေးချယ်ပါ။ ကိုက်ညီသော SDK လုပ်ဆောင်ချက်ကို ရွေးချယ်ပြီး target ၏ အသက်ဝင် ကုဒ်ဟက်ရှ်သည် ထုတ်ပေးထားသော client နှင့် ကိုက်ညီကြောင်း စစ်ဆေးပါ။ Kotodama `int`၊ decimal နှင့် quantity တန်ဖိုးများသည် SDKs ၏ တိကျမှုမဆုံးရှုံးသော ကိန်းဂဏန်း type များကို သုံးသည်။ ၎င်းတို့ကို floating-point ကိန်းများအဖြစ် မပြောင်းပါနှင့်။ TypeScript JSON transport သည် `DataSpaceId` ကို JavaScript ၏ safe-integer အပိုင်းအခြားအတွင်းသာ လက်ခံပြီး Swift နှင့် Kotlin တို့သည် signed မဟုတ်သော 64-bit အပိုင်းအခြား အပြည့်အစုံကို ထိန်းသိမ်းသည်။

အများသုံး entrypoint များက `crypto::private_input` သို့ ရောက်ရှိနိုင်သော စာချုပ်သည် မူရင်း သီးသန့် witness များကို ပေးသော prover သို့မဟုတ် ဒေသတွင်း စမ်းသပ် host တစ်ခု လိုအပ်သည်။ Build များသည် သက်ရောက်ခံရသော entrypoint များနှင့်အတူ `W_PROVER_PRIVATE_INPUT` ကို အစီရင်ခံပြီး ထုတ်လုပ်ရေးသုံး consensus host များက ထို witness များကို မပေးနိုင်သောကြောင့် Musubi သည် artifact ကို ဖြန့်ချိရန် ငြင်းဆိုသည်။ `--zk` တစ်ခုတည်းဖြင့် ဤအခြေအနေ မဖြစ်ပေါ်ပါ။ Consensus host ပြင်ပတွင် သက်သေများကို ထုတ်ပြီး အများသုံး သက်သေများကို စစ်ဆေးသော စာချုပ်ကို ဖြန့်ချိပါ။ Deterministic နောက်ဆုံးသတ်မှတ်ချိန်များ၊ အများသုံး epoch seed များနှင့် commitment ဥပမာ အပြည့်အစုံအတွက် [Determinism နှင့် ကျပန်းဖြစ်မှု](/my/guide/tutorials/randomness.md) ကို ကြည့်ပါ။

## Source စာကြည့်တိုက်များကို ပြန်လည်အသုံးပြုခြင်း {#reuse-source-libraries}

အတိအလင်း အများသုံး interface ပါသော library တစ်ခုကို စာချုပ် project ဘေးတွင် ဖန်တီးပါ:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

Library manifest တွင် အောက်ပါတို့ ပါဝင်သည်:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

`arithmetic/src/lib.ko` ရှိ ထုတ်ပေးထားသော TODO function ကို အစားထိုးပါ:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

Library တစ်ခုသည် `module` တစ်ခု ဖြစ်သည်။ ၎င်းသည် function များ၊ constant များ၊ struct များ၊ enum များနှင့် error enum များကို export လုပ်နိုင်သည်။ အခြားကြေညာချက်များသည် သီးသန့်အဖြစ် ရှိနေသည်။ Module နှင့် package အထောက်အထားများသည် nominal type အထောက်အထား၏ အစိတ်အပိုင်းအဖြစ် ဆက်ရှိနေသည်။ ရေရှည်တည်တံ့သော state နှင့် သက်တမ်းစက်ဝန်း hook များသည် `seiyaku` စာချုပ် target တွင် ပါဝင်ရမည်။

စာချုပ် project သို့ ပြန်သွားပြီး ဒေသတွင်း dependency ကို ထည့်ပါ:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

Path dependency များသည် workspace root တစ်ခုအောက်တွင်သာ ရှိရမည်။ သီးခြားရပ်တည်သော ညီအစ်ကို package နှစ်ခုအတွက် `--create-workspace` သည် နှစ်ခုစလုံးကို အဖွဲ့ဝင်များအဖြစ် ဖော်ပြသော မိခင် `Musubi.toml` ကို ရေးသည်။ ၎င်းသည် ကွန်ရက် binding များ၊ ဖြန့်ချိမှု သို့မဟုတ် ခေါ်ဆိုမှု journal များ သို့မဟုတ် ထုတ်ဝေမှု state ရှိပြီးသား package များကို ငြင်းပယ်ပြီး workspace က မဖတ်တော့သော အဖွဲ့ဝင် `Musubi.lock` မှန်သမျှကို သင်ဖျက်နိုင်ရန် ဖော်ပြပေးသည်။ Workspace ရှိပြီးသားဖြစ်ပါက package နှစ်ခုလုံးကို ၎င်း၏ `members` တွင် ဖော်ပြပြီး `--create-workspace` ကို ချန်လှပ်ပါ။

Dependency alias သည် export လုပ်ထားသော အမည်များကို စာချုပ်အတွက် ရရှိနိုင်စေသောကြောင့် ၎င်း၏ source သည် `arithmetic::twice(3)` ကို ခေါ်နိုင်သည်။ Export မလုပ်ထားသော အမည်ကို ခေါ်ဆိုခြင်းကို ပယ်ချသည်။ Registry dependency များသည် [ဒေသတွင်း အလုပ်ခွင်](#local-workflow) တွင်ကဲ့သို့ canonical package selector နှင့် ဗားရှင်းလိုအပ်ချက်ကို သုံးသည်။

Compile လုပ်ထားသော interface import ဖြစ်သည့် `import seiyaku "./interfaces/pool.to" as Pool;` သည် import လုပ်သော package မှ `.to` artifact အပြည့်အစုံကို ဖတ်သည်။ Musubi သည် ထို bytes အတိအကျကို package ၏ source စာရင်းနှင့် commitment တွင် ထည့်သွင်းသည်။ သီးခြားလွတ်နေသော JSON manifest သည် artifact ကို အစားမထိုးနိုင်ပါ။ [ဘာသာစကား လမ်းညွှန်ခရီး](/my/guide/tutorials/kotodama.md#typed-contract-calls-and-events) တွင် import လုပ်ထားသော interface များမှတစ်ဆင့် typed ခေါ်ဆိုမှုများကို ပြသထားသည်။

## ကွန်ရက်ကို ချိတ်ဆက်ပြီး ဖြန့်ချိပေးပါ {#bind-a-network-and-deploy}

Client ပြင်ဆင်သတ်မှတ်မှုကို project ပြင်ပတွင် ထားသော ငွေဖြည့်ထားသည့် အကောင့်တစ်ခုနှင့် ၎င်း စီမံခန့်ခွဲနိုင်သော alias တစ်ခုကို သုံးပါ။ [စမတ်စာချုပ်တစ်ခုကို တည်ဆောက်ပြီး ဖြန့်ချိခြင်း](/my/cookbook/smart-contracts.md#prerequisites) တွင် ဖော်ပြထားသည့်အတိုင်း executor သည် alias အတိအကျ သို့မဟုတ် ၎င်း၏ မိခင်နယ်ပယ်အတွက် `CanManageAccountAlias` ကို လိုအပ်သည်။ ကွန်ရက်နှင့် စာချုပ် target ၏ alias ကို ချိတ်ဆက်ပါ:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

`counter::your-domain.universal` ကို သင်ပိုင်ဆိုင်သော domain (`name::domain.dataspace`) ရှိ alias တစ်ခုဖြင့် အစားထိုးပါ။ Binding သည် ကွန်ရက်အထောက်အထား၊ လိပ်စာ profile၊ အခကြေးငွေပေးသူ၊ client ပြင်ဆင်သတ်မှတ်မှု ရည်ညွှန်းချက်နှင့် target alias ကို မှတ်တမ်းတင်ပြီး workspace ၏ ပုံသေ ဖြစ်လာသည်။ Package namespace များနှင့် ဖြန့်ချိမှု alias များကို သီးခြားစီ ရွေးချယ်သည်။

ဖြန့်ချိခြင်းသည် lock လုပ်ထားသော source ကို ပြန်လည်တည်ဆောက်ပြီး ပြန်လည်ရယူနိုင်သော လက်မှတ်ထိုးထားသည့် transaction အစီအစဉ်ကို ထိန်းသိမ်းကာ သိမ်းဆည်းထားသော artifact နှင့် alias ကို စစ်ဆေးအတည်ပြုပြီးနောက် စာချုပ်လိပ်စာပါသော ပြေစာကို ထုတ်ပြသည်။ Scaffold က `hajimari` ကို ကြေညာထားသောကြောင့် instance အသစ်သည် အသက်သွင်းမှုမပြုမီ အခြား ခေါ်ဆိုမှုနှင့် view တိုင်းကို ပယ်ချပြီး deploy output သည် အောက်တွင် ပြထားသော အခကြေးငွေ ကန့်သတ်ချက် flag များကို သင်ထည့်ရမည့် အသက်သွင်း command ကို ထုတ်ပြသည်။

`increment` ကို မခေါ်မီ ခေါ်ဆိုသူအား instance နယ်ပယ်ရှိ `Increment` ခွင့်ပြုချက်ကို ပေးအပ်ပါ။ ဤ JSON ကို `increment-permission.json` အဖြစ် သိမ်းဆည်းပြီး လိပ်စာကို ဖြန့်ချိမှုပြေစာရှိ လိပ်စာဖြင့် အစားထိုးပါ:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

Nested `payload` object ကို ပြထားသည့်အတိုင်း ချုံ့ထားပါ။ CLI သည် canonical JSON ပုံစံ မဟုတ်သော ခွင့်ပြုချက် payload ကို ပယ်ချသည်။

Instance ၏ လက်ရှိ အကောင့်ပိုင်ရှင် သို့မဟုတ် ထိုခွင့်ပြုချက်အတိအကျကို ကိုင်ဆောင်ပြီးသား အကောင့်က ၎င်းကို ပေးအပ်နိုင်သည်။ ပါလီမန် ပိုင်ဆိုင်ခွင့်သည် ပေးအပ်ခွင့် အာဏာ မပေးပါ။ ထိုပေးအပ်သူ၏ client ပြင်ဆင်သတ်မှတ်မှုနှင့် ခေါ်ဆိုသူ၏ canonical အကောင့် ID ကို သုံးပါ:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

ထို့နောက် စာချုပ်ကို အသက်သွင်းပြီး အသုံးပြုပါ:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

JSON `int` argument များသည် canonical ဒဿမ string များ ဖြစ်သောကြောင့် `step` သည် `"1"` ဖြစ်သည်။ `--args-file PATH` သည် တူညီသော အမည်ပါ argument object ကို ဖိုင်မှ ဖတ်သည်။ ပြင်ဆင်သတ်မှတ်ထားသော ခေါ်ဆိုသူထံတွင် ၎င်း မရှိသေးသည့်အခါ အသက်သွင်း ခေါ်ဆိုမှုသည် `hajimari` အတွက် `CanInvokeContractEntrypoint` ကိုယ်တိုင်ပေးအပ်မှု အတိအကျကို ဦးစွာ ပြင်ဆင်သည်။ ခေါ်ဆိုမှု လုပ်ငန်းစဉ်သည် `Increment` ကို ဘယ်သောအခါမျှ မပေးအပ်ပါ။ `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` သည် command တစ်ခုတည်းဖြင့် ဖြန့်ချိပြီး အသက်သွင်းသည်။ ဤ scaffold အတွက် `Increment` ပေးအပ်မှုကို အသက်သွင်းပြီးနောက် ပြုလုပ်နိုင်သည်။

ပြောင်းလဲမှုပြုသော ခေါ်ဆိုမှုများသည် အကန့်အသတ်ရှိသော စုစုပေါင်း အခကြေးငွေ ခွင့်ပြုချက် လိုအပ်သည်။ အထက်ပါ ကွန်ရက် binding သည် အခကြေးငွေပေးသူကို မှတ်တမ်းတင်သော်လည်း အခကြေးငွေ အမြင့်ဆုံးတန်ဖိုးများကို မမှတ်တမ်းတင်သောကြောင့် အခကြေးငွေ ကန့်သတ်ချက် flag များကို ပေးပါ- `FEE_ASSET` ကို ကောက်ခံမည့် ပိုင်ဆိုင်မှု သတ်မှတ်ချက် ID အဖြစ်၊ `MAX_FEE` ကို ခေါ်ဆိုမှုနှင့် သက်တမ်းစက်ဝန်း ကိုယ်တိုင်ပေးအပ်မှု မှန်သမျှကို ခြုံငုံသော အပေါင်း စုစုပေါင်း ကန့်သတ်ချက်အဖြစ် သတ်မှတ်ပါ။ `musubi call` သည် လက်မှတ်မထိုးမီ လက်ရှိအခြေအနေပေါ်တွင် simulate လုပ်ပြီး simulate လုပ်ထားသော gas မှ အပိုနေရာချန်ကာ gas ကန့်သတ်ချက်ကို ဆင်းသက်တွက်ချက်သည်။ `--gas-limit` သည် ၎င်းကို အတိအလင်း သတ်မှတ်သည်။ ၎င်း၏ ကိုယ်ပိုင် သက်တမ်းစက်ဝန်း ခွင့်ပြုချက်ကို ဦးစွာ ပေးအပ်သော ခေါ်ဆိုမှုကို ကြိုတင် simulate လုပ်၍ မရသောကြောင့် `--gas-limit` မပေးထားပါက gas 1,500,000 ကို သုံးသည်။

ခေါ်ဆိုသူ၏ ခွင့်ပြုချက်များနှင့် စာချုပ်၏ ကိုယ်ပိုင် အကျိုးသက်ရောက်မှု ခွင့်ပြုချက်များသည် သီးခြားဖြစ်သည်။ ခေါ်ဆိုသူအား ကြေညာထားသော ခွင့်ပြုချက်ကို ပေးအပ်ခြင်းသည် စာချုပ်အကောင့်ကို လယ်ဂျာ လုပ်ဆောင်ချက်များ ပြုလုပ်ခွင့် မပေးပါ။ ထိုအကျိုးသက်ရောက်မှုများသည် စာချုပ်ကိုယ်တိုင် ကိုင်ဆောင်ထားသော ခွင့်ပြုချက်များ လိုအပ်သည်။

`--prepare` သည် ဖြန့်ချိမှု သို့မဟုတ် ခေါ်ဆိုမှု အစီအစဉ်ကို မတင်သွင်းဘဲ ထိန်းသိမ်းထားပြီး ၎င်း၏ journal ကို ထုတ်ပြသည်။ `musubi deploy --resume JOURNAL` သို့မဟုတ် `musubi call --resume JOURNAL` သည် ထိုလက်မှတ်ထိုးထားသော transaction အတိအကျများကို ပြန်လည်တည်ဆောက်ခြင်း သို့မဟုတ် ပြန်လက်မှတ်ထိုးခြင်း မပြုဘဲ ပြန်လည်ရယူသည်။

## Configure Taira SoraFS ဆွဲယူခြင်း {#configure-taira-sorafs-fetching}

ဤလုပ်ငန်းစဉ်အတွက် Taira သည် အများသုံး testnet ဖြစ်သည်။ သိုလှောင်ရုံတွင် ထည့်ထားသော chain နှင့် လက်ရှိပုံသေချိတ်ထားသော genesis မှ ဆင်းသက်သည့် ကွန်ရက်အထောက်အထားပါ Taira client ပြင်ဆင်သတ်မှတ်မှုမှ စတင်ပြီး အောက်ပါ ပံ့ပိုးသူအလိုက် အထောက်အထားစစ်ဆေးထားသော ရယူမှုချိတ်ဆက်ချက်များကို ထည့်ပါ။ Taira ပြန်စခြင်းက `NetworkId` ကို ပြောင်းလဲနိုင်သဖြင့် တည်ငြိမ်သော chain UUID မှ ခန့်မှန်းမည့်အစား လက်မှတ်ထိုးထားသော deployment ပရိုဖိုင်မှ အသစ်ရယူပါ။ အကောင့်လက်မှတ်ထိုးဒေတာနှင့် ပံ့ပိုးသူအော်ပရေတာကီးများကို ပိုင်ရှင်သာဖတ်နိုင်သော လည်ပတ်ချိန်ဖိုင်များတွင် ထားရမည်။

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Taira ၏ လက်မှတ်ထိုးပေးသွင်းသူများကို အများပြည်သူ testnet root မှရှာဖွေပါ။

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

ပံ့ပိုးသူကတ်တလောက်က ပံ့ပိုးသူအထောက်အထားများနှင့် ကြေညာထားသော endpoint များကို ပေးသည်။ ရွေးထားသောပံ့ပိုးသူထံမှ ကိုက်ညီသော အော်ပရေတာခွင့်ပြုချက်ကို ရယူပါ။ လည်ပတ်စနစ်က ထိုကီးဖြင့် အကန့်အသတ်ရှိသော stream တိုကင်များကို တောင်းယူသည်။ တိုကင်များသည် CLI အာဂျူမင့်များ သို့မဟုတ် lockfile အကြောင်းအရာများ မဟုတ်ပါ။

Taira ၏ validator ၏ pin URL ကို `url` အဖြစ် မသုံးပါနှင့်။ သိုလှောင်ရုံတွင် ထည့်ထားသော validator များ၌ အတွင်းထည့်သွင်းထားသော SoraFS သိုလှောင်မှုကို ပိတ်ထားသည်။ ၎င်းတို့၏ `https://taira-validator-{1,2,3,4}.sora.org` endpoint များသည် pin မှတ်ပုံတင်မှုကို လက်ခံသော်လည်း archive ဖတ်ရှုမှုက ရွေးချယ်ထားသော လက်ခံခွင့်ရပံ့ပိုးသူ၏ HTTPS မူရင်းကို အသုံးပြုသည်။

## ဒေသတွင်း အလုပ်ခွင် {#local-workflow}

မူရင်း Iroha workspace အမြစ်မှ ပက်ကေ့ချ်ဖိုင်တွဲကို ဖန်တီး သို့မဟုတ် ဝင်ရောက်ပြီး Cargo မှတစ်ဆင့် Musubi ကို လုပ်ဆောင်ပါ။

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` နောက်ဆုံးမှတ်ပုံတင်ဂရပ်၊ မွမ်းမံချက်များကို ဖြေရှင်းပေးသည် `Musubi.lock` ခွင့်ပြုချက်ရှိပါက authenticated မှမပြောင်းလဲနိုင်သော ဒေသတွင်း cache ကိုဖြည့်ပါ။ SoraFS နေရာများ။ `check`, `build`, `test`, နှင့် `package` သူတို့ကိုယ်ပိုင် အလုပ်မလုပ်ခင် ဂရပ်နဲ့ ကရှ် စစ်ဆေးမှုတွေကိုပဲ လုပ်ပေးတယ်။

`--locked` ကိုသုံးပြီး lockfile အပြောင်းအလဲတစ်ခုခုကိုငြင်းပယ်ပါ။ မှတ်ပုံတင်စာရင်းညွှန်းကိန်းနှင့်လိုအပ်သောသိမ်းဆည်းမှုအားလုံး cache ထားရှိထားပါကသာ `--offline` ကိုအသုံးပြုပါ။ `--frozen` သည်ဤစည်းကမ်းနှစ်ခုကို ပေါင်းစပ်သည်။ offline cache ပျက်ကွက်သည်; Musubi သည်ဖြေရှင်းခြင်းမရှိသော lockfile ကိုတစ်ခါမှမရေးသားပါ။

Dependency source များကို `math::add()` ကဲ့သို့ qualified ခေါ်ဆိုမှုများကို deterministic အတွင်းပိုင်း Kotodama အမည်များအဖြစ် ပြန်ရေးခြင်းဖြင့် ချိတ်ဆက်သည်။ Export မလုပ်ထားသော အမည်ကို dependency မှ ခေါ်ဆိုခြင်းကို ပယ်ချသည်။ Import လုပ်ထားသော library များသည် ၎င်းတို့ ကြေညာထားသော export များကိုသာ ဖော်ပြသည်။ ဒေသတွင်း `[[contract]]` နှင့် `[[test]]` target များသည် အတိအလင်း package target များအဖြစ် ဆက်ရှိနေသည်။

## Cache စစ်ဆေးခြင်းနှင့် ပြင်ဆင်ခြင်း {#cache-verification-and-repair}

အများပြည်သူ cache command တွေကို registry archive ထဲမှာ ထုတ်ဝေထားတဲ့ immutable မှာ လုပ်ပါတယ်။

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` ကွာရန်တင်းက ယုံကြည်စိတ်ချရတဲ့ မျိုးဆက်တွေကို ဖျက်ဆီးပြီး နောက်ဆုံးသတ်မှတ်ထားတဲ့ ပေးသွင်းသူ အထောက်အထားတွေ ခွင့်ပြုတဲ့အခါ တိကျတဲ့ မှတ်တမ်းတွေကို ပြန်လည်စစ်ဆေးတယ်။ သက်ရှိအလွတ်မဟုတ်တဲ့ အပြောင်းအလဲအတွက် ကြံစည်စွာဖြတ်တောက်မှု ပိတ်ထားတယ်၊ လျှို့ဝှက်ထားသော ကိုယ်စားလှယ်လောင်းများကို စစ်ဆေးဖို့ `--dry-run` ကိုသုံးပါ။

## ထုပ်ပိုးခြင်းနှင့် ထုတ်ဝေခြင်း {#packaging-and-publishing}

Archive မရေးခင် Clean Positive file set ကို စစ်ဆေးပြီး Single Protocol Standard Package ကို တည်ဆောက်ပါ။

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` သည် `target/package/<namespace>-<name>-<version>.car` ကို ရေးသားသည်။ CAR က စံသတ်မှတ်ပက်ကေ့ချ် manifest၊ အဓိပ္ပာယ်ဆိုင်ရာထုတ်ဝေမှု manifest၊ တိကျသောစစ်ဆေးမှု lock၊ ရင်းမြစ်သစ်ပင်၊ interface digest နှင့် SoraFS archive ကတိပြုတန်ဖိုးတို့ကို ချိတ်ဆက်ပေးသည်။ ပထမထုတ်ဝေမှု CLI တွင် သီးခြား `pack`၊ `--car-out`၊ `--sorafs-manifest-out` သို့မဟုတ် `--source-plan-out` command များ မရှိပါ။

ထုတ်ဝေခြင်းသည် လက်မှတ်ထိုး၍ ပြန်လည်သုံးနိုင်သော ကွန်ရက် အလုပ်ဖြစ်စဉ်တစ်ခုဖြစ်သည်။ ရွေးချယ်ထားသော `client.toml` တွင်လိုအပ်သော `[musubi.publication]` ချိတ်ဆက်ချက်များအပြင် အကောင့်နှင့် Taira ကွန်ရက် ညွှန်ကြားချက်ကိုပါ ၀ င်ရမည်ဖြစ်သည်။ Package workspace အဖွဲ့ဝင်တစ်ဦးကိုတိကျစွာပါဝင်ရမည်။

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

လုပ်ဆောင်မှုဂျာနယ်နှင့် မူလဖြန့်ဝေမှုဝင်ပေါက် နယ်နိမိတ်ကို အမြဲတမ်းသိမ်းဆည်းပြီးနောက် ပြန်ထွက်ရန် `--detach` ကို အသုံးပြုပါ။ အမြဲတမ်းသိမ်းဆည်းထားသော လုပ်ဆောင်မှုကို `publish --resume <operation-id> --config client.toml` ဖြင့် ဆက်လုပ်ပါ။ ပိုမိုကန့်သတ်ထားသော `--recover <operation-id>` လမ်းကြောင်းသည် ဝင်ပေါက်မရောက်မီ မပြောင်းလဲသေးသော ဂျာနယ်အတွက် ပျောက်နေသည့် မပြောင်းလဲနိုင်သော ဘေးတွဲဖိုင်များကိုသာ ပြန်တည်ဆောက်ပေးသည်။ ထုတ်ဝေမှုအတွက် `--dry-run` သို့မဟုတ် ယေဘုယျအများသုံး အပ်လုဒ်အစားထိုးလမ်းကြောင်း မရှိပါ။ စက်တွင်းကြိုတင်စစ်ဆေးရန် `package --list` နှင့် `package` ကို လုပ်ဆောင်ပါ။

## မှတ်ပုံတင် မေးမြန်းချက်များနှင့် သက်တမ်း စက်ဝန်း {#registry-queries-and-lifecycle}

တူညီသော Taira ကလိုင်းယင့်ပြင်ဆင်သတ်မှတ်ချက်ဖြင့် အပြီးသတ်အတည်ပြုထားသော မှတ်ပုံတင်စာရင်းကို ရှာဖွေပြီး စစ်ဆေးပါ။

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

ထုတ်ဝေမှုကို အသစ်ရွေးချယ်ရာမှ ရုပ်သိမ်းခြင်းသည် မပြောင်းလဲနိုင်သော ထုတ်ဝေမှုတစ်ခုကို ရွေးချယ်မှုအသစ်များမှ ဖယ်ထုတ်သော်လည်း ရှိပြီးသား အတိအကျချိတ်ထားသော လော့ခ်များကို ပြန်လည်ထုတ်လုပ်နိုင်ဆဲဖြစ်သည်။ လက်ရှိ ရုပ်သိမ်းမှုတည်းဖြတ်နံပါတ်ကို အရင်ဖတ်ပြီးနောက် နှိုင်းယှဉ်၍ သတ်မှတ်သည့် ပြောင်းလဲမှုကို တင်သွင်းပါ။

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

ထိုအခြေအနေကို ပြန်ပြောင်းရန် တူညီသော ပက်ကေ့ချ်၊ ဗားရှင်းနှင့် အသစ်ဖတ်ထားသော တည်းဖြတ်နံပါတ်တို့ဖြင့် `unyank` ကို အသုံးပြုပါ။ ပက်ကေ့ချ်ပိုင်ဆိုင်မှုနှင့် ထိန်းသိမ်းသူအခန်းကဏ္ဍများက ထုတ်ဝေခြင်း၊ ရုပ်သိမ်းခြင်း၊ မက်တာဒေတာနှင့် မော်ကွန်းတည်နေရာဆိုင်ရာ ခွင့်ပြုချက်များကို ထိန်းချုပ်သည်။ ကမ္ဘာလုံးဆိုင်ရာ အမည်လွှဲများတွင် ကိုယ်ပိုင် အခကြေးငွေပါ မှတ်ပုံတင်ခြင်း၊ ပစ်မှတ်ပြောင်းလဲမှုမှတ်တမ်းနှင့် နှိုင်းယှဉ်၍ သတ်မှတ်သည့် တည်းဖြတ်နံပါတ်များ ရှိသည်။ ၎င်းတို့သည် ပက်ကေ့ချ်ပိုင်ဆိုင်မှုအတွက် ဖြတ်လမ်းများ မဟုတ်ပါ။

## Iroha မျက်နှာပြင်များ {#iroha-surfaces}

Musubi သည် ပထမထုတ်ပြန်ချက် V1 ညွှန်ကြားချက်များနှင့် မေးမြန်းချက်များကို အသုံးပြုသည် -

|မျက်နှာပြင်|ရည်ရွယ်ချက်|
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1` |နာမည်နေရာကို ၎င်းရဲ့ တည်ငြိမ်တဲ့ နေအိမ် ဒေတာ နေရာနဲ့ ချိတ်ဆက်ပါ။ |
|`RegisterMusubiArchiveV1` |မပြောင်းလဲနိုင်တဲ့ စစ်ဆေးထားတဲ့ source archive cryptographic commitment value ကို မှတ်တမ်းတင်ပါ။ |
|`AddMusubiArchiveLocationV1` |သက်သေပြထားတဲ့ SoraFS မှတ်တမ်းနေရာကို ထည့်သွင်း (သို့) မွမ်းမံပါ။ |
|`PublishMusubiReleaseV1` |Package တစ်ခုကို တောင်းဆိုခြင်း (သို့) update လုပ်ပြီး မပြောင်းလဲနိုင်တဲ့ ထုတ်ပြန်ချက်တစ်ခုကို ထုတ်ဝေပါ။ |
|`SetMusubiReleaseYankV1` |တိကျတဲ့ လွတ်မြောက်မှုရဲ့ ဆွဲထုတ်ထားတဲ့ အခြေအနေကို နှိုင်းယှဉ်ပြီး သတ်မှတ်ပါ။|
|`InviteMusubiPackageMaintainerV1` |ရှင်းလင်းတဲ့ Package Role ဖိတ်ကြားမှု စီးဆင်းမှုကိုစတင်ပါ။ |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | အုပ်ချုပ်မှုအောက်ရှိ ကမ္ဘာလုံးဆိုင်ရာ alias ကို မှတ်ပုံတင်ခြင်း သို့မဟုတ် ပစ်မှတ်ပြောင်းခြင်း။ |
| `AssertMusubiReleaseDigestV1` | မပြောင်းလဲနိုင်သော ထုတ်ဝေမှု၏ ဒိုင်ဂျက်စ်အတိအကျကို အတည်ပြုစစ်ဆေးပါ။ |
|`FindMusubiExactPackageV1` |Package တစ်ခုနဲ့ ပြင်ဆင်ချက်တွေကို ဖတ်ပါ။ |
|`FindMusubiExactReleaseV1` |တိကျတဲ့ ထုတ်လွှင့်ချက် တစ်ပုံကို ဖတ်ပါ။|
|`FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |အဆုံးသတ်ထားတဲ့ လွတ်မြောက်ရေး ကိုယ်စားလှယ်လောင်းတွေကို ဖြေရှင်းဖို့ (သို့) စာရင်းပေးပါ။|
|`FindMusubiArchiveLocationsV1` |ပေးသွင်းသူက ထောက်ပံ့တဲ့ နောက်ဆုံးသတ်မှတ်ထားတဲ့ လက်မှတ်နေရာတွေကို ဖတ်ပါ။ |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | လက်ရှိ alias ပစ်မှတ် သို့မဟုတ် ၎င်း၏ မပြောင်းလဲနိုင်သောသမိုင်းကို ဖတ်ခြင်း။ |

Torii သည် app route မိသားစုကို `/v1/musubi/*` အောက်တွင် ဖော်ပြထားသည်။ MCP ကိရိယာများသည် လက်ရှိ `iroha.musubi.queries.*` နှင့် `iroha.musubi.instructions.*` နာမည်များကိုအသုံးပြုသည်။ ပိုကျယ်ပြန့်သော API မြေပုံအတွက် [Torii အဆုံးသတ်မှတ်ချက်များ](/my/reference/torii-endpoints.md) နှင့် [မေးမြန်းချက် အချက်အလက်များ](/my/reference/queries.md) ကိုကြည့်ပါ။
