---
translation_locale: az
translation_source: /blockchain/executor.md
translation_source_hash: e7bcad33772d6aa1efdb225a6a09b69c5affed858f621e28ca5d9b6a6b433c3e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# İcraçı və icazə siyasəti {#executor-and-permission-policy}

Hər hesabın nə edə biləcəyinə icraçı qərar verir. O, tranzaksiyadakı hər təlimatı, həmçinin hər sorğunu reyestr onları icra etməzdən əvvəl yoxlayır. Bir təlimat rədd edilərsə, bütün tranzaksiya rədd edilir.

Bu səhifə qorunan əməliyyatın necə işlədiyini, icazə vermək ilə yeni icraçı arasında necə seçim etməyi və icraçını əvəz etməzdən əvvəl nəyi nəzərdən keçirməyi göstərir. İcazə modelinin özü haqqında əvvəlcə [İcazələr](/az/blockchain/permissions.md) səhifəsini oxuyun.

## Qorunan əməliyyat necə işləyir {#how-a-protected-operation-works}

Tutaq ki, Bob Alice-in hesabının metaməlumatını dəyişmək istəyir:

1. Bob Alice-in hesabı üçün `SetKeyValue` təlimatı olan tranzaksiyanı imzalayır.
2. İcraçı Bob-un bu hesabın sahibi olmadığını görür. O, məzmununda Alice-in hesabı göstərilən `CanModifyAccountMetadata` icazəsini axtarır.
3. Bob-un bu icazəsi yoxdur: nə birbaşa, nə də rol vasitəsilə. İcraçı tranzaksiyanı rədd edir və heç nə dəyişmir.
4. Alice Bob-a bu icazəni verən `Grant` təlimatını imzalayır. O bunu edə bilər, çünki icazədə göstərilən obyektin sahibidir.
5. Bob tranzaksiyasını yenidən göndərir. İcraçı icazəni tapır və tranzaksiyaya icazə verir.
6. Alice bu icazəni istənilən vaxt `Revoke` ilə geri ala bilər.

Heç bir addım icraçını dəyişmədi. Alice yalnız icazənin kimdə olduğunu dəyişdi. [İcazələr və rollar](/az/cookbook/permissions-and-roles.md) nümunəsi bu addımları CLI və Rust ilə icra edir.

## Ən kiçik dəyişikliyin seçilməsi {#choose-the-smallest-change}

Bu cədvəlin yuxarısından başlayın və ehtiyacınıza uyğun gələn ilk sətirdə dayanın:

