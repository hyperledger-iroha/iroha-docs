---
translation_locale: az
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Reyestr vəziyyətinin sorğulanması {#query-ledger-state}

## Nəticə {#outcome}

Domenləri, hesabları, aktivləri, NFT və tranzaksiyaları filtrlər, sıralama, sahə seçimi və səhifələmə ilə oxuyun. Siz eyni sorğu dilindən HTTP üzərindən, CLI-də və Rust-da istifadə edəcək, ayrı-ayrı qeydləri isə imzalanmış sorğu ilə oxuyacaqsınız.

## İlkin şərtlər {#prerequisites}

- `curl`, `jq`, Node.js 24 və cari `iroha` CLI.
- Taira-ya yalnız oxumaq üçün giriş.
- CLI və Rust nümunələri üçün Taira və ya yaradılmış [lokal şəbəkənin](/az/get-started/launch-iroha.md) müştəri konfiqurasiyası.
- Rust nümunəsi üçün hədəf şəbəkə ilə eyni Iroha mənbə reviziyasına bərkidilmiş layihə.
- SDK nümunələri üçün həmin reviziyadan `@iroha/iroha-js` və ya `iroha_python`.

## Addımlar {#steps}

### 1. Açıq Taira resursunu səhifə-səhifə oxuyun {#_1-page-through-a-public-taira-resource}

Bütün kolleksiyalar eyni parametrləri qəbul edir:

| Parametr | Nümunə | Mənası |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | SQL `WHERE` ifadəsi kimi yazılan, saxlanılacaq sətirlərin şərti |
| `sort` | `-quantity,id` | sıralama açarları; `-` azalan sıra deməkdir |
| `select` | `id,name` | qaytarılacaq sahələr |
| `limit` | `50` | səhifədəki sətirlərin sayı; standart dəyər 100-dür, qovşaqlar standart olaraq 500-ə qədər icazə verir |
| `cursor` | əvvəlki `next_cursor` | səhifədən sonra davam etmək |
| `include_total` | `true` | uyğun gələn sətirlərin dəqiq sayını da qaytarmaq |

Səhifədə `items` və `next_cursor` olur. `next_cursor` sahəsi `null` olana qədər səhifələri oxuyun. Səhifə qısa və ya hətta boş ola və yenə də kursoru ola bilər.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'select=id,owned_by' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'

async function* domains() {
  let cursor = null
  do {
    const url = new URL('/v1/domains', root)
    url.search = new URLSearchParams({
      sort: 'id',
      select: 'id',
      limit: '50',
      ...(cursor ? { cursor } : {}),
    })

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok)
      throw new Error(`Taira returned HTTP ${response.status}`)

    const page = await response.json()
    yield* page.items
    cursor = page.next_cursor
  } while (cursor)
}

for await (const domain of domains()) console.log(domain.id)
```

:::

Ümumi say tam skan tələb edir, ona görə də onu yalnız göstərəcəyiniz halda istəyin.

Uzun filtrlər `POST` gövdəsinə daha yaxşı uyğun gəlir. `POST` həm də sətirləri qruplaşdıra və hər qrup üzrə yekunları hesablaya bilər. Bu nümunə hər sahibin domenlərini sayır:

```bash
curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "aggregate": {
      "group_by": ["owned_by"],
      "metrics": [{"alias": "domains", "fn": "count"}]
    },
    "sort": ["-domains"],
    "limit": 5
  }' \
  https://taira.sora.org/v1/domains/query | jq '.items'
```

Funksiyalar bunlardır: `count`, `sum`, `min`, `max`, `avg` və `distinct_count`. Aqreqat ən çox 8 `group_by` sahəsi və 16 metrik qəbul edir. Aqreqatlar və `include_total` bütün uyğunluq çoxluğunu skan edir, buna görə onları yalnız ehtiyac olduqda sorğulayın. `total` və `count` dəqiqdir; `avg` altı onluq rəqəmə və ya cəmin miqyasına, hansı böyükdürsə, qədər sıfıra doğru yuvarlaqlaşdırılır.

`POST …/query` eyni idarəetmə parametrlərini JSON obyekti kimi qəbul edir. Onun `filter` sahəsi proqramların qurduğu JSON formasından da istifadə edə bilər: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` və ya `is_null`) və `args` olan düyünlər. JSON formasında onluq ədədlər `"10.5"` kimi dəqiq sətir dəyərləridir.

