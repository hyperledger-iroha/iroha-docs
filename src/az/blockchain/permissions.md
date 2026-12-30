---
translation_locale: az
translation_source: /blockchain/permissions.md
translation_source_hash: 4060f4595b52a4d95c14f4e0749e6d52d396421a4c56c61a9e6e9b2001aaec75
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---

# İcazələr {#permissions}

Hesablar blokçeyn üzərində müxtəlif əməliyyatlar üçün icazə tokenlərinə ehtiyac duyur, məsələn, aktivləri buraxmaq və ya məhv etmək üçün.

İstifadəçilərə verilən icazələr baxımından ictimai və özəl blokçeyn arasında fərq var. İctimai blokçeyndə, əksər hesablar eyni icazə dəstinə malikdir. Özəl blokçeyndə, əksər hesabların onlara verilmiş səlahiyyət prinsipi xaricində heç nə edə bilməyəcəyi güman edilir, ancaq müvafiq icazə açıq şəkildə verildikdə istisna təşkil olunur.

Bir şeyi etmək icazəsinə sahib olmaq deməkdir ki, hesabın müvafiq icazəsi var `Permission`. İcazələr birbaşa və ya vasitəsilə verilə bilər [`Role`](#permission-groups-roles), icazələr dəsti qruplaşdırır. İcazələr verilir `Grant` təlimat. İcazələr və rollar bitmir; onları ilə silin `Revoke` təlimat.

## İcazə Jetonları {#permission-tokens}

İcazə tokenləri aktiv icraçı tərəfindən müəyyən edilmiş tiplənmiş obyektlərdir. Bəzi tokenlər qlobaldır, məsələn `CanManagePeers`, digərləri isə müəyyən bir blokçeyn dəftəri obyektinə aid olur, məsələn hesab, aktiv, aktiv tərifi, domen, NFT, rol və ya tetikleyici.

Budur müxtəlif icazə tokenləri üçün istifadə olunan parametrlərin bəzi nümunələri:

- Müəyyən bir hesab üçün metadata dəyişdirmək icazəsi verən token aşağıdakı `account` sahəsini daşıyır:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- Müəyyən bir aktiv tərifi üçün aktivlərin köçürülməsinə icazə verən token `asset_definition` sahəsini daşıyır:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- `CanManagePeers` kimi qlobal tokenin heç bir sahəsi yoxdur:

  ```json
  {}
  ```

### Əvvəlcədən Təyin Olunmuş İcazə Tokenləri {#pre-configured-permission-tokens}

Siz əvvəlcədən konfiqurasiya edilmiş icazə tokenlərinin siyahısını [İstinad](/az/reference/permissions) fəsildə tapa bilərsiniz.

## İcazə Qrupları (Rollar) {#permission-groups-roles}

İcazələr dəstinə rol deyilir. İcazə tokenlərinə bənzər şəkildə, rollar `Grant` təlimatından istifadə edərək verilə bilər və `Revoke` təlimatı ilə geri götürülə bilər.

Hesaba rol verilməzdən əvvəl, rol əvvəlcə qeydiyyatdan keçirilməlidir.

Rollar bir neçə hesabın eyni icazə dəstini alması lazım olduğunda faydalıdır. Rol bir dəfə qeydiyyatdan keçirin, rola icazələr verin, sonra isə fərdi hesablar üçün rolu verin və ya ləğv edin.

### Yeni rol qeydiyyatdan keçirin {#register-a-new-role}

Gəlin, verildiyi zaman başqa bir hesabın Mouse-in hesabındakı [metaməlumat](/az/blockchain/metadata.md)-a giriş imkanı verəcək yeni bir rol qeydiyyatdan keçirək:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
let register_role = Register::role(role);
```

### Rolu ver {#grant-a-role}

Rol qeydiyyatdan keçirildikdən sonra, Mouse onu Alice-ə verə bilər:

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```

## İcazə Yoxlayıcıları {#permission-validators}

İcazələr yalnız tələb olunan icazə tokeninə malik olan hesabların qorunan əməliyyatı yerinə yetirməsinə imkan vermək üçün mövcuddur. Defolt icraçı icazələri əməliyyat və təlimat icrası, həmçinin sorğu validasiyası zamanı yoxlayır.

Əsas doğrulayıcı səthi blokçeyn dəftər sahəsinə görə qruplaşdırılır:

- şəbəkə tərəfdaşının idarə edilməsi
- domenlər və hesablar
- aktivlər, NFTs və depozitlər
- tetikləyicilər
- rol və icazələr
- icraçi/vaxt mühiti, sübutlar, körpülər və SORA Nexus modulları

Dəqiq token siyahısı [İcazə Tokenləri istinadı](/az/reference/permissions.md)-da mənbə tərəfindən dəstəklənir.

### proqram icra mühiti Təsdiqləyicilər {#runtime-validators}

İcazə yoxlamaları aktiv icraçı tərəfindən həyata keçirilir. Varsayılan icraçı daxili icazə yoxlayıcıları və token təriflərini təmin edir, və şəbəkə istifadə etdiyi icraçını yeniləməklə siyasəti dəyişə bilər.

İcraçı əməliyyata ya icazə verir, ya da onu `ValidationFail` səbəbi ilə rədd edir. Rədd edilmiş təlimat öz əməliyyatının da rədd edilməsinə səbəb olur, rədd edilmiş sorğu isə xətanı çağırana qaytarır.

Aktivin tərifinin sahibi əməkhaqqı şöbəsinə yalnız bir alıcı üçün aktiv buraxmağa icazə verə bilər. Başqa alıcı üçün sorğunun rədd edildiyini sınaqdan keçirin və rollar vasitəsilə daha geniş səlahiyyətlər verilib-verilmədiyini yoxlayın. Hətta sahibin özü də təsdiq almalıdırsa, icraçının siyasəti aktiv buraxılışının bütün üsullarını əhatə etməlidir.

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## Dəstəklənən Sorğular {#supported-queries}

İcazə tokenləri və rollar sorğulanıla bilər.

Rollar üçün sorğular:

- [`FindRoles`](/az/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/az/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/az/reference/queries.md#accounts-and-permissions)

İcazə tokenləri üçün sorğular:

- [`FindPermissionsByAccountId`](/az/reference/queries.md#accounts-and-permissions)
