---
translation_locale: az
translation_source: /blockchain/events.md
translation_source_hash: 0880ca917faaaff76072fa722ba3a7ee515f806d3497b06fad17b7466026f520
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Hadisələr {#events}

Hadisələr blokçeyndə müəyyən işlər baş verdikdə, məsələn, yeni hesab yaradıldıqda və ya blok təsdiqləndikdə yaranır. Tətbiqlər dəyişiklikləri təkrar-təkrar sorğulamadan öyrənmək üçün onlara abunə olur, [triggerlər](./triggers.md) isə onların əsasında zəncirdə iş başladır. Hadisələrin müxtəlif növləri var:

- konveyer hadisələri
- məlumat hadisələri
- vaxt hadisələri
- triggerin icra hadisələri

## Konveyer hadisələri {#pipeline-events}

Konveyer hadisələri tranzaksiyanın və ya blokun şəbəkədə necə irəlilədiyini bildirir. Status hər dəfə dəyişəndə qovşaq hadisə göndərir:

| Obyekt | Status | Mənası |
| ----------- | ----------- | ------------------------------------------------------------ |
| Tranzaksiya | `Queued` | Qovşaq tranzaksiyanı qəbul edib və tranzaksiya bloku gözləyir |
| Tranzaksiya | `Expired` | Tranzaksiya həddindən artıq gözləyib və icra edilməyəcək |
| Tranzaksiya | `Approved` | Tranzaksiya blokda uğurla icra edilib |
| Tranzaksiya | `Rejected` | Tranzaksiya icra edilib və uğursuz olub; səbəb hadisədə göstərilir |
| Blok | `Created` | Bu qovşaq lider kimi bloku qurub |
| Blok | `Approved` | Qovşaq bloku yoxlayıb və düzgün sayıb |
| Blok | `Rejected` | Qovşaq bloku etibarsız sayıb; səbəb hadisədə göstərilir |
| Blok | `Committed` | Kvorum blok üzrə razılığa gəlib; blok yekundur |
| Blok | `Applied` | Qovşaq qlobal vəziyyətini yeniləyib; sorğular nəticəni görür |

Tranzaksiya hadisəsi həmçinin tranzaksiyanın heşini, blok olduqda onun hündürlüyünü, zolağın və məlumat məkanının ID-lərini daşıyır. Ödənişin yekunlaşdığını və sorğularda göründüyünü bilmək üçün onun blokunun `Applied` hadisəsini gözləyin.

Alətlər üçün daha iki növ var: `Warning` blokun icrası zamanı aşkar edilən problemi bildirir, `Witness` isə blokun icrası üzrə gizli sübut girişini (witness) daşıyır.

### Taira-da sınayın {#try-it-on-taira}

Açıq konveyer hadisələri axınının qoşulduğunu yoxlayın:

```bash
curl -fsSI https://taira.sora.org/v1/events/sse \
  | sed -n '1,12p'
```

Axını açıq saxlamadan nəzərdən keçirə biləcəyiniz anlıq görüntü üçün eksplorerdəki son tranzaksiyaları oxuyun:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

Canlı hadisələr lazım olduqda SSE marşrutunu terminalda açın:

```bash
curl -fsS -N https://taira.sora.org/v1/events/sse
```

Axın açıq olduğu müddətdə tranzaksiya göndərilmirsə, marşrut sağlam olsa da, əmr heç nə çap etməyə bilər.

### Abunə olmağın yolları {#ways-to-subscribe}

| İnterfeys | Nə üçündür |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `GET /v1/events/sse` | Brauzerlər və skriptlər üçün serverin göndərdiyi hadisələr. `filter` parametri onları daraldır |
| `/v1/events/ws` | İstənilən [hadisə filtri](./filters.md) ilə tipli hadisələrin WebSocket axını |
| `/v1/blocks/stream` | Seçdiyiniz hündürlükdən başlayan tam blokların WebSocket axını |
| `GET /v1/contracts/events/sse` | Smart müqavilələrin yaratdığı hadisələr |
| `GET /v1/accounts/{account_id}/history/sse` | Bir hesaba aid dəyişikliklər |
| `iroha ledger events <kind>` | CLI, məsələn, `transaction`, `block` və ya `state` |

SSE `filter` parametri `tx_status`, `tx_hash`, `tx_lane_id`, `block_status` və `block_height` kimi sahələr üzərində qurulan JSON ifadəsidir. Bu nümunə yalnız uğurla icra edilmiş tranzaksiyaları göstərir:

```bash
curl -fsS -N -G https://taira.sora.org/v1/events/sse \
  --data-urlencode 'filter={"op":"eq","args":["tx_status","Approved"]}'
```

Hadisə axınının tarixçəsi yoxdur. Bağlantı kəsildikdən sonra davam etməzdən əvvəl cari vəziyyəti sorğu ilə oxuyun. Blok axını daha əvvəlki hündürlükdən başlaya bilər, ona görə də heç nəyi ötürməmək lazım olduqda ondan istifadə edin. [Hadisə axını nümunəsi](/az/cookbook/stream-events.md) hər iki addımı göstərir.

## Məlumat hadisələri {#data-events}

Məlumat hadisələri qovşaqlar, domenlər, hesablar, aktivlər, aktiv tərifləri, NFT, RWA, triggerlər, rollar, zəncirdaxili konfiqurasiya, icraçının vəziyyəti, sübutlar, eskroular, körpülər və ya SORA Nexus-a xas obyektlər kimi reyestr məlumatları dəyişdikdə yaranır. Hadisələrin bu növləri [məlumat hadisəsi filtrlərində](./filters.md#data-event-filters) istifadə olunur.

Rədd edilmiş tranzaksiyanın heç bir təlimatı tətbiq edilmir, ona görə də o, həmin təlimatların məlumat hadisələrini yaratmır. Məlumat hadisəsi [məlumat triggerini](./triggers.md) işə sala bilər və onun öz dəyişiklikləri eyni blokda yeni məlumat hadisələri yaradır.

## Vaxt hadisələri {#time-events}

Hər blok bir vaxt hadisəsi yaradır. Bu hadisə əvvəlki blokun vaxtından bu blokun vaxtına qədər olan aralığı əhatə edir və həmin aralıqda vaxtı çatan [vaxt triggerlərini](./triggers.md#time-triggers) işə salır.

Vaxt triggeri ya hər blokda (`PreCommit`), ya da başlanğıc vaxtı və istəyə bağlı dövrü olan cədvəl üzrə işləyir. Vaxtlar qovşağın saatından deyil, bloklardan götürülür.

::: info Boş dayanan şəbəkədə cədvəllər

Iroha boş blok yaratmır, ona görə də cədvəl üzrə trigger növbəti bloku gözləyir. Trigger boş dayanan şəbəkədə vaxtında işləməlidirsə, onu `native_progress_attempts` metaməlumat açarı ilə qeydiyyatdan keçirin; dəyər 1 ilə 1,024 arasında ədəddir. Onda triggerin vaxtı çatanda şəbəkə onun üçün blok yaradır və bunu ən çoxu həmin sayda edir.

:::

## Trigger icrası hadisələri {#trigger-execution-events}

Trigger icrası hadisələri [`ExecuteTrigger`](./instructions.md#executetrigger) təlimatı icra edildikdə yaranır. Onlar triggerin ID-sini, çağıran hesabı və arqumentləri daşıyır. Triggerin tamamlanma hadisələri onun əməliyyatı bitdikdən sonra yaranır. Onlar nəticəni daşıyır: uğur və ya uğursuzluq mesajı.
