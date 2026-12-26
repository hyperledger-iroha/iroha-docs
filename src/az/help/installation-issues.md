---
translation_locale: az
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Quraşdırma problemlərinin həlli {#troubleshooting-installation-issues}

Bu bölmə Iroha 3-ün quraşdırılmasındakı problemlərin həlli üzrə məsləhətlər verir. Qarşılaşdığınız problem burada təsvir edilməyibsə, bizimlə [Telegram](https://t.me/hyperledgeriroha) vasitəsilə əlaqə saxlayın.

## Sürətli yoxlamalar {#quick-checks}

Quraşdırma xətalarının çoxu bu dörd mənbənin birindən qaynaqlanır:

- ilkin mənbədəki iş sahəsinin bərkitdiyi versiyadan köhnə Rust alətlər dəsti
- `cargo` və ya `rustc` əmrinin `rustup` quraşdırmasından fərqli quraşdırmaya yönəlməsi
- C kompilyatoru, `pkg-config` və ya CMake kimi sistem yığma alətlərinin olmaması
- mənbə reviziyası dəyişdikdən sonra köhnəlmiş yaradılmış kod parçaları və ya lokal yığma artefaktları

Iroha mənbə kodunun işçi nüsxəsində bununla başlayın:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

`cargo metadata` uğursuz olarsa, `pnpm refresh:iroha --source /path/to/iroha` əmrini icra etməzdən əvvəl lokal alətlər dəstini düzəldin, çünki yeniləmə cari məlumat modelinin sxemini yaratmaq üçün Kagami-ni çağıra bilər.

## Rust alətlər dəsti ilə bağlı problemlərin həlli {#troubleshooting-rust-toolchain}

Bəzən hər şey planlaşdırıldığı kimi getmir. Xüsusən də sisteminizdə `rust` çoxdan quraşdırılıb, lakin yenilənməyibsə. Oxşar problem Python-da da yarana bilər: XKCD-də bunun necə görünə biləcəyinə dair məşhur nümunə var:

<div class="flex justify-center">

![Python mühitindəki problemlərin həlli haqqında komiks](/img/install-troubles.png)

</div>

### Rust versiyasını yoxlayın {#check-rust-version}

İş sahəsinin `rust-toolchain.toml` faylında Rust 1.99.1 versiyası təyin edilib. Bu versiyanı quraşdırmaq və yoxlamaq üçün Iroha mənbə kodunun qovluğunda bu əmrləri icra edin.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Başqa versiya aktivdirsə, `RUSTUP_TOOLCHAIN` dəyişəninin dəyərini və `rustup override list` əmrinin çıxışını yoxlayın.

## Python alətlər dəsti ilə bağlı problemlərin həlli {#troubleshooting-python-toolchain}

[Python müştərisinin quraşdırılması](/az/guide/tutorials/python.md) zamanı Python Wheel paketini pip ilə quraşdırdıqda belə bir xəta ilə qarşılaşa bilərsiniz: `iroha_python-*.whl is not a supported wheel on this platform`.

Bu xəta wheel paketinin sisteminizə uyğun olmadığını və ya pip-in onu tanımaq üçün çox köhnə olduğunu bildirir. Python 3.10 və ya daha yeni versiyanın quraşdırıldığını və wheel paketinin əməliyyat sisteminiz və CPU tipiniz üçün yığıldığını yoxlayın. Wheel paketini başqa maşından kopyalamısınızsa, onu bu maşında yenidən yığın.

Hər ikisi uyğundursa, aktiv virtual mühitdə `pip` alətini yeniləyin.

```bash
python -m pip install --upgrade pip
```

Problem davam edərsə, [bizimlə əlaqə saxlayın](/az/help/) və əmrlərin çıxışlarını bildirin.

```bash
python --version
python -m pip --version
```