### 2. CLI ilə filtrləyin və toplu şəkildə oxuyun {#_2-filter-and-batch-with-the-cli}

CLI-nin `list` əmrləri eyni parametrləri seçim kimi qəbul edir:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Müqayisə operatorları bunlardır: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` və `not in [...]`; `exists(field)`, `field is null` və `field is not null` sahənin mövcudluğunu yoxlayır. Onları `and`, `or`, `not` və mötərizələrlə birləşdirin. `metadata.<key>` bir metadata qeydinə müraciət edir; identifikator olmayan yol seqmentini, məsələn, `display-name`-i tərs apostroflar içinə alın. Onluq ədədlər dəqiqdir, buna görə `10.5` və `"10.5"` eyni literaldır. `!=` və `not in` həmçinin həmin sahəsi olmayan sətirlərə də uyğun gəlir.

`--all` bütün kursorları izləyir. `-o jsonl` ilə o, səhifələr gəldikcə hər sətirdə bir qeyd çıxarır:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Metaməlumat üzrə filtrləyin və sahələri seçin {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` bir metaməlumat yazısını göstərir. Ona görə filtrləyin, sıralayın və ya onu qaytarın. Sadə identifikator olmayan açarı tərs dırnaqlara alın:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

Kolleksiya sıralama açarları elan edilmiş sahələri və `metadata.<key>` formasını qəbul edir; azalan sıra üçün açarın əvvəlinə `-` əlavə edin. Açarı olmayan sətirlər artan sırada birinci düzülür, bərabər dəyərlər isə sətir identikliyinə görə sıralanır, buna görə bütün kolleksiyada ardıcıl doldurulmuş açardan istifadə edin.

### 4. Rust-da səhifələyin {#_4-page-from-rust}

Rust müştərisi eyni sorğunu tipləşdirilmiş hissələrdən qurur. `list_page` bir səhifə oxuyur, `list` isə lazım olduqda növbəti səhifələri yükləyən iterator qaytarır:

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;

// Asset definitions owned by this account, by id, 25 per page
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;
let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);
let first_page = client.list_page(&Collection::AssetDefinitions, &query)?;
println!(
    "{} definitions on the first page; more pages: {}",
    first_page.items.len(),
    first_page.has_more()
);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

`next_cursor` öz kolleksiyasına, yoluna, filtrinə, sıralamasına və aqreqatına bağlı qeyri-şəffaf açar dəsti mövqeyidir. Onu heç vaxt təhlil etməyin və ya süni yaratmayın, həmçinin onu fərqli filtr və ya sıralama ilə təkrar istifadə etməyin; Torii bunu `invalid_cursor` ilə rədd edir. `limit`, `select` və `include_total` səhifələr arasında dəyişə bilər. Səhifələr arasında əlavə edilən və ya silinən sətirlər heç vaxt sonrakı səhifədə əlaqəsiz sətirlərin təkrarlanmasına və ya buraxılmasına səbəb olmur.

### 5. Bir qeydi imzalanmış sorğu ilə oxuyun {#_5-read-one-record-with-a-signed-query}

`account get` və `ledger asset get` kimi əmrlər bir qeyd üçün imzalanmış sorğu göndərir. `ledger query stdin` dəstəklənən istənilən sorğunu JSON kimi göndərir, məsələn, şəbəkə parametrlərini:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

İmza şəbəkəyə yalnız sizin hesabınızın oxuya biləcəyi məlumatları qaytarmağa imkan verir. Sorğu növləri [sorğular üzrə istinad](/az/reference/queries.md) səhifəsində sadalanır.

### 6. Əməliyyat tarixçəsini səhifə-səhifə gəzin {#_6-page-through-transaction-history}

