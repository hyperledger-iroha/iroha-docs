---
translation_locale: ba
translation_source: /help/installation-issues.md
translation_source_hash: d03c946f5724f33e70fd1d856b5c1abc22d2273ca50895729a1a5527b11b0527
translation_status: machine-validated
translation_engine: gpt-6.3-astra+codex
---

# Урынлаштырыу проблемаларын хәл итеү {#troubleshooting-installation-issues}

## Тиҙ тикшереүҙәр {#quick-checks}

Урынлаштырыу хаталарының күбеһе түбәндәге дүрт сәбәптең береһенә бәйле:

- Rust ҡоралдар йыйылмаһының төп репозиторийҙың эш киңлегендә беркетелгән версиянан иҫкерәк булыуы
- `cargo` йәки `rustc` командаһын саҡырғанда `rustup` һайлаған йыйылмалағы түгел, ә башҡа урында урынлаштырылған башҡарылма файлдың эшкә ҡушылыуы
- системала C компиляторы, `pkg-config` йәки CMake кеүек йыйыу ҡоралдарының булмауы
- сығанаҡ кодтың икенсе редакцияһына күскәс, автоматик рәүештә булдырылған иҫке код өҙөктәренең йәки локаль йыйыу артефакттарының ҡалыуы

Iroha репозиторийындағы сығанаҡ кодтың эш күсермәһендә түбәндәгеләрҙән башлағыҙ:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

`cargo metadata` эш мөхите тасуирламаһын JSON форматында ҡайтарыуын тикшерегеҙ.

## Rust ҡоралдар йыйылмаһы проблемаларын хәл итеү {#troubleshooting-rust-toolchain}

Ҡайһы саҡта эш планлаштырылғанса бармай. Айырыуса `rust` системағыҙҙа күптән урынлаштырылған һәм шунан бирле яңыртылмаған булһа. Python менән дә шундай проблема килеп сығыуы мөмкин. Бының нисек булыуын күрһәткән билдәле XKCD миҫалы бар:

<div class="flex justify-center">

![Python мөхитендәге проблемаларҙы хәл итеү тураһында комикс](/img/install-troubles.png)

</div>

### Rust версияһын тикшереү {#check-rust-version}

Эш киңлегенең `rust-toolchain.toml` файлында Rust 1.99.1 версияһы беркетелгән. Был версияны урынлаштырыу һәм тикшереү өсөн Iroha сығанаҡ коды каталогында ошо командаларҙы үтәгеҙ.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Башҡа версия әүҙем булһа, `RUSTUP_TOOLCHAIN` үҙгәреүсәненең ҡиммәтен һәм `rustup override list` командаһының һөҙөмтәһен тикшерегеҙ.

## Python ҡоралдар йыйылмаһы проблемаларын хәл итеү {#troubleshooting-python-toolchain}

[Python](/ba/guide/tutorials/python.md) клиентын көйләгәндә Python Wheel пакетын pip ярҙамында урынлаштырһағыҙ, түбәндәгегә оҡшаш хата килеп сығыуы мөмкин: `iroha_python-*.whl is not a supported wheel on this platform`.

Был хата wheel пакетының системағыҙға тура килмәүен йәки pip версияһының был пакетты таный алмаҫлыҡ иҫке булыуын аңлата. Python 3.10 йәки унан һуңғы версия ҡуйылғанын, wheel пакетының һеҙҙең операция системаһы һәм CPU тибы өсөн йыйылғанын тикшерегеҙ. Әгәр wheel пакетын башҡа компьютерҙан күсергән булһағыҙ, уны ошо компьютерҙа яңынан йыйығыҙ.

Ике шарт та үтәлһә, әүҙем виртуаль мөхиттә `pip` программаһын яңыртығыҙ.

```bash
python -m pip install --upgrade pip
```

Проблема һаман хәл ителмәһә, [беҙгә мөрәжәғәт итегеҙ](/ba/help/) һәм командаларҙың һөҙөмтәләрен ебәрегеҙ.

```bash
python --version
python -m pip --version
```
