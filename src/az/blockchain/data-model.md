---
translation_locale: az
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Məlumat modeli {#data-model}

Iroha reyestrin vəziyyətini `World` strukturunda saxlayır. Bu səhifə reyestrdə hansı obyektlərin olduğunu, onların bir-birinə necə istinad etdiyini və oxunaqlı ləqəblərin dəqiq identifikatorlarla necə əlaqələndiyini göstərir. İlk buraxılışın məlumat modeli bu kanonik kimliklərdən və obyektlərdən istifadə edir:

- domenlər məlumat sahəsi-səlahiyyətli olur, məsələn `payments.universal`
- hesablar kanonik və domensizdir; hesab ID-si hesabın kontrollerindən törədilir
- aktiv təriflərinin adı olur və onların sahib domeni ola bilər, lakin kanonik mətn ünvanı qeyri-şəffaf Base58 identifikatorudur
- aktivlər hesabların müəyyən aktiv tərifi üzrə saxladığı balanslardır; onlar ya bütün reyestr üçün, ya da hər məlumat məkanı üçün ayrıca aparılır
- NFT ID-lərində domen göstərilən, metaməlumat məzmunu olan və hər birinin bir sahibi olan qeydlərdir
- RWA zəncirdənkənar aktivləri təmsil edən, ID-si yaradılan lotlardır; onların cari sahibi, miqdarı, mənşəyi, metaməlumatı, bloklamaları, dondurmaları və həyat dövrü üzrə nəzarət ayarları var

```mermaid
classDiagram

class World
class Domain {
  id: DomainId
  logo: Option<SorafsUri>
  metadata: Metadata
  owned_by: AccountId
}
class Account {
  id: AccountId
  metadata: Metadata
  label: Option<AccountAlias>
  uaid: Option<UniversalAccountId>
  opaque_ids: Vec<OpaqueAccountId>
}
class AccountController {
  key
  multisig policy
}
class AssetDefinition {
  id: AssetDefinitionId
  name
  alias: Option<AssetDefinitionAlias>
  spec
  mintable
  total_quantity
  owning_domain: Option<DomainId>
  owned_by: AccountId
  metadata
}
class Asset {
  id: AssetId
  value: Quantity
}
class Nft {
  id: NftId
  content: Metadata
  owned_by: AccountId
}
class Rwa {
  id: RwaId
  owned_by: AccountId
  quantity
  spec
  primary_reference
  status
  metadata
  parents
  controls
  is_frozen
  held_quantity
}

World *-- Domain : registers
World *-- Account : registers
World *-- AssetDefinition : registers
World *-- Asset : stores balances
World *-- Nft : registers
World *-- Rwa : registers lots
Account --> AccountController : authorized by
Domain --> Account : owned_by
AssetDefinition --> Domain : optional owning_domain
AssetDefinition --> Account : owned_by
Asset --> AssetDefinition : definition
Asset --> Account : held by
Nft --> Domain : scoped by
Nft --> Account : owned_by
Rwa --> Account : owned_by
```

## Nümunə {#example}

Iroha 3 şəbəkəsində `wonderland.universal` domeni `universal` məlumat məkanının daxilindədir. Bu nümunədəki kanonik hesablar öz açarları və ya siyasətləri ilə idarə olunur və domensiz I105 hesab ID-ləri kimi kodlaşdırılır. `alice@wonderland.universal` kimi oxunaqlı etiketlər həmin ID-lərə bağlanmış ayrıca ləqəblərdir. `rose` adlı aktiv tərifi `wonderland.universal` domeninə aiddir. Onun kanonik ID-si Base58 ünvanıdır və tranzaksiyalarda məhz həmin ünvan yazılır.

```mermaid
classDiagram

class domain_wonderland {
  id = "wonderland.universal"
}
class account_alice {
  id = "AccountId(controller=alice_key)"
  label = "alice"
}
class account_rabbit {
  id = "AccountId(controller=rabbit_key)"
  label = "rabbit"
}
class asset_rose {
  name = "rose"
  owning_domain = "wonderland.universal"
}

domain_wonderland --> account_alice : owned_by
asset_rose --> domain_wonderland : owning_domain
account_alice --> asset_rose : holds balance
account_rabbit --> asset_rose : may receive balance
```

## Ləqəblər {#aliases}

Ləqəblər kanonik reyestr identifikatorları üzərində qurulmuş, insanlar üçün nəzərdə tutulan adlardır. Onlar API, CLI, pulqabı və eksplorer sərhədlərində faydalıdır, lakin ciddi reyestr sahələrində saxlanılan sabit identifikatorlar yenə də kanonik ID-lərdir.

| Hədəf | Kanonik hədəf | Ləqəbin yazılışı | Əsas model |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| İstifadəçi hesabı | I105 ünvanı kimi kodlaşdırılmış domensiz `AccountId` | `name@domain.dataspace` və ya `name@dataspace` | `AccountAlias`; əsas ləqəb `Account.label` sahəsidir, əlavə ləqəblər bağlamalardır |
| Aktiv tərifi | kanonik `AssetDefinitionId` Base58 ünvanı | `name#domain.dataspace` və ya `name#dataspace` | aktiv tərifinə bağlanmış `AssetDefinitionAlias` |
| Müqavilə | kanonik Bech32m `ContractAddress` | `name::domain.dataspace` və ya `name::dataspace` | yerləşdirilmiş müqavilənin ünvanına bağlanmış `ContractAlias` |
| Domen adı | `domain.dataspace` formasında `DomainId` | `domain.dataspace` | SNS `domain` ad məkanındakı qeyd |
|Məlumat məkanı adı|aktiv SORA Nexus kataloqdan rəqəmsal `DataSpaceId`| `universal` və ya `paynet` kimi məlumat məkanı aliası|SNS `dataspace` ad sahəsi qeydi ilə birlikdə aktiv məlumat sahəsi kataloqu|

Hesab ləqəbləri istifadəçilərin gördüyü hesab adlarıdır. Hesabın açarı dəyişəndə də onlar qalır, çünki ləqəb qlobal vəziyyətin indeksləri və hesabın açar dəyişmə qeydləri vasitəsilə aktiv hesab ID-sinə yönəlir. Hesab ləqəbi SORA ad xidməti olan SNS-dən məhdud müddətə icarəyə götürülür. Onu bu təlimatlar idarə edir:

| Təlimat | Nə üçündür |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Ləqəbi razılaşdığınız qiymətə icarəyə götürmək və bir addımda hesaba bağlamaq |
| `RenewAliasLease` | İcarəni bitməzdən əvvəl uzatmaq |
| `ConfigureAliasAutoRenew` | Reyestrə icarəni avtomatik uzatmağa icazə vermək |
| `RebindAccountAlias` | Sizdə olan ləqəbi başqa hesaba yönəltmək |
| `CompareAndSetPrimaryAccountAlias` | Hələ gözlədiyiniz dəyərdədirsə, hesabın əsas ləqəbini seçmək |

Ləqəbləri `FindAccountByAlias` və ya `FindAliasesByAccountId` ilə oxuyun.

Aktiv ləqəbləri ayrı-ayrı hesab balanslarını deyil, aktiv təriflərini adlandırır. Aktiv ləqəbləri və müqavilə ləqəbləri oxunaqlı adı mövcud kanonik hədəfə birbaşa bağlayır. Aktiv ləqəbləri `SetAssetDefinitionAlias` ilə təyin olunur; ləqəbin ad seqmenti aktiv tərifinin `name` sahəsinə uyğun olmalıdır. Müqavilə ləqəbləri `SetContractAlias` ilə təyin olunur; ləqəbin məlumat məkanı müqavilə ünvanında kodlaşdırılmış məlumat məkanı ilə eyni olmalıdır. Hər iki bağlama `lease_expiry_ms` daşıya bilər; müddət bitdikdən sonra 369 saatlıq güzəşt müddəti keçəndə onlar artıq hədəfi göstərmir və qlobal vəziyyətin indekslərindən silinir.

Domenlərin ayrıca `DomainAlias` obyekti yoxdur. Domen identifikatoru artıq `payments.universal` kimi dataspace-ə uyğunlaşdırılmış addır. SNS kirayə mülkiyyətini izləyir `domain` ad sahəsindəki domen adları üçün və `dataspace` ad sahəsindəki verilənlər məkanı ləqəbləri üçün. Qorunan `universal` verilənlər məkanı ləqəbi müəyyən edilmiş olaraq qalmalıdır.

## Əlaqəli sənədlər {#related-docs}

| Mövzu | Hara baxmalı |
| -------------------------------------- | ------------------------------------------- |
| Domenlər | [Domenlər](/az/blockchain/domains.md) |
| Hesablar | [Hesablar](/az/blockchain/accounts.md) |
| Aktivlər | [Aktivlər](/az/blockchain/assets.md) |
| NFT | [NFT](/az/blockchain/nfts.md)                 |
| Real dünya aktivləri | [Real dünya aktivləri](/az/blockchain/rwas.md) |
| Metaməlumat | [Metaməlumat](/az/blockchain/metadata.md) |
| Qeydiyyat və köçürmə təlimatları | [Təlimatlar](/az/blockchain/instructions.md) |
| İcra mühitinin icazələri | [İcazələr](/az/blockchain/permissions.md) |
| Adlandırma qaydaları | [Adlandırma qaydaları](/az/reference/naming.md) |
