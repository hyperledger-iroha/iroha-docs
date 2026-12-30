---
translation_locale: az
translation_source: /guide/advanced/metrics.md
translation_source_hash: 56ee8f65049625c1541eddcc079237aea261c5d3744205fb81deca0c55c85ff1
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Məhsuldarlıq və metrikalar {#performance-and-metrics}

Iroha-nın məhsuldarlığı iş yükündən, validatorların topologiyasından, şəbəkə şəraitindən və konsensus ayarlarından asılıdır. Buna görə tək bir TPS rəqəmi yalnız sabit konfiqurasiya ilə aparılmış məhsuldarlıq testinə bağlı olduqda faydalıdır.

Tutumun planlaşdırılması üçün məhsuldarlığa iş həddi kimi yanaşın:

- şəbəkə tələb olunan tranzaksiya tezliyini qəbul edir
- təsdiqləmə gecikməsi, yəni təklifin icrasından onun blokunun təsdiqlənməsinə qədər keçən vaxt, hədəf büdcəsini aşmır
- tranzaksiya növbələri məhdud qalır
- konsensus təkrarlanan raund dəyişikliklərinə və ya bərpa yollarına arxalanmır

Verilmiş qovşaq sayı, şəbəkə gecikməsi həddi və hədəf TPS üçün yerləşdirmənin yüksək, orta və ya aşağı məhsuldarlıq vəziyyətində olduğunu qiymətləndirmək üçün bu səhifədən istifadə edin.

## Nəyi ölçmək lazımdır {#what-to-measure}

Qovşağın açıq anlıq görüntüsü və Prometheus metrikalarının toplanması ilə başlayın, sonra operator autentifikasiyası tələb edən konsensus vəziyyəti üçün CLI-dən istifadə edin. Hədəf qovşaq operator açarına icazə verməlidir və açar yalnız icra zamanı yüklənir. Onun yolu mütləq yol olmalıdır və faylı yalnız sahibi oxuya bilməlidir. `kagami localnet generate` ilə yaradılmış lokal şəbəkədə istifadəyə hazır açar var:

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` eyni statusu hər konsensus zolağı üçün, `ops sumeragi evidence list` isə validatorların qeydə alınmış pozuntularını göstərir.

İctimai Taira anonim qovşaq anlıq görüntülərinin formasını öyrənmək üçün faydalıdır. Onun operator diaqnostikası Taira operatorunun açarı olmadan qəsdən əlçatan deyil:

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

İctimai test şəbəkəsindəki müşahidələrdən öz yerləşdirməniz üçün real istismar tutumunun göstəriciləri kimi istifadə etməyin.

Qovşağın nəyi göstərməsi onun konfiqurasiya faylındakı `telemetry_profile` dəyərindən asılıdır:

| Profil | `/status` | İmzalı status, zolaqlar və diaqnostika | `/metrics` | İmzalı konsensus parametrləri |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | xeyr | xeyr | xeyr | xeyr |
| `operator` (standart) | bəli | bəli | xeyr | xeyr |
| `extended` | bəli | bəli | bəli | xeyr |
| `developer` | bəli | bəli | xeyr | bəli |
| `full` | bəli | bəli | bəli | bəli |

```toml
telemetry_profile = "full"
```

`/status` və `/metrics` üçün imza lazım deyil, ona görə də onları girişə nəzarət olmadan internetə açmayın. Yaradılmış lokal şəbəkələr `extended` profilindən istifadə edir. Orada `full` seçənə qədər `ops sumeragi params` rədd edilir, lakin `iroha ledger parameter list all` eyni zəncir parametrlərini oxuyur.

## Məhsuldarlıq səviyyələri {#performance-bands}

Hədəf ötürmə qabiliyyəti `Y` TPS və gecikmə büdcəsi `L` millisaniyə olan müşahidə edilmiş test üçün bu səviyyələrdən istifadə edin. İş yükünü isinmə mərhələsini, sabit iş dövrünü və gözlənilən pik yükün ən azı bir dövrünü əhatə edəcək qədər uzun işlədin.

| Səviyyə | Şərtlər | Mənası |
| --- | --- | --- |
| Yüksək | Qəbul edilən ötürmə qabiliyyəti `Y` və ya daha yüksəkdir, təsdiqləmə gecikməsinin p95 dəyəri `0.8 * L` dəyərindən aşağıdır, növbələr tutumun 10%-dən aşağı qalır və raund dəyişikliyi/bərpa sayğacları artmır | Yerləşdirmənin tələb olunan iş yükü üçün ehtiyatı var |
| Orta | Qəbul edilən ötürmə qabiliyyəti `Y` dəyərinə yaxındır, təsdiqləmə gecikməsinin p95 dəyəri `L` dəyərindən aşağıdır, növbələr tutumun 50%-dən aşağı səviyyədə sabitdir və raund dəyişiklikləri nadirdir | Yerləşdirmə işləyir, lakin qəfil yük artımına dözümü məhduddur |
| Aşağı | Qəbul edilən ötürmə qabiliyyəti `Y` dəyərindən aşağıdır, təsdiqləmə gecikməsinin p95 dəyəri `L` dəyərini aşır, növbələr test zamanı böyüyür və ya raund dəyişikliyi/əks təzyiq sayğacları davamlı artır | Tələb olunan iş yükü ən azı bir dar yerin imkanını aşır |

Əsas qayda növbənin istiqamətidir. Göndərilən TPS təsdiqlənən TPS dəyərindən böyükdürsə və növbə böyüməyə davam edirsə, qısa ölçmələr sağlam görünsə də, yerləşdirmə həddindən artıq yüklənib.

## Qovşaqların sayı və kvorum {#node-count-and-quorum}

Validatorların sayının artması nasazlığa dözümü yaxşılaşdırır, lakin koordinasiya, imza və şəbəkədə yayma xərclərini artırır. İlk buraxılışın Sumeragi protokolu bunları tələb edir:

- dəqiq `n = 3f + 1` ölçülü səsvermə komitəsi
- `4 <= n <= 31`, yəni etibarlı ölçülər 4, 7, 10 və bu qayda ilə davam edir
- `2f + 1` ölçülü təsdiqləmə kvorumu
- müşahidəçi qovşaqlar blokları sinxronlaşdırır, lakin səs vermir və təklif irəli sürmür

| Validatorlar | Nasazlıq büdcəsi | Təsdiqləmə kvorumu | Tutum qeydi |
| --- | --- | --- | --- |
| 4 | 1 | 3 | Bir nasazlığa dözüm üçün adi minimum |
| 7 | 2 | 5 | Daha dayanıqlıdır, səs və yayılma trafiki daha çoxdur |
| 10 | 3 | 7 | Koordinasiya xərci daha yüksəkdir; şəbəkənin və giriş trafikinin tənzimlənməsi daha vacibdir |
| 31 | 10 | 21 | İlk buraxılışda ən böyük komitə; koordinasiya və imza xərcini diqqətlə ölçün |

Genezisin yaradılması və işə düşmə yoxlaması uyğun olmayan komitə ölçülərini rədd edir; buraxılışın qəbul edə bilmədiyi topologiyanın məhsuldarlığını ölçməyin.

“X qovşaq” göstəricisini qiymətləndirərkən səs verən validatorları müşahidəçilərdən ayırın. Müşahidəçi əlavə etmək adətən validatorların sayını artırmaqdan ucuz başa gəlir, lakin müşahidəçilər də blokların yayılması və sinxronlaşdırılması üçün resurs, disk və şəbəkənin ötürmə zolağını istifadə edir.

## Məhsuldarlığa təsir edən amillər {#factors-that-influence-performance}

### İş yükünün xarakteri {#workload-shape}

Hər tranzaksiyanın nə etdiyindən asılı olaraq eyni TPS ucuz və ya baha başa gələ bilər. Bunları qeyd edin:

- hər tranzaksiyadakı təlimatların sayı
- imzaların sayı və imza alqoritmləri
- tranzaksiyanın bayt ölçüsü və məzmunun açılmış ölçüsü
- oxuma/yazma nisbəti
- metaməlumatın ölçüsü və aktiv əməliyyatları
- smart müqavilə, trigger və IVM icrasının xərci
- eyni qovşaqlarda işləyən sorğu yükü

Kiçik köçürmə tranzaksiyaları müqavilələrin və ya metaməlumatın çox olduğu iş yüklərini təmsil etmir.

### Konsensusun ritmi {#consensus-cadence}

Qüvvədə olan Sumeragi parametrlərinin anlıq görüntüsündə imzalanmış dəyişməz blok ritmi və saat fərqi həddi var:

- `block_cadence_ms`
- `max_clock_drift_ms`

Onları bununla yoxlayın:

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

`block_cadence_ms` dəyəri imzalanmış genezisdə təsbit olunub və dəyişə bilməz; o, iş zamanı dəyişdirilə bilən tənzimləmə ayarı deyil. İmzalanmış genezis girişləri fərqli olan şəbəkələri yalnız ayrıca məhsuldarlıq testi ssenariləri kimi müqayisə edin. Raund dəyişiklikləri, çatışmayan məzmunun yüklənməsi və ya əks təzyiq görünməyə başladıqdan sonra daha qısa ritm adətən davamlı ötürmə qabiliyyətini artırmır, sadəcə həddindən artıq yükü daha görünən edir.

### Namizəd blokun və daxil olan trafikin limitləri {#candidate-and-ingress-bounds}

Blokun ölçüsü zəncirdəki parametrdir, ona görə də bütün validatorlar eyni limitləri tətbiq edir: tranzaksiyaların ən böyük sayı (blok parametrlərində `max_transactions`) və ən böyük məzmun (Sumeragi parametrlərində `max_block_bytes`).

Vaxt ayarlarının dəyişdirilməsi hər qovşaq üçün lokaldır. Ölçmələr problem göstərmirsə, onları təyin etməyin. Hər ayar validatorların sayına uyğun standart dəyər alır:

| Qovşaq ayarı | Nəyi idarə edir |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | Qovşağın liderdən imtina etməzdən əvvəl gözlədiyi vaxt (2000 ms, 10 və daha çox validatorla 3000 ms) |
| `sumeragi.view_timeout_max_ms` | Təkrarlanan uğursuzluqlardan sonra ən uzun gözləmə (30000 ms) |
| `sumeragi.build_timeout_ms` | Liderin blok qurmağa sərf edə biləcəyi vaxt |
| `sumeragi.rebroadcast_interval_ms` | Qovşağın konsensus vəziyyətini hansı tezliklə yenidən göndərdiyi |
| `sumeragi.fetch_retry_ms` | Çatışmayan blok gövdəsini başqa qovşaqdan istəməzdən əvvəl keçən vaxt |
| `sumeragi.sync_batch`, `sumeragi.sync_retry_ms` | Geriliyi aradan qaldıran sorğuların ölçüsü və təkrar cəhd vaxtı |
| `sumeragi.max_observers` | Qovşağın izlədiyi müşahidəçilərin sayı (64) |

Qovşaq işə düşəndə bu dəyərləri birlikdə yoxlayır və irəliləyişi dayandıra biləcək kombinasiyanı rədd edir. Hər dəfə bir dəyəri dəyişməzdən əvvəl diaqnostikanın anlıq görüntüsünü prosesin yaddaşı və aşağıdakı Sumeragi metrikaları ilə müqayisə edin:

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### Şəbəkə şəraiti {#network-conditions}

Konsensusun məhsuldarlığı bunlara həssasdır:

- validatorlar arasında RTT
- gecikmənin dəyişkənliyi və paket itkisi
- blokların məzmunu üçün ötürmə zolağının eni. Lider hər məzmunu itkiyə davamlı kodla (Reed-Solomon, RS16) kodlaşdırılmış parçalara bölür, ona görə də validatorlar blokda olduğundan daha çox bayt göndərir
- regionlar arasında asimmetrik bağlantılar
- qovşaqların bağlantısını ləngidən NAT, şəbəkə ekranı və ya retranslyator davranışı

Planlaşdırma qaydası olaraq gecikmə büdcəsini validatorlar arasında bir neçə gediş-gəlişi, həmçinin icra və diskə yazma vaxtını əhatə edəcək qədər böyük təyin edin. Şəbəkənin p95 RTT dəyəri artıq təsdiqləmə gecikməsi üçün istənilən p95 dəyərinə yaxındırsa, hədəf real deyil.

### Növbələr və qəbul limitləri {#queues-and-admission-limits}

Qəbul və növbə ayarları qovşağın qəfil yük artımına nə qədər tab gətirə biləcəyini müəyyən edir:

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- genezisdəki tranzaksiya limitləri, məsələn, imzaların, təlimatların, baytların və açılmış baytların ən böyük sayı
- `network.p2p_queue_cap_high` və `network.p2p_queue_cap_low` kimi P2P növbə limitləri

Böyük növbə tutumu həddindən artıq yükü bir müddət gizlədə bilər, lakin davamlı ötürmə qabiliyyətini artırmır. Sabit növbə sağlamdır; böyüyən növbə yığılmış işdir.

### Avadanlıq və yaddaş {#hardware-and-storage}

Yalnız lideri deyil, bütün validatorları ölçün:

- yoxlama, imzaların yoxlanması və icra zamanı CPU yüklənməsi
- növbələrin, anlıq görüntülərin və məzmunun bərpası buferlərinin yaddaşa təsiri
- blokların və anlıq görüntülərin saxlanması zamanı diskə yazma gecikməsi
- şəbəkədə göndərmə/qəbul yüklənməsi
- iş yükü istifadə etdikdə istəyə bağlı aparat sürətləndirməsi ayarları

Şəbəkənin ən yüksək gecikmələrini səs verən ən yavaş validatorun sürəti müəyyən edə bilər.

## Prometheus siqnalları {#prometheus-signals}

Metrikaların adları repozitoriyadakı [telemetriya kataloqundan](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv) götürülür. Sıraların mövcudluğu və ölçmə tezliyi yenə də yığma xüsusiyyətlərindən və `telemetry_profile` dəyərindən asılıdır, ona görə də panel hazırlamazdan əvvəl hədəf qovşaqda `/metrics` cavabını yoxlayın.

Sumeragi sıralarının `lane` etiketi var. Onun dəyəri əsas zəncir üçün `global`, zolaqlar üçün isə zolağın nömrəsidir.

Geniş yayılmış siqnallar bunlardır:

| Siqnal | Prometheus nümunələri | Nəyi izləməli |
| --- | --- | --- |
| Qəbul edilən ötürmə qabiliyyəti | `sum(rate(txs{type="accepted"}[5m]))` | Sabit iş dövründə hədəf TPS dəyərinə çatmalı və ya onu keçməlidir |
| Rəddlər | `sum(rate(txs{type="rejected"}[5m]))` | Test planı ilə izah oluna bilməlidir |
| Təsdiqləmə gecikməsi | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | p95/p99 dəyərlərini gecikmə büdcəsi ilə müqayisə edin |
| Tətbiq gecikməsi | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | Təsdiqləmədən davamlı yaddaşa yazılmaya qədər keçən vaxt; yavaş disklər onu artırır |
| İrəliləyiş | `sumeragi_committed_height`, `sumeragi_applied_height` | Yük altında hər ikisi birlikdə artmalıdır |
| Növbənin dərinliyi | `queue_size`, `sumeragi_tx_queue_depth` | Pik yük zamanı məhdud qalmalıdır |
| Növbənin dolması | `sumeragi_tx_queue_saturated` | Uzun müddət sıfırdan fərqli dəyərlər həddindən artıq yük deməkdir |
| Raund dəyişiklikləri | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Artan dəyərlər vaxt ayarları, topologiya, məzmun və ya şəbəkə problemini göstərir |
| Atılmış mesajlar | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`, `p2p_dropped_posts`, `p2p_dropped_broadcasts` | Yük zamanı atılan mesajlar adətən gecikmədəki kəskin artımları izah edir |
| Geriliyin aradan qaldırılması və çatışmayan gövdələr | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | Sabit tezlik qovşağın davamlı olaraq blokları (`sync`) və ya blok gövdələrini (`body`) əldən verdiyini bildirir |
| Dayanmış konsensus | `sumeragi_halted` | 1 dəyəri həmişə operatorun müdaxiləsini tələb edir; səbəbi `reason` etiketi göstərir |
| İmzalama | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Bu qovşağın səs verib-vermədiyini göstərir. Açarı təsbit olunmamış validatorlar imzalamır |

[`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3) versiyasından yığılmış qovşaqlarda `torii_websocket_connections_active` göstəricisi protokolun uğurla dəyişdirildiyi andan bağlantı kəsilənədək WebSocket bağlantılarını sayır. `/v1/blocks/stream` üçün `stream="blocks"`, `/v1/events/ws` üçün isə `stream="events"` seçin. Bu təlimatın əsaslandığı `ccca3ef0fa` versiyasında bu göstərici mövcud deyil.

Hazırkı lider kimi dəyər yalnız `/v1/sumeragi/status` cavabında varsa, JSON anlıq görüntüsünü Prometheus metrikaları ilə birlikdə eyni testin artefaktlarında saxlayın.

Mənbə kodunda bu sıralar üçün Grafana paneli ([`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json)) və Prometheus xəbərdarlıqları ([`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml)) var. Xəbərdarlıqlar dayanmış konsensusu, ləngimiş təsdiqləmələri, blokun tətbiqini gözləyən qovşağı və təsbit olunmamış açarı əhatə edir.

Prometheus olmadan tez baxmaq üçün `iroha_monitor` bir və ya bir neçə qovşağın vəziyyətini terminalda göstərir:

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## Qiymətləndirmə iş axını {#estimation-workflow}

1. Ssenarini müəyyən edin:
   - validatorların və müşahidəçilərin sayı
   - konsensus rejimi
   - hədəf TPS
   - təsdiqləmə gecikməsi üçün p95 və p99 büdcələri
   - tranzaksiyaların tərkibi
   - gözlənilən şəbəkə RTT dəyəri, gecikmə dəyişkənliyi və ötürmə zolağı
2. Qüvvədə olan konfiqurasiyanı qeyd edin:

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. İş yükünü hədəf TPS ilə işlədin.
4. Testin əvvəlində, ortasında və sonunda statusu və metrikaları qeydə alın.
5. Testi məhsuldarlıq səviyyələri cədvəlinə əsasən təsnif edin.
6. Səviyyə orta və ya aşağıdırsa, hər dəfə bir amili dəyişin və testi təkrarlayın.

## Məhsuldarlıq testi hesabatının şablonu {#benchmark-report-template}

Məhsuldarlıq göstəricilərini yalnız onları təkrar əldə etmək üçün kifayət qədər kontekstlə dərc edin:

- Iroha kommiti, buraxılışı və imkan bayraqları
- validatorların və müşahidəçilərin sayı
- konsensus rejimi və imzalanmış blok ritmi
- dəqiq `3f + 1` komitəsi, kvorum və müşahidəçilərin siyahısı
- zəncirdəki blok limitləri, dəyişdirilmiş `sumeragi` vaxt ayarları, `network` və `queue` hədləri
- telemetriya profili
- avadanlıq, yaddaş və OS təfərrüatları
- şəbəkə RTT dəyəri, gecikmə dəyişkənliyi, paket itkisi və ötürmə zolağı haqqında fərziyyələr
- tranzaksiyaların tərkibi və məzmunun ölçüləri
- verilən TPS və testin müddəti
- qəbul/rədd edilən TPS
- təsdiqləmə gecikməsinin p50/p95/p99 dəyərləri
- növbənin dərinliyi və dolması
- raund dəyişiklikləri, atılmış mesajlar və geriliyi aradan qaldıran sorğular
- validatorların hər biri üzrə CPU, yaddaş, disk və şəbəkə istifadəsi

Bu təfərrüatlar olmadan TPS rəqəmi əsaslandırılmamış məlumat sayılmalıdır.

## Əlaqəli səhifələr {#related-pages}

- [Izanami ilə xaos testi](./chaos-testing.md)
- [Torii son nöqtələri](../../reference/torii-endpoints.md)
- [Iroha 3-ün CLI ilə idarə edilməsi](../../get-started/operate-iroha-via-cli.md)
- [Qovşaq konfiqurasiyası üzrə istinad](../../reference/peer-config/params.md)
