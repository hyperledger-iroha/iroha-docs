---
translation_locale: az
translation_source: /guide/configure/metadata-and-store-assets.md
translation_source_hash: 444ea6dbe14a1169815a19ec28b1dcb3888e9561718e348b5e46077ac2e56174
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Metaməlumat və reyestrdə saxlama seçimləri {#metadata-and-ledger-storage-choices}

Iroha 3 məlumat modelində ixtiyari açar-dəyər məlumatı üçün ayrıca `Store` aktiv tipi yoxdur. Aşağıdakı saxlama seçimlərindən istifadə edin.

## Metaməlumat {#metadata}

Reyestr obyektinə aid kiçik JSON sahələri üçün [metaməlumatdan](/az/blockchain/metadata.md) istifadə edin:

- görünən adlar və etiketlər
- inteqrasiya ID-ləri
- kiçik siyasət bayraqları
- daha böyük məzmunu göstərən heşlər, URI, CID və ya SoraFS yolları

Metaməlumat qlobal vəziyyətin bir hissəsidir və ona sahib olan obyektlə birlikdə qaytarılır. Açarları sabit, dəyərləri yığcam, icazələri isə açıq göstərilmiş saxlayın. Böyük sənədləri, loqları və ya tez-tez dəyişən tətbiq vəziyyətini birbaşa metaməlumatda saxlamayın.

## Ədədi aktivlər və NFT {#numeric-assets-and-nfts}

Vəziyyət dəyər daşıdıqda [aktivlərdən](/az/blockchain/assets.md) və [NFT](/az/blockchain/nfts.md) obyektlərindən istifadə edin:

- əvəzolunan balanslar üçün ədədi aktivlər
- hər birinin bir sahibi olan unikal qeydlər üçün NFT
- [RWA](/az/blockchain/rwas.md) və aktiv məlumat modeli təqdim etdikdə sahəyə xas digər obyektlər

Aktivlərin və NFT obyektlərinin öz ID-ləri, həyat dövrü hadisələri, köçürmə davranışı və icazə yoxlamaları var. Sahiblik, məhdud say və ya köçürmə tarixçəsi vacib olduqda onlar metaməlumatdan daha uyğundur.

## Zəncirdənkənar məlumat {#off-chain-data}

Böyük və ya dəyişkən məzmun üçün zəncirdənkənar yaddaşdan istifadə edin. Zəncirdə yalnız sabit istinad saxlayın, məsələn:

- məzmunun heşi
- a URI
- SoraFS yolu və ya manifest istinadı
- tətbiq sübutunun istifadə etdiyi yığcam kommitment

Bu, qlobal vəziyyət görünüşünü (WSV) kiçik saxlayır, eyni zamanda tətbiqlərə zəncirdənkənar məzmunun zəncirdəki istinada uyğun olduğunu yoxlamağa imkan verir.

## Saxlama yerinin seçilməsi {#choosing-a-location}

Bu sadə qaydaya əməl edin:

- Reyestr obyektinin yığcam atributudursa, metaməlumatdan istifadə edin.
- Dəyər daşıyırsa və ya köçürülə bilirsə, onu aktiv, NFT və ya sahəyə xas obyekt kimi modelləşdirin.
- Böyükdürsə, tez-tez dəyişirsə və ya yalnız tətbiqə aiddirsə, onu WSV-dən kənarda saxlayın və zəncirə yoxlanıla bilən istinad yazın.

Metaməlumat icazələri üçün [İcazə tokenləri](/az/reference/permissions.md) səhifəsinə baxın.
