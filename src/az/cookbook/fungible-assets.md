---
translation_locale: az
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Əvəzolunan aktivlər {#fungible-assets}

## Nəticə {#outcome}

Öz tokeninizi yaradın. Canlı Taira aktiv təriflərinə baxın, sonra yaradılmış lokal şəbəkədə aktivi qeydiyyatdan keçirin, emissiya edin, köçürün və məhv edin, balansları yoxlayın. Nümunə prefikssiz kanonik Base58 aktiv tərifi ID-lərindən, domenlə tamamlanmış ləqəblərdən, domensiz I105 hesab ID-lərindən və açıq şəkildə göstərilən komissiya ödənişindən istifadə edir.

## İlkin şərtlər {#prerequisites}

- `curl`, `jq`, Node.js 24 və cari `iroha`, `kagami` və `musubi` icra faylları.
- Taira-ya yalnız oxumaq üçün giriş.
- Yazma addımları üçün [Iroha-nın işə salınması](/az/get-started/launch-iroha.md) səhifəsindəki yaradılmış lokal şəbəkə, `./localnet/client.toml` faylı və `http://127.0.0.1:8080` ünvanındakı Torii.

## Addımlar {#steps}

### 1. İmzalayan hesab olmadan Taira-dakı tərifləri yoxlayın {#_1-inspect-taira-definitions-without-a-signer}

Aktiv tərifləri qeyri-şəffaf Base58 ID, göstərilən ad, buraxılış siyasəti, ədədi miqyas, istəyə bağlı alias, sahib, istəyə bağlı sahib domen və ya məlumat məkanı, balans siyasəti və ümumi miqdar daşıyır. Konkret balans həmçinin onu saxlayan hesabı və istəyə bağlı məlumat məkanı əhatəsini ehtiva edir.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript variantını `node taira-assets.mjs` ilə işə salın. Açıq aktiv ID-ləri sadə Base58 dəyərləridir; `cookbook_credit#docs.universal` kimi oxunaqlı dəyər isə həmin ID-lərdən birinə yönələn ləqəbdir.

### 2. Lokal səlahiyyətli hesabı və təyinat hesabını hazırlayın {#_2-prepare-the-local-authority-and-destination}

Hər aktiv tərifi onu yaradanın sahib olduğu domenə aiddir. Lokal müştəri hesabı üçün domen əldə edin:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Müştərinin hesab ID-sini onun açıq açarından törədin, sonra aktivi qəbul edən ikinci hesabı yaradın. Heç bir şəxsi açar ekrana çıxarılmır.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Bu şəbəkədə artıq başqa nümunəni icra etmisinizsə, `musubi`, `kagami` və `account register` əmrlərini ötürün və yalnız dəyişənləri təyin edin.

### 3. Ədədi aktiv tərifini qeydiyyatdan keçirin {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` kimi ləqəb insanlara Base58 ID əvəzinə oxunaqlı addan istifadə etmək imkanı verir. Domenin sahibi həmin domendəki aktiv ləqəblərini idarə etmək icazəsini özünə verə bilər:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI `payload` dəyərini yalnız boşluqsuz [kanonik JSON](/az/blockchain/metadata.md#json-input-for-the-cli) kimi qəbul edir.

Tərifi qeydiyyatdan keçirin. `2` miqyası iki kəsr rəqəminə icazə verir; `--mint-once` yazılmadıqda standart `Infinitely` siyasəti qalır.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

Bu ID özəl şəbəkə üçün nümunədir. Taira-dakı tərif üçün ayrıca ID və hesabınızın orada icarəyə götürdüyü domen lazımdır. Rust-da `AssetDefinitionId::derive_from_components(domain, name)` domeninizdən və aktivin adından düzgün ID törədir.

### 4. Emissiya edin, köçürün və məhv edin {#_4-mint-transfer-and-burn}

Bütün yazma əmrləri komissiyanı ödəyən kimi səlahiyyətli hesabı açıq şəkildə seçir. CLI imzalamadan əvvəl dəqiq tranzaksiyanın komissiyasını təxmin edir və standart olaraq nəticəni gözləyir.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

Məhvetmədən sonra mənbə balansı `64.50`, təyinat balansı `25.50`, ümumi miqdar isə `90.00` olmalıdır.

::: warning İcazə sərhədi

Taira-da hər yazma əməliyyatı üçün `--fee-payer authority` istifadə edin; CLI imzalamadan əvvəl dəqiq haqqı Taira-nın ödəniş aktivində hesablayıb göstərir. Qeydiyyat tərifin `--domain` domeninə sahib olmağı tələb edir, alias üçün isə əlavə olaraq `CanManageAssetDefinitionAlias` lazımdır. Buraxılış tərifə sahib olmağı və ya `CanMintAssetWithDefinition` ya da `CanMintAssetToAccount` icazəsinə malik olmağı tələb edir; köçürmə və məhv etmə mənbə balansı üzərində səlahiyyət tələb edir. Testnet maliyyələşdirmə xidmətinin maliyyələşdirdiyi hesab avtomatik olaraq emitent deyil.

:::

## Yoxlama {#verify}

Əvvəlcə hər iki konkret balansı, sonra tərifi oxuyun. Uğurun meyarı əməliyyatdan sonrakı vəziyyətə dair bu sorğulardır; göndərmə qəbzi təkbaşına meyar deyil. Sonuncu əmr bütün sahibləri sadalayır:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Tətbiqdəki yoxlamalar ədədi dəyərləri ikili üzən nöqtəli dəyərlər kimi deyil, sabit nöqtəli onluq ədədlər kimi müqayisə etməli, həm də hesabla yanaşı tərifin ID-sini yoxlamalıdır.

## Problemlərin həlli {#troubleshooting}

- Tərkibində `#` olan ID kanonik aktiv tərifi ID-si deyil, ləqəb və ya konkret balansın mətn formasıdır. `--definition` ilə yalnız Base58 dəyərini istifadə edin və ya bağlanmış ləqəbi `--definition-alias` ilə ötürün.
- `Scale` xətaları miqdarda tərifin icazə verdiyindən çox kəsr rəqəmi olduğunu bildirir.
- `Mintability` rəddi `Once`, `Not` və ya `Limited(n)` siyasətinin emissiya imkanını tükətdiyini və ya emissiyaya icazə vermədiyini bildirir. Tarixçəni yenidən yazmayın; tərif sorğusunun qaytardığı siyasətdən istifadə edin.
- Standart olaraq qeydiyyatdan keçməmiş hesab ID-sinə köçürmə həmin hesabı yaradır. Şəbəkə bunu söndürə bilər, ona görə də 2-ci addım əvvəlcə təyinat hesabını qeydiyyatdan keçirir.
- `Can't register asset definition` imzalayanın `--domain` seçimindəki domenin sahibi olmadığını bildirir. `CanManageAssetDefinitionAlias` haqqında xəta ləqəb icazəsinin verilmədiyini göstərir.
- Komissiya ilə bağlı rədd təlimat icra olunmazdan əvvəl baş verir. Ödəyəni seçin və onun XOR balansını yoxlayın.
- Sabit lokal tərif əvvəlki icradan artıq mövcuddursa, yeni lokal şəbəkə yaradıb işə salın və ya mövcud vəziyyətlə davam edin. Base58 ID-sini heç vaxt düzgün qurulmamış təsadüfi sətirlə əvəz etməyin.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə aktivlərin həyat dövrü üzrə inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Bərkidilmiş kommitdə aktivlərin Rust-da qurulması nümunələri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Aktivlər](/az/blockchain/assets.md)
- [Təlimatlar](/az/blockchain/instructions.md)
- [İcazə tokenləri](/az/reference/permissions.md)
- [JavaScript və TypeScript](/az/guide/tutorials/javascript.md)
