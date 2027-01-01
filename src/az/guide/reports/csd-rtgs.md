---
translation_locale: az
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# CSD və RTGS hesablaşması {#csd-and-rtgs-settlement}

Qiymətli kağızların mərkəzi depozitarisi (CSD) qiymətli kağızın kimə məxsus olduğunu qeydə alır. Real vaxt rejimində ümumi hesablaşma (RTGS) sistemi onun haqqını ödəyən pulu köçürür. İki sistem fərqli vaxtlarda işləsə, tərəflərdən biri risk altına düşür: o, qiymətli kağızı təhvil verib pulu almaya və ya ödəniş edib qiymətli kağızı almaya bilər.

Iroha hər iki tərəfi bir addımda köçürməklə bu riski aradan qaldırır. Bu yanaşma Asiya İnkişaf Bankı və Fujitsu ilə birlikdə CSD və RTGS sistemlərini əlaqələndirən konsepsiya sınağında yoxlanılıb. Bu səhifə belə əlaqənin Iroha 3 ilə necə qurulduğunu təsvir edir.

## İki sistemin modelləşdirilməsi {#model-the-two-systems}

| Bazardakı rol | Reyestrdə |
| --- | --- |
| Qiymətli kağız | Depozitariyə məxsus aktiv tərifi. Reyestr kuponları da ödəməlidirsə, [istiqrazdan](/az/blockchain/financial-instruments.md#bonds) istifadə edin. |
| Pul | Mərkəzi banka və ya onun agentinə məxsus aktiv tərifi |
| İştirakçı | Hər iki aktivə malik olan hesab |
| ISIN kimi identifikator | Qiymətli kağızın aktiv tərifindəki metaməlumat |
| Kimin saxlaya və ya göndərə biləcəyi haqqında qaydalar | [İcazələr](/az/blockchain/permissions.md) və [köçürmələrə nəzarət](/az/blockchain/financial-instruments.md#asset-transfer-controls) |

## Əqd üzrə hesablaşma {#settle-a-trade}

Ödəniş qarşılığında çatdırılma (DvP) iki hissəsi olan bir təlimatdan, `DvpIsi` təlimatından istifadə edir:

<FlowScene name="settlement">

1. Alıcı və satıcı şərtlər üzrə razılığa gəlir. Hər ikisi onlardan eyni heşi hesablayır.
2. Alıcı həmin heş üçün `CanExecuteSettlement` icazəsini verir.
3. Satıcı hesablaşmanı imzalayır və göndərir.
4. Qiymətli kağızın və nağd vəsaitin sahibi eyni addımda dəyişir. Bir hissə uğursuz olarsa, heç biri köçürülmür.

</FlowScene>

Rust dilində tam nümunə üçün [Hesablaşma](/az/blockchain/financial-instruments.md#settlement) səhifəsinə baxın. Əmr sətrindən satıcı hesablaşmanı belə aparır:

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

Hesablaşma ID-si sizin istinadınızı və sahibin hesabını `$` ilə birləşdirir. O, yalnız bir dəfə uğurlu ola bilər, ona görə də təkrar göndərmə əqd üzrə ikinci dəfə hesablaşma apara bilməz. Son iki seçim ISO 20022 mesajlarından istifadə edən sistemlər üçün hesablaşmanın `sese.023` ilkin baxışını yazır. Onlar reyestrin etdiyi işi dəyişmir.

İki valyutanı mübadilə etmək üçün `iroha app settlement pvp` ilə ödəniş qarşılığında ödənişdən (PvP) istifadə edin.

## İki sistemin ayrı saxlanması {#keep-the-two-systems-apart}

Depozitari və mərkəzi bank çox vaxt bir reyestri paylaşa bilmir. SORA Nexus şəbəkəsində hər birinə öz qaydaları və balansları olan ayrıca [məlumat məkanı](/az/blockchain/lanes-and-dataspaces.md) verin. Hesablaşma yenə də hər ikisini əhatə edə bilər:

- [Atomik məxfi hesablaşma](/az/get-started/atomic-private-settlement.md) fərqli özəl məlumat məkanlarında olan hissələr üzrə hesablaşma aparır və məbləğləri məxfi saxlayır.
- [Zolaqlar və məlumat məkanları](/az/blockchain/lanes-and-dataspaces.md) səhifəsi bir tranzaksiyanın bir neçə məlumat məkanını birlikdə necə dəyişə bildiyini izah edir.

## Mövcud sistemlərin qoşulması {#connect-existing-systems}

Torii-də `securities-csd` profili olan ISO 20022 körpüsü var. O, qiymətli kağızlar üzrə bu mesajları qəbul edir:

| Mesaj | Təyinatı |
| --- | --- |
| `sese.023` | Hesablaşma göstərişi |
| `sese.024` | Hesablaşmanın statusu |
| `sese.025` | Hesablaşmanın təsdiqi |
| `colr.012` | Təminatın əvəz edilməsi |

Körpü hər mesajı operatorun təqdim etdiyi istinad məlumatları ilə, məsələn, maliyyə aləti, ticarət platforması və hesablaşma hesabları ilə tutuşdurur. O, mesajı və statusunu qeydə alır, lakin özbaşına CSD və ya RTGS şəbəkəsinə qoşulmur. Həmin bağlantını operator işlətməlidir. [ISO 20022 körpüsü](/az/reference/torii-endpoints.md#iso-20022-bridge) səhifəsinə baxın.

## Real istismara başlamazdan əvvəl {#before-you-go-live}

- Ödəniş hissəsinin uğursuzluğunu sınaqdan keçirin və qiymətli kağızın köçürülmədiyini yoxlayın.
- Çatışmayan razılığı və dəyişdirilmiş məbləği sınaqdan keçirin. Hər ikisi hesablaşmanın uğursuz olmasına səbəb olmalıdır.
- Hər iki aktivi CSD və RTGS sisteminin qeydləri ilə tutuşdurun.
- Hesabı kimin bloklaya biləcəyinə qərar verin və bu nəzarət vasitəsini sınaqdan keçirin.
- [Buraxılışa hazırlıq](/az/guide/best-practices/release-readiness.md) siyahısını tamamlayın.
