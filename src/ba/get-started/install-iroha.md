---
translation_locale: ba
translation_source: /get-started/install-iroha.md
translation_source_hash: ad39f2ce5f237e4844588fb51a51b92c80dffac4ef981f6484fb85cf4e1733c5
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Iroha 3 ҡуйыу {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ba/reference/binaries.md)

Был биттәрҙә Iroha 3 инструменттар сылбыры һәм бинарҙар өсөн өҫкө ағымында `hyperledger-iroha/iroha` эш майҙанын ҡулланған ағымдағы монтаж эштәр ағымдары ҡаралған.

## 1. Кәрәкле шарттар {#_1-prerequisites}

Тәүҙә уларҙы урынлаштырығыҙ:

- [rustup](https://www.rust-lang.org/tools/install), шуға күрә ҡуйылған `rust-toolchain.toml` ҡорамалдар сылбыры (`1.93.1`) автомат рәүештә ҡуйыла
- `git`
- Docker һәм Docker Compose урындағы күп яҡлы тиҙ старт өсөн.

## 2. Эш урынын клонлаштырығыҙ {#_2-clone-the-workspace}

```bash
git clone https://github.com/hyperledger-iroha/iroha.git
cd iroha
```

### Nix ярҙамында өҫтәмә эшләү мөхите {#optional-nix-development-shell}

Nix ҡулланһағыҙ, мөхитте репозиторийҙың төп папкаһынан асығыҙ. Fenix Rust-тың тотороҡло версияһын тәҡдим итә, ул `rust-toolchain.toml` файлында күрһәтелгән версиянан айырылырға мөмкин. Был бойороҡ `flake.lock` файлын үҙгәртмәй, шуға күрә версияһы нығытылмаған бәйлелектәр һәр эшләтеүҙә үҙгәрергә мөмкин.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Ҡорал өҫтәр өсөн [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) файлында `devShells.default` бүлеген табығыҙ. `nativeBuildInputs` исемлегендә `pkg-config` юлы артынан айырым юлға `jq` яҙығыҙ. `exit` бойороғон үтәгеҙ, мөхитте яңынан асығыҙ һәм версияны `jq --version` аша тикшерегеҙ.

## 3. Эш урынын төҙөгөҙ {#_3-build-the-workspace}

Барыһын да төҙөй:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

Бәләкәй генә операторға йүнәлтелгән төҙөлөш өсөн, төп бинарҙарҙы ғына тупларға кәрәк:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Һөҙөмтәле бинарҙар `target/debug/` йәки `target/release/` адресы буйынса яҙыла.

## 4. Ҡулланған ҡоралдарҙы тикшерегеҙ. {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

Дүрт бинар һеҙ ғәҙәттә ҡулланырға:

- `iroha3d` стандарт бер-береһенә тиң булған ендәр өсөн
- `iroha3d_taira` Taira валидаторын эшләтеп ебәреү өсөн каноник программа
- `iroha` өсөн CLI доступ к Torii һәм операторҙың һуңғы нөктәләре
- `kagami` өсөн асҡыстар, генез манифесттары һәм локаль селтәр профилдәре

## 5. Факультатив локаль селтәр һәм Docker юлдары {#_5-optional-localnet-and-docker-path}

Әлеге сығанаҡ менән тәьмин ителгән локаль селтәр ағымы Kagami тарафынан барлыҡҡа килә. Ул пир конфигурацияларын, генез артефакттарын, клиент конфигурацияһын, ярҙамсы сценарийҙарын һәм тикшерелгән кодҡа тап килгән вариантлы Композит файлын яҙа:

- `kagami localnet` локаль native пирҙар өсөн сценарийҙар
- `kagami docker` өсөн Docker Compose локаль селтәр каталогынан барлыҡҡа килгән

[Отпуск менән дауам итегеҙ Iroha 3](/ba/get-started/launch-iroha.md).
