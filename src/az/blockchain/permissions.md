---
translation_locale: az
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# İcazələr {#permissions}

Hesabların blokçeyndə müxtəlif əməliyyatlar, məsələn, aktivləri emissiya və ya məhv etmək üçün icazə tokenlərinə ehtiyacı var.

İctimai və özəl blokçeyndə istifadəçilərə verilən icazələr fərqlidir. İctimai blokçeyndə hesabların çoxunun icazələr dəsti eynidir. Özəl blokçeyndə isə müvafiq icazə açıq şəkildə verilmədikcə hesabların çoxunun onlara verilmiş səlahiyyətdən kənarda heç nə edə bilmədiyi fərz olunur.

Nəyisə etmək icazəsinin olması hesabda uyğun `Permission` olması deməkdir. İcazələr birbaşa və ya icazələr dəstini qruplaşdıran [`Role`](#permission-groups-roles) vasitəsilə verilə bilər. İcazələr `Grant` təlimatı ilə verilir. İcazələrin və rolların vaxtı bitmir; onları `Revoke` təlimatı ilə geri alın.

## İcazə tokenləri {#permission-tokens}

İcazə tokenləri aktiv icraçının təyin etdiyi tipləşdirilmiş obyektlərdir. `CanManagePeers` kimi bəzi tokenlər qlobaldır, digərləri isə hesab, aktiv, aktiv tərifi, domen, NFT, rol və ya trigger kimi konkret reyestr obyekti ilə məhdudlaşır.

Tokenin `name` və `payload` sahələri var. Məzmun parametrləri daşıyır. Müxtəlif icazə tokenlərində istifadə olunan məzmunlara bir neçə nümunə:

- Konkret hesabın metaməlumatını dəyişməyə icazə verən token `account` sahəsini daşıyır:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- Konkret aktiv tərifi üzrə aktivləri köçürməyə icazə verən token `asset_definition` sahəsini daşıyır:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- `CanManagePeers` kimi qlobal tokenin sahələri yoxdur, ona görə də onun məzmunu `null` olur:

  ```json
  null
  ```

Hər token yalnız adını çəkdiyi dəqiq obyektə aiddir. Bir aktiv tərifi üçün token başqa tərifi əhatə etmir.

### Əvvəlcədən konfiqurasiya edilmiş icazə tokenləri {#pre-configured-permission-tokens}

Əvvəlcədən konfiqurasiya edilmiş icazə tokenlərinin siyahısını [İstinad](/az/reference/permissions) bölməsində tapa bilərsiniz.

### İcazəni kim verə bilər {#who-can-grant-a-permission}

İcazəni iki halda verə bilərsiniz:

- Tokendə göstərilən obyekt sizindir. Məsələn, aktiv tərifinin sahibi başqa hesaba həmin aktivi emissiya etməyə, hesabın sahibi isə başqa hesaba öz metaməlumatını dəyişməyə icazə verə bilər.
- Eyni token artıq sizdə var. Tokenlərin çoxunu bu yolla başqasına vermək olar.

Bəzi tokenlər daha ciddi qaydalara tabedir. Məsələn, hesablaşmaya razılığı yalnız balansın sahibi verə bilər. `CanManagePeers`, `CanManageRoles` və `CanUpgradeExecutor` kimi ən güclü tokenlər yalnız genezis blokunda verilə bilər. [İstinad səhifəsi](/az/reference/permissions.md#who-can-grant-a-token) bu istisnaları sadalayır.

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

## İcazə qrupları (rollar) {#permission-groups-roles}

İcazələr dəsti **rol** adlanır. İcazə tokenləri kimi, rollar da `Grant` təlimatı ilə verilə və `Revoke` təlimatı ilə geri alına bilər.

Rol hesaba verilməzdən əvvəl qeydiyyatdan keçirilməlidir.

Bir neçə hesab eyni icazələr dəstini almalı olduqda rollar faydalıdır. Rolu bir dəfə qeydiyyatdan keçirin, ona icazələr verin, sonra rolu ayrı-ayrı hesablara verin və ya onlardan geri alın.

Rollara bu qaydalar aiddir:

| Əməliyyat | İmzalayana nə lazımdır |
| --- | --- |
| Rolu qeydiyyatdan keçirmək | `CanManageRoles` və roldakı hər icazəni vermək hüququ |
| Rolu qeydiyyatdan çıxarmaq | `CanManageRoles` |
| Rolu vermək və ya geri almaq | Rolun özü və ondakı hər icazəni vermək hüququ |
| Rola icazə əlavə etmək və ya roldan icazə silmək | Rolun özü və həmin icazəni vermək hüququ |

### Yeni rolun qeydiyyatı {#register-a-new-role}

Gəlin verildikdə başqa hesaba Mouse hesabındakı [metaməlumata](/az/blockchain/metadata.md) giriş imkanı yaradan yeni rolu qeydiyyatdan keçirək. Mouse `CanManageRoles` icazəsinə malikdir və təlimatı imzalayır. `Role::new` funksiyasının ikinci arqumenti rolu alacaq ilk hesabdır:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
client.submit(
    Register::role(role),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### Rolun verilməsi {#grant-a-role}

Rol qeydiyyatdan keçdikdən sonra Mouse onu Alice-ə verə bilər:

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

Hər iki nümunədə `client` Mouse hesabı ilə konfiqurasiya edilmiş Rust SDK `Client` obyektidir. Onun necə yaradıldığını [Rust bələdçisi](/az/guide/tutorials/rust.md) göstərir.

## İcazə yoxlayıcıları {#permission-validators}

İcazələr ona görə mövcuddur ki, qorunan əməliyyatı yalnız tələb olunan icazə tokeni olan hesablar yerinə yetirə bilsin. Standart icraçı təlimatı və ya sorğunu icra etməzdən əvvəl icazələri yoxlayır.

Standart tokenlər reyestrin sahələri üzrə qruplaşdırılıb:

- qovşaqların idarə edilməsi
- domenlər və hesablar
- aktivlər, NFT və eskroular
- triggerlər
- rollar və icazələr
- icraçi/vaxt mühiti, sübutlar, körpülər və SORA Nexus modulları

Tokenlərin mənbə koduna əsaslanan dəqiq siyahısı [İcazə tokenləri](/az/reference/permissions.md) istinad səhifəsindədir.

### İcra mühitinin yoxlayıcıları {#runtime-validators}

İcazə yoxlamalarını aktiv icraçı tətbiq edir. Standart icraçı daxili icazə yoxlayıcılarını və token təriflərini təqdim edir; şəbəkə istifadə etdiyi icraçını yeniləməklə siyasəti dəyişə bilər.

İcraçı əməliyyata ya icazə verir, ya da səbəbini göstərməklə onu rədd edir. Tranzaksiyadakı bir təlimat rədd edilərsə, bütün tranzaksiya rədd olunur və onun heç bir dəyişikliyi tətbiq edilmir.

Standart icraçı yalnız tanıdığı təlimatları qəbul edir. [Təlimatlar üzrə istinad səhifəsi](/az/reference/instructions.md#availability) hansı təlimatlara başqa icraçı lazım olduğunu göstərir.

[İcraçı və icazə siyasəti](/az/blockchain/executor.md) səhifəsi icazə verməyin nə vaxt kifayət etdiyini, yeni icraçının nə vaxt lazım olduğunu və dəyişikliyi necə nəzərdən keçirməyi izah edir.

## Dəstəklənən sorğular {#supported-queries}

İcazə tokenlərini və rolları sorğulamaq olar.

Rollar üçün sorğular:

- [`FindRoles`](/az/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/az/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/az/reference/queries.md#accounts-and-permissions)

İcazə tokenləri üçün sorğular:

- [`FindPermissionsByAccountId`](/az/reference/queries.md#accounts-and-permissions)
