---
translation_locale: mn
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Зөвшөөрөл ба үүрэг {#permissions-and-roles}

## Үр дүн {#outcome}

Хоёр дахь дансанд зөвхөн таны дансны метадатаг шинэчлэх эрх өгч, өөр юу ч бүү зөвшөөр. Хүрээ нь хязгаартай нэг зөвшөөрлийг шууд олгож, итгэмжлэгдсэн бичилтийг нотолж, дараа нь хүчингүй болгоно. Дараа нь мөн тэр зөвшөөрлийг дахин ашиглаж болох үүрэгт оруулна.

## Урьдчилсан шаардлага {#prerequisites}

- [Iroha-г эхлүүлэх](/mn/get-started/launch-iroha.md) хуудсаар үүсгэсэн, `./localnet/client.toml`-той дотоод сүлжээ, мөн `iroha` ба `kagami` программууд.
- `jq`.
- Үүргийн алхмуудад `CanManageRoles` эзэмшдэг гарын үсэг зурагч. Энэ зөвшөөрлийг генезис олгодог; үүсгэсэн дотоод сүлжээнд энэ олголт ордоггүй. [Генезисийн тохиргоо](/mn/guide/configure/genesis.md)-г үзнэ үү.

Хуваалцах данс нь сүлжээний клиентийн данс юм. Итгэмжлэгдсэн дансыг үүсгэж, хураамжид нь бага зэрэг XOR илгээнэ үү. Шилжүүлэг мөн дансыг бүртгэнэ:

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

## Алхмууд {#steps}

### 1. Нэг дансаар хязгаарласан зөвшөөрөл олгох {#_1-grant-a-permission-scoped-to-one-account}

Зөвшөөрлийн токен нь төрөлжүүлсэн JSON объект юм. Дансыг `payload` дотор I105 ID хэлбэрээр байлгана уу; энэ хатуу талбарт алиас хүчингүй.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Данс өөрийн метадатаг удирддаг тул энэ зөвшөөрлийг ямар ч администраторгүйгээр өөр дансанд олгож болно.

### 2. Олгосон зөвшөөрлийг ашиглах {#_2-exercise-the-delegated-permission}

Бичилтэд эрх шилжүүлэн авсан талын гарын үсэг зурагч болон хураамжийн үлдэгдлийг ашиглана уу. JSON утгуудыг стандарт оролтоос уншина.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Зөвшөөрлийг үүрэгт оруулах {#_3-put-the-permission-in-a-role}

Үүрэг бол нэртэй зөвшөөрлүүдийн багц юм. Хэд хэдэн дансанд ижил хандалт хэрэгтэй үед ашиглана уу. Гарын үсэг зурагчид `CanManageRoles` хэрэгтэй. `ledger role register` хоосон үүрэг үүсгэж, гарын үсэг зурагчид олгоно; дараагийн командууд зөвшөөрлийг нэмж, үүргийг итгэмжлэгдсэн дансанд олгоно:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rust клиентүүдэд ижил загвар боломжтой. Энд `client` нь `registrar_account`-аар гарын үсэг зурдаг `iroha::blocking::Client` юм. CLI-ийн дараалалтай адил тэр данс үүргийн анхны эзэмшигч болно. Дансны гурван хувьсагч бүгд аль хэдийн задалсан `AccountId` утга юм:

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

### 4. Хандалтыг хүчингүй болгох {#_4-revoke-the-access}

Зөвшөөрөл ба үүргийн хугацаа дуусдаггүй. Хандалт хэрэггүй болсон үед хүчингүй болгоно уу:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Үүрэг үүсгээгүй бол хоёр дахь командыг алгасна уу.

## Шалгах {#verify}

2-р алхмын дараа зөвшөөрөл болон итгэмжлэгдсэн дансны бичсэн яг тэр утгыг уншина уу:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

Зөвшөөрлийн жагсаалтад `TARGET_ACCOUNT`-аар хязгаарласан `CanModifyAccountMetadata` байх ёстой бөгөөд метадатагийн уншилт `"delegated"` буцаах ёстой.

3-р алхмын дараа олголтын хоёр талыг уншина уу:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

4-р алхмын дараа 2-р алхмын бичилтийг давтана уу. Сүлжээ үүнээс татгалзах ёстой.

## Асуудал шийдвэрлэх {#troubleshooting}

- `Can't register role` нь гарын үсэг зурагчид `CanManageRoles` байхгүйг илтгэнэ. Хязгаартай зөвшөөрлийг илүү өргөнөөр бүү соль; сүлжээний оператороос олгохыг хүснэ үү.
- Зөвшөөрөл олгож байхад тэр зөвшөөрлийг нэрлэсэн алдаа гарвал гарын үсэг зурагч агуулга дахь объектыг удирддаггүй гэсэн үг. Зөвхөн зорилтот данс, эсвэл зөвшөөрлийг аль хэдийн эзэмшдэг данс түүнийг цааш дамжуулж чадна.
- Агуулга задлах алдаа нь ихэвчлэн `account`-ыг `payload`-ын дотор биш хажууд нь тавьсан, I105 ID-ийн оронд алиас өгсөн, эсвэл JSON утгыг хоёр удаа хашилтад авсан гэсэн үг.
- Хураамжаас болсон татгалзал тухайн алхмыг илгээж буй гарын үсэг зурагчид хамаарна. Удирдагч данс болон итгэмжлэгдсэн дансыг тус тусад нь санхүүжүүлнэ үү.
- Өөр дансны үүрэг, зөвшөөрлийг уншихад тэр дансны `CanReadAccountData` эсвэл `CanReadAllLedgerData` хэрэгтэй.
- Цэвэрлэхийн тулд эхлээд `account role revoke`, дараа нь `ledger role permission revoke`, эцэст нь `ledger role unregister`-г ажиллуул; тус бүр нь тусдаа бичих үйлдэл бөгөөд `--fee-payer authority`-г агуулсан байх ёстой.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь үүргийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Бэхэлсэн коммит дахь зөвшөөрлийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Бэхэлсэн коммит дахь суурилагдсан зөвшөөрлийн өгөгдлийн загвар](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Зөвшөөрөл ба үүрэг](/mn/blockchain/permissions.md)
- [Зөвшөөрлийн токены лавлагаа](/mn/reference/permissions.md)
- [Метадата](./metadata.md)
