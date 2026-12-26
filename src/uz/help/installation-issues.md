---
translation_locale: uz
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# O‘rnatish muammolarini bartaraf etish {#troubleshooting-installation-issues}

Bu bo‘limda Iroha 3 ni o‘rnatishdagi muammolarni bartaraf etish bo‘yicha maslahatlar berilgan. Siz duch kelgan muammo bu yerda tavsiflanmagan bo‘lsa, biz bilan [Telegram](https://t.me/hyperledgeriroha) orqali bog‘laning.

## Tezkor tekshiruvlar {#quick-checks}

O‘rnatishdagi xatolarning ko‘pi quyidagi to‘rt sababdan biri tufayli yuzaga keladi:

- Rust vositalar to‘plami asosiy ish maydoni qat’iy belgilagan versiyadan eski
- `cargo` yoki `rustc` `rustup` dagidan boshqa o‘rnatmaga ishora qiladi
- C kompilyatori, `pkg-config` yoki CMake kabi tizim yig‘ish vositalari yetishmaydi
- manba kodi reviziyasi almashtirilgandan keyin yaratilgan kod parchalari yoki mahalliy yig‘ish artefaktlari eskirib qolgan

Iroha manba kodining ishchi nusxasida quyidagidan boshlang:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

`cargo metadata` xato bilan tugasa, `pnpm refresh:iroha --source /path/to/iroha` ni ishga tushirishdan oldin mahalliy vositalar to‘plamini tuzating, chunki yangilash joriy ma’lumotlar modeli sxemasini yaratish uchun Kagami vositasini chaqirishi mumkin.

## Rust vositalar to‘plami muammolarini bartaraf etish {#troubleshooting-rust-toolchain}

Ba’zan ishlar rejadagidek ketmaydi. Ayniqsa, tizimingizda `rust` ancha oldin o‘rnatilgan bo‘lib, uni yangilamagan bo‘lsangiz. Shunga o‘xshash muammo Python bilan ham bo‘lishi mumkin: bu qanday ko‘rinishi XKCD-ning mashhur hajviyasida tasvirlangan:

<div class="flex justify-center">

![Python muhitidagi muammolarni bartaraf etish haqidagi hajviya](/img/install-troubles.png)

</div>

### Rust versiyasini tekshirish {#check-rust-version}

Ish maydonidagi `rust-toolchain.toml` faylida Rust 1.99.1 versiyasi belgilangan. Bu versiyani o‘rnatish va tekshirish uchun Iroha manba kodi katalogida quyidagi buyruqlarni bajaring.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Boshqa versiya faol bo‘lsa, `RUSTUP_TOOLCHAIN` qiymatini va `rustup override list` buyrug‘i natijasini tekshiring.

## Python vositalar to‘plami muammolarini bartaraf etish {#troubleshooting-python-toolchain}

[Python mijozini sozlash](/uz/guide/tutorials/python.md) paytida Python Wheel paketini pip yordamida o‘rnatganingizda `iroha_python-*.whl is not a supported wheel on this platform` kabi xatoga duch kelishingiz mumkin.

Bu xato wheel paketi tizimingizga mos kelmasligini yoki pip uni taniy olmaydigan darajada eskiligini bildiradi. Sizda Python 3.10 yoki undan yangi versiya borligini hamda wheel operatsion tizimingiz va CPU turingiz uchun yig‘ilganini tekshiring. Agar wheel paketini boshqa mashinadan nusxalagan bo‘lsangiz, uni shu mashinada qaytadan yig‘ing.

Ikkalasi ham mos kelsa, faol virtual muhitda `pip` ni yangilang.

```bash
python -m pip install --upgrade pip
```

Muammo saqlanib qolsa, [biz bilan bog‘laning](/uz/help/) va buyruqlar natijasini yuboring.

```bash
python --version
python -m pip --version
```
