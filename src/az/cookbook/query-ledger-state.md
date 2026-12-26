---
translation_locale: az
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Blokçeyn dəftərçəsinin vəziyyətini sorğulamaq {#query-ledger-state}

## Nəticə {#outcome}

Taira JSON resurslarını oxuyun və proyeksiya edin, sonra HTTP üzərindən, CLI-dan və SDKs-dən filtrlər, sıralama, server tərəfli proyeksiya, aqreqatlar, səhifə limitləri və qeyri-şəffaf `next_cursor` davamı ilə Torii kolleksiya sorğularından istifadə edin. Siz həmçinin əməliyyat tarixçəsini və Explorer lentlərini səhifə-səhifə gəzəcək, siyahılar üçün isə imzalı tipli sorğulardan istifadə etməyəcəksiniz, çünki onlar siyahıları filtrləmir, sıralamır və proyeksiya etmir.

## Tələb olunan əvvəlcədən biliklər {#prerequisites}

- `curl`, `jq`, Node.js 24 və indiki `iroha` CLI.
- Yalnız oxumaq üçün Taira girişi.
- CLI nümunələri üçün Taira və ya yaradılmış lokal şəbəkə üçün müştəri konfiqurasiyası.
- Rust nümunəsi üçün, hədəf şəbəkə ilə eyni Iroha mənbə reviziyasına bərkidilmiş bir layihə.
- SDK nümunələri üçün həmin reviziyadan `@iroha/iroha-js` və ya `iroha_python`.

## Addımlar {#steps}

### 1. Ümumi Taira resursda səhifələyin {#_1-page-through-a-public-taira-resource}

Resurs yolları dashboardlar və qısa yoxlamalar üçün faydalıdır. JSON üçün soruşun, hər səhifəyə bağlayın və cavabı yoxladıqdan sonra tətbiqin ehtiyacı olan sahələri layihələndirin.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'
const seen = new Set()
let cursor = null

do {
  const url = new URL('/v1/domains', root)
  url.search = new URLSearchParams({
    sort: 'id',
    limit: '5',
    ...(cursor ? { cursor } : {}),
  })

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok)
    throw new Error(`Taira returned HTTP ${response.status}`)

  const page = await response.json()
  for (const domain of page.items) {
    if (seen.has(domain.id)) throw new Error(`duplicate ${domain.id}`)
    seen.add(domain.id)
    console.log(domain.id)
  }
  cursor = page.next_cursor
} while (cursor)
```

:::

Bu HTTP səthi `limit` və qeyri-şəffaf `next_cursor` ilə səhifələnir; o `null` olana qədər onu dəyişmədən `cursor` kimi geri göndərin. `total` yalnız `include_total=true` tələb etdikdə görünür və bu, tam skan tələb edir.

### 2. Kolleksiyanı CLI ilə filtrləyin {#_2-filter-a-collection-with-the-cli}

CLI filtri, proyeksiyanı və səhifə ölçüsünü kolleksiya son nöqtəsinə göndərir və bir səhifə, `{items, next_cursor}`, çap edir. `next_cursor` `null` olana qədər onu izləmək üçün `--all` əlavə edin.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Filtrləmə səhifələmədən əvvəl baş verir. Hər kolleksiya yalnız öz sahələrini qəbul edir; naməlum sahə heç nəyə uyğun gəlməmək əvəzinə `invalid_filter` qaytarır.

Filtrlər SQL `WHERE` maddəsi kimi oxunur:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Müqayisə operatorları bunlardır: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` və `not in [...]`; `exists(field)`, `field is null` və `field is not null` sahənin mövcudluğunu yoxlayır. Onları `and`, `or`, `not` və mötərizələrlə birləşdirin. `metadata.<key>` bir metadata qeydinə müraciət edir; identifikator olmayan yol seqmentini, məsələn, `display-name`-i tərs apostroflar içinə alın. Onluq ədədlər dəqiqdir, buna görə `10.5` və `"10.5"` eyni literaldır. `!=` və `not in` həmçinin həmin sahəsi olmayan sətirlərə də uyğun gəlir.

