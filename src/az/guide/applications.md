---
translation_locale: az
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# Tətbiq yaradın {#build-an-application}

Node.js 24 ilə altı kiçik tətbiqi işə salın. Hər biri yerli nümunə məlumatı ilə başlayır və nəticəsini yoxlayır. Sonra nümunə məlumatları reyestr əməliyyatları ilə əvəz etmək üçün əlaqəli reseptlərə əməl edin. Yeni yerli şəbəkədə hər yazma məşqinə başlayın.

[Yerli şəbəkəyə başlayın](/az/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">Nümunələri yükləyin</a>

## Sadiqlik xalları {#loyalty-points}

Yükləmə qovluğunda ilk nümunəni işə salın. 100 bal buraxın, 25-ü müştəriyə verin və 10-ü geri alın. Emitent 75-i, müştəri isə 15-nı saxlayır. Qalan ehtiyat 90-dir.

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[Bir xal aktivini qeydiyyatdan keçirin və zərb edin](/az/cookbook/fungible-assets.md)

Ayrı bir müştəri hesabından istifadə edin. Mükafat verildikdən sonra müştəriyə geri ödəməyə icazə verin. Yanmadan sonra hər iki balansı və ümumi tədarükü müqayisə edin. Nanə icazəsi olmayan ikinci hesabla kimin xal verə biləcəyini yoxlayın.

[Genişlənmiş icazələr verin](/az/cookbook/permissions-and-roles.md)

## Rəqəmsal biletlər {#digital-tickets}

Bir nömrəli bilet verin və onu qonağa köçürün. Qapıda cari sahibi yoxlayın və bir dəfə qəbulu qeyd edin. İkinci tarama uğursuz olmalıdır.

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[Qeydiyyatdan keçin və bileti köçürün](/az/cookbook/nfts.md)

Qəbul qərarını tək atom əməliyyatında saxlayın. Skanları bir qapıda sıralayın və ya bir neçə qapı üçün müqavilədə qaydanı tətbiq edin. Qapını açmadan əvvəl qeydə alınmış girişi gözləyin.

[Müqavilə qurun və sınaqdan keçirin](/az/cookbook/smart-contracts.md)

## Bazar yeri {#marketplace}

Sifariş üçün 12 token rezerv edin. Çatdırıldıqdan sonra onları satıcıya buraxın və ya ləğv edildikdə alıcıya qaytarın. Hər iki filialı sınayın və əmanətçinin iki dəfə ödəyə bilməyəcəyini yoxlayın.

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[Əmanəti açın və yoxlayın](/az/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

Sifariş arayışını əmanət identifikatoru ilə saxlayın. Buraxıldıqdan sonra son vəziyyəti və satıcı balansını yoxlayın. Hesablaşmadan sonra pulun geri qaytarılması orijinal qəbzlə əlaqəli ayrıca ödənişdir.

[Geri qaytarma verin](/az/blockchain/payments.md)

## Xəzinədarlığın təsdiqləri {#treasury-approvals}

1, 1 və 2 çəkisi olan üç imzalayan yaradın. Cəmi 3 tələb edin. İlk ikisi tək ödənişə icazə verə bilməz. İmzanın təkrarlanması heç bir ağırlıq vermir.

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[Siyasəti qeydiyyatdan keçirin və təklifi təsdiqləyin](/az/cookbook/multisig.md)

Xəzinədarlığı maliyyələşdirin, nümunə metadata təlimatını köçürmə ilə əvəz edin və təsdiqlənməmişdən əvvəl dəqiq təlimat hashını nəzərdən keçirin. Həddinə çatdıqdan sonra alıcının balansını yoxlayın.

## Pul kisəsinin yoxlanılması {#wallet-checkout}

Pul kisəsini ödəniş sessiyası ilə birləşdirin. Məbləği və təyinatı göstərin. İmtina sifarişi ödənilməmiş tərk etməlidir. Təsdiq edildikdən sonra əməliyyat hashini sifarişlə birlikdə saxlayın.

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[Brauzer və pul kisəsini birləşdirin](/az/cookbook/wallet-connect.md)

Əvvəlcə imtina etməyə çalışın. Sonra bir təsdiqlənmiş ödəniş təqdim edin və sifarişi yerinə yetirməzdən əvvəl onun qəbzini tələb olunan məbləğ və təyinat yeri ilə müqayisə edin.

## Ödəniş monitoru {#payment-monitor}

İki ödənişə baxın. Birincidən sonra əlaqəni kəsin, dublikatı təkrar oxudun və saxlanan qeydlərdən ikincisini bərpa edin. Hər uğurlu ödənişi bir dəfə hesablayın.

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[Canlı hadisələrə abunə olun](/az/cookbook/stream-events.md)

Təqdim etməzdən əvvəl axını açın. Son işlənmiş bloku və əməliyyat hashını davam etdirin. Yenidən qoşulduqdan sonra, hər bir itkin bloku uyğunlaşdırın və dublikat hashlərə məhəl qoymayın. Sifariş verməzdən əvvəl nəticəni təsdiqləyin.

[Saxlanılan əməliyyatı yoxlayın](/az/cookbook/submit-and-verify-transactions.md)
