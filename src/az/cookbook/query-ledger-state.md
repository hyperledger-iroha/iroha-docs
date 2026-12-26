---
translation_locale: az
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Reyestr vəziyyətinin sorğulanması {#query-ledger-state}

## Nəticə {#outcome}

Domenləri, hesabları, aktivləri, NFT və tranzaksiyaları filtrlər, sıralama, sahə seçimi və səhifələmə ilə oxuyun. Siz eyni sorğu dilindən HTTP üzərindən, CLI-də və Rust-da istifadə edəcək, ayrı-ayrı qeydləri isə imzalanmış sorğu ilə oxuyacaqsınız.

## İlkin şərtlər {#prerequisites}

- `curl`, `jq`, Node.js 24 və cari `iroha` CLI.
- Taira-ya yalnız oxumaq üçün giriş.
- CLI və Rust nümunələri üçün Taira və ya yaradılmış [lokal şəbəkənin](/az/get-started/launch-iroha.md) müştəri konfiqurasiyası.
- Rust nümunəsi üçün hədəf şəbəkə ilə eyni Iroha mənbə reviziyasına bərkidilmiş layihə.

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

### 2. CLI ilə filtrləyin və toplu şəkildə oxuyun {#_2-filter-and-batch-with-the-cli}

CLI-nin `list` əmrləri eyni parametrləri seçim kimi qəbul edir:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Filtrlər `and`, `or` və `not` ilə birləşdirilən `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` və `is null` operatorlarını dəstəkləyir. Sətirlər qoşa dırnaqda yazılır.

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

### 5. Bir qeydi imzalanmış sorğu ilə oxuyun {#_5-read-one-record-with-a-signed-query}

`account get` və `ledger asset get` kimi əmrlər bir qeyd üçün imzalanmış sorğu göndərir. `ledger query stdin` dəstəklənən istənilən sorğunu JSON kimi göndərir, məsələn, şəbəkə parametrlərini:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

İmza şəbəkəyə yalnız sizin hesabınızın oxuya biləcəyi məlumatları qaytarmağa imkan verir. Sorğu növləri [sorğular üzrə istinad](/az/reference/queries.md) səhifəsində sadalanır.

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
- `signed_query_shape_not_admitted` imzalanmış sorğunun siyahı istədiyini bildirir. Bunun əvəzinə kolleksiya əmrindən istifadə edin. İmzalanmış sorğular tək qeyd növlərini və bir neçə tam ID siyahısını qəbul edir.
- `query_scan_limit_exceeded` sorğunun həddindən artıq sətir oxuduğunu bildirir. `id` filtri əlavə edin və ya `include_total` parametrini silin.
- İctimai qovşaq imzalanmamış müraciətə yalnız açıq məlumatları qaytarır. Çatışmayan sətir obyektin olmadığını deyil, görünürlük qaydasını bildirə bilər.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə kolleksiya sorğusu spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [Bərkidilmiş kommitdə imzalanmış sorğunun JSON formatı](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Bərkidilmiş kommitdə Rust kolleksiya sorğusu nümunəsi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Sorğular](/az/blockchain/queries.md)
- [Sorğular üzrə istinad](/az/reference/queries.md)
- [JavaScript və TypeScript](/az/guide/tutorials/javascript.md)
