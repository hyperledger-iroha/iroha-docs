---
translation_locale: az
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Metaməlumat {#metadata}

Metaməlumat reyestr obyektlərinə əlavə edilən, yoxlanılan açar-dəyər xəritəsidir. Açarlar `Name` dəyərləridir, dəyərlər isə JSON (`Json`) məzmunudur.

Bu obyektlər metaməlumat daşıya bilər:

- domenlər
- hesablar
- aktiv balansları
- aktiv tərifləri
- NFT
- RWA
- triggerlər
- tranzaksiyalar

Reyestr vəziyyətinə aid olan kiçik təsviri və ya indeksləmə sahələri üçün metaməlumatdan istifadə edin. Böyük məzmunlar WSV-dən kənarda saxlanmalı və onlara daycest, URI və ya SoraFS yolu ilə istinad edilməlidir.

Metaməlumat, aktivlər, NFT, RWA və zəncirdənkənar saxlama arasında seçim üçün [Metaməlumat və reyestrdə saxlama seçimləri](/az/guide/configure/metadata-and-store-assets.md) səhifəsinə baxın.

## Taira-da sınayın {#try-it-on-taira}

Metaməlumat resursların adi oxunuşunda görünür. Bu əmr hazırda metaməlumatı olan Taira aktiv təriflərinin siyahısını verir:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Domenlər və hesablar üçün eyni üsuldan istifadə edin:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Boş çıxışı düzgün nəticə sayın. Bu, Taira obyektlərinin cari səhifəsində metaməlumat olmadığını bildirir, son nöqtənin nasaz olduğunu yox.

## Metaməlumatın yenilənməsi {#updating-metadata}

Metaməlumat Iroha xüsusi təlimatları ilə dəyişdirilir:

- [`SetKeyValue`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) açarı əlavə edir və ya əvəz edir
- [`RemoveKeyValue`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) açarı silir

Hər ikisi domenlər, hesablar, aktiv tərifləri, NFT, RWA və triggerlər üzərində işləyir. Aktiv balansının öz cütü var: `SetAssetKeyValue` və `RemoveAssetKeyValue`. Tranzaksiya metaməlumatı imzalanmış tranzaksiyanın bir hissəsidir və sonradan dəyişdirilə bilməz.

Standart olaraq tranzaksiyada metaməlumat dəyərləri 8 səviyyəyə qədər iç-içə ola bilər. Limiti zəncirdaxili `max_metadata_depth` parametri təyin edir. Bəzi hesab açarları reyestrin özü üçün ayrılıb, məsələn, aktiv köçürmələrinə nəzarət ayarlarını saxlayan açar; onlara yazma rədd edilir.

Tranzaksiyanı göndərən səlahiyyətli hesabda icra mühitinin aktiv yoxlayıcısının tələb etdiyi icazə olmalıdır. Standart icazələr üçün [İcazə tokenləri](/az/reference/permissions.md) səhifəsinə baxın.

## CLI üçün JSON girişi {#json-input-for-the-cli}

`meta set` dəyəri standart girişdən oxuyur və onu yalnız kanonik JSON kimi qəbul edir:

- obyekt açarları əlifba sırası ilədir
- hissələr arasında boşluq və ya sətir keçidi yoxdur
- dəyərdən sonra sətir keçidi yoxdur

Əks halda əmr `Json payload is valid but not in canonical lexical form` mesajı ilə dayanır. `echo` əvəzinə `printf` istifadə edin, çünki `echo` sətir keçidi əlavə edir. `jq -cSj .` mövcud JSON fayllarının çoxunu çevirir:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

Eyni qayda icazənin `payload` sahəsinə də aiddir. Onun ətrafındakı JSON-da boşluqlar və sətir keçidləri ola bilər.

## Hadisələr {#events}

Metaməlumat dəyişdikdə məlumat hadisələri yaranır. Hadisənin ümumi məzmunu `MetadataChanged<Id>` tipidir:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

Açar əlavə və ya əvəz edildikdə `MetadataInserted`, silindikdə isə `MetadataRemoved` hadisəsi yaranır.

Yalnız inteqrasiyanız üçün vacib olan obyekt tipinin və ya obyekt ID-sinin metaməlumat hadisələrinə abunə olmaq üçün [məlumat hadisəsi filtrlərindən](/az/blockchain/filters.md#data-event-filters) istifadə edin.

## Sorğular {#queries}

Metaməlumat sorğulanan obyektin tərkibində qaytarılır. Məsələn, [`FindAccountById`](/az/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/az/reference/queries.md#domains-and-peers) və ya [`FindAssetDefinitionById`](/az/reference/queries.md#assets-nfts-and-rwas) istifadə edin. NFT üçün [`FindNfts`](/az/reference/queries.md#assets-nfts-and-rwas) və ya [`FindNftsByAccountId`](/az/reference/queries.md#assets-nfts-and-rwas), RWA lotları üçün isə [`FindRwas`](/az/reference/queries.md#assets-nfts-and-rwas) istifadə edin. Sonra obyektin metaməlumat sahəsini oxuyun. NFT sorğularının cavabları NFT-nin `content` xəritəsini qeydin metaməlumatı kimi göstərir.

Metaməlumat açarları reyestr vəziyyətinin bir hissəsidir, ona görə də onları sabit saxlayın və JSON dəyəri versiyanı açıq daşıya bildikdə tətbiqin tez-tez dəyişən versiyalarını açarın adına yazmayın.
