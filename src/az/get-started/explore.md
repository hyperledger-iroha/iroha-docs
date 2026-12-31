---
translation_locale: az
translation_source: /get-started/explore.md
translation_source_hash: 5bd2a84b2c92ede793b818a5c673c2c15a99201f2070f3dee7c28a63efe9b85c
translation_status: machine-validated
translation_engine: google-translate
---

# Taira-i araşdırın {#explore-taira}

Brauzerinizdən ictimai test şəbəkəsini yoxlayın. Oflayn nümunə ilə başlayın və ya Taira-dən snapshot tələb edin. Sizə pul kisəsi, token və ya quraşdırma tələb olunmur.

## Blok oxuyun {#read-a-block}

Hündürlük blokları hesablayır. Növbə bloka daxil olmağı gözləyən əməliyyatları hesablayır. Boş qalan şəbəkə eyni hündürlükdə qala bilər.

`peers` — Bu node ilə əlaqəli digər qovşaqların sayı.

<TairaExplorer />

## Qəbz oxuyun {#read-a-receipt}

Qəbzdəki hashı cüzdanınızdakı hash ilə uyğunlaşdırın. Blok nömrəsi əməliyyatın harada qeydə alındığını sizə bildirir. Blokda rədd edilmiş əməliyyatlar ola bilər, ona görə də fərdi nəticəni yoxlayın.

- `authority` — Əməliyyata icazə verən hesab.
- `status` — Nəticə blokda qeyd edildi. Nümunə blokunda iki əməliyyatı müqayisə edin. Yalnız biri uğur qazandı.

Axtarış Taira nömrəsinə yalnız açıq əməliyyat hash göndərir. Heç vaxt şəxsi açarı daxil etməyin. Qəbz yoxdursa, şəbəkəni yoxlayın və eyni hashı daha sonra yenidən yoxlayın.

## Özünüz cəhd edin {#try-it-yourself}

[Pul kisəsi ödənişini məşq edin](/az/get-started/using-iroha.md)

[Kod ilə ictimai məlumatları oxuyun](/az/cookbook/query-ledger-state.md)

[Test hesabı yaradın və maliyyələşdirin](/az/cookbook/connect-to-taira.md)
