---
translation_locale: az
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Hadisələrin axınla oxunması {#stream-events}

## Nəticə {#outcome}

Canlı Taira konveyer hadisələrini serverin göndərdiyi hadisələr (SSE) vasitəsilə qəbul edin, məhdud gecikmə artımı ilə yenidən qoşulun və əvəzedici axın açıldıqdan sonra davamlı vəziyyəti yeniləyin. Konveyer hadisələri tranzaksiyalar və bloklarla nə baş verdiyini bildirir. Son nöqtədə keçmiş hadisələri təkrar oxumaq üçün kursor olmadığından hadisələri tam tarixçə deyil, bildiriş hesab edin.

## İlkin şərtlər {#prerequisites}

- İctimai şəbəkədə qısa yoxlama üçün `curl`.
- JavaScript istehlakçısı üçün Node.js 24.
- İmzalayan hesab lazım deyil. `https://taira.sora.org/v1/events/sse` açıq, yalnız oxunan axındır; bu nümunə Minamoto və ya Taira şəbəkəsinə heç nə yazmır. Anonim abunəçi açıq məlumat məkanlarının hadisələrini görür.

Bunun əvəzinə lokal şəbəkəni izləmək üçün `http://127.0.0.1:8080` ünvanından istifadə edin.

## Addımlar {#steps}

### 1. SSE cavabını yoxlayın {#_1-confirm-the-sse-response}

Hadisə axınını JSON ehtiyat variantı ilə sorğulayın: Torii axını `text/event-stream` formatında ötürür, rədd edilmiş sorğunu isə, məsələn, etibarsız filtri, JSON xətası kimi bildirir. curl buferləşdirməsini söndürün. Əmr 20 saniyədən sonra bitir. Torii 15 saniyəlik boş dayanmadan sonra heartbeat şərhi göndərir, buna görə sakit dövrdə yalnız heartbeat şərhlərinin alınması normaldır.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` göndərməyin. Torii-nin SSE son nöqtəsi təkrar oxunan jurnal deyil, bütün abunəçilərə yayılan canlı axındır və keçmiş hadisələri istəyən sorğuları rədd edir.

Hər `data` sətri bir JSON obyektidir. `category` dəyəri `Pipeline`, `Data` və ya `Other` olur, `event` isə növün adını göstərir:

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Daha az hadisə almaq üçün `filter` əlavə edin. O, [kolleksiya sorğuları](./query-ledger-state.md) ilə eyni mətn qrammatikasından istifadə edir:

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Filtr sahəsi | Dəyərlər |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Bir tranzaksiya, blok, zolaq və ya məlumat məkanı |
| `block_height` | Blokun nömrəsi |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Sübutların yoxlanması hadisələri |

`=` və `in [...]` operatorlarından istifadə edin, onları `and` və `or` ilə birləşdirin. `not` yalnız `tx_status = ...` və ya `block_status = ...` ilə, `is null` isə yalnız `tx_block_height` ilə işləyir. Qalan hər şey `invalid_filter` xətası verir.

### 2. Filtrli JavaScript istehlakçısı əlavə edin {#_2-add-a-filtered-javascript-consumer}

Aşağıdakını `stream-taira.mjs` adı ilə saxlayın. O, birbaşa Fetch interfeysindən istifadə edir, ona görə də asılılığı yoxdur. Filtr təsdiqlənmiş tranzaksiya hadisələrini seçir, analizator isə SSE kadrlarını kursor olmadan qəbul edir.

```js
const baseUrl = 'https://taira.sora.org'
const shutdown = new AbortController()
const filter = 'tx_status = "Approved"'

process.once('SIGINT', () => shutdown.abort())
process.once('SIGTERM', () => shutdown.abort())

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds))

async function reconcile() {
  const response = await fetch(
    `${baseUrl}/v1/explorer/transactions?limit=25`,
    { headers: { Accept: 'application/json' } },
  )
  if (!response.ok) {
    throw new Error(`reconciliation failed: HTTP ${response.status}`)
  }
  console.log('recent transaction diagnostic', await response.json())
}

async function* streamOnce() {
  const url = new URL('/v1/events/sse', baseUrl)
  url.searchParams.set('filter', filter)
  const response = await fetch(url, {
    headers: { Accept: 'text/event-stream, application/json' },
    signal: shutdown.signal,
  })
  if (!response.ok) {
    throw new Error(
      `SSE request failed: HTTP ${response.status}: ${await response.text()}`,
    )
  }
  if (
    !response.headers.get('content-type')?.startsWith('text/event-stream')
  ) {
    throw new Error('Torii did not return an event stream')
  }
  if (!response.body) throw new Error('SSE response has no body')

  // Establish the replacement stream first. Events that arrive while the
  // durable-state query runs remain buffered on this live response.
  try {
    await reconcile()
  } catch (error) {
    console.error(error)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (!shutdown.signal.aborted) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    for (;;) {
      const boundary = buffer.match(/\r?\n\r?\n/)
      if (!boundary || boundary.index === undefined) break
      const block = buffer.slice(0, boundary.index)
      buffer = buffer.slice(boundary.index + boundary[0].length)

      let event = 'message'
      const dataLines = []
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith(':')) continue
        if (line.startsWith('event:')) event = line.slice(6).trim()
        if (line.startsWith('data:'))
          dataLines.push(line.slice(5).trimStart())
      }
      if (dataLines.length === 0) continue
      const rawData = dataLines.join('\n')
      let data
      try {
        data = JSON.parse(rawData)
      } catch {
        data = rawData
      }
      yield { event, data }
    }
  }
}

