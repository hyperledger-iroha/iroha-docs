---
translation_locale: az
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Adlandırma qaydaları {#naming-conventions}

Hesablar, domenlər, aktivlər və digər obyektlər üçün eyni ad qaydaları tətbiq olunur. Bu səhifədə adda ola bilən simvollar sadalanır və adların ləqəblərdə və identifikatorlarda necə birləşdiyi göstərilir.

## Ad qaydaları {#rules-for-a-name}

Ad:

- ən azı 1 bayt, ən çoxu 255 bayt UTF-8 mətnindən ibarət olmalıdır
- boşluq, idarəedici simvol və ya mətnin istiqamətini dəyişən simvol ehtiva etməməlidir
- rezerv edilmiş `@`, `#` və `$` simvollarının heç birini ehtiva etməməlidir
- artıq birləşdirilmiş Unicode formasında (NFC) olmalıdır. Iroha `e` hərfindən sonra gələn birləşən vurğu işarəsini rədd edir və tək `é` simvolunu qəbul edir. O, mətni sizin yerinizə çevirmir.

Adlarda böyük və kiçik hərflər fərqləndirilir.

Domen və məlumat məkanı etiketləri üçün qaydalar daha sərtdir, çünki onlar internet host adlarının qaydalarına tabedir. Hər etiket 1–63 simvoldan ibarətdir, kiçik hərflərlə yazılır və yalnız ASCII hərflərindən, rəqəmlərdən və defislərdən ibarət ola bilər. Beynəlxalq adı əvvəlcə `xn--` formasına çevirin.

## Ayırıcılar {#separators}

Ayırıcılar adları birləşdirib daha uzun identifikator yaradır:

| Ayırıcı | Nə üçün istifadə olunur | Forma | Nümunə |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | Məlumat məkanındakı domen | `domain.dataspace` | `wonderland.universal` |
| `@` | Hesab ləqəbi | `name@dataspace` və ya `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | Aktiv tərifinin ləqəbi | `name#dataspace` və ya `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | Hesabdakı bir aktivin balansı | `definition#account`; məlumat məkanı balansı üçün `#dataspace:<id>` əlavə olunur | Bax: [Aktivlər](/az/blockchain/assets.md) |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | Real dünya aktivinin lotu | `hash$domain.dataspace` | Bax: [RWA](/az/blockchain/rwas.md) |
| `::` | Müqavilə ləqəbi | `name::dataspace` və ya `name::domain.dataspace` | `router::dex.universal` |

Ləqəb obyektə işarə edən, oxunaqlı etiketdir. Etiket başqa obyektə keçə bilər, kanonik ID isə dəyişə bilməz:

- Hesab ID-si ad deyil, [I105 ünvanıdır](./i105.md).
- Aktiv tərifinin ID-si Base58 sətridir.

Ödəniş və ya icazə ondan asılı olduqda kanonik ID-ni saxlayın. İnsandan ləqəb qəbul etdiyiniz hər dəfə onun hansı obyektə işarə etdiyini yenidən müəyyən edin.

## Taira-da sınayın {#try-it-on-taira}

Açıq aktiv ləqəbindən kanonik aktiv tərifi ID-sini alın:

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

Onu aktiv təriflərinin siyahısı ilə müqayisə edin:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

Taira-da bu ləqəbli aktiv yoxdursa, birinci əmr xəta qaytarır. İkinci siyahıdan ləqəb seçin və yenidən cəhd edin.
