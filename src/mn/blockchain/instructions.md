---
translation_locale: mn
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha-ийн тусгай заавар {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

[Iroha хэрхэн ажилладаг](/mn/blockchain/iroha-explained) тухай ярихдаа Iroha-ийн тусгай зааврууд (ISI) дэлхийн төлөвийг өөрчилдөг гэж хэлсэн. Ухаалаг гэрээнүүд ч түүнийг мөн эдгээр заавраар өөрчилдөг. Энэ хичээлийн хэл тус бүрийн гарын авлагыг уншсан бол хэд хэдэн заавартай аль хэдийн танилцсан: `Register<Account>` ба `Mint<Quantity, Asset>`.

Энэ хуудсанд ихэнх аппликейшний хэрэглэдэг зааврыг тайлбарлана. [Зааврын лавлагаа](/mn/reference/instructions.md) бүх зааврыг жагсааж, сүлжээ алийг нь анхдагчаар хүлээн авдгийг заана.

| Заавар | Тайлбар |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Бүртгэх/Бүртгэлээс хасах](#un-register) | Блокчэйн дээрх шинэ объектод ID олгох. |
| [Mint/Burn](#mint-burn) | Тоон хөрөнгө эсвэл триггерийн давталтыг гаргах/шатаах. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Блокчейны объектын метадатаг шинэчлэх. |
| [SetParameter](#setparameter) | Гинжний хэмжээнд үйлчлэх параметр тохируулах. |
| [Grant/Revoke](#grant-revoke) | Зөвшөөрөл болон үүрэг олгох эсвэл цуцлах. |
| [Шилжүүлэх](#transfer) | Өмчлөх эрх эсвэл хөрөнгийн утгыг шилжүүлэх. |
| [Протоколын эскроу ба хөрөнгийн түгжээ](#native-escrow-and-asset-locks) | Тоон хөрөнгийг протоколын хадгалалтад түгжих. |
| [Санхүүгийн зааврууд](#financial-instructions) | Арилжааны тооцоо хийх, бонд ба репо хэлцэл хөтлөх, хязгаар тогтоох. |
| [Атомар нууц тооцоо](#atomic-private-settlement) | Нууц тооцооны пулууд болон атомар багцуудыг удирдах. |
| [ExecuteTrigger](#executetrigger) | Триггерүүдийг ажиллуулах. |
| [Log/Custom/Upgrade](#other-instructions) | Лог хөтлөх, гүйцэтгэх орчны үйлдлийг өргөтгөх эсвэл шинэчлэх. |

Эхлээд Iroha-гийн тусгай заавруудыг ямар объект дээр хэрэгжүүлж болох, мөн объект бүрд ямар заавар боломжтойг нэгтгэн харъя.

## Товч тойм {#summary}

Заавар бүрд түүнийг хэрэгжүүлж болох объектуудын жагсаалт бий. Жишээлбэл, шилжүүлгийн хувилбарууд нь өмчлөх боломжтой леджерийн объектууд болон тоон хөрөнгийг хамардаг бол гаргах үйлдэл нь тоон хөрөнгө болон триггерийн давталтыг хамарна.

Зарим зааварт хүлээн авах талыг заах шаардлагатай. Жишээ нь, хөрөнгө шилжүүлбэл аль дансанд шилжүүлж байгаагаа үргэлж заах хэрэгтэй. Харин ямар нэг зүйл бүртгэхэд зөвхөн бүртгэх гэж буй объект л хэрэгтэй.

| Заавар | Объектууд | Хүлээн авагч |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | энгийн домэйн, өгөгдлийн орон зайн alias болон дансны alias тохиргоо | |
| [Бүртгэх/Бүртгэлээс хасах](#un-register) | данс, хөрөнгийн тодорхойлолт, NFTs, үүрэг, триггер, peer-үүд; домэйн устгах | |
| [Mint/Burn](#mint-burn) | тоон хөрөнгө, триггерийн давталт | данс эсвэл триггер |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | [метадататай](./metadata.md) объектууд: домэйн, данс, хөрөнгийн тодорхойлолт, NFT, RWA, триггер | |
| [SetParameter](#setparameter) | гинжний параметрүүд | |
| [Grant/Revoke](#grant-revoke) | [үүрэг болон зөвшөөрлийн токенууд](/mn/blockchain/permissions.md) | данс эсвэл үүрэг |
| [Шилжүүлэх](#transfer) | домэйн, хөрөнгийн тодорхойлолт, тоон хөрөнгө, NFTs | данс |
| [Нэйтив эскроу ба хөрөнгийн түгжээ](#native-escrow-and-asset-locks) | тоон хөрөнгийн эскроу, хөрөнгийн түгжээ, нөхцөлт эскроу | худалдан авагч, хүлээн авах тал эсвэл маргааны хуваарилалт |
| [Санхүүгийн зааврууд](#financial-instructions) | тооцооны хэсэг, бонд, репо хэлцэл, хөрөнгийн шилжүүлгийн хяналт | данс |
| [Атомар нууц тооцоо](#atomic-private-settlement) | маршрут тус бүрийн нууц пулууд, бодлогын сэлгэлт, эцэслэсэн багцууд болон цуцлалтын тэмдэглэгээ | |
| [ExecuteTrigger](#executetrigger) | триггерүүд | |
| [Log/Custom/Upgrade](#other-instructions) | логууд, гүйцэтгэгчид зориулсан payload-ууд, гүйцэтгэгчийн шинэчлэлтүүд | |

ISI-г тухайн зааврын харьцдаг бүртгэлийн объектоор нь мөн ангилж болно:

| Объект | Зааврууд |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Данс | данс бүртгэх/бүртгэлээс хасах, хөрөнгө хүлээн авах, дансны метадатаг шинэчлэх, зөвшөөрөл болон үүрэг олгох/цуцлах |
| Домэйн | домэйн тохиргоог баталгаажуулах, домэйнийг бүртгэлээс хасах, домэйны өмчлөл шилжүүлэх, домэйны метадатаг шинэчлэх |
| Хөрөнгийн тодорхойлолт | тодорхойлолт бүртгэх/бүртгэлээс хасах, өмчлөл шилжүүлэх, метадата шинэчлэх |
| Хөрөнгө | тоон хэмжээг гаргах/шатаах, тоон хэмжээг шилжүүлэх |
| Эскроу | нэйтив хариуцан хадгалалтын бичлэгийг үүсгэх, хүлээн авах, төлбөр илгээснийг тэмдэглэх, суллах, цуцлах, маргаан үүсгэх, шийдвэрлэх, гэрчлэх, хэсэгчлэн олгох, хугацааг нь дуусгах |
| NFT | NFTs бүртгэх/бүртгэлээс хасах, өмчлөл шилжүүлэх, метадата шинэчлэх |
| RWA | лотууд бүртгэх, тоо хэмжээ шилжүүлэх, барих/чөлөөлөх, царцаах/царцаалтыг цуцлах, эргүүлэн авах, нэгтгэх, метадата болон хяналтыг шинэчлэх |
| Триггер | бүртгэх/бүртгэлээс хасах, триггерийн давталтыг гаргах/шатаах, триггер ажиллуулах, триггерийн метадатаг шинэчлэх |
| Дэлхий | peer болон үүрэг бүртгэх/бүртгэлээс хасах, параметр тохируулах, гүйцэтгэгчийг шинэчлэх |

## CLI жишээнүүд {#cli-examples}

Энэ хуудасны жишээнүүд `iroha` бинар файл болон [дотоод сүлжээ](/mn/get-started/launch-iroha.md)-ний клиентийн тохиргоог ашиглана:

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Гүйлгээ илгээдэг команд бүрд `--fee-payer` шаардлагатай. `authority` утга нь гарын үсэг зурж буй данс хураамжийг төлнө гэсэн үг. Доорх орлуулах утгуудыг өөрийн сүлжээний утгаар солино уу:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Жишээнүүдийг нийтийн Taira туршилтын сүлжээнд ажиллуулахын тулд Taira клиентийн тохиргоог ашиглаж, эхлээд туршилтын XOR авна уу. [Taira дээр туршилтын XOR авах](/mn/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) хуудсыг үзнэ үү.

## EnsureAlias {#ensurealias}

`EnsureAlias` домэйн болон түүний Sora Name Service (SNS) түрээсийг үүсгэнэ. Энэ нь өгөгдлийн орон зай, эзэмшигч, түрээсийн хугацаа, урьдчилсан тооцооллын хамгаалалтыг декларатив байдлаар яг таг тогтоож, дараа нь шаардлагатай бүх төлөвийг атомар байдлаар үүсгэх эсвэл засна. Танилттай `POST /v1/aliases/setup/plan` төгсгөлийн цэг эсвэл түүнд тохирох CLI ажлын урсгалыг ашиглана уу:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

Зорилгын тодорхойлолт болон төлөвлөгөөнд нууц утга байхгүй, харин хэрэгжүүлэх алхам нь тохируулсан дансаар ердийн гүйлгээнд гарын үсэг зурж илгээнэ. Төлөвлөгөө нь өөрийн сүлжээ, эрх бүхий данс, одоогийн төлөвийн тулах цэг, эцсийн хугацаатай уягдсан; нэг төлөвлөгөөг өөр сүлжээнд хэзээ ч бүү дахин ашигла.

## Бүртгэх, бүртгэлээс хасах {#un-register}

Бүртгэх болон бүртгэлээс хасах нь блокчейн дээрх шинэ объектод ID өгөхөд ашигладаг заавар юм.

Бүртгэж болох бүх зүйл `Registrable` бөгөөд `Identifiable` боловч `Identifiable` бүхэн `Registrable` биш. Ихэнх зүйлийг шууд бүртгэдэг ч зарим тохиолдолд блокчейн дэх дүрслэл нь хамаагүй их өгөгдөлтэй байдаг. Аюулгүй байдал, гүйцэтгэлийн үүднээс ийм өгөгдлийн бүтцэд бүтээгч (жишээ нь `NewAccount`) ашигладаг ба пирийн бүртгэлд эзэмшлийн нотолгооны тусгай заавар бий. Ерөнхийдөө бүртгэж болох бүх зүйлийг бүртгэлээс хасаж болох боловч энэ нь хатуу дүрэм биш.

Данс, хөрөнгийн тодорхойлолт, NFT, пир, үүрэг, триггер бүртгэж болно. Домэйныг тохируулахад `EnsureAlias` ашигладаг; түүхий `Register::Domain` агуулга нь зөвхөн генезис буюу анхны эхлүүлэлтэд зориулагдсан. Пирийн бүртгэл `RegisterPeerWithPop` ашигладаг бөгөөд энэ нь пирийн түлхүүрийн эзэмшлийн нотолгоог агуулна. Объектын нэрэнд тавих хязгаарлалтыг [нэрлэх дүрмээс](/mn/reference/naming.md) үзнэ үү.

RWA лотыг тусгай `RegisterRwa` заавраар үүсгэнэ. `UnregisterRwa` заавар байхгүй; төлөөлж буй тоо хэмжээг ашиглалтаас гаргахдаа `RedeemRwa`-г ашиглана уу. Анхдагч гүйцэтгэгч RWA заавраас татгалздаг тул сүлжээ тэдгээрийг хүлээн авдаг гүйцэтгэгч суулгах ёстой. [Бодит ертөнцийн хөрөнгө](/mn/blockchain/rwas.md) хуудсыг үзнэ үү.

::: info

Бүртгэлтэй ямар ч данс өөр данс бүртгэж болно. Мөн данс анх удаа хөрөнгө хүлээн авахад Iroha түүнийг үүсгэж чадна. Ингэж үүсгэх эсэх, нэг гүйлгээ хэдэн данс үүсгэж болох, ямар хураамж авахыг сүлжээний данс хүлээн авах бодлого шийднэ. [Данс](/mn/blockchain/accounts.md) хуудсыг үзнэ үү.

:::

::: info

Анхны итгэмжлэгдсэн пирүүдийн бүрэлдэхүүнд байгаагүй пирийг нэмэхийн тулд түүнийг бүртгэнэ үү.

:::

Блокчейны объект бүртгэхдээ хэлдээ тохирох гарын авлагыг ашиглана уу:

| Хэл | Гарын авлага |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | [Iroha CLI](/mn/get-started/operate-iroha-via-cli.md)-аар домэйн тохируулж, данс, хөрөнгө бүртгэнэ үү. |
| Rust | [Rust хичээлийг](/mn/guide/tutorials/rust.md) ашиглана уу. |
| Kotlin/Java | [Kotlin/Java хичээлийг](/mn/guide/tutorials/kotlin-java.md) ашиглана уу. |
| Python | [Python хичээлийг](/mn/guide/tutorials/python.md) ашиглана уу. |
| JavaScript/TypeScript | [JavaScript/TypeScript хичээлийг](/mn/guide/tutorials/javascript.md) ашиглана уу. |

Энгийн домэйны тохиргоог төлөвлөж, хэрэгжүүлээд, хэрэггүй болсон үед домэйныг бүртгэлээс хасах:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Дансыг бүртгэх ба бүртгэлээс хасах. `BOB`-ыг бүртгэлээс хасахын тулд гарын үсэг зурагчид тухайн дансны `CanUnregisterAccount` хэрэгтэй бөгөөд түүнийг `BOB` олгож болно; [Бүртгэл ба зөвшөөрөл](/mn/blockchain/accounts.md#registration-and-permissions) хэсгийг үзнэ үү:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Хөрөнгийн тодорхойлолтыг бүртгэх ба бүртгэлээс хасах. Домэйнд тодорхойлолтыг зөвхөн тухайн домэйны эзэмшигч бүртгэж чадна:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

NFT бүртгэх, бүртгэлээс хасах. NFT-ийн бүртгэл агуулгын JSON-ыг стандарт оролтоос уншина:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Үүрэг бүртгэх, бүртгэлээс хасах:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Триггерийг бүртгэх ба бүртгэлээс хасах. Триггер бүртгэхэд эмхэтгэсэн IVM байткод эсвэл сериалчилсан зааврын жагсаалтын аль нэг нь хэрэгтэй. Энэ жишээ CLI-аар `Log` заавар бүтээж, триггерийн бүртгэл рүү дамжуулна. Триггер цаг тутам, нийт 24 удаа ажиллана:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Пирийг бүртгэх ба бүртгэлээс хасах. Гарын үсэг зурагчид `CanManagePeers` хэрэгтэй бөгөөд түүнийг зөвхөн генезис олгож чадна; үүсгэсэн дотоод сүлжээнд энэ зөвшөөрөл байхгүй. BLS түлхүүр болон PoP байхгүй бол `kagami`-аар үүсгэнэ үү:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Шинээр гаргах, эргэлтээс устгах {#mint-burn}

Шинээр гаргах болон эргэлтээс устгах үйлдэл нь тоон хөрөнгө, мөн давталтын тоо нь хязгаартай триггерт хамаарч болно. Хөрөнгийг хэдэн удаа шинээр гаргаж болохыг хөрөнгийн тодорхойлолт тогтооно: хязгааргүй, нэг удаа, тогтсон тооны удаа, эсвэл огт гаргахгүй.

Хөрөнгийн тодорхойлолтын эзэмшигч ямар ч дансанд шинээр гаргаж болно, [шинээр гаргах зөвшөөрөл](/mn/reference/permissions.md)-тэй данс ч мөн адил. Үлдэгдлийг эзэмшиж буй данс, тодорхойлолтын эзэмшигч, эсвэл эргэлтээс устгах зөвшөөрөлтэй данс түүнийг устгаж болно. Хөрөнгийн тоо хэмжээ сөрөг байдаггүй тул хөрөнгө хэзээ ч `$-1.0` байж чадахгүй, сөрөг дүн устгаад шинээр гаргалт хийх ч боломжгүй.

Блокчейн дээр хөрөнгө шинээр гаргахдаа хэлдээ тохирох гарын авлагыг ашиглана уу:

- [CLI](/mn/get-started/operate-iroha-via-cli.md)
- [Rust](/mn/guide/tutorials/rust.md)
- [Kotlin/Java](/mn/guide/tutorials/kotlin-java.md)
- [Python](/mn/guide/tutorials/python.md)
- [JavaScript/TypeScript](/mn/guide/tutorials/javascript.md)

Хөрөнгийг эргэлтээс устгах жишээнүүд:

- [CLI](/mn/get-started/operate-iroha-via-cli.md)
- [Rust](/mn/guide/tutorials/rust.md)

Тоон хөрөнгийг шинээр гаргах, эргэлтээс устгах:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Триггерийн давталтын тоог нэмэх, хасах:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Шилжүүлэх {#transfer}

Шилжүүлэг нь эзэмшил эсвэл үнэ цэнийг данс хооронд шилжүүлнэ. Ерөнхий шилжүүлгийн хувилбарууд домэйн, хөрөнгийн тодорхойлолт, тоон хөрөнгө, NFT-ийг хамарна. RWA-ийн хэмжээг шилжүүлэхэд [Бодит ертөнцийн хөрөнгө](/mn/blockchain/rwas.md) хуудсанд тайлбарласан тусгай `TransferRwa` ба `ForceTransferRwa` заавруудыг ашиглана.

Данс өөрийн үлдэгдлийг шилжүүлж чадна. Өөр дансны эзэмшиж буй үлдэгдлийг шилжүүлэхэд [шилжүүлэх зөвшөөрөл](/mn/reference/permissions.md) хэрэгтэй. Хөрөнгийг [CLI](/mn/get-started/operate-iroha-via-cli.md) эсвэл [Rust](/mn/guide/tutorials/rust.md)-аар шилжүүлэх жишээг үзнэ үү.

Тоон хөрөнгө шилжүүлэх:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Домэйн, хөрөнгийн тодорхойлолт, NFT-ийн эзэмшлийг шилжүүлэх:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Нэйтив эскроу ба хөрөнгийн түгжээ {#native-escrow-and-asset-locks}

Нэйтив эскроугийн зааврууд тоон хөрөнгийг бүртгэлийн удирддаг протоколын хариуцан хадгалалтад түгжинэ. Тэдгээрийг худалдааны талбарын төрлийн тооцоо, хөрөнгийн ерөнхий түгжээ, нөхцөлт төлбөрт ашигладаг.

Худалдааны талбарын эскроу `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute`-ийг ашиглана. Хөрөнгийн ерөнхий түгжээ `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock`-ийг ашиглана. Нөхцөлт эскроу `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow`-ийг ашиглана.

CLI-д эдгээр ISI-д зориулсан төрөлжсөн команд байхгүй. SDK-ийн төрөлжсөн бүтээгч эсвэл сериалчилсан зааврын агуулгыг ашиглаж, амьдралын мөчлөгийн дэлгэрэнгүй, зөвшөөрөл, лавлах хүсэлт, үйл явдал, Rust жишээг [Хөрөнгийн нэйтив эскроу](/mn/blockchain/escrow.md) хуудаснаас үзнэ үү.

## Санхүүгийн зааврууд {#financial-instructions}

Iroha түгээмэл санхүүгийн ажлын урсгалд зориулсан нэйтив заавруудтай:

- `DvpIsi`, `PvpIsi`, `SettleAtomic` хэд хэдэн үлдэгдлийг нэг алхмаар солилцоно: бүх хэсэг шилжинэ, эсвэл нэг нь ч шилжихгүй.
- `RepoIsi` болон түүнийг дагалдах зааврууд репо хэлцлийг нээж, шалгаж, хаана.
- `RegisterBond` болон түүнийг дагалдах зааврууд бонд гаргаж, купон ба эргэн төлөлтийг нь төлнө.
- `SetAssetTransferAvailability`, `SetAssetTransferControl`, `SetAssetHoldingLimit` нь хөрөнгө гаргагчид дансны шилжүүлгийг түр зогсоох, гарах дүнг нь өдөр, долоо хоног эсвэл сараар хязгаарлах, эсвэл үлдэгдлийг нь хязгаарлах боломж олгоно.

Тус бүрийн амьдралын мөчлөг болон эрх олголтыг [Санхүүгийн хэрэгсэл](/mn/blockchain/financial-instruments.md) хуудаснаас үзнэ үү.

## Атомар нууцлалтай тооцоо {#atomic-private-settlement}

Засаглалын удирддаг атомар нууцлалтай тооцооны заавруудын бүлэг нь ил тод Native AMX-ээс тусдаа. `ActivatePrivateSettlementPoolV1` нь нууц хэсгийг нь хассан засаглалын проекц болон каноник эх коммитментуудаас нэг маршрутад хамаарах нууцлалтай нэг пул байгуулна. `RegisterAtomicPrivateSettlementPrepareV1` нь хороод багцыг эцэслэн батлах санал өгөхөөс өмнө бэлтгэсэн багцын ашигладаг төлөвийг түгжинэ. `FinalizeAtomicPrivateSettlementV1` нь хороодын гэрчилсэн бүрэн нэг багцыг атомар байдлаар хэрэгжүүлдэг бол `AbortAtomicPrivateSettlementV1` нь зөвхөн спонсорын зөвшөөрсөн, төгсгөлийн төлөвийг заах ил тэмдэглэгээг нийтэлнэ.

`RotatePrivateSettlementPoolPolicyV1`-ийг зөвхөн нууцлалын засаглал ашиглаж чадна. Энэ нь засаглалын одоогийн дайжестийг яг таг шаардаж, маршрут, пул, хөрөнгийн холбоосын коммитмент, төлөвийн хил, давтан илгээхээс хамгаалах олонлогууд, эцэслэгдсэн баримтуудыг хэвээр хадгалж, ил хувилбарын дугаарыг нэгээр ахиулж, аудиторын түлхүүрийн илүү шинэ эпох ашиглана. Солилт блокт орсон өндөртөө идэвхжих бөгөөд тэр өндөртөө ижил маршрут/пулын баримттай хамт байж болохгүй. Ил хувилбаруудын удам нь солихоос өмнө эцэслэгдсэн баримтуудыг дахин эхлүүлсний дараа ч хүчинтэй хэвээр байлгах бөгөөд ийм баримтыг яг давтан илгээвэл төлөвийг өөрчлөхгүйгээр татгалзана. Пул дээр бэлтгэсэн багц бүртгэлтэй байх үед солилтоос татгалзана. Операторууд хадгалсан капсулуудад зориулж хуучин тайлах түлхүүрээ хадгалах, эсвэл тэдгээр түлхүүрийг устгахын өмнө капсулыг дахин боож шифрлэх ажлыг засаглалаар баталж, туршсан байх ёстой.

Засаглал өгөгдлийн орон зай бүрд тооцооны пул идэвхжүүлэх хүртэл энэ зам юу ч хийхгүй бөгөөд бодит ашиглалтад зөвшөөрөгдөөгүй. Тохиргоо, эрх, аудит, сэргээлт, хувилбарын шаардлагыг [Өгөгдлийн орон зай хоорондын атомар нууцлалтай тооцоо хийх](/mn/get-started/atomic-private-settlement) хуудаснаас үзнэ үү.

## Олгох, хүчингүй болгох {#grant-revoke}

Олгох ба хүчингүй болгох заавруудыг дансны [зөвшөөрөл ба үүрэгт](permissions.md) ашиглана.

`Grant` нь дансанд ганц зөвшөөрөл, эсвэл бүлэг зөвшөөрөл (“үүрэг”) олгоно. Олгосон эрх нь `Revoke` заавраар хасагдах, эсвэл зөвшөөрөлд нэрлэсэн объект бүртгэлээс хасагдах хүртэл хүчинтэй. Зөвшөөрлийг болгоомжтой олгоно уу.

Дансанд үүрэг олгох, хүчингүй болгох:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Зөвшөөрлийн токен олгох, хүчингүй болгох. Зөвшөөрлийн командууд зөвшөөрлийн объектыг стандарт оролтоос уншина:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Үүрэгт зөвшөөрөл олгох, хүчингүй болгох:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Эдгээр заавар объектын [метадатаг](/mn/blockchain/metadata.md) шинэчилнэ. Метадатагийн бичлэг оруулах эсвэл солиход `SetKeyValue`-г, устгахад `RemoveKeyValue`-г ашиглана уу.

Метадатагийн `set` командууд JSON утгыг стандарт оролтоос уншина:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

Данс, хөрөнгийн тодорхойлолт, NFT, RWA, триггерт мөн энэ загвар ажиллана:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` нь идэвхтэй өгөгдлийн загвар болон гүйцэтгэгчийн нээсэн, гинжний хэмжээнд үйлчлэх параметрүүдийг өөрчилнө.

Параметрийг тогтоохдоо нэг параметрийн JSON объектыг стандарт оролтоор дамжуулна уу. Объект нь параметрийн бүлэг болон түүний нэг параметрийг нэрлэнэ. Энэ жишээ блокийг 512 гүйлгээгээр хязгаарлана:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Энэ зааврыг [триггер](./triggers.md) гүйцэтгэхэд ашиглана.

Зөвхөн `ExecuteTrigger` шүүлтүүртэй, дуудлагаар ажилладаг триггерийг ингэж гүйцэтгэж болно. JSON объектыг аргумент болгон дамжуулж болно:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Бусад заавар {#other-instructions}

Iroha рантайм болон гүйцэтгэгчийн интеграцид зориулсан доод түвшний заавруудыг мөн өгдөг:

- `Log`: гүйцэтгэлийн үеэр логийн бичлэг гаргана
- `CustomInstruction`: гүйцэтгэгчид тусгайлсан JSON агуулга зөөнө. Анхдагч гүйцэтгэгч зөвхөн өөрийн олон гарын үсгийн агуулгыг хүлээн авна.
- `Upgrade`: IVM байткод болгон эмхэтгэсэн [гүйцэтгэгч](/mn/blockchain/permissions.md#runtime-validators)-ийг суулгана. Дансанд `CanUpgradeExecutor` хэрэгтэй.

Ping туслах командаар `Log` заавар илгээх:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Өөрийн суулгасан гүйцэтгэгчид зориулсан захиалгат зааврыг сериалчилсан `InstructionBox` хэлбэрээр илгээнэ үү. Агуулгын бүтэц нь гүйцэтгэгчээс хамаардаг тул зааврыг тохирох SDK эсвэл гүйцэтгэгчийн хэрэгслээр үүсгэнэ үү:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Гүйцэтгэгчийг эмхэтгэсэн IVM байткодын файлаас шинэчлэх:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
