---
translation_locale: mn
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Ухаалаг гэрээ бүтээж, байршуулах {#build-and-deploy-a-smart-contract}

## Үр дүн {#outcome}

Жижиг Kotodama гэрээ бичиж, өөрийн компьютер дээр туршаад, дотоод сүлжээнд байршуулж, дуудна уу. Гэрээ мэндчилгээг бүртгэлийн төлөвт тоолно.

## Урьдчилсан шаардлага {#prerequisites}

- `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` коммит дээрх Iroha-ийн эх кодын хуулбар, мөн `PATH`-д байгаа, нэг билдээс гарсан `kagami`, `iroha3d`, `iroha`. [Iroha суулгах](/mn/get-started/install-iroha.md) хэсгийг үзнэ үү.
- Мөн тэр хуудаснаас авсан `koto` компилятор.
- `jq`.

Санхүүжүүлсэн данс шаардлагагүй. Байршуулах үед `kagami` санхүүжүүлсэн хөгжүүлэгчийн данстай дотоод сүлжээ үүсгэнэ.

Ажлыг эдгээр хэрэгсэл хуваан гүйцэтгэнэ:

| Хэрэгсэл | Хэрэглээ |
| --- | --- |
| `koto` | дан Kotodama файлыг шалгах, турших, форматлах, эмхэтгэх |
| `kagami contract` | дотоод сүлжээнд гэрээ байршуулах, дуудах |
| `musubi` | гэрээг багц болгон удирдах, Taira эсвэл өөр сүлжээнд байршуулах |
| `iroha contract` | байткодыг дотооддоо дибаг хийх, аль ч сүлжээний гэрээг унших |

## Алхмууд {#steps}

### 1. Гэрээг бичих {#_1-write-the-contract}

Git репозиторт хавтас үүсгэж, энэ файлыг `contracts/hello.ko` нэрээр хадгална уу. Энэ нь Iroha репозиторын [`hello` жишээ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) юм:

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| Түлхүүр үг | Утга учир |
| --- | --- |
| `seiyaku` | гэрээ |
| `state` | бүртгэл дуудлага хооронд хадгалдаг утга |
| `hajimari` | эхний төлөвийг тогтоодог функц; нэг удаа ажиллана |
| `kotoage fn` | гүйлгээ дууддаг нийтийн функц; төлөвийг өөрчилж чадна |
| `view fn` | зөвхөн төлөв уншдаг нийтийн функц; гүйлгээ хэрэггүй |
| `authorize(anyone)` | функцийг хэн дуудаж болох; нийтийн функц бүр үүнийг заах ёстой |

Kotodama нь Iroha Virtual Machine (IVM)-ийн байткод руу эмхэтгэгдэнэ. WASM эсвэл EVM-ийн эх хэл биш.

### 2. Турших {#_2-test-it}

Тестүүд гэрээг нэрлэсэн тусдаа модульд байрлана. Энэ файлыг `tests/hello.test.ko` нэрээр хадгална уу:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

Гэрээг шалгаад, тестийг ажиллуулна уу. Тест эмхэтгэсэн гэрээг дотоод IVM-д, сүлжээгүйгээр ажиллуулна:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Эмхэтгэж, байткодыг шалгах {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` автоматаар эмхэтгэнэ. Яг тэр артефактыг хянах эсвэл нэг орох цэгийг дибаггерт ажиллуулах бол файлыг өөрөө бүтээнэ үү:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` файл нь байткод юм. Манифест орох цэгүүд, тэдгээрийн аргумент, хэн дуудаж болохыг жагсаана. Хоёр файл эх кодтой таарсан хэвээр эсэхийг дараа нь батлахын тулд командыг `--verify`-той давтана уу; энэ нь юу ч бичихгүй.

### 4. Дотоод сүлжээнд байршуулах {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` эх кодыг эмхэтгэж, байткодыг байршуулж, манифестыг бүртгэж, гэрээний инстанц үүсгэнэ. Гүйлгээ бүрд өөрийн компьютер дээр гарын үсэг зурж, Applied болтол хүлээнэ. Гэрээ `Hello::universal` алиас авна: `universal` өгөгдлийн орон зай дахь нэр.

Байршуулалт дундаа зогсвол `kagami contract saved` түүний журналыг жагсаана. Мөн тэр гарын үсэгтэй гүйлгээнүүдийг үргэлжлүүлэхийн тулд `kagami contract deploy --resume <JOURNAL>`-ийг ажиллуулна уу.

### 5. Эхлүүлж, дуудах {#_5-initialize-and-call-it}

Байршуулалт `hajimari`-г ажиллуулдаггүй. Үүнийг хийх хүртэл гэрээ бусад бүх дуудлагаас татгалзана:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Дуудлага бүр хураамж төлдөг гүйлгээ юм. `--max-fee` төлөхийг зөвшөөрөх дээд дүнг тогтооно; анхдагч нь сүлжээний хураамжийн хөрөнгийн 1000 нэгж. `--readback` нь дуудлага Applied болсны дараа харах функц ажиллуулж, үр дүнг нь хэвлэнэ.

Аргументуудыг нэг JSON объектоор дамжуулна уу. `int` утгыг аравтын тооны мөрөөр бичнэ үү, жишээ нь `--args '{"step":"2"}'`.

### 6. Taira-д байршуулах {#_6-deploy-to-taira}

`kagami` өөрийн сүлжээнүүдийг удирддаг. Taira-д бол гэрээг Musubi багцад оруулна уу. Багц түүнийг хэтэвч болон эзэмшдэг домэйн дахь гэрээний алиастай холбоно:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

Энгийн санхүүжүүлсэн данс байршуулж чадна; операторын зөвшөөрөл хэрэггүй. Домэйн жилийн түрээсийн төлбөртэй тул урьдчилсан тооцооллыг уншина уу. Дуудлага, харах функц, шинэчлэлийг [Musubi багцууд](/mn/guide/tutorials/musubi.md)-аас үзнэ үү.

## Шалгах {#verify}

Тоолуурыг гүйлгээгүйгээр уншина уу:

```bash
kagami contract view Hello::universal --entrypoint count
```

Нэг мэндчилгээний дараа үр дүн `"1"` байна. Дараа нь мөн тэр гэрээг аль ч сүлжээ, аль ч клиентийн тохиргоотой ажилладаг `iroha` CLI-аар уншина уу:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

Алиас `build/deployment.json` дахь хаягийг заах ёстой. Сүлжээг `kagami localnet down`-оор зогсооно уу; энэ нь бүртгэлийг хадгална.

## Асуудал шийдвэрлэх {#troubleshooting}

- `koto` компиляторын алдаа бүрд код мэдээлнэ. `koto explain <CODE>` түүний утга, засах аргыг харуулна.
- Эхлүүлэхээс өмнө дуудлагаас татгалзах нь `hajimari` ажиллаагүйг илтгэнэ. Байршуулалтын гаралт яг тохирох командыг хэвлэнэ.
- `authorize(Increment)` гэх мэт зөвшөөрлийг орох цэг зарласан бол зөвшөөрөлгүй дуудагчаас татгалзана. Гэрээний эзэмшигч түүнийг `CanUseContractPermission`-оор олгоно; [Ухаалаг гэрээ](/mn/blockchain/smart-contracts.md)-г үзнэ үү.
- Хөрөнгө шилжүүлдэг эсвэл бүртгэлийн бусад объектыг өөрчилдөг гэрээ өөрийн дансаар үйлдэнэ. Хэрэгтэй зөвшөөрөл, үлдэгдлийг дуудагчид биш, тэр дансанд олгоно уу.
- `kagami` ба `iroha3d` нэг билдээс гарсан байх ёстой. Дахин бүтээсний дараа `localnet up` хадгалсан бүртгэлээс татгалзвал `kagami localnet reset local`-ийг ажиллуулна уу.
- `deployment authority lacks CanManageAccountAlias`, эсвэл гүйцэтгэгчийн `authority is not permitted to manage contract alias` нь тухайн данс тэр alias-ийг холбох эрхгүй гэсэн үг. Өөрийн эзэмшдэг домэйн дахь alias-ийг ашигла, эсвэл яг тухайн alias-ийн эрхийн олголт, эсвэл түүний домэйн эсвэл өгөгдлийн орон зайн эрхийн олголтыг тэр хүрээний эзэмшигчээс ав; localnet дээр үүнийг genesis-д олго.
- Манифест эсвэл ABI-ийн зөрүү нь байт код, манифест болон зангилааны гүйцэтгэх орчин ижил артефактыг дүрслэхгүй байгааг илтгэнэ. Тогтоосон commit дээр дахин бүтээгээд, дараа нь бүтээлтийг `--verify`-тэй дахин ажиллуул.
- Сүлжээ нэрийн орон зайг хамгаалж болно. Тэнд гэрээг зөвшөөрөгдсөн засаглалын саналын төслөөр байршуулдаг бөгөөд шууд байршуулалтаас татгалзана.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь гэрээний жишээнүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Бэхэлсэн коммит дахь Kotodama хэрэгслийн багцын команд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Бэхэлсэн коммит дахь Kagami-ийн гарын авлага](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Бэхэлсэн коммит дахь гэрээ байршуулалтын тодорхойлолт](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Бэхэлсэн коммит дахь гэрээний интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Ухаалаг гэрээ](/mn/blockchain/smart-contracts.md)
- [CLI лавлагаа](/mn/get-started/operate-iroha-via-cli.md)
