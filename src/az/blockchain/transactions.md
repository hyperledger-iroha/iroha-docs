---
translation_locale: az
translation_source: /blockchain/transactions.md
translation_source_hash: 0d69da8272b9edf46dac7f98045effdf064abdeef65300deb5b85fa99e0fa5f1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Tranzaksiyalar {#transactions}

**Tranzaksiya** blokçeyndə iş icra etmək üçün imzalanmış sorğudur. İcra olunan məzmun bu formalardan birini alır:

| `Executable` variantı | Tərkibi |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | [Təlimatların](./instructions.md) ardıcıl siyahısı |
| `ContractCall` | Yerləşdirilmiş müqavilənin bir giriş nöqtəsinə çağırış |
| `Batch` | Təlimatların və müqavilə çağırışlarının ardıcıl qarışığı |
| `Ivm` | Bir dəfə icra olunan və yerləşdirilməyən IVM baytkodu |
| `IvmProved` | İcrasının sübutu olan IVM baytkodu. Şəbəkə onu qəbul etmir: növbə hər belə tranzaksiyanı rədd edir |

Müqavilələrin cari icra modeli üçün [Smart müqavilələr](./smart-contracts.md) səhifəsinə baxın.

Tranzaksiya atomikdir. Onun bütün təlimatları və müqavilə çağırışları ya birlikdə, sıra ilə qüvvəyə minir, ya da heç biri.

Tranzaksiyalar vəziyyəti dəyişən və ya icra olunan iş görür. Yalnız oxumaqla yoxlama imzalanmış sorğulardan və ya açıq oxuma son nöqtələrindən istifadə edir və tranzaksiya yaratmır.

Təsdiqlənmiş bloka qəbul edilmiş tranzaksiya icra nəticəsi ilə, o cümlədən icranın rəddi ilə birlikdə saxlanılır. Bloka qəbuldan əvvəl rədd edilmiş sorğular, məsələn, etibarsız zərf və ya növbənin rədd etdiyi tranzaksiya blokda saxlanılmır.

## Tranzaksiyanın tərkibi {#what-a-transaction-contains}

Göndərən bu sahələrin hamısını imzalayır, ona görə də yolda heç kim onları dəyişə bilməz:

| Sahə | Mənası |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | Genezis blokundan törədilmiş `NetworkId`. Bir şəbəkə üçün imzalanmış tranzaksiya, zəncir ID-ləri eyni olsa belə, bütün digər şəbəkələrdə etibarsızdır |
| `authority` | Tranzaksiyanı göndərən və icazələri tətbiq olunan hesab |
| `creation_time_ms` | Müştərinin tranzaksiyanı yaratdığı vaxt |
| `time_to_live_ms` | Tranzaksiyanın nə qədər gözləyə biləcəyi. Bundan sonra vaxtı bitir. Məcburidir və standart olaraq ən çoxu bir gündür |
| `nonce` | Digər cəhətdən eyni olan iki tranzaksiyanı fərqləndirən istəyə bağlı ədəd |
| `instructions` | İcra olunan məzmun |
| `fee_payment` | Komissiyaları kimin ödədiyi və ən çoxu nə qədər ödəməyə razı olduğu |
| `metadata` | İstəyə bağlı [metaməlumat](./metadata.md) |
| `attachments` | Təlimatların istifadə etdiyi, istəyə bağlı sübutlar |

`fee_payment` ya səlahiyyətli hesabı, ya da reyestrdəki sponsor proqramını göstərir. O, hər komissiya növü üçün maksimum məbləğ təyin edə bilər və tranzaksiya müqaviləni və ya IVM baytkodunu icra etdikdə məcburi olan gas limitini daşıyır. İmza bu limiti əhatə edir, ona görə də tranzaksiya heç vaxt göndərənin razılaşdığından baha başa gələ bilməz. `fee_sponsor`, `gas_limit` və `gas_asset_id` metaməlumat açarları rədd edilir.

Bir açarla idarə olunan hesab bir dəfə imzalayır. Çoximzalı siyasəti olan hesab siyasətin tələbini ödəyəcək sayda üzvün imzalarını daşıyır.

Şəbəkə hər tranzaksiyanın ölçüsünü məhdudlaşdırır. Standart dəyərlər idarəetmənin dəyişə biləcəyi zəncirdaxili parametrlərdir:

| Parametr | Standart dəyər |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | 1 gün |

## Tranzaksiya ilə nə baş verir {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. Qovşaq tranzaksiyanı qəbul edir və növbəyə qoyur.
2. Validatorlardan biri onu növbədən götürüb bloka daxil edir.
3. Bütün təlimatlar uğurla icra olunarsa, tranzaksiya uğurlu sayılır.
4. Bir təlimat uğursuz olarsa, tranzaksiya rədd edilir və komissiya (varsa) istisna olmaqla heç nəyi dəyişmir.
5. Tranzaksiya yaşama müddətindən çox gözləyərsə, vaxtı bitir və heç vaxt icra olunmur.

</FlowScene>

| Status | Mənası |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | Qovşaq tranzaksiyanı qəbul edib və o, blok gözləyir |
| `Expired` | Yaşama müddətindən çox gözləyib və icra olunmayacaq |
| `Approved` | Blokda uğurla icra olunub |
| `Rejected` | Blokda icra olunub və uğursuz olub. Komissiya (varsa) istisna olmaqla heç nəyi dəyişməyib, səbəbi isə saxlanılıb |

Tranzaksiya onun bloku təsdiqləndikdə yekun olur, sorğular isə onun təsirini blok tətbiq edildikdə görür. Rust müştərisinin `submit_transaction_and_wait` metodu və `iroha tx status --wait` həmin anı gözləyir. Qəbul edilmiş HTTP sorğusu yalnız bir qovşağın tranzaksiyanı növbəyə qoyduğunu bildirir.

Aktivlərin məxfiliyi qoruyan hərəkəti üçün [Anonim tranzaksiyalar](./anonymous-transactions.md) səhifəsinə baxın. Anonim tranzaksiyalar hesabdan hesaba açıq balans dəyişiklikləri əvəzinə qorunan aktiv qeydlərindən, kommitmentlərdən, nullifikatorlardan və sıfır bilik sübutlarından istifadə edir.

Seçilmiş açıq icra nəticələri üzrə sübut dəlilləri üçün [FastPQ](./fastpq.md) səhifəsinə baxın. FastPQ tranzaksiyanın adi icrasından sonra icranın gizli sübut girişlərini qəbul edir və dəstəklənən vəziyyət keçidləri üçün deterministik sübut topluları qurur.

### Merkle ağacı (heş ağacı) {#merkle-tree-hash-tree}

Heşlər ağacı. O, bütün çoxluğu göndərmədən bir elementin böyük çoxluğa aid olduğunu sübut edir. Blokun başlığında onun tranzaksiyalarının Merkle kökü var, ona görə müştəri tranzaksiyanın blokda olduğunu yoxlaya bilir. Ətraflı məlumat üçün [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) məqaləsinə baxın.

Ağacın üç yarpağı varsa, sonuncu heş dəyişmədən yuxarı səviyyəyə keçir. Yoxlayıcıya eyni valideyn düyünü paylaşan qonşu düyünün heşi lazımdır. O, həm kökün, həm də yarpaqların sayının həqiqiliyini təsdiqləməlidir. Aralıq heşləri keşdə saxlamaq sonrakı sübutlar üçün tələb olunan hesablamaları azaldır. İcra nəticəsini ayrıca yoxlayın.

Yaddaşda `MerkleTree` mövcud olmayan düyünləri `None` ilə işarələyir. Hətta boş xana da yaddaşda yer tutur. Ağac mövcud olmayan düyünün yerinə heç vaxt sıfırlardan ibarət heş qoymur. Hər iki alt düyün yoxdursa, valideyn düyünün heşi hesablanmır.

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## Taira-da sınayın {#try-it-on-taira}

İmzalayan hesab olmadan Taira-nın son açıq bloklarını və tranzaksiya statuslarını yoxlamaq üçün eksplorer marşrutlarından istifadə edin:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{next_cursor, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

Eksplorer heşi `hash:<HEX>#<CHECKSUM>` kimi yazır. Təfərrüat marşrutu yalnız onaltılıq hissəni qəbul edir; CLI və SDK də məhz onu çap edir:

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Bu hələ də yalnız oxumadır. Tranzaksiya göndərmək üçün Taira şəbəkəsi üzrə imzalanmış Norito zərfi, komissiya ödənişi və faucet xidmətinin balansını doldurduğu Taira hesabı lazımdır.

1. [Taira müştəri konfiqurasiyasının yaradılması](/az/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)
2. [Taira hesab ID-sini gizli məlumatı çap etmədən törədin](/az/cookbook/connect-to-taira.md#_3-derive-the-taira-account-id-without-printing-a-secret)
3. [Test XOR-u üçün müraciət edin](/az/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

Sonra kiçik bir tranzaksiya göndərin. `--fee-payer authority` komissiyanı imzalayan hesabın ödədiyini bildirir. CLI qovşaqdan komissiya təxminini istəyir, tranzaksiyanı imzalayır və tətbiq edilənə qədər gözləyir:

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

Tam nümunə üçün [Tranzaksiyaların göndərilməsi və yoxlanması](/az/cookbook/submit-and-verify-transactions.md) səhifəsinə baxın.

## Oflayn tranzaksiyalar {#offline-transactions}

Iroha-da iki oflayn tranzaksiya iş axını var:

- **Oflayn imzalama** imzalayan cihaz şəbəkədən ayrı olarkən adi imzalanmış tranzaksiya yaradır. Onlayn müştəri imzalanmış zərfi Torii-yə göndərənə qədər tranzaksiya emal olunmur, ona görə də ona yenə də düzgün şəbəkə ID-si, səlahiyyətli hesab, icazələr, komissiyalar və yaşama müddəti lazımdır.
- **Kagemusha oflayn nağd vəsaiti** pulu pulqabıya o, onlayn olarkən yükləyir, iki pulqabının hər ikisi oflayn olarkən bir-birinə ödəməsinə imkan verir və pulu sonradan reyestrə qaytarır. Pulqabı yenidən onlayn olana qədər reyestr oflayn ödənişi görə bilmir. Bu iş axını reallaşdırılıb, lakin real pul üçün yararlılığı hələ təsdiqlənməyib. Bax: [Oflayn ödəniş](/az/blockchain/payments.md#pay-offline).

## Tranzaksiyanın yaradılması {#create-a-transaction}

`Grant` təlimatı ilə yeni tranzaksiya yaratmağın nümunəsi aşağıdadır. Bu tranzaksiyada Mouse göstərilən rolu (`role_id`) Alice-ə verir. [Tam nümunəyə](./permissions.md#register-a-new-role) baxın.

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` müştəri konfiqurasiyasından gəlir. Tətbiqdə [Rust dərsliyindəki](/az/guide/tutorials/rust.md) müştəridən istifadə edin; o, komissiyanı da təxmin edir və tranzaksiyanı göndərir.
