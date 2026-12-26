---
translation_locale: mn
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Асуудал шийдвэрлэх {#troubleshooting}

Энэ хэсэг Iroha-тай ажиллах үед асуудал гарвал туслах зорилготой. Ямар нэг зүйл буруу болбол эхлээд [түлхүүрүүдээ шалгана уу](#check-the-keys). Энэ нь тус болохгүй бол үе шат бүрийн асуудал шийдвэрлэх зааврыг үзнэ үү:

- [Суурилуулалтын асуудал](./installation-issues.md)
- [Тохиргооны асуудал](./configuration-issues.md)
- [Байршуулалтын асуудал](./deployment-issues.md)
- [Интеграцын асуудал](./integration-issues.md)

Танд тулгарсан асуудлыг энд тайлбарлаагүй бол [Telegram](https://t.me/hyperledgeriroha)-аар бидэнтэй холбогдоно уу.

## Түлхүүрүүдийг шалгах {#check-the-keys}

Ихэнх асуудал таарахгүй түлхүүрээс үүсдэг. Тиймээс дараах дүрмийг баримтлахыг зөвлөж байна: **Ямар нэг зүйл буруу болбол эхлээд түлхүүрүүдээ шалгана уу**.

Товч тайлбар: пирүүдийн түлхүүр итгэмжлэгдсэн пирүүдийн массив дахь түлхүүрүүдтэй таарахгүй үед гарах алдааны мессежүүдийг ялгах боломжгүй, учир нь ингэвэл пирүүдийн нийтийн түлхүүр ил болно. Илүү дээд түвшний алдааг судлахаас өмнө пир бүр дээр дараах утгуудыг харьцуулна уу:

- [`public_key`](/mn/reference/peer-config/params.md#param-public-key) болон зангилааны `secrets/validator.key` дахь түлхүүр
- [`trusted_peers`](/mn/reference/peer-config/params.md#param-trusted-peers)
- баталгаажуулагч бүрийн эзэмшлийн нотолгоог агуулсан байх ёстой [`trusted_peers_pop`](/mn/reference/peer-config/params.md#param-trusted-peers-pop)

`iroha3d --config <file> --check-config` нь `public_key`-тэй таарахгүй хувийн түлхүүрийг мэдээлнэ.

Эргэлзвэл [шинэ хос түлхүүр үүсгэнэ үү](/mn/guide/security/generating-cryptographic-keys.md).
