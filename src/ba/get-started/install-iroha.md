---
translation_locale: ba
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Iroha 3 ҡуйыу {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ba/reference/binaries.md)

Был биттәрҙә Iroha 3 инструменттар сылбыры һәм бинарҙар өсөн өҫкө ағымында `hyperledger-iroha/iroha` эш майҙанын ҡулланған ағымдағы монтаж эштәр ағымдары ҡаралған.

Хостҡа туранан-тура ҡуйыу өсөн түбәндәге Rust күрһәтмәләренә эйәрегеҙ. Docker ярҙамында дүрт валидаторҙы эшләтеп ебәреү өсөн [Iroha 3-те эшләтеп ебәреү](/ba/get-started/launch-iroha.md) ҡулланмаһынан башлағыҙ.

## 1. Кәрәкле шарттар {#_1-prerequisites}

Тәүҙә уларҙы урынлаштырығыҙ:

- [rustup](https://www.rust-lang.org/tools/install), шуға күрә ҡуйылған `rust-toolchain.toml` ҡорамалдар сылбыры (`1.99.1`) автомат рәүештә ҡуйыла
- `git`
- Docker һәм Docker Compose урындағы күп яҡлы тиҙ старт өсөн.

## 2. Эш урынын клонлаштырығыҙ {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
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

[Сығанаҡтан төҙөгөҙ](/ba/reference/binaries.md#build-from-source)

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
- `iroha3d_taira` — Taira валидаторын эшләтеп ебәреү өсөн стандарт ҡорал
- `iroha` өсөн CLI доступ к Torii һәм операторҙың һуңғы нөктәләре
- `kagami` өсөн асҡыстар, генез манифесттары һәм локаль селтәр профилдәре

## 5. Факультатив локаль селтәр һәм Docker юлдары {#_5-optional-localnet-and-docker-path}

Әлеге сығанаҡ менән тәьмин ителгән локаль селтәр ағымы Kagami тарафынан барлыҡҡа килә. Ул пир конфигурацияларын, генез артефакттарын, клиент конфигурацияһын, ярҙамсы сценарийҙарын һәм тикшерелгән кодҡа тап килгән вариантлы Композит файлын яҙа:

- `kagami localnet up` — Kagami эшләткән һәм күҙәткән идара ителеүсе урындағы селтәр өсөн
- `kagami localnet generate` — урындағы тиңдәштәрҙе натив эшләтеү скрипттары өсөн
- `kagami docker` өсөн Docker Compose локаль селтәр каталогынан барлыҡҡа килгән

[Отпуск менән дауам итегеҙ Iroha 3](/ba/get-started/launch-iroha.md).