Əməliyyatlar (`POST /v1/transactions/query`), hesab əməliyyatları (`/v1/accounts/{account_id}/transactions`), hesab hərəkətləri (`/v1/accounts/{account_id}/history`), müqavilə fəaliyyəti (`/v1/contracts/activity`) və müqavilə hadisələri (`/v1/contracts/events`) tarixçə kolleksiyalarıdır. Sətirlər ən yenidən başlayaraq gəlir və kursor blok koordinatlarını saxlayır, buna görə səhifələmə zamanı təsdiqlənən əməliyyatlar sonrakı səhifələri heç vaxt sürüşdürmür. Tarixçə kolleksiyaları fərdi sıralamanı, `include_total=true` parametrini və aqreqasiyanı rədd edir. Filtrin yuxarı səviyyəli `and` ifadəsində `block_height` üçün aşağı hədd skanı erkən bitirir:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Hər səhifənin məhdud skan büdcəsi var, buna görə seçici filtr `next_cursor` ilə birlikdə qısa və ya boş səhifə qaytara bilər; o `null` olana qədər onu izləməyə davam edin. Skan təhlükəsiz davam nöqtəsi verə bilməzdən əvvəl büdcəsini tükəndirərsə, sorğu `query_scan_limit_exceeded` ilə uğursuz olur.

Əməliyyat sətirləri `block_height` və `block_index` daşıyır. Siyahı sahəsi istənilən elementi uyğun gəldikdə uyğun sayılır, buna görə `asset_definition_ids = "<DEFINITION_ID>"` açıq təlimatları, o cümlədən çoximzalı təklif daxilindəki təlimatları həmin tərifə istinad edən əməliyyatları saxlayır. Müqavilə çağırışlarının aktivlərə təsirləri bu sahədə yoxdur. Hesab hərəkətləri `movement_index` əlavə edir ki, bir əməliyyatın bir neçə hərəkəti müstəqil səhifələnsin, həmçinin filtrləmə üçün `asset_id` və `asset_definition_id` daşıyır. Müqavilə hadisələri `block_height`, `output_index` və `emission_index` üzrə sıralanır.

### 7. Explorer lentlərini oxuyun {#_7-read-explorer-feeds}

Explorer lentləri `GET /v1/explorer/{collection}` və `POST /v1/explorer/{collection}/query` marşrutlarından `filter`, `select`, `limit` və `cursor` parametrləri ilə istifadə edir. Lentlər bunlardır: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` və `instructions/latest`. Onlar sabit server sırasını saxlayır, fərdi sıralamanı, `include_total=true` parametrini və aqreqasiyanı rədd edir, standart olaraq səhifədə 25 sətir, maksimum 100 sətir, `blocks` üçün isə maksimum 1,000 sətir qaytarır. Filtrlənmiş səhifə davam nöqtəsi ilə birlikdə boş ola bilər və kursor tam filtri və çağıranın görünürlüyünü bağlayır.

Hesablardakı `domain` kimi üzvlük selektorları yalnız filtrləmə üçündür və xarici konyunksiyada bir sətir bərabərliyi qəbul edir:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Son nöqtələr arayışı](/az/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) hər lentin üzvlük selektorlarını sadalayır.

### 8. SDK-dan icazələri, abunəlikləri və manifestləri oxuyun {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

Effektiv icazə sətirləri, rollardan miras alınmış icazələr də daxil olmaqla, `name` və `payload` ehtiva edir. Abunə planları `id`, `provider`, `billing` və `pricing` ehtiva edir; abunəliklər `id`, `owned_by`, kiçik hərfli `status`, vəziyyət sahələri, `invoice` və `plan` olan düz sətirlərdir. UAID manifest qeydləri yoldakı UAID ilə məhdudlaşdırılmış şəkildə `items` daxilindədir. JavaScript, Python, Swift, Kotlin və C# SDKs kolleksiyalar üçün eyni sorğu idarəetmə parametrlərini, səhifəni və kursor iteratorunu təqdim edir.

::: code-group

```js [JavaScript]
import { ToriiClient } from '@iroha/iroha-js/torii'

const client = new ToriiClient('https://taira.sora.org')
const permissions = await client.accountPermissions('<I105_ACCOUNT>').list({
  filter: 'name = "CanRegisterDomain"',
  includeTotal: true,
})
const subscriptions = await client.subscriptions.list({
  filter: 'status = "active"',
})
const manifests = await client.uaidManifests('<UAID>').list({
  filter: 'dataspace_id = 11 and status = "Active"',
})
const blocks = await client.explorerBlocks.list({ limit: 5 })
console.log(permissions.total, blocks.items.map((block) => block.height))
```

```python [Python]
from iroha_python import ToriiClient

