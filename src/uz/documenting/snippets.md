---
translation_locale: uz
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Kod parchalari {#code-snippets}

Yaratilgan kod parchalari misollarni ular olingan Iroha reviziyasidagi kod, konfiguratsiya va sxemalar bilan bog‘lab turadi.

## Iroha artefaktlarini yangilash {#refreshing-iroha-artifacts}

Iroha-dan olingan kod parchalari repozitoriyda saqlanadi, shuning uchun saytni odatdagi yig‘ish tarmoqqa ulanishni ham, yonma-yon turgan boshqa repozitoriyni ham talab qilmaydi. Ularni alohida buyruq bilan yangilang:

```bash
pnpm refresh:iroha --source /path/to/iroha
```

Repozitoriydagi `etc/refresh-iroha.ts` jarayoni manba kodining toza ishchi nusxasini `provenance/iroha.json` bilan solishtirib tekshiradi, `/src/snippets` va Torii OpenAPI holat nusxasini qayta yaratadi hamda SHA-256 xeshlarini yangilaydi. Mazmun va kelib chiqish ma’lumotlaridagi o‘zgarishlarni birga ko‘rib chiqing. Bog‘liqliklarni odatdagi o‘rnatish va VitePress yig‘ishlari o‘zgaruvchan tarmoqni yuklab olmasdan repozitoriydagi fayllardan foydalanadi.

## Parchalarni kiritish {#including-snippets}

Yaratilgan yoki mahalliy manba kodini qo‘shish uchun [VitePress kod parchalari sintaksisidan](https://vitepress.dev/guide/markdown#import-code-snippets) foydalaning:

```md
<<< @/snippets/client.template.toml
```

Nomlangan kod qismini qo‘shish uchun uning nomini oxiriga yozing:

```md
<<< @/example_code/lorem.rs#ipsum
```

Qo‘lda yozilgan misollar kichik bo‘lsin. Ochiq interfeyslar, konfiguratsiya shablonlari, yaratilgan sxemalar va buyruqlar natijasi uchun yangilangan manba artefaktlarini afzal ko‘ring.
