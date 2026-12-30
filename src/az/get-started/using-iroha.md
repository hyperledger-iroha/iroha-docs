---
translation_locale: az
translation_source: /get-started/using-iroha.md
translation_source_hash: abb5c1f8a927357f23c3430de14602a5aa526caa23c0f526f3b98d3480ae6549
translation_status: machine-validated
translation_engine: google-translate
---

# Iroha istifadə edir {#using-iroha}

Iroha aktivin kimə məxsus olduğunu və hansı köçürmələrin uğurlu olduğunu qeyd edir. Pul kisəsi sorğuları nəzərdən keçirməyə və onlara hesabınızla icazə verməyə imkan verir. Hesab yaratmadan və ya pul köçürmədən burada məşq edə bilərsiniz.

## Şəbəkə seçin {#choose-a-network}

Test XOR ilə təcrübə üçün Taira-dan istifadə edin. Minamoto şəbəkəsində həqiqi XOR istifadə olunur. Hər bir şəbəkənin ayrıca balansları var. Bir şey göndərməzdən əvvəl hər iki cüzdandakı şəbəkəni yoxlayın.

Taira-nı dəstəkləyən cüzdanda ayrıca test hesabı yaradın. Pul kisəsi kran təklif edirsə, sınaq üçün XOR tələb etmək üçün ondan istifadə edin. İmzalamadan əvvəl şəbəkəni və məbləği yoxlayın. Balansın görünməsini gözləyin.

[Test XOR-u üçün müraciət edin · CLI](/az/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Ödəniş alın {#receive-a-payment}

Cüzdanınızda qəbul edən hesabı açın və onun ictimai I105 ünvanını paylaşın. Böyük hərflər və Yapon simvolları daxil olmaqla bütün ünvanı tam olaraq kopyalayın. Heç vaxt şəxsi açarı və ya bərpa ifadəsini paylaşmayın.

Takma ad hesab üçün oxuna bilən addır. Göndərəndən pul kisəsinin həll etdiyi ünvanı sizin ünvanınızla müqayisə etməsini xahiş edin.

<AddressInspector />

Rənglər şəbəkə prefiksini, hesab identifikatorunu və yoxlama məbləğini ayırır. Bu diaqram yalnız hissələri göstərir. Ünvanı təsdiqləmək və alıcını ayrıca təsdiqləmək üçün pul kisəsindən istifadə edin.

## Pul kisəsini qoşun və göndərin {#connect-a-wallet-and-send}

1. Etibarlı proqramı açın. Bağlantını qəbul etməzdən əvvəl onun adını və tələb olunan icazələri yoxlayın.
2. Aktiv və məbləği seçin. Pul kisəsindəki tam alıcı ünvanını və şəbəkəni nəzərdə tutulan təyinat yeri ilə müqayisə edin.
3. Rüsumu və maksimum ödənişi kimin ödədiyini yoxlayın. Hər hansı gözlənilməz sorğunu rədd edin. Bağlantının təsdiqlənməsi və ödənişin təsdiqlənməsi ayrı qərarlardır.
4. Bir dəfə təsdiq edin və tranzaksiya hashını yadda saxlayın. Bitirdikdən sonra proqramı ayırın.

Müraciətin işlənməsi üçün rüsum ödənilir. 1 XOR göndərib 0.01 XOR rüsum ödəsəniz, 1.01 XOR xərcləyirsiniz və alıcı 1 XOR alır.

## Transfer məşqi edin {#practice-a-transfer}

Nəticəni seçin və bir test nişanının simulyasiya edilmiş transferindən keçin. Qalıqlar və ödənişlər buna misaldır. Heç bir sorğu bu səhifəni tərk etmir.

<PaymentPractice />

## Ödənişim gəldi? {#did-my-payment-arrive}

Orijinal hashı düzgün şəbəkədə axtarın. Əməliyyatın nəticəsini və qəbuledici hesabda dəqiq aktivin qalığını yoxlayın. Pul kisəsi əlaqəni itirərsə, yenidən göndərməzdən əvvəl həmin hashı yoxlayın.

[Test əməliyyatını yoxlayın](/az/get-started/explore.md#read-a-block)

[Uğursuz ödənişlə bağlı yardım alın](/az/help/overview.md)

[Hesabların və ləqəblərin necə işlədiyini öyrənin](/az/blockchain/accounts.md)
