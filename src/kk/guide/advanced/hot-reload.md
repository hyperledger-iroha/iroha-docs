---
translation_locale: kk
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Docker контейнеріндегі Iroha жүйесін жедел қайта жүктеу {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/kk/reference/binaries.md)

Жедел қайта жүктеуді тек жергілікті жөндеу үшін пайдаланыңыз. Кәдімгі жергілікті әзірлеуде образды қайта құрастырған немесе жасалған Docker Compose стегін жаңа Kagami бумасынан қайта іске қосқан дұрыс.

Docker ішінде бір нұсқадан жиналған екілік файлдармен төрт валидаторды құрып, іске қосу үшін [Iroha 3 іске қосу](/kk/get-started/launch-iroha.md#docker-kit) нұсқаулығын қараңыз.

## Түйіннің екілік файлын ауыстыру {#replace-the-peer-binary}

Негізгі жұмыс кеңістігінен Linux демонының екілік файлын құрастырыңыз. Құрастыру нысаны образдың CPU түріне және C кітапханасына сәйкес келуі тиіс, мысалы:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Оны жұмыс істеп тұрған түйін контейнеріне көшіріп, содан кейін сол контейнерді қайта іске қосыңыз:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Барлық түйін Iroha бастапқы кодының бірдей ревизиясын іске қосуы тиіс. Протоколы немесе орындау саясаты әртүрлі түйіндер бір-біріне қосылудан бас тартады.

Контейнер атауын растау үшін `docker ps` пайдаланыңыз. Жасалған стекте түйін контейнерлері `./docker-compose.yml` файлында анықталған.

## Уақытша желіде генезисті қайта бекіту {#recommit-genesis-in-a-disposable-network}

Түйін генезисті тек қоймасы бос болғанда ғана бекітеді. Бір реттік Docker желісі үшін стекті тоқтатып, ескі буманы күйімен бірге өшіріңіз, жаңа бума жасап, қайта іске қосыңыз:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Бұл ескі желінің тізілімін өшіреді. Compose файлын көрсетілгендей бума каталогынан тыс сақтаңыз. `kagami docker` тек BLS-normal валидаторларын қолдайды; бұл — `localnet generate` үшін әдепкі нұсқа.

Күйі сақталуы тиіс желіде генезисті алмастырмаңыз.

## Теңшелген конфигурацияны пайдалану {#use-custom-configuration}

Түйін конфигурациясы TOML пішімінде жазылады. Жасалған бумада әр түйінге бір файлдан бар: `peer0.toml` – `peer3.toml`. Compose файлы олардың әрқайсысын хэшімен бірге өз ішіне енгізеді және түйіннің кілттері мен күйін `./localnet/nodes/` каталогынан қосады.

Баптауды өзгерту үшін `./localnet` ішіндегі түйін файлын өңдеп, `kagami docker` пәрменін `--force` опциясымен қайта орындаңыз да, стекті қайта іске қосыңыз. Контейнер ішіндегі көшірмені өңдемеңіз. Жасалған файлдарды бірге сақтаңыз: түйін өзінің қол қойылған генезисіне сәйкес келмейтін конфигурациядан бас тартады.
