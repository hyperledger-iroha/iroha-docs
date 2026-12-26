---
translation_locale: uz
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Muammolarni bartaraf etish {#troubleshooting}

Bu bo‘lim Iroha bilan ishlashda muammolarga duch kelsangiz, yordam berish uchun mo‘ljallangan. Biror narsa noto‘g‘ri ketsa, avval [kalitlarni tekshiring](#check-the-keys). Bu yordam bermasa, har bir bosqich uchun muammolarni bartaraf etish ko‘rsatmalariga qarang:

- [O‘rnatish muammolari](./installation-issues.md)
- [Konfiguratsiya muammolari](./configuration-issues.md)
- [Joylashtirish muammolari](./deployment-issues.md)
- [Integratsiya muammolari](./integration-issues.md)

Siz duch kelgan muammo bu yerda tavsiflanmagan bo‘lsa, biz bilan [Telegram](https://t.me/hyperledgeriroha) orqali bog‘laning.

## Kalitlarni tekshirish {#check-the-keys}

Muammolarning ko‘pi kalitlar bir-biriga mos kelmasligidan kelib chiqadi. Shuning uchun quyidagi qoidaga amal qilishni tavsiya etamiz: **Biror narsa noto‘g‘ri ketsa, avval kalitlarni tekshiring**.

Qisqacha tushuntirish: tugunlarning kalitlari ishonchli tugunlar massividagi kalitlarga mos kelmaganda yuzaga keladigan xato xabarlarini bir-biridan farqlab bo‘lmaydi, chunki bu tugunlarning ochiq kalitini oshkor qilgan bo‘lar edi. Yuqoriroq darajadagi nosozliklarni o‘rganishdan oldin har bir tugunda quyidagi qiymatlarni solishtiring:

- [`public_key`](/uz/reference/peer-config/params.md#param-public-key) va tugunning `secrets/validator.key` faylidagi kalit
- [`trusted_peers`](/uz/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/uz/reference/peer-config/params.md#param-trusted-peers-pop); unda har bir validator uchun kalitga egalik isboti bo‘lishi shart

`iroha3d --config <file> --check-config` `public_key` ga mos kelmaydigan maxfiy kalit haqida xabar beradi.

Ikkilansangiz, [yangi kalitlar juftini yarating](/uz/guide/security/generating-cryptographic-keys.md).