async function follow() {
  let backoffMs = 250

  while (!shutdown.signal.aborted) {
    try {
      for await (const event of streamOnce()) {
        if (event.event === 'stream_error') {
          throw new Error(
            `server closed stream: ${JSON.stringify(event.data)}`,
          )
        }

        console.log(event)
        backoffMs = 250
      }
    } catch (error) {
      if (shutdown.signal.aborted) break
      console.error(error)
    }

    // The disconnected interval cannot be replayed. Back off, then establish
    // a new stream; streamOnce refreshes state after the response is open.
    await delay(backoffMs)
    backoffMs = Math.min(backoffMs * 2, 10_000)
  }
}

await follow()
```

Taira-da ən azı bir tranzaksiya `Approved` statusuna çatana qədər onu işlədin:

```bash
node ./stream-taira.mjs
```

SSE axınında bağlantını saxlayan şərh sətirləri boş bağlantıları açıq saxlayır, lakin reyestrdəki ardıcıllığı müəyyən etmir. Ardıcıllıq və ya tamlıq vacib olduqda blok hündürlüklərindən, tranzaksiya heşlərindən və reyestr sorğularından istifadə edin.

Eksplorerin son 25 elementinə edilən sorğu yalnız açıq diaqnostikadır. Real istismardakı istehlakçı `reconcile()` funksiyasını öz daimi tətbiq resurslarının sorğuları və nəzarət nöqtəsi üçün kifayət qədər böyük bərpa həddi ilə əvəz etməli və ya genişləndirməlidir. Məhdud anlıq görüntü təkbaşına heç bir hadisənin buraxılmadığını sübut edə bilməz.

### 3. Müştəri kitabxanasından və ya CLI-dən istifadə edin {#_3-use-a-client-library-or-the-cli}

JavaScript SDK-sı kadrları sizin üçün təhlil edir. `stream_error` halını və yenidən qoşulmanı yenə sizin kodunuz idarə edir:

```js
import { ToriiClient, field } from '@iroha/iroha-js'

const torii = new ToriiClient('https://taira.sora.org')

for await (const event of torii.streamEvents({
  filter: field('tx_status').eq('Approved'),
})) {
  if (event.event === 'stream_error') break
  console.log(event.data.hash, event.data.status)
}
```

CLI eyni hadisələri istənilən müştəri konfiqurasiyası ilə izləyir:

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

O, hər hadisəni Norito kodlaşdırmasını saxlayan Base64 mətni kimi çıxarır, ona görə də Norito dekodlaşdıran alətlər üçün uyğundur. Hadisələri JSON kimi oxumaq istədikdə SSE marşrutundan istifadə edin.

## Yoxlama {#verify}

Bir terminalda JavaScript istehlakçısını işə salın. Digərində tranzaksiyaların açıq anlıq görüntüsünü oxuyun:

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Sizi maraqlandıran hər tranzaksiya hadisəsi üçün onun heşini anlıq görüntüdə tapın və ya birbaşa sorğulayın. Məhdud səhifə köhnə tranzaksiyaları göstərməyə bilər. Sonra istehlakçını dayandırıb yenidən işə salın: o, hadisə ID-si vermədən yenidən qoşulmalı və yeni axın açıldıqdan sonra təzə diaqnostika çıxarmalıdır.

## Problemlərin həlli {#troubleshooting}

- Bağlantını saxlayan şərh sətirləri olan, lakin məlumat hadisəsi olmayan bağlantı sağlamdır; seçilmiş konveyer statusu üzrə sadəcə hadisə olmaya bilər.
- `invalid_filter` ilə `400` filtrdə hadisə axınlarının dəstəkləmədiyi sahə, dəyər və ya operator olduğunu bildirir.
- `stream_resume_unsupported` ilə `400` müştərinin `Last-Event-ID` göndərdiyini bildirir. Brauzerin `EventSource` sinfi bunu yalnız server hadisə ID-ləri göndərdikdə edir, Torii isə onları göndərmir.
- `stream_error` hadisəsi serverin gecikmə və ya axının başqa yekun vəziyyətini aşkar etdiyini göstərir. Torii bu hadisəni bir dəfə göndərir və axını bağlayır; əvəzedici axın açın, sonra uzlaşdırma aparın.
- Torii bunu etməsə belə, proksi SSE-ni buferləyə bilər. Proksidə cavabın buferlənməsini və sıxılmasını söndürün, diaqnostikada isə `curl -N` istifadə edin.
- Növbəti hadisənin əvvəlkinin ardınca gəldiyini fərz edərək bağlantı kəsilməsinin yaratdığı boşluğu heç vaxt doldurmayın. Son nöqtədə keçmiş hadisələr üçün kursor yoxdur; bunun əvəzinə reyestrin cari vəziyyətini sorğulayın.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə JavaScript axın yayımı nümunəsi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [Bərkidilmiş kommitdə SSE inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Sabitlənmiş mənbə kodu reviziyasında Torii filtrinin mətn qrammatikası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [Bərkidilmiş kommitdə axın yayımı spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [Bərkidilmiş kommitdə Torii hadisələrinin yönləndirilməsi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [Hadisələr](/az/blockchain/events.md)
- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
- [Reyestr vəziyyətinin sorğulanması](./query-ledger-state.md)
