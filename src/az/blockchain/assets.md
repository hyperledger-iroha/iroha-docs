---
translation_locale: az
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Aktivlər {#assets}

Iroha aktivi hesabın saxladığı ədədi balansdır. Hər konkret balans bir `AssetDefinition` obyektinə istinad edir; tərif isə həmin aktivin necə adlandırıla, emissiya edilə, göstərilə və bölünə biləcəyini təsvir edir.

## Aktiv tərifi {#asset-definition}

`AssetDefinition` obyektinin tərkibi belədir:

- `id`: aktiv tərifinin kanonik ünvanı
- `name`: insanın oxuya bildiyi görünən ad
- `description`: istəyə bağlı, insanın oxuya bildiyi təsvir
- `alias`: `<name>#<domain>.<dataspace>` və ya `<name>#<dataspace>` formasında istəyə bağlı ləqəb
- `spec`: balanslar üçün ədədi dəqiqlik və məhdudiyyətlər
- `mintable`: emissiya siyasəti
- `logo`: istəyə bağlı `SoraFS` URI-si
- `metadata`: ixtiyari açar-dəyər metaməlumatı
- `balance_scope_policy`: balansların qlobal, yoxsa məlumat məkanı ilə məhdudlaşdırılmış olması
- `owning_domain`: tərifin aid olduğu domen, əgər varsa
- `owned_by`: tərifi qeydiyyatdan keçirmiş və ya ona sahib olan hesab
- `total_quantity`: buraxılmış ümumi miqdar
- `confidential_policy`: qorunan aktiv əməliyyatları üçün siyasət

Aktiv tərifi ID-ləri kanonik qeyri-şəffaf ünvanlardır. Tərif domendən və addan qurulduqda Iroha UX və sorğular üçün həmin domen/ad proyeksiyasını saxlaya bilər, lakin kanonik mətn forması yaradılmış ünvandır.

## Aktiv balansı {#asset-balance}

`Asset` obyektinin tərkibi belədir:

- `id`: aktiv tərifini, sahib hesabı və istəyə bağlı balans əhatəsini birləşdirən `AssetId`
- `value`: `Quantity` tipli balans, mənfi ola bilməz

Sahib hesabı kanonikdir və domen daşımır. Aktiv tərifi məlumat məkanı ilə tam müəyyənləşdirilmiş domen altında göstərilə bilər, məsələn, `payments.universal`.

Aktivin tərifi əvvəlcə onu qeydiyyatdan keçirmiş hesaba məxsus olur. İlkin blokda tərifi xəzinədarlığa, domeni isə saxlayıcıya verin. Şəbəkə işə düşdükdən sonra aktiv buraxmaq səlahiyyəti xəzinədarlıqda qalır. Domenin ötürülməsi aktiv buraxmaq hüququ vermir və müştəri hesablarındakı qalıqları başqa hesaba köçürmür.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Emissiya imkanı {#mintability}

Aktiv tərifləri bu emissiya rejimlərini dəstəkləyir:

| Rejim | Mənası |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Elastik ümumi həcm. Aktivi təkrar-təkrar emissiya və məhv etmək olar. |
| `Once` | Ümumi həcmi sabit token. Onu bir dəfə emissiya etmək, sonra məhv etmək olar. |
| `Not` | Ümumi həcmi sabit token; onu məhv etmək olar, lakin yenidən emissiya etmək olmaz. |
| `Limited(n)` | Siyasət yeni aktiv vahidlərinin məhdud sayda əlavə əməliyyatla buraxılmasına icazə verir. |

Adi elastik aktivlər üçün `Infinitely`, ümumi həcmi sabit və ya məhdud olan aktivlər üçün `Once` və ya `Limited(n)` istifadə edin. Aktivin ümumi həcmi artıq formalaşmayıbsa, `Not` rejimini ilkin siyasət kimi seçməyin.

## Balansın əhatə dairəsi {#balance-scope}

`balance_scope_policy` balansların necə qruplaşdırıldığını idarə edir:

- `Global`: hər hesab və aktiv tərifi üçün bir balans
- `DataspaceRestricted`: balanslar məlumat məkanı kontekstinə görə bölünür

Eyni aktiv tərifi bir neçə SORA Nexus məlumat məkanında istifadə olunduğu, lakin balanslar ayrı saxlanmalı olduğu halda məlumat məkanı ilə məhdudlaşdırılmış balanslar faydalıdır.

## Taira-da sınayın {#try-it-on-taira}

Bu oxuma çağırışları ictimai Taira test şəbəkəsindəki həqiqi aktiv təriflərini göstərir:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Taira-nın cari XOR komissiya aktivinin tərifini tapın:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Metaməlumat daşıyan tərifləri axtarın:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Hər üç nümunə oxuma əməliyyatıdır. Taira üzərində aktiv yaratmaq, yandırmaq və ya köçürmək üçün test vəsaiti paylama xidməti vasitəsilə maliyyələşdirilmiş hesabdan və [Taira və Minamoto ilə SORA Nexus üzərində tətbiq hazırlamaq](/az/get-started/sora-nexus-dataspaces.md) bölməsindəki mühafizə yoxlamaları olan axından istifadə edin.

Taira üzərində haqq tələb edən aktiv nümunəsi üçün əvvəlcə [Taira üzərində testnet XOR əldə etmək](/az/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) bölməsindəki əvvəlcədən hazırlanan vəsait alma axını ilə imzalayan hesabı maliyyələşdirin. Sonra `ledger asset mint`, `ledger asset burn` və `ledger asset transfer` əmrlərinə `--fee-payer authority` ötürün; CLI imzalamadan əvvəl dəqiq haqqı Taira-nın haqq aktivində hesablayıb göstərir:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## Təlimatlar {#instructions}

Aktivləri Iroha xüsusi təlimatları ilə qeydiyyatdan keçirmək, emissiya etmək, məhv etmək və köçürmək olar:

- [`Register` və `Unregister`](/az/blockchain/instructions.md#un-register)
- [`Mint` və `Burn`](/az/blockchain/instructions.md#mint-burn)
- [`Transfer`](/az/blockchain/instructions.md#transfer)
- [`SetKeyValue` və `RemoveKeyValue`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Standart olaraq bu qaydalar tətbiq edilir:

| Əməliyyat | Kim edə bilər | Başqa hesablar üçün tokenlər |
| --- | --- | --- |
| Tərifi domendə qeydiyyatdan keçirmək | Domenin sahibi | Yoxdur |
| Emissiya | Tərifin sahibi | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Məhvetmə | Balansın sahibi və ya tərifin sahibi | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Balansın köçürülməsi | Balansın sahibi | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

Tərifin sahibi hesabları da məhdudlaşdıra bilər: köçürmələri bloklaya, müəyyən dövr üçün çıxan məbləğə və ya balansa yuxarı hədd qoya bilər. Bax: [Aktiv köçürmələrinə nəzarət](/az/blockchain/financial-instruments.md#asset-transfer-controls).

Həmçinin bax:

- [CLI bələdçisi](/az/get-started/operate-iroha-via-cli.md)
- [Rust dərsliyi](/az/guide/tutorials/rust.md)
- [Python dərsliyi](/az/guide/tutorials/python.md)
- [JavaScript/TypeScript dərsliyi](/az/guide/tutorials/javascript.md)
- [Məlumat modeli](/az/blockchain/data-model.md)
- [NFT](/az/blockchain/nfts.md)
- [Daxili aktiv eskrousu](/az/blockchain/escrow.md)
- [Maliyyə alətləri](/az/blockchain/financial-instruments.md)