with ToriiClient("https://taira.sora.org", chain_discriminant=369) as client:
    permissions = client.accounts.permissions("<I105_ACCOUNT>").list(include_total=True)
    plans = client.subscription_plans.list(limit=10)
    manifests = client.uaid_manifests("<UAID>").list(filter="dataspace_id = 11")
    history = client.accounts.history("<I105_ACCOUNT>")
    for row in history.iter(filter="result_ok = true", limit=50):
        print(row["block_height"], row["movement_index"])
```

:::

## Yoxlama {#verify}

Dəqiq domen filtri yalnız `universal.universal` qaytarmalıdır. Təkcə CLI-nin uğurla bitməsinə arxalanmayın, nəticəni yoxlayın:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

Səhifələnən tətbiq sorğuları üçün həm də ID-lərin səhifələr arasında təkrarlanmadığını və `next_cursor` sahəsi `null` olduqda kodunuzun dayandığını sınaqdan keçirin.

## Problemlərin həlli {#troubleshooting}

- `400 invalid_query` qəbul edilən parametr adlarını sadalayır. Hər parametr yalnız bir dəfə yazıla bilər.
- `400 invalid_filter` sintaksis xətasının sütununu, sahə naməlum olduqda isə ən yaxın sahə adını göstərir. Komanda qabığında bütün filtri tək dırnağa alın.
- `400 invalid_cursor` səhifələr arasında filtrin, sıralamanın və ya yolun dəyişdiyini bildirir. Birinci səhifədən yenidən başlayın. `limit` və `select` dəyişə bilər.
- `--filter` və HTTP `filter` parametri Torii-nin mətn qrammatikasını qəbul edir, məsələn, `id = "universal.universal"` və ya `exists(metadata.tier)`. JSON predikat obyekti filtr mətni deyil və etibarsız `filter` kimi uğursuz olur; JSON formasını yalnız `POST …/query` gövdəsi qəbul edir.
- `signed_query_shape_not_admitted` imzalanmış sorğunun siyahı istədiyini bildirir. Bunun əvəzinə kolleksiya əmrindən istifadə edin. İmzalanmış sorğular tək qeyd növlərini və bir neçə tam ID siyahısını qəbul edir.
- `query_scan_limit_exceeded` sətir, qrup və fərqli dəyər limitlərini, həmçinin təhlükəsiz davam nöqtəsi yarada bilməyən tarixçə skanlarını əhatə edir. Filtri daraldın, məsələn, tarixçə kolleksiyalarında `block_height` hədləri ilə. `query_capacity_exceeded` oxumanın ona ayrılmış bayt büdcəsini aşdığını bildirə bilər; daha kiçik səhifə və ya daha seçici sorğu istifadə edin.
- Sətirlərə yeni sahələr əlavə oluna bilər; müştərinizin tanımadığı sahələrə məhəl qoymayın.
- İctimai qovşaq imzalanmamış müraciətə yalnız açıq məlumatları qaytarır. Çatışmayan sətir obyektin olmadığını deyil, görünürlük qaydasını bildirə bilər.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə kolleksiya sorğusu spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [Bərkidilmiş kommitdə imzalanmış sorğunun JSON formatı](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Sabitlənmiş mənbə kodu reviziyasında ortaq sorğu dili](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Sabitlənmiş mənbə kodu reviziyasında CLI kolleksiya bayraqları](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Sabitlənmiş mənbə kodu reviziyasında Rust kolleksiya oxunuşları və kursor iteratoru](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Bərkidilmiş kommitdə Rust kolleksiya sorğusu nümunəsi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Sorğular](/az/blockchain/queries.md)
- [Sorğular üzrə istinad](/az/reference/queries.md)
- [Torii kolleksiya son nöqtələri](/az/reference/torii-endpoints.md#collection-queries)
- [Axın hadisələri](/az/cookbook/stream-events.md)
- [JavaScript və TypeScript](/az/guide/tutorials/javascript.md)
