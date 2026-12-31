---
translation_locale: mn
translation_source: /reference/genesis.md
translation_source_hash: 05bed3791b963e6f4c0cf2968e34cabc5a52d7c8b9d8b63d7c1fb303e9f59953
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Генезисийн лавлагаа {#genesis-reference}

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

Одоогийн Iroha 3 ажлын урсгалд `genesis.json` манифест сүлжээ эхлэхэд хэрэгжих анхны гүйлгээ болон параметрүүдийг тодорхойлдог.

Пирүүдэд түгээдэг гарын үсэгтэй артефакт нь `kagami genesis sign`-ийн үүсгэсэн, Norito-оор кодолсон `.nrt` файл юм.

Энэ хуудас манифестын талбаруудыг жагсааж, генезис блокийг гараар үүсгэх, гарын үсэг зурах, түгээхийг харуулна. Хөгжүүлэлтийн сүлжээнд `kagami localnet up` энэ бүгдийг автоматаар хийнэ. Тусдаа машинууд дээрх баталгаажуулагчдад [генезисийн гарын авлагад](/mn/guide/configure/genesis.md) тайлбарласны дагуу `kagami node init` ба `kagami network create`-ийг ашиглана уу.

## Үндсэн талбарууд {#main-fields}

Генезисийн манифест дараахыг тодорхойлж болно:

- `chain`: гинжний танигч
- Манифест дахь дансны ID-ийн [I105 сүлжээний угтварт](/mn/reference/i105.md) зориулсан `chain_discriminant`
- `executor`: гүйцэтгэгчийн шинэчлэлийн байткодын заавал биш зам
- `ivm_dir`: триггер болон шинэчлэлийн ашигладаг IVM сангууд
- Сүлжээний ашигладаг зөвшилцлийн горим `Permissioned` эсвэл `Npos`-д зориулсан `consensus_mode`
- Зөвшилцлийн протоколын хувилбарт зориулсан `wire_protocol_version`; утга нь `1`
- Зөвшилцлийн параметрүүдийн заавал биш дижитал хээнд (fingerprint) зориулсан `consensus_fingerprint`
- `sumeragi_context`: өгөгдлийн хүртээмжийн бүтэц, бодлогын хэш зэрэг бүх зангилаанд ижил байх ёстой зөвшилцлийн тохиргоо
- `transactions`: параметрийн шинэчлэл, заавар, триггер, топологийн эрэмбэлэгдсэн жагсаалт
- `crypto_admission_policy`: данс ашиглаж болох гарын үсгийн алгоритмууд; энэ талбар заавал шаардлагатай

`transactions` дотор топологийн бичлэг пирийн ID-г PoPs-той хосолно:

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

PoP буюу эзэмшлийн нотолгоо нь пир баталгаажуулагчийн танигчийнхаа хувийн түлхүүрийг эзэмшдэгийг харуулна. Манифестыг засаж байх үед байхгүй байж болох ч гарын үсэг зурахаас өмнө заавал байх ёстой. Топологи яг `3f + 1` баталгаажуулагчтай, өөрөөр хэлбэл 4-өөс 31 хүртэл баталгаажуулагчтай байх ёстой.

## Манифест үүсгэх {#generate-a-manifest}

Загвар үүсгэхэд Kagami-г ашиглана уу:

```bash
# List the --allowed-signing values in this order:
# ed25519, secp256k1, bls_normal, bls_small, ml-dsa
kagami genesis generate \
  --chain-id <CHAIN_ID> \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

Бодлогод байгаа алгоритм бүрд `--allowed-signing`-г давтан бичнэ үү. Орхисон зүйлийг Kagami нэмдэггүй. Танигдсан сүлжээний гинжний ID, блокийн хугацаа, зөвшилцлийн горимыг сонгохын тулд `--profile`-ийг `iroha3-dev`, `iroha3-taira` эсвэл `iroha3-nexus` утгатай ашиглана уу.

Нийтэд нээлттэй SORA Nexus өгөгдлийн орон зайд хүлээгдэж буй зөвшилцлийн горим нь `npos`. Бусад Iroha 3 байршуулалт зорилтот профайлаас хамааран зөвшөөрөлтэй горим эсвэл NPoS ашиглаж болно.

## Манифестад гарын үсэг зурах {#sign-the-manifest}

JSON-ыг засаж, шалгасны дараа гарын үсэг зурж, байршуулах боломжтой `.nrt` блок болгоно уу:

```bash
kagami genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` нь эзэмшигчийн хадгалдаг, ганц холбоостой энгийн файл доторх хувийн түлхүүрээс genesis-ийн түлхүүрийн хосыг гаргаж аваад, байршуулах боломжтой гарын үсэгтэй блокийг үүсгэнэ. Энэ нь нийтлэгдсэн genesis-ийн нийтийн түлхүүртэй таарахыг шаардахын тулд `--expected-public-key`-ийг дамжуулна уу. Файл нь нэг каноник хувийн түлхүүрийн multihash болон түүний дараах шинэ мөрийг агуулах ёстой; Kagami нь симбол холбоос болон `0600`-аас өөр горимуудыг татгалзана. Түүхий хувийн түлхүүрийг командын мөрөөр хүлээн авахгүй. Үр дүн нь зангилаанууд өөрсдийн тохиргоонд заах ёстой файл юм.

`genesis.expected_hash` нь сүлжээний ID-г агуулна. Энэ нь гарын үсэгтэй генезис блокийн хяналтын нийлбэртэй хэш юм. Үүнийг зангилааны операторууд болон клиентийн хэрэглэгчдэд тэдний итгэдэг сувгаар илгээнэ үү. Ингэснээр тэд тус бүрдээ генезис блок зорьсон сүлжээнд нь хамаарахыг баталгаажуулж чадна.

## `iroha3d`-г тохируулах {#configure-iroha3d}

Дэмонд гарын үсэгтэй генезис блокийг заана уу:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

Гарын үсэгтэй файл зангилаанд байсан ч хүлээгдэж буй хэш заавал шаардлагатай. `expected_hash_file` эсвэл `expected_hash`-ийн аль нэгийг тохируулна уу. Клиентүүд мөн энэ файлыг `network_id_file` болгон ашиглана.

## Холбоотой хэрэгсэл {#related-tools}

| Команд | Зориулалт |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | Манифестыг шалгаж, буруу танигчийг мэдээлэх |
| `kagami genesis validate-prepared` | Манифест, гарын үсэгтэй блок, гарын үсэг зурагч, сүлжээний ID хоорондоо харгалзахыг шалгах |
| `kagami genesis normalize` | Манифестыг дэлгэж, эцсийн дараалалтай гүйлгээнүүдийг харуулах |
| `kagami genesis embed-pop` | Манифестад эзэмшлийн нотолгоо нэмэх |
| `kagami genesis materialize` | Эх загварыг NPoS баталгаажуулагчдын стейк болгох хөрөнгөөр гүйцээх |
| `kagami verify` | Манифестыг нэрлэсэн профайлтай тулгаж шалгах |
| `kagami localnet generate` | Гарын үсэгтэй генезис бүхий бүрэн дотоод багц үүсгэх |
| `cargo xtask kagami-profiles` | Нэрлэсэн профайлуудын багцыг үүсгэх |

Үүсгэгчийн хэрэгжүүлэлт болон командын дэлгэрэнгүйг [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)-ээс үзнэ үү.
