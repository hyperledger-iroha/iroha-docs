---
translation_locale: mn
translation_source: /guide/tutorials/musubi.md
translation_source_hash: f707ebae6f79dcffd092d676f830ccd07cb4793a4ccfb2f2e2be2d923213f4f4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Musubi Kotodama багцууд {#musubi-kotodama-packages}

Musubi бол Iroha-ийн ухаалаг гэрээний хэл Kotodama-д зориулсан багц менежер, гэрээний хэрэгсэл юм. Энэ нь гэрээг өөрийн компьютер дээр үүсгэж, эмхэтгэж, туршаад, сүлжээнд байршуулж, дууддаг.

Musubi хуваалцсан сангуудыг мөн удирддаг. Энэ нь гинжин дэх хамаарлын яг тодорхой графыг тогтоож, SoraFS-ийн эх кодын архивыг баталгаажуулж, каноник CAR архив бүтээж, өөрчлөгдөшгүй хувилбаруудыг Iroha-аар дамжуулан нийтэлдэг.

Дараах зүйл хэрэгтэй үед Musubi ашиглана уу:

- Kotodama гэрээ үүсгэх, турших, байршуулах, дуудах
- дахин ашиглах Kotodama функцийн сан нийтлэх
- шууд ба дам хамаарлын яг тодорхой графыг `Musubi.lock`-д бэхлэх
- хамаарлын эх кодыг SoraFS архивын эцэслэгдсэн коммитментоос сэргээн бүтээх
- нэг багц эсвэл олон багцтай нэгдсэн төслийг (workspace) бүтээж, турших
- гинжин дэх багцын бүртгэлээр дамжуулан багцыг үзэх, нийтлэх, yank хийх, хариуцан арчлах, алиас өгөх

## Musubi суулгах {#install-musubi}

Командыг Iroha репозиторын үндсэн хавтаснаас бүтээнэ үү:

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## Гэрээ үүсгэж турших {#create-and-test-a-contract}

`musubi new` шууд ажиллахад бэлэн багц үүсгэнэ: тоолуурын гэрээ, дөрвөн тест, README, `.gitignore`.

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` алдаа олж, `test` тестүүдийг өөрийн компьютер дээрх Iroha Virtual Machine-д ажиллуулж, `build` байткодыг `target/kotodama/local/counter/dev/counter.to`-д бичнэ. Эдгээр командын аль нь ч сүлжээ, хэтэвч шаарддаггүй.

Нэг тестийг ажиллуулахдаа `musubi test --filter owner_raises_the_count --exact`-ийг ашиглана уу. Аль хэдийн байгаа хавтсанд багц үүсгэхдээ `musubi init`-ийг ашиглана уу.

## Гэрээг байршуулж, дуудах {#deploy-and-call-a-contract}

Эдгээр алхам `../localnet` дахь [дотоод сүлжээг](/mn/guide/tutorials/index.md#prepare-a-local-network) ашиглана. Эхлээд Musubi-д хэтэвч өгч, гэрээний нэрд зориулж домэйн авна уу:

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi хэтэвчүүдийг төслийн гаднах хаалттай хавтсанд хадгалдаг. Нийтийн туршилтын сүлжээнд оронд нь `musubi wallet create` ба `musubi wallet fund`-ийг ашиглана уу: эдгээр нь Taira дээр данс үүсгэж, токен түгээгчээс (faucet) санхүүжүүлнэ.

Багцыг сүлжээтэй холбож, гэрээнд гинжин дэх нэр өгнө үү. Дараа нь байршуулна уу:

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` нь `Musubi.networks.toml` файлыг бичнэ. Түүнд сүлжээний ID болон хэтэвчийн тохиргооны замыг хадгалах ба түлхүүрийг хэзээ ч хадгалдаггүй.

`deploy` гэрээг `production` профайлаар дахин бүтээж, хураамжийг харуулж, гүйлгээнүүдийг илгээгээд, `Applied` болтол нь хүлээнэ. Тоолуур эхний төлөвөө тогтоодог `hajimari` дэгээг зарладаг. Тэр дэгээ ажиллах хүртэл гэрээ бусад бүх дуудлагаас татгалзана. `--activate` түүнийг байршуулалтын дараа ажиллуулна.

`--max-fee` нь дэгээнд төлөхийг зөвшөөрсөн дээд дүн бөгөөд `--max-fee-asset`-д нэрлэсэн хөрөнгөөр илэрхийлэгдэнэ. Дээрх ID нь үүсгэсэн дотоод сүлжээн дэх XOR юм. Гэрээний дуудлага эхлээд бүх газын хязгаарынхаа хураамжийг нөөцөлдөг (тэнд ойролцоогоор 75 XOR), дараа нь зөвхөн ашигласан газдаа төлнө. Энэ гэрээнд тэр нь 1 XOR-оос бага.

Тоолуурыг зөвхөн түүний `Increment` зөвшөөрлийг эзэмшигчид өөрчилж болно. `deploy`-ийн хэвлэсэн гэрээний хаягийг оруулж, энэ файлыг `increment.json` нэрээр хадгална уу:

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

`payload`-ыг зайгүй, нэг мөрөнд байлгана уу. CLI түүнийг зөвхөн [каноник JSON](/mn/blockchain/metadata.md#json-input-for-the-cli) хэлбэрээр хүлээн авна.

Зөвшөөрлийг өөрийн дансанд олгож, гэрээг дуудаж, үр дүнг уншина уу:

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

`int` аргументыг `"1"` гэх мэт аравтын тооны мөр хэлбэрээр бичнэ үү. `call` гарын үсэг зурахаасаа өмнө дуудлагыг симуляц хийж, симуляц бүтэлгүйтвэл зогсоно. `view` төлөвийг уншдаг бөгөөд үнэгүй.

### Тасалдсан байршуулалтыг сэргээх {#recover-an-interrupted-deployment}

`deploy` ба `call` гарын үсэгтэй гүйлгээнүүдийг илгээхээсээ өмнө `target/` доторх журналд хадгална. Команд зогсвол тэр журналын замаар үргэлжлүүлнэ үү:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Ингэхэд Musubi мөн тэр гүйлгээнүүдийг үргэлжлүүлэн хянана; шинээр гарын үсэг зурахгүй. `--prepare` журналыг илгээлгүйгээр үүсгэж, `--cancel <JOURNAL>` хэзээ ч илгээгээгүй төлөвлөгөөг цуцална.

## Багцын нэр {#package-names}

Багцын каноник сонгогчид дараах хэлбэртэй:

```text
namespace/package
```

Яг тодорхой хувилбарын танигчид хувилбарын дугаар нэмэгдэнэ:

```text
namespace/package@version
```

Нэрийн орон зайн өмнө `@` тавихгүй. Нэрийн орон зай нь `universal` зэрэг өгөгдлийн орон зайн үндэс, эсвэл `dex.universal` зэрэг домэйноор тодотгосон өгөгдлийн орон зай байна. Багцыг эзэмшиж авахаас өмнө бүртгэл тэр бүтцийн нэрийн орон зайг нэг тогтмол үндсэн өгөгдлийн орон зайтай холбоно.

## Манифест ба түгжээний файл {#manifest-and-lockfile}

Багц эхний хувилбарын хаалттай `Musubi.toml` схемийг ашигладаг. Манифест `manifest-version = 1`, Kotodama-ийн хувилбар `"1"`, IVM ABI-ийн хувилбар `1`-ийг зарлах ёстой; өөр манифест эсвэл ABI горим байхгүй.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

Энэ жишээ нь сан юм. Багц мөн гэрээ, тест зарлаж болно:

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

`[lints]` хүснэгт компиляторын lint дүрэм бүрийн түвшинг тогтооно, жишээ нь `unused-local = "deny"`. `koto explain --list` тэдгээр дүрмийг жагсаана. Хэд хэдэн багцыг хамт бүтээхийн тулд тэднийг нэг хавтас дор байрлуулна уу. Тэр хавтасны `Musubi.toml` нь `members` бүхий `[workspace]` хүснэгттэй байна.

Хамаарал яг тодорхой хувилбар, каретка эсвэл тильд тэмдэгтэй шаардлага, `1.*` зэрэг орлуулагч тэмдэгт, `>=1.0.0,<2.0.0` зэрэг таслалаар тусгаарласан харьцуулалтын багц ашиглаж болно. Хамаарлын хүснэгтийн түлхүүр нь зөвхөн эх багцдаа хүчинтэй импортын алиас; `package` нь үргэлж багцын бүртгэлийн каноник сонгогч байна.

`Musubi.lock` графыг генезисээс гаргасан яг `NetworkId` болон багцын бүртгэлийн эцэслэгдсэн агшны хуулбартай холбоно. Энэ нь нэгдсэн төслийн сонгосон үндсүүд болон хувилбарын өөрчлөгдөшгүй зангилаануудыг, тэр дундаа хувилбар, эх код, интерфейс, архив, ABI, хамаарлын яг тодорхой холбоосын коммитментуудыг бичнэ. Тогтоосон граф шаардвал зэрэгцээ хувилбаруудыг зөвшөөрнө.

## Taira SoraFS-ээс татахыг тохируулах {#configure-taira-sorafs-fetching}

Энэ хэсэг зөвхөн багц нь бүртгэлээс авах сангаас хамаардаг үед хэрэгтэй.

Taira нь энэ ажлын урсгалын нийтийн туршилтын сүлжээ юм. Репозиторт орсон гинж, генезисээс гаргасан одоогийн бэхэлсэн сүлжээний таних мэдээлэлтэй Taira клиентийн тохиргооноос эхэлж, дараа нь доорх, нийлүүлэгч бүрд өөр, танилттай татах холболтуудыг нэмнэ үү. Taira-г дахин эхлүүлэхэд `NetworkId` өөрчлөгдөж болно; түүнийг тогтвортой гинжний UUID-аас таамаглахын оронд гарын үсэгтэй байршуулалтын профайлаас шинэчилнэ үү. Дансны гарын үсэг зурах материал болон нийлүүлэгчийн операторын түлхүүрүүд зөвхөн эзэмшигч нь хандах боломжтой, ажиллах үеийн файлд үлдэх ёстой.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"

[musubi.fetch]
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Энэ `network_id`-г ашиглахаас өмнө зангилааны мэдээлж буй утга болон операторын зарлалтай харьцуулна уу:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Taira-ийн хүлээн авагдсан нийлүүлэгчдийг нийтийн туршилтын сүлжээний үндсэн хаягаас олно уу:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

Нийлүүлэгчийн каталог нийлүүлэгчдийн таних мэдээлэл болон зарласан төгсгөлийн цэгүүдийг өгдөг. Тохирох операторын зөвшөөрлийг сонгосон нийлүүлэгчээс авна уу. Рантайм тэр түлхүүрээр хязгаартай урсгалын токен хүсдэг; токен нь CLI-ийн аргумент ч биш, түгжээний файлын агуулга ч биш.

Taira баталгаажуулагчийн pin URL-ийг `url` болгож бүү ашигла. Репозиторт байгаа баталгаажуулагчдын суурилагдсан SoraFS хадгалалт идэвхгүй. Тэдний `https://taira-validator-{1,2,3,4}.sora.org` төгсгөлийн цэгүүд pin бүртгэлийг хүлээн авдаг бол архив уншихад сонгосон, хүлээн авагдсан нийлүүлэгчийн HTTPS эх хаягийг ашигладаг.

## Дотоод ажлын урсгал {#local-workflow}

Сангийн багц үүсгэж, хамаарал нэмээд, алхам бүрийг дээрх хэсгийн клиентийн тохиргоогоор ажиллуулна уу:

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` багцын бүртгэлийн эцэслэгдсэн графыг тогтоож, зөвшөөрөгдсөн үед `Musubi.lock`-ийг шинэчилж, өөрчлөгдөшгүй дотоод кэшийг баталгаажсан SoraFS байршлуудаас дүүргэнэ. `check`, `build`, `test`, `package` өөрсдийн ажлын өмнө граф ба кэшийн ижил шалгалтыг хийнэ.

Түгжээний файлын аливаа өөрчлөлтөөс татгалзахын тулд `--locked`-ыг ашиглана уу. `--offline`-ыг зөвхөн багцын бүртгэлийн индекс болон шаардлагатай архив бүр аль хэдийн кэшлэгдсэн үед ашиглана уу. `--frozen` энэ хоёр хязгаарлалтыг нэгтгэнэ. Офлайн үед кэшээс олдоогүй бол амжилтгүй болно; Musubi бүрэн тогтоогоогүй түгжээний файлыг хэзээ ч бичдэггүй.

Хамаарлын эх кодыг холбохдоо `math::add()` зэрэг тодотгосон дуудлагыг Kotodama-ийн детерминистик дотоод нэр болгон хувиргана. Хамаарлын экспортлоогүй функцийг дуудахаас татгалзана. Импортолсон сан функцүүдийг нээнэ; дотоод `[[contract]]` ба `[[test]]` нь багцын тодорхой зарласан бүтээх зорилт хэвээр үлдэнэ.

## Кэшийг шалгах ба засах {#cache-verification-and-repair}

Кэшийн нийтийн командууд багцын бүртгэлд коммитмент нь бүртгэгдсэн, өөрчлөгдөшгүй архивууд дээр ажиллана:

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` гэмтсэн, итгэмжлэгдсэн доод файлуудыг тусгаарлаж, нийлүүлэгчийн эцэслэгдсэн нотлох баримт зөвшөөрвөл яг тэр архивуудыг дахин татна. Бодитоор ямар нэг зүйл устгах цэвэрлэлт эргэлзээтэй үед зориуд татгалздаг; ангилсан нэр дэвшигчдийг үзэхийн тулд `--dry-run`-ийг ашиглана уу.

## Багцлах ба нийтлэх {#packaging-and-publishing}

Архив бичихээс өмнө багцад орох файлын цэвэр жагсаалтыг үзэж, дараа нь каноник багцыг бүтээнэ үү:

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` нь `target/package/<namespace>-<name>-<version>.car`-ыг бичнэ. CAR нь багцын каноник манифест, хувилбарын семантик манифест, шалгалтын яг тодорхой түгжээ, эх кодын мод, интерфейсийн дайжест, SoraFS архивын коммитментийг хооронд нь холбоно. Эхний хувилбарын CLI-д тусдаа `pack`, `--car-out`, `--sorafs-manifest-out`, `--source-plan-out` команд байхгүй.

Нийтлэх нь гарын үсэгтэй, үргэлжлүүлэх боломжтой сүлжээний ажлын дараалал юм. Сонгосон `client.toml` нь данс, Taira сүлжээний тохиргооноос гадна шаардлагатай `[musubi.publication]` холболтуудыг агуулсан байх ёстой:

| Түлхүүр | Утга |
| --- | --- |
| `seed_ingress_url` | Архивыг хүлээн авдаг үйлчилгээний HTTPS хаяг |
| `storage_coordinator_url` | Архивыг бэхлэн хадгалж (pin), хуулбарладаг үйлчилгээний HTTPS хаяг |
| `ingress_broker` | Хүлээн авагдсан оролтын үйлчилгээний дансны ID |
| `seed_provider` | SoraFS-ийн эхний хадгалалтын нийлүүлэгчийн ID |
| `expected_policy_revision` | Хүлээж буй бүртгэлийн бодлогын хувилбар |
| `provider_gateways` | Нийлүүлэгч бүрд: `provider_id`, `url`, `attestation_url` |
| `request_timeout_ms` | Заавал биш, хүсэлтийн хүлээх хугацаа |
| `namespace_delegation_file` | Заавал биш, нэрийн орон зайн эзэмшигч нийтлэхийг зөвшөөрснийг харуулах нотолгоо |

Эдгээр утгыг багцын бүртгэлийн оператороос авна уу. Багцын нэрийн орон зай блокчейн бүртгэлд бүртгэгдсэн байх ёстой бөгөөд `musubi publish` түр орлуулах `local` нэрийн орон зайгаас татгалзана. Нэгдсэн төслийн (workspace) яг нэг гишүүнийг багцална уу:

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

Үйлдлийн журнал болон эхний хадгалалтын оролтын шат найдвартай хадгалагдсаны дараа шууд буцахын тулд `--detach`-ыг ашиглана уу. Хадгалагдсан үйлдлийг `publish --resume <operation-id> --config client.toml`-аар үргэлжлүүлнэ үү. Илүү нарийн `--recover <operation-id>` зам нь оролтын шатны өмнөх, хөндөгдөөгүй журналд дутуу байгаа өөрчлөгдөшгүй дагалдах файлуудыг л сэргээн бүтээнэ. Нийтлэлтэд `--dry-run` болон нийтийн ерөнхий байршуулах нөөц хувилбар байхгүй; дотоод урьдчилсан шалгалтад `package --list` болон `package`-ийг ажиллуулна уу.

## Багцын бүртгэлийн лавлах хүсэлт ба амьдралын мөчлөг {#registry-queries-and-lifecycle}

Багцын эцэслэгдсэн бүртгэлээс Taira клиентийн ижил тохиргоогоор хайж, үзнэ үү:

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

Yank хийх нь өөрчлөгдөшгүй хувилбарыг шинэ хамаарал тогтооход сонгохгүй болгох боловч одоо байгаа яг тодорхой түгжээнүүд давтан гүйцэтгэгдэх боломжтой хэвээр үлдэнэ. Эхлээд одоогийн yank хувилбарын дугаарыг уншиж, дараа нь харьцуулж тогтоох (compare-and-set) өөрчлөлт илгээнэ үү. Дугаар нь `/v1/musubi/queries/exact-release` лавлах хүсэлтийн үр дүн дэх `revisions.yank` юм:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Тэр төлөвийг буцаахын тулд ижил багц, хувилбар, шинээр уншсан хувилбарын дугаартай `unyank`-ийг ашиглана уу. Багцын эзэмшигч ба хариуцагчийн үүргүүд нийтлэх, yank хийх, метадата, архивын байршлын зөвшөөрлийг удирдана. Глобал алиас өөрийн гэсэн төлбөртэй бүртгэл, зорилт сольсон түүх, харьцуулж тогтоох (compare-and-set) хувилбарын дугаартай; эдгээр нь багцын эзэмшлийг тойрох зам биш.

`musubi owner` багцын хүмүүсийг удирдана. `invite` үүрэг санал болгож, `accept` түүнийг хүлээн авч, `list`, `set-role`, `remove` гишүүдийг удирдана. Эзэмшигч бүгдийг хянана. Хариуцагч дөрвөн зөвшөөрлийн алийг нь ч авч болно: `--publish`, `--yank`, `--metadata`, `--archive-locations`.

## Клиентийн код үүсгэх {#generate-client-code}

`musubi bindgen` эмхэтгэсэн гэрээг уншиж, аппликейшнд зориулсан төрөлжүүлсэн хүсэлт бүтээгч болон үр дүнгийн декодерыг бичнэ:

```bash
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out counter.ts
```

`--language` нь `typescript`, `swift`, `kotlin`-ийг хүлээн авна. Үүсгэсэн код гүйлгээнд гарын үсэг зурдаггүй, хураамж сонгодоггүй; түүнийг тохирох [SDK](/mn/guide/tutorials/index.md)-тай хамт ашиглана уу.

## Редактор ба скрипт {#editors-and-scripts}

`musubi lsp` бол редакторуудад зориулсан хэлний сервер юм. Энэ нь нэгдсэн төслийн гэрээ, сангуудад оношилгоо болон навигаци өгдөг.

Скриптэд зориулж `--format json` стандарт гаралтад нэг JSON баримт бичиг гаргана. `check`, `build`, `test` нь код шалгах хэрэгсэлд зориулсан `--format sarif`-ыг мөн хүлээн авна. Гаралтын статус гэмтлийн төрлийг заана:

| Статус | Утга учир |
| --- | --- |
| 0 | Амжилттай |
| 2 | Буруу хэрэглээ, манифест эсвэл нэгдсэн төсөл |
| 3 | Түгжээний файлын асуудал |
| 4 | Хамаарлын асуудал, эсвэл офлайн горимд дутуу файл |
| 5 | Багцын бүртгэл эсвэл сүлжээний гэмтэл |
| 6 | Эрх байхгүй |
| 7 | Хүчингүй багц, архив эсвэл кэш |
| 8 | Компиляторын алдаа |
| 9 | Нийтлэлт амжилтгүй |
| 10 | Файлын алдаа |
| 11 | Тест амжилтгүй болсон |
| 70 | Дотоод алдаа |

## Iroha-ийн заавар ба лавлах хүсэлт {#iroha-surfaces}

Musubi эхний хувилбарын V1 заавар ба лавлах хүсэлтийг ашигладаг:

| Интерфейс | Зориулалт |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1` | Нэрийн орон зайг тогтмол үндсэн өгөгдлийн орон зайтай нь холбох. |
| `RegisterMusubiArchiveV1` | Эх кодын баталгаажсан, өөрчлөгдөшгүй архивын коммитментийг бүртгэх. |
| `RegisterMusubiProviderBundleAttestationV1` | Хадгалалтын нийлүүлэгч архивыг хадгалж буй нотолгоог бүртгэх. |
| `AddMusubiArchiveLocationV1` | SoraFS архивын нотлогдсон байршлыг нэмэх эсвэл сунгах. |
| `RetireMusubiArchiveLocationV1` | Архивын байршлыг ашиглалтаас гаргах. |
| `PublishMusubiReleaseV1` | Багцыг эзэмшиж авах эсвэл шинэчлэх, өөрчлөгдөшгүй нэг хувилбар нийтлэх. |
| `SetMusubiReleaseYankV1` | Яг тодорхой хувилбарын yank төлөвийг харьцуулж тогтоох (compare-and-set). |
| `SetMusubiPackageMetadataV1` | Багцын өөрчилж болох метадатаг өөрчлөх. |
| `InviteMusubiPackageMaintainerV1` | Багцын үүрэгт урих тодорхой үйл явцыг эхлүүлэх. |
| `RecoverMusubiPackageV1` | Багцын хяналтыг засаглалаар сэргээх. |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | Засаглалын удирддаг глобал алиасыг бүртгэх эсвэл зорилтыг нь солих. |
| `SetMusubiArtifactTakedownV1` | Артефактыг засаглалаар хаах эсвэл сэргээх. |
| `AssertMusubiReleaseDigestV1` | Хувилбарын яг өөрчлөгдөшгүй дайжестийг баталгаажуулах. |
| `FindMusubiExactPackageV1` | Яг нэг багц болон түүний хувилбарын дугааруудыг унших. |
| `FindMusubiExactReleaseV1` | Яг нэг хувилбарын агшны хуулбарыг унших. |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | Эцэслэгдсэн хувилбаруудаас тохирохыг тогтоох эсвэл жагсаах. |
| `FindMusubiMaintainersV1` | Багцын гишүүдийг жагсаах. |
| `FindMusubiArchiveLocationsV1` | Нийлүүлэгч хадгалж буй, эцэслэгдсэн архивын байршлуудыг унших. |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | Алиасын одоогийн зорилт эсвэл өөрчлөгдөшгүй түүхийг унших. |
| `FindMusubiOrderedPrefixV1` | Багцуудыг нэрийн эхлэлээр нь жагсаах. |

Torii аппликейшний маршрутын бүлгийг `/v1/musubi/*` дор нээдэг. MCP хэрэгслүүд одоогийн `iroha.musubi.queries.*` ба `iroha.musubi.instructions.*` нэрийг ашигладаг. API-ийн илүү өргөн зургийг [Torii-ийн төгсгөлийн цэгүүд](/mn/reference/torii-endpoints.md) болон [лавлах хүсэлтийн лавлагаа](/mn/reference/queries.md)-наас үзнэ үү.
