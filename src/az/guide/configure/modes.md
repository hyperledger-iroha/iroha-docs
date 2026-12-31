---
translation_locale: az
translation_source: /guide/configure/modes.md
translation_source_hash: 2bb65481ee6ad963026f24e24e51df0a7f68323b29b3ee4286827066dff1752f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# İctimai və özəl blokçeynlər {#public-and-private-blockchains}

Iroha müxtəlif konfiqurasiyalarda işləyə bilər. Öz şəbəkənizin inzibatçısı kimi tranzaksiyanın qəbul edilib-edilməyəcəyini hansı icraçının və icazə siyasətinin müəyyən edəcəyinə siz qərar verirsiniz.

Geniş yayılmış profillər _özəl_ icazəli şəbəkələr və daha açıq _ictimai_ şəbəkələrdir. Hər ikisi ayrı qovşaq icra faylları ilə deyil, genezis vəziyyəti və icraçı siyasəti ilə konfiqurasiya edilir.

Aşağıda bu iki istifadə halının əsas fərqləri göstərilir.

## İcazələr {#permissions}

_İctimai_ blokçeyndə hesabların çoxunun icazələr dəsti eynidir. _Özəl_ blokçeyndə isə hər hesab yalnız ona açıq şəkildə verilmiş icazələri alır.

::: info

Ətraflı məlumat üçün [icazələr haqqında ayrıca bölməyə](/az/blockchain/permissions.md) baxın.

:::

## Qovşaqlar {#peers}

_İctimai_ blokçeyn adətən `npos` rejimində işləyir; burada seçkilər validatorları steyk qoymuş namizədlərdən seçir. _Özəl_ blokçeyn adətən `permissioned` rejimində işləyir; burada genezisdə sadalanan validatorlar dəyişmir.

::: info

Ətraflı məlumat üçün [Qovşaqların idarə edilməsi](peer-management.md) səhifəsinə baxın.

:::

## Hesabların qeydiyyatı {#registering-accounts}

[Genezis blokunu (`genesis.json`)](genesis.md) necə qurmağınızdan asılı olaraq hesabın qeydiyyatı iki yoldan biri ilə gedə bilər. Bunun səbəbini anlamaq üçün əvvəlcə icazələrdən danışaq.

Hansı icazə yoxlamalarının tətbiq olunduğunu seçilmiş icraçı müəyyən edir. İnzibatçının idarə etdiyi özəl şəbəkə və ya daha açıq şəbəkə qurmaq üçün standart [icazə tokenlərini](/az/blockchain/permissions.md) genezisdə verə bilərsiniz. Həmin icazələr qüvvəyə mindikdən sonra hesabların qeydiyyatı prosesi fərqli olur.

İctimai və özəl qeydiyyat siyasətləri adətən fərqlənir:

- _Açıq_ qeydiyyat siyasəti istənilən uyğun istifadəçidən hesab qeydiyyatını qəbul edir[^1]. Standart icraçı belə işləyir: tranzaksiya komissiyasını ödəyə bilən istənilən qeydiyyatlı hesab başqa hesabı qeydiyyatdan keçirə bilər.

- _Özəl_ qeydiyyat siyasəti qeydiyyatları göndərmək səlahiyyətini bir hesaba və ya bir smart müqaviləyə verə bilər. Xüsusi siyasət qeydiyyatı müəyyən vaxt aralığı ilə məhdudlaşdıra bilər. O, həmçinin göndərəndən heç bir səlahiyyətli hesabın əlavə emissiya etmək icazəsi olmadığı üçün ümumi həcmi sabit olan token xərcləməsini tələb edə bilər.

`Register<Account>` təlimatı həmişə artıq mövcud olan hesabdan gəlir. Onu kimin göndərə biləcəyini məhdudlaşdırmaq üçün xüsusi icraçı quraşdırın.

::: info

İctimai və özəl rejimlər icraçı və genezis siyasəti seçimləridir. Hər ikisi eyni qovşaq icra faylından istifadə edir. Açıq şəbəkəni işə salmazdan əvvəl seçilmiş icraçını və genezis icazələrini nəzərdən keçirin.

:::

`Register<Account>` təlimatları haqqında ətraflı məlumat üçün [təlimatlar](/az/blockchain/instructions.md#un-register) bölməsinə baxın.

[^1]: `Register<Account>` kanonik, domensiz `AccountId` üçün reyestr vəziyyəti yaradır; domen marşrutlaşdırması və ləqəblər ayrıca idarə olunur.
