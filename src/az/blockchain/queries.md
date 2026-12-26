---
translation_locale: az
translation_source: /blockchain/queries.md
translation_source_hash: 167157481c6e0b13b435a8e50a0c31e88f1980f3f9631de43f79325d2bcce9a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Sorğular {#queries}

Hadisə abunəçiləri və filtrləri blokçeyn vəziyyətindəki dəyişiklikləri izləyə bilər. Cari vəziyyəti birbaşa görmək lazım olduqda sorğudan istifadə edin.

Sorğular təlimata bənzəyən kiçik obyektlərdir. Iroha qovşağının cari qlobal vəziyyət görünüşündən təfərrüat almaq üçün ona sorğu göndərin.

Oxumağın iki üsulu var:

| Üsul | Nə üçündür | Necə işləyir |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Kolleksiya marşrutları | Tətbiqlərdə, panellərdə və skriptlərdə siyahılar | Filtrləri, sıralaması və səhifə kursoru olan `/v1/...` marşrutları ilə JSON |
| İmzalanmış reyestr sorğuları | Bir dəqiq obyekt, yaxud Rust-da və ya smart müqavilədə tipləşdirilmiş nəticə | Hesabın imzaladığı `FindAccountById` kimi tipləşdirilmiş sorğu |

Hər ikisi bir qovşağın tətbiq etdiyi ən son blokdan sonrakı vəziyyətini oxuyur. Sorğu heç vaxt reyestri dəyişmir və komissiya tələb etmir.

Şəbəkə başqa məlumatları da təqdim edə bilər. Hər Iroha şəbəkəsində mövcudluğuna zəmanət verilən yeganə məlumat növü qlobal vəziyyətin sorğulana bilən məlumatıdır.

Iroha-nın hər yerləşdirməsində başqa məlumatlar da əlçatan ola bilər. Məsələn, telemetriya məlumatının əlçatanlığı şəbəkə inzibatçılarından asılıdır. Emal gücünü faktiki işi görməyə deyil, həmin işi izləməyə ayırıb-ayırmamaq tamamilə onların qərarıdır. Bəzi funksiyalar isə, məsələn, hesabınızın balansına giriş, həmişə tələb olunur.

Sorğu nəticələri qovşaq tərəfində eyni anda [sıralana](#sorting), [səhifələnə](#pagination) və [filtrlənə](#filters) bilər.

Sorğunun nə qaytardığı onu imzalayan hesabdan asılıdır. Qeydiyyatdan keçmiş hər hesab öz məlumatını oxuya bilər. Bəzi sorğular bütün reyestri sadalayır və onlara `CanReadAllLedgerData` icazəsi lazımdır. Hər sorğunun giriş qaydasını [sorğular üzrə istinad səhifəsi](/az/reference/queries.md) göstərir.

## Taira-da sınayın {#try-it-on-taira}

Taira geniş istifadə olunan resurslar üçün JSON üzərindən yalnız oxuyan sorğu köməkçiləri təqdim edir. SDK-nı qoşmazdan əvvəl səhifələməni və cavabların emalını sınamaq üçün onlardan istifadə edin:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

Tətbiq diaqnostikası üçün bu ilkin yoxlamaları imzalanmış tranzaksiya testlərindən ayrı saxlayın. Yalnız oxuyan sorğunun uğursuzluğu adətən imzalayanın qurulmasından əvvəl son nöqtənin əlçatanlığına, şəbəkəyə çıxışa və ya marşrut uyğunluğuna işarə edir.

## Sorğunun yaradılması {#create-a-query}

Siyahını oxumaq üçün onu `ListQuery` ilə təsvir edin və kolleksiyanın adını göstərin. Bu nümunə müştəri hesabının sahib olduğu aktiv təriflərini oxuyur:

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;

let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

Bir obyekti oxumaq və ya tipləşdirilmiş Rust dəyəri almaq üçün reyestr sorğusu göndərin. _Tək_ sorğu bir dəyər, _iterasiyalı_ sorğu isə çoxlu dəyər qaytarır:

```rust
let parameters = client.client().query_single(FindParameters)?;

for domain in client.client().query(FindDomains).execute()? {
    println!("{}", domain?.id());
}
```

Digər SDK eyni kolleksiya oxunuşlarını təqdim edir; bax: [dillər üzrə bələdçilər](/az/guide/tutorials/index.md). Əmr sətrində `list` və `get` alt əmrlərindən istifadə edin, məsələn, `iroha ledger asset list`.

## Səhifələmə {#pagination}

Kolleksiya marşrutu hər dəfə bir səhifə qaytarır. `limit` səhifənin ölçüsünü təyin edir. Daha çox sətir varsa, cavabda `next_cursor` olur. Növbəti səhifəni almaq üçün onu dəyişmədən, eyni filtr və sıralama ilə geri göndərin. Yalnız `next_cursor` olmadıqda dayanın: ardınca başqa sətirlər gəlsə belə, səhifə qısa, hətta boş ola bilər. Rust-da `client.list(...)` kursoru sizin üçün izləyir, `client.list_page(...)` isə bir səhifə qaytarır.

`include_total` istəməsəniz, cavabda ümumi say olmur. Sayma uyğun gələn hər sətri oxuyur, ona görə də böyük kolleksiyalar üçün ondan istifadə etməyin.

İterasiyalı reyestr sorğusu nəticəsini hər biri standart olaraq 100 elementdən ibarət toplularla qaytarır. İterator növbəti toplunu ona ehtiyac yarandıqda istəyir. Toplunun ölçüsünü 10,000-ə qədər dəyişmək üçün `with_fetch_size`, sürüşmə və limit təyin etmək üçün `with_pagination` istifadə edin.

## Filtrlər {#filters}

Sorğu yaradarkən yalnız göstərilən filtrə uyğun nəticələri qaytarmaq üçün filtrdən istifadə edə bilərsiniz.

Kolleksiya filtri sahələri müqayisə edir və müqayisələri `and`, `or` və `not` ilə birləşdirir. Mətn forması SQL dilinin `WHERE` şərti kimi oxunur və marşrutun `filter` parametrində, eləcə də CLI-nin `--filter` seçimində işləyir:

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| Mətn | Rust | Nəyə uyğun gəlir |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`, `a != 1` | `field("a").eq(1)`, `.ne(1)` | Bərabər, bərabər deyil |
| `a < 1`, `a <= 1`, `a > 1`, `a >= 1` | `.lt(1)`, `.lte(1)`, `.gt(1)`, `.gte(1)` | Daha kiçik və ya daha böyük dəyərlər |
| `a in [1, 2]`, `a not in [1, 2]` | `.is_in([1, 2])`, `.not_in([1, 2])` | Bir neçə dəyərdən biri və ya heç biri |
| `a is null`, `a is not null` | `.is_null()`, `.is_not_null()` | Olmayan və ya mövcud dəyərlər |
| `exists(a)` | `.exists()` | Bu sahəsi olan obyektlər |

[Metaməlumat](/az/blockchain/metadata.md) dəyərinə görə filtrləmək üçün `metadata.<key>` istifadə edin.

İterasiyalı reyestr sorğusu tipləşdirilmiş predikatı `filter` və ya `filter_with` ilə qəbul edir.

## Sıralama {#sorting}

Kolleksiya marşrutu dəstəklədiyi sahələr üzrə sıralayır. Bərabər dəyərlərin sırasını müəyyən etmək üçün bir neçə açar əlavə edin, azalan sıra üçün isə açarın önünə `-` qoyun, məsələn, `sort=-quantity,id`. Tranzaksiyalar kimi tarixçə kolleksiyaları həmişə əvvəlcə ən yeni sətri qaytarır və sıralama qəbul etmir.

İterasiyalı reyestr sorğusu bir [metaməlumat](/az/blockchain/metadata.md) açarına görə sıralayır. Tipik nümunə `registered-on` metaməlumat yazısı olan hesabdır; bu yazı hesabları qeydiyyat ardıcıllığı ilə sadalamağa imkan verir. `with_sorting(Sorting::by_metadata_key(key))` istifadə edin.

## İstinad {#reference}

Sorğular haqqında ətraflı məlumat üçün [mövcud sorğuların siyahısına](/az/reference/queries.md) baxın.
