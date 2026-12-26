---
translation_locale: az
translation_source: /guide/best-practices/data-modeling.md
translation_source_hash: 0d75717181cf9b5931d9330e9b774c4909ea9a3dd90d56d23854fa22aea5f02a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Məlumatların modelləşdirilməsi {#data-modeling}

Reyestr məlumatlarını sahiblik, köçürmə davranışı, icazə sərhədləri və tipik sorğular əsasında modelləşdirmək lazımdır. Audit imkanını və deterministik icranı təmin edən ən kiçik zəncirdaxili təsviri seçin.

## Domenlər və hesablar {#domains-and-accounts}

- Domenlərdən inzibati və siyasət sərhədlərini ifadə etmək üçün istifadə edin. Domen adlarını sabit saxlayın, çünki onlar hesab və aktiv ləqəblərində görünür. Hesab ID-lərində domen olmur.
- Bir hesabı əlaqəsi olmayan vəzifələrlə yükləməyin. İstifadəçilər, xidmətlər, triggerlər, operatorlar və komissiya sponsorları üçün ayrı hesablardan istifadə edin.
- Konfiqurasiyada və testlərdə kanonik hesab və domen identifikatorlarından istifadə edin. Kanonik təhlildən sonra Iroha adlarında böyük və kiçik hərflər fərqləndirilir.
- Test və real istismar kimliklərini adlarda, domenlərdə və konfiqurasiya faylı yollarında açıq-aydın fərqləndirin.

[Domenlər](/az/blockchain/domains.md), [Hesablar](/az/blockchain/accounts.md) və [Adlandırma](/az/reference/naming.md) səhifələrinə baxın.

## Aktivlər və NFT {#assets-and-nfts}

- Əvəzolunan balanslar və köçürülə bilən miqdarlar üçün ədədi aktivlərdən istifadə edin.
- Yeganə sahibi olan unikal qeydlər üçün NFT və ya sahəyə xas obyektlərdən istifadə edin.
- Dəyər daşıyan vəziyyəti yalnız metaməlumatda kodlaşdırmayın. Aktivlər və NFT metaməlumatın vermədiyi həyat dövrü hadisələrini, köçürmə semantikasını və icazə yoxlamalarını təmin edir.
- Aktivi tətbiqlərə təqdim etməzdən əvvəl dəqiqliyi, ümumi həcm siyasətini, emitentin məsuliyyətini və emissiya və məhvetmə səlahiyyətini müəyyən edin.

[Aktivlər](/az/blockchain/assets.md), [NFT](/az/blockchain/nfts.md) və [RWA](/az/blockchain/rwas.md) səhifələrinə baxın.

## Metaməlumat {#metadata}

- Metaməlumatdan reyestr obyektlərinin etiketlər, inteqrasiya ID-ləri, siyasət bayraqları, heşlər, URI və ya məzmunla ünvanlanan istinadlar kimi yığcam atributları üçün istifadə edin.
- Metaməlumat açarlarını sabit və sənədləşdirilmiş saxlayın. Müştərilər açar adlarından asılı olduqdan sonra onların dəyişdirilməsi miqrasiya problemi yaradır.
- Böyük sənədləri, loqları, istifadəçilərin məxfi məlumatlarını və ya tez-tez dəyişən tətbiq vəziyyətini birbaşa metaməlumatda saxlamayın.
- Metaməlumat zəncirdənkənar məlumata işarə etdikdə məzmun heşi, URI, SoraFS yolu, manifestə istinad və ya yığcam kommitment kimi yoxlanıla bilən istinad saxlayın.

[Metaməlumat və reyestrdə saxlama seçimləri](/az/guide/configure/metadata-and-store-assets.md) və [Metaməlumat](/az/blockchain/metadata.md) səhifələrinə baxın.

## Modelə görə icazələr {#permissions-by-model}

- Rolları reallaşdırmanın rahatlığına görə deyil, biznes əməliyyatlarına görə layihələndirin. İşin və ya xidmətin adını daşıyan rolu audit etmək geniş texniki imkanın adını daşıyan rolu audit etməkdən asandır.
- İcazə tokenlərinin əhatə dairəsini iş axınına kifayət edən ən kiçik obyektlə məhdudlaşdırın.
- Emissiya, məhvetmə, qovşaqların idarə edilməsi, icraçının dəyişdirilməsi, triggerlərin idarə edilməsi və metaməlumatın dəyişdirilməsi icazələrinə yüksək təsirli icazələr kimi yanaşın.
- Bütün şəbəkəyə aid icazələrin kimdə olacağına işə salmadan əvvəl qərar verin. Standart icraçıda `CanManagePeers`, `CanManageRoles` və `CanUpgradeExecutor` daxil olmaqla bəzi icazələri yalnız genezis verə bilər.
- Müvəqqəti icazələr üçün açıq göstərilmiş gerialma və rotasiya prosedurları əlavə edin.

[İcazələr](/az/blockchain/permissions.md) və [İcazə tokenləri](/az/reference/permissions.md) səhifələrinə baxın.

## Sorğuların quruluşu {#query-shape}

- Tətbiqinizə ən çox lazım olacaq sorğuları dəstəkləyən identifikatorlar və metaməlumat açarları seçin.
- Geniş nəticə dəstlərini səhifələyin və adi əməliyyatlar üçün bütün reyestrin məhdudiyyətsiz skan edilməsini tələb edən istifadəçi interfeyslərindən qaçın.
- Zəncirdənkənar indekslər tətbiqin kritik davranışı üçün istifadə olunursa, onları həmişə reyestr məlumatlarından və hadisələrdən yenidən qurula bilən vəziyyətdə saxlayın.