Hər kolleksiya `list` əmri, o cümlədən `ledger asset list`, `tx list` və `explorer` əmrləri eyni bayraqları qəbul edir: `--filter` (ləqəbi `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` və `--include-total`. `-o jsonl` ilə `--all` səhifələr gəldikcə hər sətirdə bir yazı çap edir:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Sabit metadata açarına görə sıralayın {#_3-sort-by-a-stable-metadata-key}

Kolleksiya sıralama açarları elan edilmiş sahələri və `metadata.<key>` formasını qəbul edir; azalan sıra üçün açarın əvvəlinə `-` əlavə edin. Açarı olmayan sətirlər artan sırada birinci düzülür, bərabər dəyərlər isə sətir identikliyinə görə sıralanır, buna görə bütün kolleksiyada ardıcıl doldurulmuş açardan istifadə edin.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` server tərəfli proyeksiyadır: `--select id,metadata` yalnız həmin sahələri qaytarır, naməlum sahə isə `invalid_select` qaytarır. Hər seçilmiş sahə tam sətirdəki JSON yolunu saxlayır, buna görə aktiv təriflərində `select=id,alias_binding.status` `{"id": …, "alias_binding": {"status": …}}` verir, sətirdə olmayan sahə üçün isə `null` qaytarılır. İmzalı tipli sorğular həmişə tam elementləri qaytarır, buna görə onların nəticələrini yuxarıdakı kimi `jq` və ya JavaScript ilə müştəri tərəfində proyeksiya edin.

### 4. Rust iterator-a qeyri-şəffaf kursorları izləməyə icazə verin {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` səhifə ölçüsünü təyin edir. `list` tərəfindən qaytarılan iterator növbəti səhifəni serverin `next_cursor` dəyəri ilə yalnız cari səhifə tükəndikdən sonra sorğulayır, `take` isə məntiqi nəticəni məhdudlaşdırır. Burada `client` `iroha::blocking::Client` obyektidir.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` öz `next_cursor` dəyəri ilə bir səhifə qaytarır. `iroha::collections` Torii-nin ortaq sorğu dilini yenidən ixrac edir, buna görə `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` kimi qurulmuş filtr məhz Torii-nin onu təhlil etdiyi kimi mətnə çevrilir və yoxlanılır. Asinxron `iroha::client::Client` eyni metodlara malikdir; onun `list` metodu `TryStreamExt::try_next` ilə oxuduğunuz axın qaytarır.

`next_cursor` öz kolleksiyasına, yoluna, filtrinə, sıralamasına və aqreqatına bağlı qeyri-şəffaf açar dəsti mövqeyidir. Onu heç vaxt təhlil etməyin və ya süni yaratmayın, həmçinin onu fərqli filtr və ya sıralama ilə təkrar istifadə etməyin; Torii bunu `invalid_cursor` ilə rədd edir. `limit`, `select` və `include_total` səhifələr arasında dəyişə bilər. Səhifələr arasında əlavə edilən və ya silinən sətirlər heç vaxt sonrakı səhifədə əlaqəsiz sətirlərin təkrarlanmasına və ya buraxılmasına səbəb olmur.

### 5. JSON sorğusu göndərin və sətirləri aqreqasiya edin {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` eyni idarəetmə parametrlərini JSON obyekti kimi qəbul edir. Onun `filter` sahəsi proqramların qurduğu JSON formasından da istifadə edə bilər: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` və ya `is_null`) və `args` olan düyünlər. JSON formasında onluq ədədlər `"10.5"` kimi dəqiq sətir dəyərləridir.

```bash
curl -fsS https://taira.sora.org/v1/assets/definitions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": {"op": "eq", "args": ["owned_by", "<I105_ACCOUNT>"]},
        "sort": ["-id"],
        "select": ["id", "alias_binding.alias"],
        "limit": 20
      }' \
  | jq '{items, next_cursor}'
```

Yalnız `POST` `aggregate` parametrini qəbul edir; o, filtrlənmiş sətirləri qruplaşdırır və `select` ilə birləşdirilə bilməz. `having` qrupları filtrləyir, `sort` isə qrup sahələrindən və metrik ləqəblərindən istifadə edə bilər:

```bash
curl -fsS "https://taira.sora.org/v1/assets/${DEFINITION_ID:?Set DEFINITION_ID to a Base58 asset definition ID}/holders/query" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": "quantity > 0",
        "aggregate": {
          "group_by": ["scope"],
          "metrics": [
            {"alias": "holders", "fn": "count"},
            {"alias": "supply", "fn": "sum", "field": "quantity"}
          ],
          "having": "holders >= 10"
        },
        "sort": ["-supply"]
      }' \
  | jq '.items'
