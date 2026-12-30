---
translation_locale: uz
translation_source: /get-started/install-iroha.md
translation_source_hash: c2c38301d512138e506b6fbbe00f22f3df7bb07e4437cff8d7cc60ccb6d7845f
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Iroha 3 ni o'rnatish {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Ushbu sahifa Iroha 3 asboblar toʻplami va baytlar fayllarini yuqori darajadagi `hyperledger-iroha/iroha` ish maydoni orqali hozirgi oʻrnatish ish jarayonini qamrab oladi.

Bevosita xostga o‘rnatish uchun quyidagi Rust ko‘rsatmalariga amal qiling. Docker bilan to‘rtta validatorni ishga tushirish uchun [Iroha 3 ni ishga tushirish](/uz/get-started/launch-iroha.md) qo‘llanmasidan boshlang.

## 1. Oldindan talablar {#_1-prerequisites}

Avval bularni o‘rnating:

- [rustup](https://www.rust-lang.org/tools/install), shuning uchun biriktirilgan `rust-toolchain.toml` asboblar to'plami (`1.93.1`) avtomatik ravishda o'rnatiladi
- `git`
- ixtiyoriy ravishda, mahalliy ko‘p ulanuvchi tezkor boshlash uchun Docker va Docker Compose

## 2. Ish joyini klonlash {#_2-clone-the-workspace}

```bash
git clone https://github.com/hyperledger-iroha/iroha.git
cd iroha
```

### Ixtiyoriy Nix dasturlash muhiti {#optional-nix-development-shell}

Nix ishlatsangiz, muhitni repozitoriyning ildiz jildidan oching. Fenix taqdim etadigan Rust barqaror versiyasi `rust-toolchain.toml` faylidagi versiyadan farq qilishi mumkin. Ushbu buyruq `flake.lock` faylini o‘zgartirmaydi, shuning uchun versiyasi belgilanmagan bog‘liqliklar har safar o‘zgarishi mumkin.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Vosita qo‘shish uchun [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) faylidan `devShells.default` bo‘limini toping. `nativeBuildInputs` ro‘yxatida `pkg-config` dan keyin alohida satrga `jq` kiriting. `exit` buyrug‘ini bajaring, muhitni qayta oching va versiyani `jq --version` orqali tekshiring.

## 3. Ish joyini qurish {#_3-build-the-workspace}

Hammamizni qur:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

Kichikroq operatorga yo'naltirilgan qurilish uchun, faqat asosiy binar fayllarni kompilyatsiya qiling:

[Manbadan yarating](/uz/reference/binaries.md#build-from-source)

Hosil bo'lgan ikkilik fayllar `target/debug/` yoki `target/release/` ga yoziladi.

## 4. O‘rnatilgan Asboblarni Tekshiring {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

Siz odatda ishlatasiz to'rtta ikkilik fayllar quyidagilar:

- `iroha3d` standart tarmoq tengdosh daemon uchun
- `iroha3d_taira` kanonik Taira tasdiqlovchi tugunini ishga tushirish uchun
- `iroha` Torii va operator API endpointlariga CLI kirish uchun
- `kagami` kalitlar, blokcheyn genesis manifestlari va localnet profillari uchun

## 5. Ixtiyoriy Localnet va Docker Yo‘l {#_5-optional-localnet-and-docker-path}

Hozirgi manba bilan qo‘llab-quvvatlanadigan localnet oqimi Kagami tomonidan yaratiladi. U tarmoq hamkasblari konfiguratsiyalarini, blokcheyn genesis fayllarini, mijoz konfiguratsiyasini, yordamchi skriptlarni va tekshirilgan kodga mos keladigan ixtiyoriy Compose faylini yozadi:

- `kagami localnet` mahalliy tarmoq tengdosh skriptlari uchun
- Docker Compose uchun `kagami docker` localnet papkasidan yaratilgan

[Ishga tushurish Iroha 3](/uz/get-started/launch-iroha.md) bilan davom eting.
