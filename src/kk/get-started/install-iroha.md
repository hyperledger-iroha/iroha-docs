---
translation_locale: kk
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha 3 орнату {#install-iroha-3}

Бұл бетте негізгі `hyperledger-iroha/iroha` жұмыс кеңістігін пайдаланып, Iroha 3 құралдар жинағы мен екілік файлдарын орнатудың ағымдағы тәртібі сипатталған.

## 1. Алғышарттар {#_1-prerequisites}

Алдымен мыналарды орнатыңыз:

- [rustup](https://www.rust-lang.org/tools/install); ол `rust-toolchain.toml` файлында бекітілген құралдар жинағын (`1.99.1`) автоматты түрде орнатады
- `git`
- қалауыңызша: контейнерлердегі жергілікті желі үшін Linux жүйесіндегі Docker және Compose v2
- қалауыңызша: үлес қосушыларға арналған тексерулер үшін Python 3.11 немесе одан жаңа нұсқа және [ripgrep](https://github.com/BurntSushi/ripgrep)

## 2. Жұмыс кеңістігін клондау {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

Жетіспейтін құрамдастарды және оларды орнататын пәрменді көру үшін репозиторий көшірмесінде `make doctor` пәрменін іске қосыңыз.

## 3. Жұмыс кеңістігін құрастыру {#_3-build-the-workspace}

Демонды, пәрмен жолы клиентін және желі құралын бірге құрастырып, оларды `PATH` айнымалысына қосыңыз:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` өзімен қатар тұрған `iroha3d` екілік файлын іске қосып, тексереді, сондықтан екеуін де репозиторийдің бір көшірмесінен құрастырыңыз.

Келісімшарт пакеттері үшін Kotodama құралдарын да құрастырыңыз:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Оңтайландырылған екілік файлдар үшін `--release` қосып, оның орнына `target/release` каталогын пайдаланыңыз:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Алынған екілік файлдар `target/debug/` немесе `target/release/` каталогына жазылады.

`cargo build --workspace` барлық крейттерді компиляциялайды және шамамен 20 минут алады. Ол тек Iroha жүйесінің өзімен жұмыс істегенде қажет.

## 4. Орнатылған құралдарды тексеру {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

Әдетте мына екілік файлдарды пайдаланасыз:

| Екілік файл | Не үшін қажет |
| --- | --- |
| `iroha3d` | түйінді іске қосу |
| `iroha3d_taira` | желі құрылымы бекітілген Taira валидаторын іске қосу |
| `iroha` | тізілімді оқу, транзакциялар жіберу және оператор соңғы нүктелеріне сұрау салу |
| `kagami` | жергілікті желілерді іске қосу, келісімшарттарды орналастыру, кілттер мен генезис жасау |
| `musubi` | Kotodama келісімшарт пакеттерін құрастыру, тестілеу, орналастыру және шақыру |
| `koto` | жеке Kotodama бастапқы файлдарын тексеру, компиляциялау, тестілеу және пішімдеу |

## 5. Міндетті емес жол: жергілікті желі және Docker {#_5-optional-localnet-and-docker-path}

Kagami жергілікті көшірмедегі кодқа сәйкес келетін жергілікті желілерді жасайды:

- `kagami localnet up` төрт валидаторлы желіні сіз үшін іске қосып, басқарады
- `kagami localnet generate` түйін конфигурацияларын, қол қойылған генезисті, клиент конфигурациясын, іске қосу және тоқтату скрипттерін өзіңіз таңдаған каталогқа жазады
- `kagami docker` жасалған каталог үшін Docker Compose файлын жазады

[Iroha 3 желісін іске қосу](/kk/get-started/launch-iroha.md) бетімен жалғастырыңыз.