```

Funksiyalar bunlardır: `count`, `sum`, `min`, `max`, `avg` və `distinct_count`. Aqreqat ən çox 8 `group_by` sahəsi və 16 metrik qəbul edir. Aqreqatlar və `include_total` bütün uyğunluq çoxluğunu skan edir, buna görə onları yalnız ehtiyac olduqda sorğulayın. `total` və `count` dəqiqdir; `avg` altı onluq rəqəmə və ya cəmin miqyasına, hansı böyükdürsə, qədər sıfıra doğru yuvarlaqlaşdırılır.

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

Explorer lentləri `GET /v1/explorer/{collection}` və `POST /v1/explorer/{collection}/query` marşrutlarından `filter`, `select`, `limit` və `cursor` parametrləri ilə istifadə edir. Lentlər bunlardır: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` və `instructions/latest`. Onlar sabit server sırasını saxlayır, fərdi sıralamanı, `include_total=true` parametrini və aqreqasiyanı rədd edir, standart olaraq səhifədə 25 sətir, maksimum isə 100 sətir qaytarır. Filtrlənmiş səhifə davam nöqtəsi ilə birlikdə boş ola bilər və kursor tam filtri və çağıranın görünürlüyünü bağlayır.

Hesablardakı `domain` kimi üzvlük selektorları yalnız filtrləmə üçündür və xarici konyunksiyada bir sətir bərabərliyi qəbul edir:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Son nöqtələr arayışı](/az/reference/torii-endpoints.md#collection-queries) hər lentin üzvlük selektorlarını sadalayır.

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

## Yoxla {#verify}

Dəqiq domen filtri yalnız `universal.universal`-ı qaytarmalıdır. Yalnız uğurlu CLI çıxışı saymaqla yox, nəticəni yoxlayın:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Səhifələnmiş tətbiq sorğuları üçün həmçinin ID-lərin səhifələr arasında təkrarlanmadığını, tələb olunan məntiqi limitin heç vaxt aşılmadığını və rədd edilmiş kursordan sonra sorğunun sənədləşdirilmiş yoxlama nöqtəsindən yenidən başladığını sınayın.

## Problemlərin aradan qaldırılması {#troubleshooting}

- Tək sorğu təkrarlana bilən filter, sıralama, səhifələmə və ya əldə etmə parametrlərini qəbul etmir. Bu nəzarətlər lazım olduqda müvafiq siyahı sorğusundan istifadə edin.
- `limit` ümumi nəticə deyil, səhifə ölçüsüdür: ən azı 1 və ən çoxu qovşağın `torii.app_api_max_list_limit` dəyəri (standart olaraq 500); Torii-nin standart dəyəri 100-dür. Daha çox oxumaq üçün `next_cursor`, `--all` və ya SDK iteratorundan istifadə edin.
- `invalid_cursor` kursorun səhv formalaşdığını və ya başqa kolleksiyaya, yola, filtrə, sıralamaya və ya aqreqata aid olduğunu bildirir. Sorğunu yenidən başladın; qeyri-şəffaf dəyəri düzəltməyə cəhd etməyin.
- Seçici filtr boş olmayan `next_cursor` ilə qısa və ya boş səhifə qaytara bilər. O `null` olana qədər onu izləməyə davam edin.
- `--filter` və HTTP `filter` parametri Torii-nin mətn qrammatikasını qəbul edir, məsələn, `id = "universal.universal"` və ya `exists(metadata.tier)`. JSON predikat obyekti filtr mətni deyil və etibarsız `filter` kimi uğursuz olur; JSON formasını yalnız `POST …/query` gövdəsi qəbul edir.
- `invalid_filter` `(column 17)` kimi mövqe ilə sintaksis xətasını göstərir. `and`, `or` və `not` operatorlarından `&&`, `||` və `!` əvəzinə istifadə edin, mətn dəyərlərini dırnaq içinə alın və `display-name` kimi yol seqmentlərini tərs apostroflar içinə alın.
- Naməlum kolleksiya sahəsi üçün `details.expected` qəbul edilən sahələri sadalayır, `details.hint` isə mövcud olduqda oxşar ad və ya `metadata.<key>` yolu təklif edir. Naməlum parametr və ya gövdə üzvü üçün `invalid_query` qəbul edilən adları sadalayır. CLI bu göstərişləri çap edir və `4` statusu ilə çıxır; bu, etibarsız bayraqlara və Torii-nin `invalid_*` rəddlərinə aiddir.
- `query_scan_limit_exceeded` sətir, qrup və fərqli dəyər limitlərini, həmçinin təhlükəsiz davam nöqtəsi yarada bilməyən tarixçə skanlarını əhatə edir. Filtri daraldın, məsələn, tarixçə kolleksiyalarında `block_height` hədləri ilə. `query_capacity_exceeded` oxumanın ona ayrılmış bayt büdcəsini aşdığını bildirə bilər; daha kiçik səhifə və ya daha seçici sorğu istifadə edin.
- Sətirlərə yeni sahələr əlavə oluna bilər; müştərinizin tanımadığı sahələrə məhəl qoymayın.
- Geniş, məhdudiyyətsiz sorğular şəbəkə həmkarlarının işini və müştərinin yaddaş istifadəsini artırır. İstehlakçıya uyğun məntiqi limit və səhifə ölçüsü təyin edin.
- İmzalı `/v1/query` siyahı API-si deyil. O, tək nəticəli sorğuları və filtrsiz iterasiya olunan bir neçə sorğu başlanğıcını qəbul edir, digərlərini isə, məsələn, `FindDomains` və ya `FindAssetDefinitions` sorğularını, `signed_query_shape_not_admitted` ilə rədd edir. Kolleksiya son nöqtələri, CLI `list` əmrləri və SDK kolleksiya oxuyucuları vahid filtr, sıralama və kursor qrammatikasından istifadə edir.

## Mənbə və əlaqəli sənədlər {#source-and-related-docs}

- [Sabitlənmiş mənbə kodu reviziyasında Torii kolleksiya sorğuları müqaviləsi](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Sabitlənmiş mənbə kodu reviziyasında ortaq sorğu dili](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Sabitlənmiş mənbə kodu reviziyasında CLI kolleksiya bayraqları](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Sabitlənmiş mənbə kodu reviziyasında Rust kolleksiya oxunuşları və kursor iteratoru](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Sabitlənmiş mənbə kodu reviziyasında imzalı sorğuların qəbulu](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Sorğular](/az/blockchain/queries.md)
- [Sorğu istinadı](/az/reference/queries.md)
- [Torii kolleksiya son nöqtələri](/az/reference/torii-endpoints.md#collection-queries)
- [Axın hadisələri](/az/cookbook/stream-events.md)
- [JavaScript və TypeScript](/az/guide/tutorials/javascript.md)
