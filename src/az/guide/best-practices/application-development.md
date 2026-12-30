---
translation_locale: az
translation_source: /guide/best-practices/application-development.md
translation_source_hash: 20b7e66009dd74a3457bf74d5adc293126779db1ce9751636b9ae0479e4a4e97
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+reviewed-source-title-amendment
---

# Tətbiqlərin hazırlanması {#application-development}

Iroha tətbiqləri tranzaksiyaların davranışını açıq göstərməli, imzalama vəziyyətini məhdud çərçivədə saxlamalı, sorğulardan və hadisələrdən real istismarda asan müşahidə olunan şəkildə istifadə etməlidir.

## Müştərinin hazırlanması {#client-setup}

- Müştəri konfiqurasiyasını tətbiqin mənbə kodundan kənarda saxlayın. Zəncir ID-sini, şəbəkə ID-sini, Torii URL ünvanını, imzalayan hesabı və tranzaksiya ayarlarını mühitə aid konfiqurasiyadan yükləyin.
- Lokal şəbəkə, Taira, Minamoto və özəl şəbəkələr üçün `client.toml` fayllarını ayrı saxlayın. Kopyalanmış test şəbəkəsi imzalayanı heç vaxt əsas şəbəkənin imzalayanı olmamalıdır.
- Tranzaksiyaların etibarlılıq müddətini və status üçün vaxt aşımını düşünərək təyin edin. Çox qısa müddət şəbəkə gecikməsinin adi dəyişkənliyi zamanı bitə bilər, çox uzun müddət isə təkrar göndərmələri təhlil etməyi çətinləşdirə bilər.
- `nonce = true` ayarından yalnız təkrarlanan tranzaksiyaların heşləri fərqli olmalı olduqda istifadə edin. İdempotent biznes əməliyyatları üçün tətbiqin sorğu ID-sini saxlayın və yenidən istifadə edin ki, təkrar cəhdləri izləmək mümkün olsun.

Cari TOML sahələri üçün [Müştəri konfiqurasiyası](/az/guide/configure/client-configuration.md) səhifəsinə baxın.

## Tranzaksiyalar {#transactions}

- Mümkün olduqda tranzaksiyaları xam JSON və ya sətirlərdən yığılmış məzmun əvəzinə tipləşdirilmiş SDK təlimatlarından qurun.
- Hər tranzaksiya üçün komissiyanı kimin ödəyəcəyini seçin: səlahiyyətli hesab, yoxsa sponsor.
- Vacib yazmaları yalnız oxuyan sorğularla əvvəlcədən yoxlayın: hesabın mövcudluğu, aktiv balansları, icazələrin vəziyyəti, komissiya aktivinin kifayət etməsi və hədəf obyektin vəziyyəti.
- Göndərməzdən əvvəl tranzaksiya heşini, səlahiyyətli hesabı, təlimatların xülasəsini və gözlənilən vəziyyət dəyişikliyini qeyd edin.
- `Rejected`, `Expired` və vaxt aşımı nəticələrini fərqli emal edin. Vaxt aşımı müştərinin yekun statusu müşahidə etmədiyini bildirir; o, şəbəkənin tranzaksiyanı nəzərə almadığını sübut etmir.
- Uğurlu yazmadan sonra yaranan vəziyyəti biznes əməliyyatına uyğun sorğu və ya hadisə nəzarət nöqtəsi ilə yoxlayın.

Tranzaksiyaların iş prinsipi üçün [Tranzaksiyalar](/az/blockchain/transactions.md) səhifəsinə baxın.

## Sorğular və hadisələr {#queries-and-events}

- Cari vəziyyət üçün sorğulardan, dəyişiklik bildirişləri üçün hadisə axınlarından istifadə edin. Hadisələrin emalını təkrarlanan geniş sorğularla əvəz etməyin.
- Hesab, aktiv və blok siyahıları kimi geniş iterasiyalı sorğuları səhifələyin.
- Abunələr və triggerlər üçün dar filtrlərə üstünlük verin. Geniş filtrlər diaqnostika üçün faydalıdır, lakin lazımsız icra və müştəri tərəfində emal əlavə edə bilər.
- Son nöqtənin əlçatanlığını diaqnostika etməyi asanlaşdırmaq üçün yalnız oxuyan ilkin yoxlamaları imzalanmış tranzaksiya testlərindən ayrı saxlayın.

[Sorğular](/az/blockchain/queries.md), [Hadisələr](/az/blockchain/events.md) və [Filtrlər](/az/blockchain/filters.md) səhifələrinə baxın.

## Agentlərin köməyi ilə tərtibat {#agent-assisted-development}

- Agentlərdən tranzaksiya kodu yazmağı istəməzdən əvvəl onlara sənədləri, SDK kodunu və şəbəkənin yalnız oxunan vəziyyətini araşdırmağa imkan verin.
- Canlı şəbəkə testlərini standart olaraq söndürülmüş saxlayın və yalnız `TAIRA_LIVE=1` kimi mühit bayrağı ilə aktivləşdirin.
- Şəxsi açarları, hesabın bərpa materialını, API tokenlərini və ya ötürülən autentifikasiya başlıqlarını promptlara yapışdırmayın.
- Hər hansı agent canlı test şəbəkəsinə tranzaksiya göndərməzdən əvvəl tranzaksiya planı tələb edin. Planda şəbəkə, səlahiyyətli hesab, təlimatlar, komissiya aktivi, ilkin yoxlama oxumaları, gözlənilən nəticə və təkrar cəhd davranışı göstərilməlidir.

Taira MCP iş axını üçün [SORA Nexus üzərində qurun: Taira və Minamoto](/az/get-started/sora-nexus-dataspaces.md#taira-mcp-for-agents) bölməsinə baxın.

## SDK ilə iş qaydaları {#sdk-hygiene}

- [Uyğunluq matrisi](/az/reference/compatibility-matrix.md) səhifəsinə əsasən SDK və icra faylı versiyalarını birlikdə bərkidin.
- Yaradılmış müştəri kodunu, kod parçalarını və nümunələri ilkin mənbədəki iş sahəsinin bərkidilmiş reviziyası ilə sinxron saxlayın.
- Tranzaksiya quran kod üçün modul testləri, tətbiqinizin asılı olduğu ən kiçik oxuma və yazma yolları üçün isə inteqrasiya testləri əlavə edin.