| Nə etmək istəyirsiniz | Nədən istifadə etməli | Kim qərar verir |
| --- | --- | --- |
| Bir hesaba daha bir əməliyyat üçün icazə vermək | İcazə tokeni ilə `Grant` | Obyektin sahibi və ya həmin tokeni olan hesab |
| Bir neçə hesaba eyni girişi vermək | [Rol](/az/blockchain/permissions.md#permission-groups-roles) | `CanManageRoles` icazəsi olan hesab |
| Əməliyyat üçün bir neçə şəxsin razılığını tələb etmək | Həmin icazəsi olan [çoximzalı hesab](/az/cookbook/multisig.md) | Üzvlər, kvorumla |
| Öz tətbiqinizə öz qaydanızı əlavə etmək | Öz icazəsi olan [müqavilə](#let-a-contract-manage-access) | Müqavilənin sahibi |
| Aktivə limit qoymaq | [Aktiv siyasəti](/az/blockchain/assets.md) | Aktiv tərifinin sahibi |
| Bütün şəbəkədə nəyə icazə verildiyini dəyişmək | [Yeni icraçı](#replace-the-executor) | `CanUpgradeExecutor` icazəsi olan hesab |

Qayda artıq mövcuddursa və yalnız hesabların siyahısı dəyişirsə, icazə vermək kifayətdir. Qayda yenidirsə, lakin yalnız bir müqavilənin çağırışlarına aiddirsə, həmin müqavilə kifayətdir. Yeni icraçı yalnız şəbəkə təlimatları hamı üçün başqa cür rədd etməli və ya onlara başqa cür icazə verməli olduqda lazımdır.

## Girişin müqavilə ilə idarə edilməsi {#let-a-contract-manage-access}

Müqavilə öz icazələrini təyin edə və onları verə bilər. Bu nümunədə kluba hər kəs üzv ola bilər, lakin içəri yalnız üzvlər girə bilər:

<<< @/public/examples/contracts/club.ko{kotodama}

Burada iki hesab fəaliyyət göstərir və hər birinə öz hüququ lazımdır:

- **Çağıran.** `authorize(Member)` sayəsində şəbəkə çağıran hesabda müqavilənin `Member` icazəsinin olub-olmadığını yoxlayır. Bu icazə olmadan funksiya icra edilmir.
- **Müqavilə.** Reyestrdəki dəyişiklikləri çağıran deyil, müqavilənin öz hesabı edir. `Member` icazəsini vermək üçün bu hesabın özündə də `Member` olmalıdır. Müqavilənin sahibi onu yerləşdirmədən sonra bir dəfə verir.

`Member` yalnız bu müqavilə üçün etibarlıdır. O, aktivlərə, hesablara və ya başqa müqavilələrə giriş vermir, buna görə müqavilədəki səhv şəbəkənin qaydalarını zəiflədə bilməz. İcazənin verilməsi haqqında [Smart müqavilələr](/az/blockchain/smart-contracts.md) səhifəsinə baxın.

## İcraçının əvəz edilməsi {#replace-the-executor}

Şəbəkə işə daxili icraçı ilə başlayır. O, `iroha3d` proqramının bir hissəsidir və hər təlimatı [icazə tokenləri](/az/reference/permissions.md) üzrə yoxlayır. Genezisdə onu `"executor": null` seçir.

Sizin öz icraçınız Iroha virtual maşını (IVM) üçün yazılmış proqramdır. O, genezisdə ola bilər və ya `CanUpgradeExecutor` icazəsi olan hesab onu sonradan `Upgrade` təlimatı ilə quraşdıra bilər.

::: danger Proqramınız daxili icazə yoxlamalarını əvəz edir

Yeniləmədən sonra qovşaq təlimata icazə verilib-verilmədiyini yalnız sizin proqramınızdan soruşur. `CanTransferAsset`, `CanModifyAccountMetadata` və digər tokenlərin əksəriyyəti üzrə daxili yoxlamalar artıq icra edilmir. Həmişə “bəli” cavabını verən proqram hər hesaba demək olar ki, hər şeyi etməyə, o cümlədən başqalarının aktivlərini köçürməyə imkan verir.

Iroha repozitoriyasındakı `defaults/executor.to` faylı məhz belə bir proqramdır. O, testlər üçün nəzərdə tutulub. Onu dəyər saxlayan şəbəkədə heç vaxt quraşdırmayın.

:::

Bir neçə qayda qovşağın bir hissəsidir və istənilən icraçı ilə qüvvədə qalır:

- eskrouların və aktiv kilidlərinin sahiblik qaydaları
- müqavilələrin yerləşdirilməsinin və müqavilə icazələrinin avtorizasiyası
- hesab ləqəblərinin və qorunan sorğuların məxfilik yoxlamaları. Proqramınız daha çox sorğunu rədd edə bilər, lakin qovşağın rədd etdiyi sorğuya icazə verə bilməz

### Proqram nə alır {#what-the-program-receives}

Qovşaq eyni proqramı üç məqsədlə icra edir: təlimatı yoxlamaq, sorğunu yoxlamaq və proqramın özünü quraşdırmaq üçün.

| Məqsəd | Giriş məlumatları | Gözlənilən nəticə |
| --- | --- | --- |
| Təlimatın yoxlanması | İmzalayan, ən son blokun başlığı, təlimat | İcazə və ya səbəbi göstərilməklə rədd |
| Sorğunun yoxlanması | İmzalayan, ən son blokun başlığı, sorğu | İcazə və ya səbəbi göstərilməklə rədd |
| Quraşdırma | İmzalayan, cari blokun başlığı | Yeni məlumat modeli (istəyə bağlı) və ya rədd |

Proqramın reyestrə girişi yoxdur. O, balansları, rolları və ya hesabın icazələrini oxuya bilmir. Buna görə icazə tokenlərini daxili icraçının etdiyi kimi yoxlaya bilmir. O, yalnız imzalayandan və təlimatın məzmunundan asılı olan qaydalar üçün uyğundur, məsələn, “aktivləri yalnız bu hesablar qeydiyyatdan keçirə bilər”.

Proqram zəncirdaxili [icraçı limitlərini](/az/reference/genesis.md) də aşmamalıdır: `fuel`, `memory` və `execution_depth`. Həddindən artıq yanacaq sərf edən proqram təlimatı `TooComplex` ilə rədd edir.

::: info Alətlərin hazırkı vəziyyəti

Iroha-da tam icraçılar üçün hələ kompilyator və ya SDK yoxdur. Kotodama icraçıları deyil, müqavilələri yığır. IVM baytkodunu, onun Norito giriş və çıxış məlumatlarını özünüz hazırlamalısınız. Buna görə şəbəkələrin əksəriyyəti daxili icraçını saxlamalı və öz qaydaları üçün müqavilələrdən istifadə etməlidir.

:::

### Quraşdırma {#install-it}

Əvvəlcə cari icazələrə, parametrlərə və təlimatlara baxın:

```bash
iroha --config ./localnet/client.toml ops executor data-model
```

Sonra yeni proqramı `CanUpgradeExecutor` icazəsi olan hesabla quraşdırın:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./executor.to
```

Bu əmr nəticəni gözləmir. Şəbəkə yeniləməni rədd etsə belə, əmr xətasız başa çatır. Nəticəni əmrin çap etdiyi heş ilə yoxlayın:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
iroha --config ./localnet/client.toml tx get --hash '<HASH>'
```

Uğurlu yeniləmədən sonra `tx status` `Applied`, rədd edilmiş yeniləmədən sonra isə `Rejected` göstərir. `tx get` səbəbi də çap edir.

Yeniləmə bir tranzaksiyadır. Quraşdırma uğursuz olarsa, köhnə icraçı aktiv qalır. Şəbəkə yeniləməni bu hallarda rədd edir:

- İmzalayanda `CanUpgradeExecutor` yoxdur. Bu icazə yalnız genezisdə verilə bilər, ona görə də onu kimin alacağına şəbəkəni yaratmazdan əvvəl qərar verin.
- Eskrou, aktiv kilidi və ya oxşar öhdəlik hələ açıqdır. O, tərəflərin qəbul etdiyi qaydalarla başa çatmalıdır.
- Baytkod etibarsızdır, həddindən artıq resurs istifadə edir və ya öz quraşdırılmasını rədd edir.

### Risklər {#risks}

| Risk | Nə etməli |
| --- | --- |
| Yeni proqram həddindən artıq çox şeyə icazə verir | Hər təlimat tipini heç bir hüququ olmayan hesabla sınaqdan keçirin |
| Yeni proqram həddindən artıq çox şeyi, o cümlədən növbəti `Upgrade` təlimatını rədd edir | Test şəbəkəsində ikinci yeniləməni də sınaqdan keçirin. Heç kim yeniləmə apara bilmirsə, qaydaları zəncirdə düzəldə bilməzsiniz |
| Təlimat və ya token dəyişdiyi üçün tətbiqlər dayanır | Məlumat modelini dəyişiklikdən əvvəl və sonra müqayisə edin və tətbiq komandalarına xəbər verin |
| Oğurlanmış bir açar şəbəkənin qaydalarını dəyişir | `CanUpgradeExecutor` icazəsini yalnız çoximzalı hesaba verin |
| Validatorlar nəticə üzrə razılığa gəlmir | Proqram hər qovşaqda eyni cavabı verməlidir. Heç vaxt lokal vaxta və ya təsadüfiliyə əsaslanmayın |

Daxili icraçıya qaytaran təlimat yoxdur. Yeniləməyə geri qaytarıla bilməyən dəyişiklik kimi yanaşın.

## Siyasət dəyişikliyinin nəzərdən keçirilməsi {#review-a-policy-change}

Yeni rolu, müqavilə icazəsini və yeni icraçını eyni qaydada nəzərdən keçirin:

1. **Qaydanı bir cümlə ilə yazın.** Hesabı, əməliyyatı və obyekti göstərin.
2. Yuxarıdakı cədvəldən **ən kiçik dəyişikliyi seçin**.
3. **Dəyişikliyi başqa bir şəxs nəzərdən keçirsin.** Həmin şəxs yalnız baytkodu deyil, mənbə kodunu da alır, onu yenidən yığır və heşləri müqayisə edir.
4. **Hər iki halı [lokal şəbəkədə](/az/get-started/launch-iroha.md) sınaqdan keçirin.** Əməliyyatın nəzərdə tutulan hesab üçün uğurlu olduğunu, başqa hesab üçün isə rədd edildiyini göstərin. Köhnə əməliyyatları da sınaqdan keçirin.
5. **Onu bir neçə imzalayanla təsdiqləyin.** Onların təsdiqlədiyi heşi qeyd edin.
6. Dəyişiklikdən sonra **nəticəni zəncirdə oxuyun** və 4-cü addımdakı sınağı rədd edilməli olan hesabla təkrarlayın.
7. **Hadisələri izləyin.** [İcraçı, rol və icazə hadisələrinə](/az/blockchain/filters.md) abunə olun ki, heç kim siyasəti nəzərə çarpmadan dəyişə bilməsin.

## Əlaqəli səhifələr {#related-pages}

- [İcazələr](/az/blockchain/permissions.md) — tokenlər, rollar və onları kimin verə biləcəyi
- [İcazə tokenləri üzrə istinad](/az/reference/permissions.md) — hər token və onun məzmunu
- [Təlimatlar üzrə istinad](/az/reference/instructions.md#availability) — daxili icraçının hansı təlimatlara icazə verdiyi
- [İdarəetmə](/az/blockchain/governance.md) — şəbəkənin dəyişiklikləri necə təsdiqlədiyi
- [İcazələr və rollar](/az/cookbook/permissions-and-roles.md) — əmrləri olan nümunə
