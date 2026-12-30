---
translation_locale: mn
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Кодын хэсгүүд {#code-snippets}

Үүсгэсэн кодын хэсгүүд жишээг тэдгээрийг гаргасан Iroha хувилбарын код, тохиргоо, схемтэй холбоотой байлгадаг.

## Iroha-ийн артефактуудыг шинэчлэх {#refreshing-iroha-artifacts}

Iroha-аас гаргаж авсан кодын хэсгүүд репозиторт хадгалагдсан тул сайтын энгийн билдэд сүлжээний хандалт, хажуугийн репозитор шаардлагагүй. Тэдгээрийг тодорхой командаар шинэчилнэ үү:

```bash
pnpm refresh:iroha --source /path/to/iroha
```

Репозиторт орсон `etc/refresh-iroha.ts` ажлын урсгал эх кодын цэвэр хуулбарыг `provenance/iroha.json`-той тулган шалгаж, `/src/snippets` болон Torii OpenAPI-ийн агшны хуулбарыг дахин үүсгэж, SHA-256 хэшүүдийг шинэчилнэ. Агуулга болон гарал үүслийн өөрчлөлтийг хамтад нь хянана уу. Хамаарлын энгийн суурилуулалт болон VitePress билд өөрчлөгддөг салбараас татахгүйгээр репозиторт орсон файлуудыг ашиглана.

## Кодын хэсгүүдийг оруулах {#including-snippets}

Үүсгэсэн эсвэл дотоод эх кодыг оруулахдаа [VitePress-ийн кодын хэсгийн бичлэгийн дүрэм](https://vitepress.dev/guide/markdown#import-code-snippets)-ийг ашиглана уу:

```md
<<< @/snippets/client.template.toml
```

Нэрлэсэн кодын бүсийг оруулахдаа бүсийн нэрийг залгана:

```md
<<< @/example_code/lorem.rs#ipsum
```

Гараар бичсэн жишээг жижиг байлгана уу. Нийтийн интерфейс, тохиргооны загвар, үүсгэсэн схем, командын гаралтад шинэчилсэн эх артефактыг илүүд үзнэ үү.
