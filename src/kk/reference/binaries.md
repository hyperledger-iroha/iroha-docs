---
translation_locale: kk
translation_source: /reference/binaries.md
translation_source_hash: c2ff6d525d800bb1629c709f2272a374e0a5fc79222479c0cf7c89c2a8fc5d72
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Iroha Бинарларымен жұмыс істеу {#working-with-iroha-binaries}

Iroha 3 оператордың жұмыс үрдісі төрт негізгі екілік файлдарға негізделген:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/irohad) желі серіктес демонды іске қосу үшін
- `iroha3d_taira` бір протокол-стандарт Taira валидаторын іске қосу үшін
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli) үшін CLI және оператор командалары
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_kagami) кілттер үшін, блокчейн генезисі, локальді желілер және профильдер

## Дереккөзден құру {#build-from-source}

Жоғарғы деңгейдегі жұмыс кеңістігінің түбірінен:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Релиздік бинари файлдар кейіннен `target/release/` мекенжайында қолжетімді болады.

Бұйрық бетін тексеру үшін:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Репозиторийден тікелей іске қосу {#run-directly-from-the-repository}

Егер сіз ештеңені жаһандық деңгейде орнатқыңыз келмесе, `cargo run` қолданыңыз:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker Сурет {#docker-image}

Docker ішінде бір нұсқадан жиналған екілік файлдармен төрт валидаторды құрып, іске қосу үшін [Iroha 3 іске қосу](/kk/get-started/launch-iroha.md) нұсқаулығын қараңыз.

## Қай Бинарлық Файлды Қолдануым Керек? {#which-binary-should-i-use}

- Қоғамдық Taira тексеруші нұсқасынан тыс желі серіктестерін бастағанда немесе жұмыс істегенде `iroha3d` пайдаланыңыз.
- `iroha3d_taira --sora` тек бір протокол стандартындағы Taira валидатор орналастыру үшін қолданыңыз; бұл Taira тізбегінің, сақтау орнын және орындау-қолтаңба профилін жүзеге асырады.
- `iroha` блокчейн есептік тізілімін сұрау, транзакцияларды жіберу немесе оператор API нүктелерін тексеру қажет болғанда қолданыңыз.
- Кілттер, генезис манифесттері, профиль топтамалары немесе жергілікті желі активтері қажет болғанда `kagami` пайдаланыңыз.
