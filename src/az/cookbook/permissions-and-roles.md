---
translation_locale: az
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# İcazələr və rollar {#permissions-and-roles}

## Nəticə {#outcome}

İkinci hesaba yalnız sizin hesabınızın metaməlumatını yeniləməyə imkan verin, başqa heç nəyə yox. Siz məhdud əhatəli bir icazəni birbaşa verəcək, həvalə edilmiş yazmanın işlədiyini sübut edəcək və icazəni geri alacaqsınız. Sonra eyni icazəni təkrar istifadə edilə bilən rola yerləşdirəcəksiniz.

## İlkin şərtlər {#prerequisites}

- [Iroha-nın işə salınması](/az/get-started/launch-iroha.md) səhifəsindəki yaradılmış lokal şəbəkə və onun `./localnet/client.toml` faylı, həmçinin `iroha` və `kagami` icra faylları.
- `jq`.
- Rol addımları üçün `CanManageRoles` icazəsi olan imzalayan hesab. Bu icazəni genezis verir; yaradılmış lokal şəbəkədə belə icazə verilmir. [Genezis konfiqurasiyası](/az/guide/configure/genesis.md) səhifəsinə baxın.

Paylaşdığınız hesab şəbəkənin müştəri hesabıdır. Nümayəndə hesabı yaradın və komissiyalar üçün ona bir qədər XOR göndərin. Köçürmə hesabı həm də qeydiyyatdan keçirir:

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## Addımlar {#steps}

### 1. Bir hesabla məhdudlaşan icazə verin {#_1-grant-a-permission-scoped-to-one-account}

İcazə tokenləri tipləşdirilmiş JSON obyektləridir. Hesabı `payload` daxilində I105 ID-si kimi saxlayın; bu ciddi sahədə ləqəb etibarlı deyil.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Hesab öz metaməlumatını idarə edir, ona görə də bu icazəni heç bir inzibatçı olmadan başqa hesaba verə bilər.

### 2. Həvalə edilmiş icazədən istifadə edin {#_2-exercise-the-delegated-permission}

Yazma üçün səlahiyyət verilmiş hesabın imzalayanından və komissiya balansından istifadə edin. JSON dəyərləri standart girişdən oxunur.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. İcazəni rola əlavə edin {#_3-put-the-permission-in-a-role}

Rol icazələrin adlandırılmış toplusudur. Bir neçə hesaba eyni giriş lazım olduqda ondan istifadə edin. İmzalayan hesabda `CanManageRoles` olmalıdır. `ledger role register` boş rol yaradır və onu imzalayan hesaba təyin edir; növbəti əmrlər icazəni əlavə edir və rolu nümayəndəyə təyin edir:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Eyni model Rust müştəriləri üçün də mövcuddur. Burada `client` dəyişəni `registrar_account` adından imzalayan `iroha::blocking::Client` obyektidir və CLI axınında olduğu kimi həmin hesab rolun ilkin sahibi olur. Üç hesab dəyişəninin hamısı artıq emal edilmiş `AccountId` dəyərləridir:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. Girişi geri alın {#_4-revoke-the-access}

İcazələrin və rolların müddəti bitmir. Giriş daha lazım olmadıqda onları geri alın:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rolu yaratmamısınızsa, ikinci əmri ötürün.

## Yoxlama {#verify}

2-ci addımdan sonra icazəni və nümayəndənin yazdığı dəqiq dəyəri oxuyun:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

İcazələr siyahısında `TARGET_ACCOUNT` ilə məhdudlaşan `CanModifyAccountMetadata` olmalı, metaməlumat oxunuşu isə `"delegated"` qaytarmalıdır.

3-cü addımdan sonra təyinatın hər iki tərəfini oxuyun:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

4-cü addımdan sonra 2-ci addımdakı yazmanı təkrarlayın. Şəbəkə onu rədd etməlidir.

## Problemlərin həlli {#troubleshooting}

- `Can't register role` imzalayan hesabda `CanManageRoles` olmadığını bildirir. Məhdud əhatəli icazəni daha genişi ilə əvəz etməyin; icazəni şəbəkə operatorundan istəyin.
- İcazəni verərkən onun adını göstərən xəta imzalayan hesabın icazənin məzmunundakı obyekti idarə etmədiyini bildirir. İcazəni yalnız hədəf hesab və ya həmin icazəyə artıq malik olan hesab başqasına ötürə bilər.
- Məzmunun təhlili xətası adətən `account` sahəsinin `payload` ilə yanaşı yerləşdirildiyini, I105 ID-si əvəzinə ləqəb verildiyini və ya JSON dəyərinin iki dəfə dırnağa alındığını bildirir.
- Komissiya ilə bağlı rədd həmin addımı göndərən imzalayan hesaba aiddir. İdarə edən hesabı və nümayəndəni ayrı-ayrılıqda maliyyələşdirin.
- Başqa hesabın rollarını və ya icazələrini oxumaq üçün həmin hesab üzrə `CanReadAccountData` və ya `CanReadAllLedgerData` lazımdır.
- Təmizləmək üçün `account role revoke`, sonra `ledger role permission revoke` və nəhayət `ledger role unregister` işə salın; hər biri ayrıca yazma əməliyyatıdır və `--fee-payer authority` ehtiva etməlidir.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə rolların inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Bərkidilmiş kommitdə icazələrin inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Bərkidilmiş kommitdə daxili icazələrin məlumat modeli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [İcazələr və rollar](/az/blockchain/permissions.md)
- [İcazə tokenləri üzrə istinad](/az/reference/permissions.md)
- [Metaməlumat](./metadata.md)
