---
translation_locale: my
translation_source: /get-started/install-iroha.md
translation_source_hash: ad39f2ce5f237e4844588fb51a51b92c80dffac4ef981f6484fb85cf4e1733c5
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Iroha 3 ကို တပ်ဆင်ပါ။ {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/my/reference/binaries.md)

ဤစာမျက်နှာသည် Iroha 3 toolchain နှင့် upstream `hyperledger-iroha/iroha` workspace ကိုအသုံးပြုသော binaries များအတွက်လက်ရှိ install workflow ကိုဖော်ပြသည်။

## (၁) ကြိုတင်လိုအပ်ချက်များ {#_1-prerequisites}

ဒါတွေကို အရင်တပ်ပါ။

- [rustup](https://www.rust-lang.org/tools/install) ဆိုတော့ ပိတ်ထားတဲ့ `rust-toolchain.toml` toolchain (`1.93.1`) ကို အလိုအလျောက် တပ်ဆင်ထားတယ်။
- `git`
- Docker နှင့် Docker Compose တို့ကို ရွေးချယ်၍ ဒေသတွင်း ဆုံမှတ်စုံအတွက် အမြန်စတင်လမ်းညွှန် အတွက်။

## (၂) Workspace ကို clone လုပ်ပါ။ {#_2-clone-the-workspace}

```bash
git clone https://github.com/hyperledger-iroha/iroha.git
cd iroha
```

### စိတ်ကြိုက်သုံးနိုင်သော Nix ဖွံ့ဖြိုးရေးပတ်ဝန်းကျင် {#optional-nix-development-shell}

Nix သုံးလျှင် ကုဒ်သိုလှောင်ရာ၏ အခြေခံဖိုင်တွဲမှ ဖွံ့ဖြိုးရေးပတ်ဝန်းကျင်ကို ဖွင့်ပါ။ Fenix က ပံ့ပိုးသည့် Rust တည်ငြိမ်ဗားရှင်းသည် `rust-toolchain.toml` ရှိ ဗားရှင်းနှင့် ကွဲနိုင်သည်။ ဤအမိန့်က `flake.lock` ကို မပြင်သဖြင့် ဗားရှင်းပုံသေ မသတ်မှတ်ထားသည့် မှီခိုဆော့ဖ်ဝဲများသည် လုပ်ဆောင်မှုတစ်ကြိမ်နှင့် တစ်ကြိမ် ကွဲနိုင်သည်။

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

လုပ်ဆောင်ချက်တစ်ခု ထည့်ရန် [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) တွင် `devShells.default` ကို ရှာပါ။ `nativeBuildInputs` အောက်ရှိ `pkg-config` နောက်တစ်ကြောင်းတွင် `jq` ကို သီးခြားထည့်ပါ။ `exit` ကို လုပ်ဆောင်ပြီး ပတ်ဝန်းကျင်ကို ပြန်ဖွင့်၍ `jq --version` ဖြင့် ဗားရှင်းကို စစ်ပါ။

## (၃) အလုပ်ခွင်ကို ဆောက်လုပ်ပါ။ {#_3-build-the-workspace}

အရာရာကို ဆောက်လုပ်ပါ။

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

operator-focused အသေးစား build အတွက် အဓိက binaries တွေကိုသာ compile လုပ်ပါ။

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

ရလာသော ဘိုင်နရီများကို `target/debug/` သို့မဟုတ် `target/release/` သို့ ရေးသားထားပါသည်။

## 4. တပ်ဆင်ထားသော ကိရိယာများကို စစ်ဆေးပါ။ {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

ပုံမှန်သုံးတဲ့ ဘိုင်နရီ လေးခုက-

- `iroha3d` ပုံမှန်ကွန်ရက် ဆုံမှတ် နောက်ခံပရိုဂရမ် အတွက်
- `iroha3d_taira` အတွက် Single Protocol Standard Taira အတည်ပြုသူ စတင်ပရိုဂရမ် အတွက်
- `iroha` အတွက် CLI ရယူခွင့် Torii လုပ်ငန်းရှင်များ API အဆုံးသတ်မှတ်ချက်များ
- `kagami` ခလုတ်များအတွက်၊ ဘလော့ကချ်ဗီဇ နည်းပညာထုတ်ပြန်ချက်များအတွက်နှင့် localnet profile များအတွက်

## 5. Localnet နှင့် Docker Path ကို ရွေးချယ်ပါ။ {#_5-optional-localnet-and-docker-path}

လက်ရှိ ရင်းမြစ်အခြေခံ ဒေသတွင်းကွန်ရက်ကို အခြေခံသည့် လုပ်ငန်းစဉ် ကို Kagami ကဖန်တီးထားသည်။ ၎င်းသည်ကွန်ရက် peer config များ၊ blockchain genesis artifacts များ၊ အသုံးပြုသူဘက် ဆက်တင် များ, helper script များနှင့် checked ထွက်ကုဒ် နှင့်အံတူသော optional Compose ဖိုင်ကိုရေးသားထားပါသည်။

- `kagami localnet` စက်တွင်း တိုက်ရိုက်အသုံးပြုရန် network ဆုံမှတ်စခရစ်များ
- `kagami docker`အတွက် Docker Compose ကို ဒေသတွင်းကွန်ရက်ဖိုင်တွဲ မှထုတ်လုပ်ထားသည်

[လွှတ်တင်ခြင်း Iroha 3](/my/get-started/launch-iroha.md) ကို ဆက်လုပ်ပါ။
