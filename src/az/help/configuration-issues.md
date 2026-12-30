---
translation_locale: az
translation_source: /help/configuration-issues.md
translation_source_hash: 86e8d8786a8bcbbe2031b3366e9d8750da62b4b545ce2bc590a46c28036eae6c
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Konfiqurasiya Problemlərinin Həlli {#troubleshooting-configuration-issues}

Bu bölmə Iroha 3 konfiqurasiyası üçün problemlərin həlli tövsiyələrini təqdim edir. Əvvəlcə [açarları yoxladı](./overview.md#check-the-keys) olduğunuzdan əmin olun, çünki bu, Iroha dakı problemlərin ən yayılmış mənbəyidir.

Əgər qarşılaşdığınız problem burada təsvir edilməyibsə, bizimlə [Telegram](https://t.me/hyperledgeriroha) vasitəsilə əlaqə saxlayın.

Emal ediləcək iş olmadıqda zəncir boş bloklar yaratmır. Növbədə əməliyyatlar varsa, validatorların iş yükünü, saatların sinxronluğunu və şəbəkə bağlantısını yoxlayın. İmzalanmış əməliyyatın qüvvədə olma müddəti ilə növbədə gözləmə müddətinin yuxarı həddindən hansı daha qısadırsa, o tətbiq edilir. Müştərinin gözləmə müddəti daha tez bitə bilər. Yenidən göndərməzdən əvvəl ilkin əməliyyatın heşi ilə onun vəziyyətini yoxlayın.

```toml
[transaction]
time_to_live_ms = 180000
status_timeout_ms = 120000
```

## Köhnəlmiş blockchain genesis Docker Compose qurğusunda {#outdated-genesis-on-a-docker-compose-setup}

Iroha proqramının Docker Compose versiyasından istifadə edərkən, şəbəkə həmkarı konteynerlərindən birinin `Failed to deserialize raw genesis block` xətası ilə uğursuz olma problemi ilə qarşılaşa bilərsiniz. Bu adətən şəbəkə tərəfdaşı, imzalanmış blokçeyn başlanğıc əməliyyatı və yaradılmış konfiqurasiyanın fərqli Iroha versiyaları və ya profilləri tərəfindən istehsal edildiyi deməkdir.

Təsdiqləyici qovşaqların jurnallarına baxmaq üçün dəstin qovluğunda `python3 poc.py logs` əmrini işlədin. Docker-də eyni reviziyadan yığılmış icra faylları ilə dörd təsdiqləyici qovşaq qurub işə salmaq üçün [Iroha 3-i işə sal](/az/get-started/launch-iroha.md) təlimatına əməl edin.

Eyni şəbəkəni yenidən işə salmaq üçün əvvəl `python3 poc.py down`, sonra `python3 poc.py up` əmrlərini işlədin. `state/` qovluğunu şəbəkənin dörd Docker yaddaş bölməsi ilə birlikdə saxlayın.

::: info

Canlı şəbəkədə blokçeyn genesis-ini əvəz etmək üçün ümumi avtomatik yenidən yazma yolu yoxdur. Bunu koordinasiyalı bir miqrasiya kimi qəbul edin: köhnə vəziyyəti qoruyun, uyğun şəbəkə iştirakçılarını işə salın və yalnız operatorlar miqrasiya planı ilə razılaşdıqdan sonra doğrulayıcıları yeni konfiqurasiyaya köçürün.

:::

## Şəxsi və İctimai Açarların Multihash Formatı {#multihash-format-of-private-and-public-keys}

Əgər siz [müştəri konfiqurasiyası](/az/guide/configure/client-configuration.md)-a baxsanız, oradakı düymələrin [çoxlu-həş formatı](https://github.com/multiformats/multihash) şəklində verildiyini görəcəksiniz.

Əgər əvvəllər çoxlu hash ilə işləməyibsinizsə, sağ tərəfin açar baytlarının onaltılıq təmsili olmadığı qənaətinə gəlmək təbii olar (hər biri iki simvol) bayt), lakin ASCII (və ya UTF-8) kimi kodlanmış baytlardır və həm `public_key`, həm də `private_key` instansiyalaşdırmasında string literal üzərində `from_hex`-ı çağırın.

Eyni zamanda, sətir literalını `str::parse::<PrivateKey>()` ilə təhlil etməyin yalnız düzgün açarı verəcəyini fərz etmək təbii olar. Beləliklə, əgər açarın bit sayını yanlış təyin etsəniz, məsələn, 32 bayt əvəzinə 64, bu, səhv mesajı verər.

Hər iki bu fərziyyə yanlışdır. Təəssüf ki, səhv mesajları bu xüsusi növ uğursuzluğu düzəltməkdə kömək etmir.

Düzəltmək üçün: `hex_literal` istifadə edin. Bu həm də çirkin simvollar ardıcıllığını aydın şəkildə onaltılıq rəqəmlərdən ibarət kiçik bir cədvələ çevirəcək.

::: warning

Hətta `FromStr` tətbiqi də verilmiş stringin etibarlı `PrivateKey` olub olmadığını yoxlaya bilməz və əgər yoxdursa, sizi xəbərdar edə bilməz.

O, bəzi açıq səhvləri aşkar edəcək, məsələn, əgər sətir etibarsız simvol ehtiva edirsə. Lakin, çoxlu açar formatlarını dəstəkləməyi nəzərdə tutduğumuz üçün, o, başqa çox bir şey edə bilmir. O, həmçinin açarın verilmiş hesab üçün düzgün şəxsi açar olub-olmadığını deyə bilməz, əgər siz göstəriş göndərməsəniz.

:::

Belə incə səhvlər, məsələn, birbaşa sətir literallarından deserializasiya etməklə və ya məntiqli olduğu yerlərdə yeni açar cütü yaratmaqla qarşısı alına bilər.
