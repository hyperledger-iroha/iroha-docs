---
translation_locale: my
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Iroha 3 ကို တပ်ဆင်ပါ။ {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/my/reference/binaries.md)

ဤစာမျက်နှာသည် Iroha 3 toolchain နှင့် upstream `hyperledger-iroha/iroha` workspace ကိုအသုံးပြုသော binaries များအတွက်လက်ရှိ install workflow ကိုဖော်ပြသည်။

စက်ပေါ်တွင် တိုက်ရိုက်ထည့်သွင်းရန် အောက်ပါ Rust လမ်းညွှန်အတိုင်း လုပ်ဆောင်ပါ။ Docker ဖြင့် အတည်ပြုနိုဒ်လေးခုကို လုပ်ဆောင်လိုပါက [Iroha 3 ကို စတင်ခြင်း](/my/get-started/launch-iroha.md) လမ်းညွှန်မှ စတင်ပါ။

## (၁) ကြိုတင်လိုအပ်ချက်များ {#_1-prerequisites}

ဒါတွေကို အရင်တပ်ပါ။

- [rustup](https://www.rust-lang.org/tools/install) ဆိုတော့ ပိတ်ထားတဲ့ `rust-toolchain.toml` toolchain (`1.99.1`) ကို အလိုအလျောက် တပ်ဆင်ထားတယ်။
- `git`
- စက်တွင်း peer အများအပြားဖြင့် အမြန်စတင်ရန် ရွေးချယ်နိုင်သော Docker နှင့် Docker Compose

## (၂) Workspace ကို clone လုပ်ပါ။ {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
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

စနစ်စီမံသူများအတွက် လိုအပ်သည့် အဓိကပရိုဂရမ်များကိုသာ စက်ကုဒ်အဖြစ် ပြောင်းလိုပါက အောက်ပါအတိုင်း လုပ်ဆောင်ပါ။

[အရင်းအမြစ်မှ တည်ဆောက်ခြင်း](/my/reference/binaries.md#build-from-source)

ရလာသော ဘိုင်နရီများကို `target/debug/` သို့မဟုတ် `target/release/` သို့ ရေးသားထားပါသည်။

## 4. တပ်ဆင်ထားသော ကိရိယာများကို စစ်ဆေးပါ။ {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

ပုံမှန်သုံးတဲ့ ဘိုင်နရီ လေးခုက-

- ပုံမှန် peer နောက်ခံပရိုဂရမ် အတွက် `iroha3d`
- စံ Taira ၏ validator စတင်ပေးသည့် ပရိုဂရမ်အတွက် `iroha3d_taira`
- Torii နှင့် စီမံခန့်ခွဲသူသုံး လိပ်စာများကို CLI မှ ဆက်သွယ်ရန် `iroha`
- သော့များ၊ ပထမဘလောက် ဖော်ပြချက်များနှင့် စက်တွင်းစမ်းသပ်ကွန်ရက် ဆက်တင်များအတွက် `kagami`

## 5. Localnet နှင့် Docker Path ကို ရွေးချယ်ပါ။ {#_5-optional-localnet-and-docker-path}

လက်ရှိ source နှင့် ကိုက်ညီသော localnet လုပ်ငန်းစဉ်ကို Kagami က ထုတ်လုပ်သည်။ ၎င်းက ထုတ်ယူထားသော ကုဒ်နှင့် ကိုက်ညီသည့် peer ပြင်ဆင်သတ်မှတ်မှုများ၊ genesis artifact များ၊ client ပြင်ဆင်သတ်မှတ်မှု၊ အကူ script များနှင့် ရွေးချယ်နိုင်သော Compose ဖိုင်ကို ရေးပေးသည် -

- Kagami က စတင်၍ ကြီးကြပ်ပေးသော စီမံထိန်းသိမ်းထားသည့် ဒေသတွင်းကွန်ရက်အတွက် `kagami localnet up`
- မူရင်းစနစ်ပေါ် လုပ်ဆောင်မည့် ဒေသတွင်း peer script များအတွက် `kagami localnet generate`
- Localnet ဖိုင်တွဲ မှ Docker Compose ထုတ်လုပ်ရန် `kagami docker` ကို သုံးပါ။

[လွှတ်တင်ခြင်း Iroha 3](/my/get-started/launch-iroha.md) ကို ဆက်လုပ်ပါ။
