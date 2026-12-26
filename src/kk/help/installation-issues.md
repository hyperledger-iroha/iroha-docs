---
translation_locale: kk
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Орнату ақауларын жою {#troubleshooting-installation-issues}

Бұл бөлімде Iroha 3 орнату ақауларын жоюға арналған кеңестер берілген. Кездескен мәселе мұнда сипатталмаған болса, бізге [Telegram](https://t.me/hyperledgeriroha) арқылы хабарласыңыз.

## Жылдам тексерулер {#quick-checks}

Орнату ақауларының көбі төрт себептің бірінен туындайды:

- негізгі жұмыс кеңістігі бекіткен нұсқадан ескі Rust құралдар жинағы
- `cargo` немесе `rustc` пәрмендерінің `rustup` орнатқан нұсқадан басқа орнатылымды көрсетуі
- C компиляторы, `pkg-config` немесе CMake сияқты жүйелік құрастыру құралдарының болмауы
- бастапқы код ревизиясы ауысқаннан кейін ескіріп қалған автоматты жасалған үзінділер немесе жергілікті құрастыру артефактілері

Iroha репозиторийінің көшірмесінен мыналардан бастаңыз:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

`cargo metadata` сәтсіз аяқталса, `pnpm refresh:iroha --source /path/to/iroha` пәрменін іске қоспас бұрын жергілікті құралдар жинағын түзетіңіз, себебі жаңарту ағымдағы деректер моделінің схемасын жасау үшін Kagami құралын шақыруы мүмкін.

## Rust құралдар жинағының ақауларын жою {#troubleshooting-rust-toolchain}

Кейде бәрі жоспардағыдай болмайды. Әсіресе жүйеңізде `rust` бұрыннан бар болып, оны жаңартпаған болсаңыз. Осыған ұқсас мәселе Python ортасында да кездеседі: оның қандай болатыны туралы XKCD комиксінің белгілі мысалы бар:

<div class="flex justify-center">

![Python ортасының ақауларын жою туралы комикс](/img/install-troubles.png)

</div>

### Rust нұсқасын тексеру {#check-rust-version}

Жұмыс кеңістігінің `rust-toolchain.toml` файлында Rust 1.99.1 нұсқасы бекітілген. Осы нұсқаны орнату және тексеру үшін Iroha бастапқы кодының каталогында мына пәрмендерді орындаңыз.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Басқа нұсқа белсенді болса, `RUSTUP_TOOLCHAIN` айнымалысының мәнін және `rustup override list` пәрменінің шығыс нәтижесін тексеріңіз.

## Python құралдар жинағының ақауларын жою {#troubleshooting-python-toolchain}

[Python клиентін баптау](/kk/guide/tutorials/python.md) кезінде Python Wheel пакетін pip арқылы орнатқанда мынадай қате кездесуі мүмкін: `iroha_python-*.whl is not a supported wheel on this platform`.

Бұл қате wheel пакетінің жүйеңізге сәйкес келмейтінін немесе pip оны тану үшін тым ескі екенін білдіреді. Python 3.10 немесе одан кейінгі нұсқасы бар екенін және wheel пакетінің операциялық жүйеңіз бен CPU түріне арнап құрастырылғанын тексеріңіз. Пакетті басқа машинадан көшірсеңіз, оны осы машинада қайта құрастырыңыз.

Екеуі де сәйкес келсе, белсенді виртуалды ортада `pip` құралын жаңартыңыз.

```bash
python -m pip install --upgrade pip
```

Мәселе шешілмесе, [бізге хабарласып](/kk/help/), шығыс нәтижелерін жіберіңіз.

```bash
python --version
python -m pip --version
```
