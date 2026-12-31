---
translation_locale: mn
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha-г тохируулах {#configuring-iroha}

Дотоод пирийн тохиргоог TOML файлд заана. Энэ нь [`SetParameter`](/mn/blockchain/instructions.md#setparameter) заавраар өөрчилдөг гинжин дэх тохиргооноос өөр. Бодит ашиглалтын ажиллагааг тохиргооны файл эсвэл гинжин дэх параметрт илэрхийлсэн байх ёстой; орчны хувьсагч нь боломж асааж унтраадаг хэрэгсэл биш.

Энэ хуудсанд зангилааны файл бичих, түүнийг хэд хэдэн файлд хуваах, үр дүнг шалгах аргыг үзүүлнэ. Танилцуулгыг [Зангилааг тохируулах](/mn/guide/configure/overview.md) хуудаснаас үзнэ үү.

Тохиргооны файлын замыг [`--config`](../iroha3d-cli#arg-config) CLI аргументаар заана уу.

Ажиллаж буй зангилааны клиентүүдэд харуулдаг тохиргоог уншихын тулд [`GET /v1/configuration`](/mn/reference/torii-endpoints.md#operator-request-protocol) хүсэлтэд операторын зөвшөөрөгдсөн түлхүүрээр гарын үсэг зурна уу. TOML файлыг засварласны дараа зангилааг дахин эхлүүлнэ үү.

`kagami node init` ажиллахад бэлэн зангилааны файл бичнэ. Ажиллахад хангалттай хамгийн жижиг файл нь бүх зангилааны хуваалцдаг файлыг өргөтгөж, нэг зангилааны утгуудыг нэмнэ:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## Загвар {#template}

[Тохиргооны параметрүүд](./params.md) хуудас түгээмэл тохиргоог тайлбарлана. [Зангилааны бүх тохиргоо](./all-parameters.md) хуудас тохиргоо бүрийг жагсааж, танигдаагүй, нэр нь солигдсон, хасагдсан тохиргоонд юу тохиолдохыг тайлбарлана.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Тохиргооны файлуудыг нэгтгэх {#composing-configuration-files}

TOML тохиргооны файл бусад TOML файл руу заадаг нэмэлт `extends` талбартай. Энэ нь нэг эсвэл олон зам байж болно:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha `extends`-д заасан бүх файлыг рекурсив байдлаар уншиж, давхарга болгон нэгтгэнэ; параметрийн түвшинд сүүлийнх нь өмнөхийгөө дарж бичнэ. Жишээ нь `config.toml`-ийг уншихад:

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

Үүссэн тохиргоонд `chain` нь `a.toml`-оос, `max_content_len` нь `b.toml`-оос, `torii.address` нь `config.toml`-оос (`b.toml`-ийг дарж бичнэ) орно.

Дараах дүрмүүд мөн үйлчилнэ:

- `extends` дахь зам түүнийг агуулсан файлын хавтаснаас эхэлнэ.
- Зангилааг `--config`-оор эхлүүлэхэд зангилаа тохиргооны утгыг орчны хувьсагчаас уншдаггүй.
- Жагсаалт нэг утга болно. Дараагийн файл жагсаалтыг бүхэлд нь солино.
- Зангилааны нэг файл хамгийн ихдээ 64 файлыг, 32 түвшний гүнд ачаалж болно. Файлууд бие биенээ тойргоор зааж болохгүй, мөн симболик холбоос байж болохгүй.

## Асуудал шийдвэрлэх {#troubleshooting}

Зангилааг эхлүүлэхгүйгээр файлыг шалгана уу. Команд дутуу, буруу, танигдаагүй тохиргоог мэдээлнэ:

```bash
iroha3d --config config.toml --check-config
```

Тохиргоог хэрхэн уншиж, задалж буйн мөшгилтийг харахын тулд [`--trace-config`](../iroha3d-cli#arg-trace-config) CLI тугийг дамжуулна уу.
