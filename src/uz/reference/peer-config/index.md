---
translation_locale: uz
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha konfiguratsiyasi {#configuring-iroha}

Mahalliy tugun konfiguratsiyasi TOML fayllarida belgilanadi. U [`SetParameter`](/uz/blockchain/instructions.md#setparameter) ko‘rsatmalari orqali o‘zgartiriladigan zanjirdagi konfiguratsiyadan farq qiladi. Ishlab chiqarish muhitidagi ishlash tartibi konfiguratsiya faylida yoki zanjirdagi parametrda ko‘rsatilishi shart; muhit o‘zgaruvchilari funksiyalarni yoqib-o‘chiradigan vosita emas.

Bu sahifada tugun faylini yozish, uni bir nechta faylga bo‘lish va natijani tekshirish ko‘rsatilgan. Kirish ma’lumoti uchun [Tugunni sozlash](/uz/guide/configure/overview.md) sahifasiga qarang.

Konfiguratsiya fayli yo‘lini ko‘rsatish uchun [`--config`](../iroha3d-cli#arg-config) CLI argumentidan foydalaning.

Ishlayotgan tugun mijozlarga taqdim etadigan sozlamalarni o‘qish uchun [`GET /v1/configuration`](/uz/reference/torii-endpoints.md#operator-request-protocol) so‘rovini ruxsat etilgan operator kaliti bilan imzolang. TOML faylini tahrirlaganingizdan keyin tugunni qayta ishga tushiring.

`kagami node init` ishlaydigan tugun faylini yozadi. Eng kichik foydali fayl barcha tugunlar uchun umumiy faylni kengaytiradi va bitta tugunning qiymatlarini qo‘shadi:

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

## Shablon {#template}

[Konfiguratsiya parametrlari](./params.md) sahifasida keng tarqalgan sozlamalar tushuntiriladi. [Tugunning barcha sozlamalari](./all-parameters.md) sahifasida har bir sozlama hamda noma’lum, nomi o‘zgartirilgan va olib tashlangan sozlamalar bilan nima sodir bo‘lishi ko‘rsatiladi.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Konfiguratsiya fayllarini birlashtirish {#composing-configuration-files}

TOML konfiguratsiya fayllarida boshqa TOML fayli yoki fayllariga ishora qiladigan qo‘shimcha `extends` maydoni bor. Unda bitta yoki bir nechta yo‘l ko‘rsatilishi mumkin:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha `extends` da ko‘rsatilgan barcha fayllarni rekursiv o‘qiydi va ularni qatlamlarga birlashtiradi; keyingi qatlamlar oldingilarini parametr darajasida almashtiradi. Masalan, `config.toml` o‘qilganda:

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

Natijaviy konfiguratsiyada `chain` `a.toml` faylidan, `max_content_len` `b.toml` faylidan, `torii.address` esa `config.toml` faylidan olinadi (`b.toml` dagi qiymatni almashtiradi).

Quyidagi qoidalar ham amal qiladi:

- `extends` ichidagi yo‘l uni o‘z ichiga olgan fayl katalogidan boshlanadi.
- Tugunni `--config` bilan ishga tushirsangiz, u konfiguratsiya qiymatlarini muhit o‘zgaruvchilaridan o‘qimaydi.
- Ro‘yxat bitta qiymat hisoblanadi. Keyingi fayl butun ro‘yxatni almashtiradi.
- Bitta tugun fayli ko‘pi bilan 64 ta faylni 32 daraja chuqurlikkacha yuklay oladi. Fayllar bir-biriga aylanma tarzda ishora qila olmaydi va ramziy havola bo‘lishi mumkin emas.

## Muammolarni bartaraf etish {#troubleshooting}

Tugunni ishga tushirmasdan faylni tekshiring. Buyruq yetishmayotgan, noto‘g‘ri va noma’lum sozlamalar haqida xabar beradi:

```bash
iroha3d --config config.toml --check-config
```

Konfiguratsiya qanday o‘qilishi va tahlil qilinishini kuzatish uchun [`--trace-config`](../iroha3d-cli#arg-trace-config) CLI bayrog‘ini bering.
