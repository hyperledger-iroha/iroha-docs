---
translation_locale: mn
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Суурилуулалтын асуудлыг шийдвэрлэх {#troubleshooting-installation-issues}

Энэ хэсэг Iroha 3-ын суурилуулалтын асуудлыг шийдвэрлэх зөвлөмжийг агуулна. Танд тулгарсан асуудлыг энд тайлбарлаагүй бол [Telegram](https://t.me/hyperledgeriroha)-аар бидэнтэй холбогдоно уу.

## Хурдан шалгалт {#quick-checks}

Суурилуулалтын ихэнх алдаа дараах дөрвөн шалтгааны аль нэгээс үүсдэг:

- Rust хэрэгслийн багц эх нэгдсэн төсөлд (workspace) бэхэлсэн хувилбараас хуучин
- `cargo` эсвэл `rustc` нь `rustup`-аас өөр суурилуулалт руу зааж байгаа
- C компилятор, `pkg-config`, CMake зэрэг системийн бүтээх хэрэгсэл дутуу
- эх кодын хувилбарыг сольсны дараа хуучирсан үүсгэсэн кодын хэсэг эсвэл дотоод билдийн артефакт үлдсэн

Iroha-ийн эх кодын хуулбарт дараахаас эхэлнэ үү:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

`cargo metadata` амжилтгүй болбол `pnpm refresh:iroha --source /path/to/iroha`-г ажиллуулахаас өмнө дотоод хэрэгслийн багцаа засна уу, учир нь шинэчлэлт одоогийн өгөгдлийн загварын схемийг үүсгэхийн тулд Kagami-г дуудаж болно.

## Rust хэрэгслийн багцын асуудлыг шийдвэрлэх {#troubleshooting-rust-toolchain}

Заримдаа юмс төлөвлөснөөр болдоггүй. Ялангуяа системд тань `rust` нэлээд эртнээс байсан ч шинэчлээгүй бол ийм зүйл тохиолдоно. Үүнтэй төстэй асуудал Python-д ч гарч болно: XKCD-д энэ нь ямар харагдаж болохыг үзүүлсэн алдартай жишээ бий:

<div class="flex justify-center">

![Python орчны асуудал шийдвэрлэх тухай хошин зураг](/img/install-troubles.png)

</div>

### Rust-ийн хувилбарыг шалгах {#check-rust-version}

Ажлын орчны `rust-toolchain.toml` файлд Rust 1.99.1 хувилбарыг зааж өгсөн. Энэ хувилбарыг суулгаж шалгахын тулд Iroha-гийн эх кодын хавтас дотроос дараах тушаалуудыг ажиллуулна уу.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Хэрэв өөр хувилбар идэвхтэй байвал `RUSTUP_TOOLCHAIN` хувьсагчийн утга болон `rustup override list` тушаалын гаралтыг шалгана уу.

## Python хэрэгслийн багцын асуудлыг шийдвэрлэх {#troubleshooting-python-toolchain}

[Python клиентийн тохиргоо](/mn/guide/tutorials/python.md)-ны явцад Python Wheel багцыг pip-ээр суулгахад `iroha_python-*.whl is not a supported wheel on this platform` гэх мэт алдаа гарч болно.

Энэ алдаа нь wheel таны системд тохирохгүй, эсвэл pip түүнийг танихад хэт хуучин гэсэн үг. Python 3.10 эсвэл түүнээс шинэ хувилбартай эсэх, wheel таны үйлдлийн систем болон CPU-ийн төрөлд зориулан бүтээгдсэн эсэхийг шалгана уу. Хэрэв wheel-ийг өөр машинаас хуулсан бол энэ машин дээр дахин бүтээнэ үү.

Хоёулаа таарч байвал идэвхтэй виртуал орчинд `pip`-г шинэчилнэ үү.

```bash
python -m pip install --upgrade pip
```

Асуудал үргэлжилбэл [бидэнтэй холбогдож](/mn/help/), гаралтуудыг мэдээлнэ үү.

```bash
python --version
python -m pip --version
```
