---
translation_locale: uz
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Ma’lumotlar modeli {#data-model}

Iroha reyestr holatini `World` tuzilmasida saqlaydi. Bu sahifada reyestrda qanday obyektlar borligi, ular bir-biriga qanday havola qilishi va o‘qish oson taxalluslar aniq identifikatorlar bilan qanday bog‘lanishi ko‘rsatiladi. Birinchi relizdagi ma’lumotlar modeli quyidagi kanonik identifikatorlar va obyektlardan foydalanadi:

- domenlar `payments.universal` kabi ma’lumotlar makoni bilan aniqlashtiriladi;
- hisoblar kanonik va domensizdir; hisob identifikatori hisob kontrolleridan hosil qilinadi
- aktiv ta’riflarining nomi bor va ular biror domenga tegishli bo‘lishi mumkin, lekin ularning kanonik matnli manzili mazmuni yashirin Base58 identifikatoridir
- aktivlar — hisoblarda ma’lum aktiv ta’rifi bo‘yicha butun reyestr uchun yoki har bir ma’lumotlar makoni uchun alohida turadigan balanslar
- NFT — domen ko‘rsatilgan identifikatorlari va metama’lumotlardan iborat mazmuni bo‘lgan, yagona egaga tegishli yozuvlar
- RWA — zanjirdan tashqari aktivlarni ifodalaydigan, identifikatori avtomatik yaratiladigan lotlar; ularda joriy ega, miqdor, kelib chiqish ma’lumotlari, metama’lumotlar, ushlab turish, muzlatish va hayot siklini boshqarish vositalari bor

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

## Misol {#example}

Iroha 3 tarmog‘ida `wonderland.universal` — `universal` ma’lumotlar makoni ichidagi domen. Bu misoldagi kanonik hisoblarni ularning kalitlari yoki siyosatlari boshqaradi va ular domensiz I105 hisob identifikatorlari sifatida kodlanadi. `alice@wonderland.universal` kabi o‘qish oson yorliqlar shu identifikatorlarga bog‘langan alohida taxalluslardir. `rose` nomli aktiv ta’rifi `wonderland.universal` ga tegishli. Uning kanonik identifikatori Base58 manzil bo‘lib, tranzaksiyalarda aynan shu manzil yoziladi.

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

## Taxalluslar {#aliases}

Taxalluslar — reyestrning kanonik identifikatorlari ustiga qo‘yiladigan, odamlar uchun mo‘ljallangan nomlar. Ular API, CLI, hamyon va eksplorer chegaralarida foydali, lekin reyestrning qat’iy maydonlarida saqlanadigan barqaror identifikatorlar kanonik identifikatorlar bo‘lib qoladi.

| Obyekt | Kanonik obyekt | Taxallusning yozilishi | Asosidagi model |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Foydalanuvchi hisobi | I105 manzil sifatida kodlangan domensiz `AccountId` | `name@domain.dataspace` yoki `name@dataspace` | `AccountAlias`; asosiy taxallus — `Account.label`, qo‘shimcha taxalluslar — bog‘lanishlar |
| Aktiv ta’rifi | Base58 formatidagi kanonik `AssetDefinitionId` manzili | `name#domain.dataspace` yoki `name#dataspace` | Aktiv ta’rifiga bog‘langan `AssetDefinitionAlias` |
| Shartnoma | Bech32m formatidagi kanonik `ContractAddress` | `name::domain.dataspace` yoki `name::dataspace` | Joylashtirilgan shartnoma manziliga bog‘langan `ContractAlias` |
| Domen nomi | `domain.dataspace` shaklidagi `DomainId` | `domain.dataspace` | SNS `domain` nomlar fazosi yozuvi |
| Ma’lumotlar makoni nomi | faol SORA Nexus katalogidagi raqamli `DataSpaceId` | `universal` yoki `paynet` kabi ma’lumotlar makoni taxallusi | SNS `dataspace` nomlar makoni yozuvlari va faol ma’lumotlar makoni katalogi |

Hisob taxalluslari — foydalanuvchiga ko‘rinadigan hisob nomlari. Ular hisob kaliti almashganda ham saqlanib qoladi, chunki taxallus global holat indekslari va hisob kalitini almashtirish yozuvlari orqali faol hisob identifikatoriga ishora qiladi. Hisob taxallusi SNS, ya’ni SORA nomlar xizmatidan ma’lum muddatga ijaraga olinadi. Uni quyidagi ko‘rsatmalar boshqaradi:

| Ko‘rsatma | Vazifasi |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Siz rozi bo‘lgan narxda taxallusni ijaraga olish va uni bitta qadamda hisobga bog‘lash |
| `RenewAliasLease` | Ijarani tugashidan oldin uzaytirish |
| `ConfigureAliasAutoRenew` | Reyestrga ijarani avtomatik uzaytirishga ruxsat berish |
| `RebindAccountAlias` | O‘zingizga tegishli taxallusni boshqa hisobga yo‘naltirish |
| `CompareAndSetPrimaryAccountAlias` | Hisobning asosiy taxallusi hali siz kutgan qiymatda bo‘lsa, uni tanlash |

Taxalluslarni `FindAccountByAlias` yoki `FindAliasesByAccountId` bilan o‘qing.

Aktiv taxalluslari alohida hisob balanslarini emas, aktiv ta’riflarini nomlaydi. Aktiv taxalluslari va shartnoma taxalluslari o‘qish oson nomdan mavjud kanonik obyektga bevosita bog‘lanishlardir. Aktiv taxalluslari `SetAssetDefinitionAlias` bilan belgilanadi; taxallusning nom qismi aktiv ta’rifining `name` qiymatiga mos kelishi shart. Shartnoma taxalluslari `SetContractAlias` bilan belgilanadi; taxallusning ma’lumotlar makoni shartnoma manzilida kodlangan ma’lumotlar makoniga mos kelishi shart. Ikkala bog‘lanishda ham `lease_expiry_ms` bo‘lishi mumkin; muddat tugagach, ular 369 soatlik imtiyozli davr o‘tishi bilan ishlamay qoladi va global holat indekslaridan olib tashlanadi.

Domenlarda alohida `DomainAlias` obyekti yo‘q. Domen identifikatorining o‘zi `payments.universal` kabi ma’lumotlar makoni bilan aniqlashtirilgan nomdir. SNS `domain` nomlar makonidagi domen nomlari va `dataspace` nomlar makonidagi ma’lumotlar makoni taxalluslari uchun ijara egaligini kuzatadi. Zaxiralangan `universal` ma’lumotlar makoni taxallusi ta’riflangan holda qolishi shart.

## Tegishli hujjatlar {#related-docs}

| Mavzu | Qayerga o‘tish kerak |
| -------------------------------------- | ------------------------------------------- |
| Domenlar | [Domenlar](/uz/blockchain/domains.md) |
| Hisoblar | [Hisoblar](/uz/blockchain/accounts.md) |
| Aktivlar | [Aktivlar](/uz/blockchain/assets.md) |
| NFT | [NFT](/uz/blockchain/nfts.md) |
| Real dunyo aktivlari | [Real dunyo aktivlari](/uz/blockchain/rwas.md) |
| Metama’lumotlar | [Metama’lumotlar](/uz/blockchain/metadata.md) |
| Ro‘yxatdan o‘tkazish va o‘tkazish ko‘rsatmalari | [Ko‘rsatmalar](/uz/blockchain/instructions.md) |
| Bajarish muhiti ruxsatlari | [Ruxsatlar](/uz/blockchain/permissions.md) |
| Nomlash qoidalari | [Nomlash qoidalari](/uz/reference/naming.md) |
