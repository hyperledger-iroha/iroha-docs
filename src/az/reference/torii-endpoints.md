---
translation_locale: az
translation_source: /reference/torii-endpoints.md
translation_source_hash: 6334158abe5942cb2e173f44738a330c268b0572bf731a6a4477ac5f1b645366
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Torii son nöqtələri {#torii-endpoints}

Torii Iroha 3 üçün HTTP, SSE və WebSocket şlüzüdür. O, həm reyestrə yönəlmiş API, həm də operator son nöqtələrini təqdim edir.

Cari protokol qaydaları belədir:

- kanonik ikili format **Norito** formatıdır
- hər iki təqdimatı təklif edən son nöqtələr sorğuda `Accept` başlığı olmadıqda və ya yalnız sıfırdan fərqli keyfiyyətli `*/*` və ya `application/*` diapazonları olduqda JSON ilə cavab verir; Norito üçün `Accept: application/x-norito` göndərin
- metrikalar Prometheus formatında təqdim olunur

Tapşırıq üçün marşrut ailəsini, ona lazım olan giriş məlumatlarını və bütün marşrutlara aid ümumi qaydaları tapmaq üçün bu səhifədən istifadə edin. [Torii API konsolu](/az/reference/torii-api-console.md) sənədləşdirilmiş hər əməliyyatı parametrləri və sxemləri ilə birlikdə sadalayır.

Format təfərrüatları, məzmun tipinin razılaşdırılması, tərtibat bayraqları, sxem heşləri və Norito RPC üzrə tövsiyələr üçün [Norito üzrə istinad](/az/reference/norito.md) səhifəsinə baxın.

## Ümumi son nöqtələr {#common-endpoints}

| Son nöqtə | Format | Təyinatı |
| ---------------------------------------- | -------------- | -------------------------------------------------------------------- |
| `POST /v1/pipeline/transactions` | Norito və ya JSON | İmzalanmış tranzaksiyanı göndərir; `202` onun icra edildiyini deyil, qəbul edildiyini bildirir |
| `GET /v1/pipeline/transactions/status` | Norito və ya JSON | Bir tranzaksiya heşinin konveyerdəki statusunu oxuyur |
| `POST /v1/pipeline/transactions/batch` | Norito | Bir sorğuda bir neçə müstəqil imzalanmış tranzaksiya göndərir |
| `POST /v1/pipeline/transactions/details` | Norito və ya JSON | İmzalanmış sorğu ilə bir tranzaksiyanın tam qeydini oxuyur |
| `POST /v1/fees/quote` | JSON | İmzalanmamış tranzaksiyanın komissiya niyyəti üzrə komissiyanı təxmin edir |
| `POST /v1/query` | Norito və ya JSON | İmzalanmış reyestr sorğusunu göndərir |
| `GET /v1/events/ws` | WebSocket | Hadisə axınlarına abunə olur |
| `GET /v1/events/sse` | SSE | SSE vasitəsilə hadisə axınlarına abunə olur |
| `GET /v1/blocks/stream` | WebSocket | Təsdiqlənmiş blokları axınla ötürür |
| `GET /v1/peers` | Norito və ya JSON | Onlayn qovşaqlar; operator imzası tələb olunur |
| `GET /livez` | Mətn | Yalnız prosesin canlılığı; protokolun hazır olduğunu bildirmir |
| `GET /readyz` | Mətn | Konsensus qəbulu və mayak mühafizəsi əlçatan olduqda hazırdır; fövqəladə Fast başlanğıcı zamanı və ya konfiqurasiya edilmiş ISO 20022 körpüsü audit qeydlərini davamlı saxlaya bilmədikdə `503` |
| `GET /health` | Mətn | Torii-nin sorğulara cavab verdiyini təsdiqləyir; hazırlığı yoxlamır |
| `GET /v1/api/version`            |Mətn|Kanonik imzalanmış blokun ötürmə formatı versiyası; genezisdən əvvəl `503`|
| `GET /status` | Norito və ya JSON | Yüksək səviyyəli diaqnostik status |
| `GET /metrics` | Prometheus | Prometheus metrikalarının toplandığı son nöqtə |
| `GET /v1/schema` | JSON | Məlumat modelində hər növdən olan tiplərin sayı və nümunə üçün 64 tip adı |
| `GET /openapi.json` | JSON | Aktiv Torii HTTP marşrutları üçün OpenAPI sənədi |
| `GET /v1/parameters` | JSON | Qovşaq parametrlərinin anlıq görüntüsü |
| `GET /v1/node/capabilities` | JSON | Qovşağın imkanları və məlumat modeli haqqında metaməlumat |
| `GET /v1/accounts/capabilities` | JSON | Şəbəkə kimliyi və imza alqoritmləri; hesab olmadan oxunur |
| `GET /v1/time/now` | JSON | Fərq və etibarlılıq dərəcəsi ilə şəbəkə vaxtının anlıq görüntüsü |
| `GET /v1/time/status` | JSON | Vaxt sinxronizasiyasının diaqnostikası; operator imzası tələb olunur |

Konsensusa qəbul mümkün olduqda `/readyz` `Ready` qaytarır. Konsensus sürücüsü olmadıqda və ya dayandıqda, qovşaq fövqəladə Fast rejimində işlədikdə, yaxud aktivləşdirilmiş ISO 20022 körpüsü öz audit qeydlərini daimi yaddaşa yaza bilmədikdə o, `503` qaytarır. Trafikin buraxılmasını `/readyz` ilə tənzimləyin, yenidən işəsalma qərarını isə `/livez` əsasında verin.

SSE marşrutları `Accept: text/event-stream` başlığına cavab verir:

```http
Accept: text/event-stream
```

Yalnız başqa media tipini qəbul edən sorğu `406` ilə rədd edilir. Axını açmaq mümkün olmadıqda, məsələn, autentifikasiya uğursuz olduqda, Torii öz status kodu olan adi JSON xəta zərfini qaytarır. Hadisə və blok axınları `Last-Event-ID` üçün təkrar göndərmə jurnalı saxlamır: `/v1/events/sse` və `/v1/events/ws` yalnız abunədən sonra baş verən hadisələri çatdırır, `/v1/blocks/stream` isə abunə sorğusunda göstərilən blok hündürlüyündən davam edir. WebSocket müştəriləri `iroha-norito-v1` alt protokolunu təklif edir. Tam müştəri üçün [hadisə axını nümunəsinə](/az/cookbook/stream-events.md) baxın.

`/openapi.json` marşrutların tam siyahısı deyil, sxemdəki marşrutlar üçün yaradılmış spesifikasiyadır. Qovşaq öz yığmasına daxil olmayan əməliyyatları sənədə salmır və bəzi qoşulmuş marşrutlar, məsələn, hamıya açıq SoraFS şlüzü və hostinqdəki tətbiqlərin şlüzü sənəddə yoxdur. Marşrut müştərilərini cari sənəddən yaradın. Həmin cari sənədi yükləmək, JSON marşrutlarını sınaqdan keçirmək, curl sorğularını kopyalamaq və cari sxemdən müştəri kodu yaratmaq üçün [Torii API konsolundan](/az/reference/torii-api-console.md) istifadə edin.

Kataloqa əsaslanan hər OpenAPI əməliyyatında `x-iroha-route-auth` obyekti var. Kataloqa əsaslanan MCP alətləri eyni məlumatı `_meta["iroha/routeAuth"]` kimi təqdim edir. Hər iki təsvir `schemaVersion`, `stableRouteId`, `authentication` və `admission` sahələrini daşıyır. `1` versiyasını dəqiq format sayın: dəstəklənməyən `schemaVersion` dəyərinin autentifikasiya və ya qəbul etiketlərinin necə şərh olunmalı olduğunu təxmin etmək əvəzinə onu rədd edin. Marşrut metaməlumatı sorğu sərhədini təsvir edir; həmin sərhədin tələb etdiyi giriş məlumatlarını əvəz etmir.

## Autentifikasiyaya qısa baxış {#authentication-at-a-glance}

`authentication` etiketi marşrutun hansı giriş məlumatlarını gözlədiyini bildirir:

| `authentication` | Çağıran tərəf nə göndərir |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `unauthenticated` | Marşruta xas heç nə |
| `torii_default` | Standart olaraq heç nə; qovşaqda `torii.require_api_token` təyin edildikdə `x-api-token` başlığı |
| `canonical_account_signature` | Qeydiyyatdan keçmiş hesabın [tətbiq hesabı başlıqları](#app-account-request-protocol) |
| `optional_canonical_account_signature` | Açıq məlumat məkanları üçün heç nə, hesabın oxuya bildiyi məhdud məlumat məkanlarını da daxil etmək üçün isə tətbiq hesabı başlıqları |
| `canonical_signed_body` | Özü imzalanmış gövdə, məsələn, tranzaksiya və ya imzalanmış sorğu |
| `operator_signature` | İcazə siyahısındakı açarın [operator başlıqları](#operator-request-protocol) |
| `operator_credential_exchange` | Operator sessiyası marşrutları üçün WebAuthn qeydiyyat və ya giriş verilənləri |
| `onboarding_token` | Hesabın sponsorla ilkin qoşulması üçün `x-iroha-onboarding-token` başlığında xüsusi token |
| `identity_bound_signature` | Konkret validatorun və ya idarəetmə ilə təsdiqlənən auditorun açarı ilə operator üslublu imza |
| `protocol_handshake` | Protokolun müəyyən etdiyi giriş məlumatları, məsələn, Connect sessiya tokeni və ya SoraFS axın tokeni |
| `manifest_conditional_content` | Açıq məzmun dəsti üçün heç nə, rol və ya sponsorla məhdudlaşdırılmış dəst üçün isə tətbiq hesabı başlıqları |
| `nested_route_authentication` | MCP alət çağırışının seçdiyi marşrutun giriş məlumatları; alətin arqumentlərində ötürülür |

API tokeni bütün qovşağa aid nəzarət vasitəsidir. Aktivləşdirildikdə o, cədvəldəki giriş məlumatlarına əlavə olaraq tətbiq edilir. Yerli yekunluğu olan özəl məlumat məkanı həmişə API tokeni tələb edir.

## Canlı Taira marşrutlarını sınayın {#try-live-taira-routes}

İctimai Taira test şəbəkəsi tətbiq müştərilərinin yalnız oxuma üçün istifadə etdiyi eyni Torii JSON interfeysini təqdim edir. Bu əmrlər açar tələb etmir:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

Cari qlobal vəziyyətdən resursları oxumağa çalışın:

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

Hamıya açıq test şəbəkəsinin marşrutu `502` qaytarırsa, vaxt aşımına uğrayırsa və ya növbənin dolduğunu bildirirsə, bunu son nöqtənin əlçatanlıq problemi kimi qəbul edin və müştəri kodunuzu sazlamazdan əvvəl bir qədər sonra yenidən cəhd edin.

## Konsensus və icra mühiti son nöqtələri {#consensus-and-runtime-endpoints}

Aşağıdakı bütün Sumeragi marşrutları operatorun sorğu imzasını tələb edir. Dəlil marşrutlarından başqa hamısı, əlavə olaraq, telemetriya aktiv olan yığma və bu marşrutları açan [telemetriya profili](#telemetry-profiles) tələb edir.

| Son nöqtə | Format | Təyinatı |
| --------------------------------- | -------------- | ------------------------------------------------------- |
| `GET /v1/sumeragi/status` | Norito və ya JSON | Reducer modulunun idarə etdiyi mötəbər konsensus statusu |
| `GET /v1/sumeragi/diagnostics` | JSON | Mötəbər sayılmayan konveyer, növbə və zolaq diaqnostikası |
| `GET /v1/sumeragi/status/sse` | SSE | Mötəbər konsensus statusunun fasiləsiz axını |
| `GET /v1/sumeragi/lanes` | Norito və ya JSON | Təsdiqlənmiş zolaqlar və hər zolağın bu qovşaqdakı nüsxəsi |
| `GET /v1/sumeragi/consensus-keys` | JSON | Aktiv konsensus açarları |
| `GET /v1/sumeragi/bls-keys` | JSON | Aktiv BLS konsensus açarları |
| `GET /v1/sumeragi/params` | JSON | Cari zəncirdaxili Sumeragi parametrləri |
| `GET /v1/sumeragi/evidence` | JSON | Dəlil qeydləri; sorğu sətri ilə süzmək olar |
| `GET /v1/sumeragi/evidence/count` | JSON | Dəlil qeydlərinin sayı |

Cari dövrə, lider, kilid və təsdiqlənmiş hündürlük statusun anlıq görüntüsündəki sahələrdir. Yekunluğu validatorlar dəstindən kənarda yoxlamaq üçün operator diaqnostikası əvəzinə `/v1/bridge/finality/*` sübutlarından istifadə edin.

İcra mühitinin yenilənməsi idarəetmə ilə təsdiqlənən dəyişikliklər dəstidir. Aşağıdakı marşrutlar heç vaxt onu aktivləşdirmir: onlar lokal imzalama üçün təklif və attestasiya layihələri hazırlayır, şəbəkə isə razılıq verilmiş dəyişikliklər dəstini onun qüvvəyə minmə hündürlüyündə tətbiq edir.

| Son nöqtə | Autentifikasiya | Təyinatı |
| --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `GET /v1/runtime/abi/active` | Hesab imzası | Aktiv IVM ABI versiyası |
| `GET /v1/runtime/abi/hash` | Yoxdur | Aktiv IVM ABI heşi |
| `GET /v1/runtime/metrics` | Hesab imzası | İcra mühiti metrikalarının anlıq görüntüsü |
| `GET /v1/runtime/release` | Operator imzası | Bu qovşağın buraxılışı və onun cari və planlaşdırılmış seçimləri icra edə bilib-bilmədiyi |
| `GET /v1/runtime/upgrades` | Operator imzası | Təsdiqlənmiş icra mühiti seçimi və qeyd edilmiş bütün dəyişikliklər dəstləri |
| `POST /v1/runtime/upgrades/draft` | Operator imzası | Bu buraxılışla gələn əlavəni aktivləşdirən dəyişikliklər dəstinin layihəsini hazırlayır |
| `POST /v1/runtime/upgrades/propose` | Operator imzası | Dəyişikliklər dəstini planlaşdıran SORA Parlamenti təklifinin layihəsini hazırlayır |
| `POST /v1/runtime/upgrades/attest/{id}` | Operator imzası | Bu validatorun buraxılışının planlaşdırılmış dəyişikliklər dəstini dəstəklədiyi barədə bəyanatının layihəsini hazırlayır |
| `POST /v1/runtime/upgrades/cancel/{id}` | Operator imzası | Planlaşdırılmış dəyişikliklər dəstini geri götürən təklifin layihəsini hazırlayır |
| `POST /v1/runtime/migrations/draft` | Operator imzası | Yaddaş miqrasiyasının bir addımının layihəsini hazırlayır |
| `GET /v1/runtime/containments` | Operator imzası | Fövqəladə məhdudlaşdırmalar və onların statusu |
| `GET /v1/runtime/boundaries` | Operator imzası | Tarixçə sərhədləri: qəbulun istinad nöqtəsi, işəsalma üçün minimum hədlər və nəzarət nöqtələri |
| `GET /v1/runtime/checkpoint/package` | Operator imzası | Bu qovşağın yeni qovşağa təqdim etdiyi nəzarət nöqtəsi paketinin təsviri |

## Tətbiq və SORA Nexus marşrut ailələri {#app-and-sora-route-families}

Torii tətbiqlərə yönəlmiş funksiyalar dəsti ilə yığıldıqda eksplorerlər, SORA xidmətləri, körpü axınları, sübutlar və saxlama üçün əlavə JSON ailələri təqdim edir. Standart qovşaq yığmasına bu funksiyalar dəsti daxildir, lakin ailə yalnız şəbəkədə uyğun vəziyyət və ya xidmət olduqda faydalı cavab verir.

`/openapi.json` yaradılmış tətbiq API kataloqunda qeydiyyatdan keçmiş marşrutları təsvir edir; o, prosesin qoşduğu hər marşrut üçün deyil, yalnız özündə olan yazılar üçün mötəbər mənbədir. Xüsusilə, hamıya açıq lokal SoraFS CID və well-known marşrutları həmin yaradılmış sənəddən kənarda qoşulur və birbaşa yoxlanmalıdır.

Aşağıdakı cədvəllər bütün ailələri tapşırığa görə qruplaşdırır. “Hesab” [tətbiq hesabı başlıqlarını](#app-account-request-protocol), “istəyə bağlı hesab” imzasız sorğunun yalnız açıq məlumat məkanlarını gördüyünü, “operator” [operator başlıqlarını](#operator-request-protocol), “yoxdur” isə yalnız bütün qovşağa aid API tokeninin tətbiq edildiyini bildirir. Hər ailənin qalan marşrutları [API konsolunda](/az/reference/torii-api-console.md) sadalanır.

Adında `draft`, `prepare`, `plan`, `propose` və ya `instructions` olan marşrutlar çağıran tərəfin yoxlayıb lokal olaraq imzalaması üçün imzalanmamış təlimat və ya tranzaksiya qaytarır. Torii heç vaxt şəxsi açar qəbul etmir.

### Hesablar, adlar və kimlik {#accounts-names-and-identity}

| Marşrut ailəsi | Autentifikasiya | Təyinatı və əsas marşrutlar |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/accounts/*` | İstəyə bağlı hesab | Hesabları sadalayır və bir hesabın aktivlərini, tarixçəsini, tranzaksiyalarını, rollarını və icazələrini oxuyur; `/v1/accounts/{uaid}/portfolio` bir universal hesab ID-sinin hesabları üzrə aktivləri cəmləyir |
| `/v1/accounts/{account_id}/signing-key` | Yoxdur | Hesab zəncirdənkənar imza açarını qeydiyyatdan keçiribsə, onu oxuyur |
| `/v1/accounts/onboard/*` | İlkin qoşulma tokeni | Komissiyalarını sponsorun ödədiyi hesab yaradır; `/v1/accounts/onboarding/readiness` xidmətin hazır olub-olmadığını bildirir |
| `/v1/accounts/faucet/*` | İş sübutu tapmacası | Faucet xidməti olan şəbəkədə sınaq vəsaiti istəyir; `/v1/accounts/faucet/puzzle` marşrutundan başlayın |
| `/v1/accounts/recovery/*` | Hesab | Qəyyumları təyin edir, itirilmiş kontrollerin əvəz edilməsini təklif edir, ona razılıq verir, onu ləğv edir və ya yekunlaşdırır |
| `/v1/aliases/*` | Hesab; `resolve` və `by-account` üçün istəyə bağlı hesab | Hesab ləqəblərinin hesabını müəyyən edir, ləqəbin qurulmasını, yenilənməsini və avtomatik yenilənməsini planlaşdırır |
| `/v1/sns/*` | Yoxdur | SORA Name Service adlarını və şəkilçi siyasətlərini oxuyur |
| `/v1/identifiers/*`, `/v1/identifier-policies` | Hesabı müəyyən etmək üçün hesab; siyasətlər və qəbzlər üçün yoxdur | Şifrələnmiş identifikatora, məsələn, telefon nömrəsinə görə hesabı dərc edilmiş siyasət əsasında müəyyən edir |
| `/v1/multisig/*` | Hesab | Çoximzalı təklifləri irəli sürür, onlara razılıq verir, onları ləğv edir və sorğulayır |
| `/v1/roles` | İstəyə bağlı hesab | Rolları və onların icazələrini sadalayır |
| `/v1/space-directory/*` | Oxumaq üçün istəyə bağlı hesab; layihə hazırlamaq üçün hesab | Universal hesab ID-sini məlumat məkanlarına bağlayan manifestləri oxuyur və ya onların layihəsini hazırlayır |

### Aktivlər və ödənişlər {#assets-and-payments}

| Marşrut ailəsi | Autentifikasiya | Təyinatı və əsas marşrutlar |
| --------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `/v1/domains` | İstəyə bağlı hesab | Domenləri sadalayır və sorğulayır |
| `/v1/assets/*` | İstəyə bağlı hesab; `transfer` üçün hesab | Aktiv təriflərini, aktiv saxlayanları və hərəkətləri oxuyur, aktiv ləqəblərini müəyyən edir, köçürməni hazırlayır və ya göndərir |
| `/v1/nfts`, `/v1/rwas` | İstəyə bağlı hesab | NFT və real dünya aktivi lotlarını sadalayır və sorğulayır |
| `/v1/nft-offers/*` | Yoxdur | Birdəfəlik NFT satış təkliflərini və daxili NFT bazarının əlçatan olub-olmadığını oxuyur |
| `/v1/bonds/*` | Yoxdur | İstiqrazları və onları saxlayanların hüquqlarını oxuyur |
| `/v1/confidential/assets/{definition_id}/transitions` | Yoxdur | Konfidensial aktivin siyasət keçidlərini oxuyur |
| `/v1/controls/asset-transfer/query` | Hesab | Aktiv köçürməsinə tətbiq olunan dondurma və limit nəzarətlərini oxuyur |
| `/v1/repo/agreements` | Siyahı üçün yoxdur; sorğulamaq üçün hesab | Repo sazişlərini sadalayır |
| `/v1/subscriptions/*` | Oxumaq üçün yoxdur; dəyişmək üçün hesab | Planları və abunələri oxuyur, istifadəni qeyd edir, haqqı tutur, abunəni dayandırır, davam etdirir və ya ləğv edir |
| `/v1/retail/recipients/*` | Hesab | Operatorun konfiqurasiya etdiyi bank marşrutları vasitəsilə ödəniş alanı axtarır |
| `/v1/fees/quote`, `/v1/fee-sponsor-programs/by-id`, `/v1/fee-sponsor-enrollments/by-id` | Hesab | Tranzaksiyanın komissiya niyyəti üzrə komissiyanı təxmin edir, komissiya sponsorluğu proqramlarını və onlara qoşulmaları oxuyur |
| `/v1/validation-fee/*` | Hesab | Yoxlama komissiyalarını təxmin edir, hesabın aylıq statusunu, hesabatlarını, qəbzlərini və idarəetmə təkliflərini oxuyur |
| `/v1/kagemusha/*` | Hesab | Oflayn nağd pul pulqabısını qoşur, onun yükləmə qəbzlərini və reyestrdəki yekunluğunu bərpa edir |
| `/v1/iso20022/*` | Operator, əlavə olaraq iştirakçı və ya audit rolu | [ISO 20022 mesajlarını](#iso-20022-bridge) göndərir və izləyir |

### Tranzaksiyalar, tarixçə və sübutlar {#transactions-history-and-proofs}

| Marşrut ailəsi | Autentifikasiya | Təyinatı və əsas marşrutlar |
| --------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/v1/pipeline/*` | Göndərmək üçün imzalanmış gövdə; `status` üçün yoxdur; bərpa və ilkin yoxlama üçün operator | Tranzaksiyaları göndərir və onları konveyer boyunca izləyir |
| `/v1/transactions/query` | İstəyə bağlı hesab | Təsdiqlənmiş tranzaksiyaları ən yenidən başlayaraq sorğulayır |
| `/v1/explorer/*` | İstəyə bağlı hesab; `metrics` üçün hesab | Hesabların, aktivlərin, domenlərin, blokların, tranzaksiyaların və təlimatların [eksplorer görünüşləri](#ledger-visibility-and-explorer-cursors), SSE axınları ilə birlikdə |
| `/v1/ledger/*` | `headers`, `state` və `state-proof` üçün yoxdur; bloklar və blok sübutları üçün hesab | Blok başlıqlarını, vəziyyət köklərini və yazının bloka aid olduğunu göstərən sübutları oxuyur |
| `/v1/bridge/finality/*` | Yoxdur | Validatorlar dəstindən kənardakı müştərinin yoxlaya bildiyi yekunluq sübutlarını və dəstlərini oxuyur |
| `/v1/proofs/*` | Bir sübut üçün yoxdur; sorğulamaq üçün imzalanmış gövdə; `retention` üçün operator | Yoxlanmış sübutların qeydlərini oxuyur |
| `/v1/zk/*` | Açarlar, sübutlar və teqlər üçün yoxdur; qalanları üçün hesab | Yoxlama açarlarını və sübut qeydlərini oxuyur, sübut qoşmalarını saxlayır və sübutlar toplusunu yoxlayır |
| `/v1/privacy/*` | `capabilities` üçün hesab; etimadnamə vermək üçün emitentin giriş məlumatları | Məxfilik protokollarının imkanlarını oxuyur və yerləşdirmədə emitent konfiqurasiya edildikdə anonim etimadnamələr verir |
| `/v1/triggers/*` | `completed` üçün operator; həyat dövrü sübutları üçün yoxdur | Triggerlərin tamamlanmış icralarını və həyat dövrü sübut girişlərini oxuyur |
| `/v1/amx/debit-approval/{height}` | `CanReadAllLedgerData` icazəsi olan hesab | Məlumat məkanları arasında atomik tranzaksiyanın silinmə razılığını bir hündürlükdə sübut edir |

### Müqavilələr, idarəetmə və tətbiqlər {#contracts-governance-and-applications}

| Marşrut ailəsi | Autentifikasiya | Təyinatı və əsas marşrutlar |
| --------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/contracts/*` | Fəaliyyət, hadisələr və yekun cəmlər üçün istəyə bağlı hesab; `state` üçün yoxdur; qalanları üçün hesab | [Smart müqavilələri](/az/blockchain/smart-contracts.md) çağırır, simulyasiya edir, onların oxuma funksiyalarını icra edir və onları təhlil edir |
| `/v1/gov/*` | Marşrutların əksəriyyəti üçün hesab; anonim bülletenlər üçün yoxdur | Referendumları, kilidləri və səs sayımlarını oxuyur, Parlament təkliflərinin və keçidlərinin layihələrini hazırlayır, səs verir; `/v1/gov/stream` yenilikləri axınla ötürür |
| `/v1/ministry/agenda/proposals/*` | Hesab | İnformasiya Nazirliyi üçün gündəlik təkliflərinin layihələrini hazırlayır və təklifləri oxuyur |
| `/v1/musubi/*` | Hesab | `queries/` altında Musubi paket reyestrini sorğulayır, `instructions/` altında onun təlimatlarını qurur |
| `/v1/games/*` | Yoxdur | Dəstəklənən oyun profillərini, sessiyaları və sessiya sübutlarını oxuyur |
| `/v1/ram-lfe/*` | Siyasətlər üçün yoxdur; icra üçün hesab | [Gizli funksiyalı proqramları](/az/blockchain/ram-lfe.md#torii-routes) icra edir və onların qəbzlərini yoxlayır |
| `/v1/soracles/*` | Yoxdur | Orakul məlumat axınlarını, onların tarixçəsini və ən son DeFi attestasiyasını oxuyur |
| `/v1/connect/*` | Connect sessiya tokenləri | Tətbiq və pulqabı arasında [Iroha Connect](/az/cookbook/wallet-connect.md) sessiyaları yaradır və onların WebSocket çərçivələrini ötürür |
| `/v1/kaigi/*` | Bax: [Kaigi sessiyaları](#kaigi-sessions) | Görüş qeydlərini, siqnalizasiya metaməlumatını və retranslyatorların vəziyyətini oxuyur |
| `/v1/notify/devices` | Hesab | Cihazı push bildirişləri üçün qeydiyyatdan keçirir və ya silir |
| `/v1/webhooks/*` | Operator | Webhook qeydiyyatdan keçirir, sadalayır və ya silir |
| `/v1/mcp` | Seçilmiş alətin marşrutundakı ilə eyni | Torii marşrutlarını Model Context Protocol alətləri kimi təqdim edir; standart profil `read_only`-dir və operator marşrutlarını gizlədir |

### SORA Nexus, körpülər və yaddaş {#nexus-bridges-and-storage}

| Marşrut ailəsi | Autentifikasiya | Təyinatı və əsas marşrutlar |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/nexus/*` | Həyat dövrü, steykinq və açıq zolaqlar üçün yoxdur; məxfi hesablaşma üçün hesab və ya kimliyə bağlı imza | Məlumat məkanlarının həyat dövrünü, validatorları, steyki və gözləyən mükafatları oxuyur; steykinqi hazırlayır; məxfi hesablaşmaları və məxfi mübadilələri həyata keçirir |
| `/v1/sccp/*` | Yoxdur | SCCP yüngül müştərilərini, komitələri, mesajları, sübutları, nəzarət vasitələrini və idarəetmənin hazırlığını oxuyur |
| `/v1/da/*` | Manifestlər, kommitmentlər və siyasətlər üçün yoxdur; qəbul etmək və ya sübut etmək üçün hesab | [Məlumat əlçatanlığı](/az/blockchain/sora-nexus-services.md) məzmunlarını qəbul edir, onların kommitmentlərini sübut edir və ya yoxlayır |
| `/v1/sorafs/*` | Tapşırıqdan asılıdır | Saxlanılan məzmunu bərkidir, dərc edir, bərpa edir və audit edir; provayderləri tapır; apellyasiyaları, moderasiyanı, ödəniş hesablarını və şəffaflıq hesabatlarını izləyir |
| `/routing/v1/*` | Yoxdur | Məzmun ID-sinin provayderlərini və ya qovşağın ünvanlarını tapır |
| `/sorafs/cid/{cid}`, `/.well-known/sorafs/manifest` | Yoxdur | SoraFS məzmununu bu qovşaqdan təqdim edir |
| `/v1/evidence/*` | Təyin edilmiş jüri üzvünün, auditorun və ya rəyçinin hesabı | SoraFS moderasiya dəlillərini vaxtı məhdud sessiya, hüquqi saxlama tələbləri və giriş jurnalı altında göstərir |
| `/v1/soracloud/*` | Hesab; açıq axtarış üçün yoxdur | SoraCloud xidmətlərini, tətbiqlərini, agentlərini, modellərini və təlim işlərini yerləşdirir və işlədir |
| `/v1/content/{bundle}/{path}` | Dəstin manifestindən asılıdır | Zəncirdaxili məzmun dəstindən fayl təqdim edir |
| `/api/*`, `/v1/app-api/*`, `/v1/api/cid/*` | Hostinqdəki xidmət müəyyən edir | Sorğuları SoraCloud-da yerləşən tətbiqə yönləndirir |
| `/v1/soradns/directory/*` | Yoxdur | SoraDNS həlledicilərinin ən son kataloqunu və onun hadisələrini oxuyur |
| `/v1/vpn/*` | Hesab; `profile` üçün yoxdur | SoraNet VPN sessiyalarının qiymətini təxmin edir, sessiyaları açır və onların qəbzlərini oxuyur |
| `/v1/soranet/privacy/*` | Operator | Retranslyatorlardan məxfiliyi qoruyan telemetriya toplayır |

SCCP SORA-nın zəncirlərarası protokoludur. Onun marşrutları yalnız təsdiqlənmiş vəziyyəti oxuyur; köçürmə üçün Parlamentin aktivləşdirdiyi marşrut lazımdır və protokolun real istismar üçün yararlılığı təsdiqlənməyib.

### Qovşağın istismarı {#node-operation}

| Marşrut ailəsi | Autentifikasiya | Təyinatı və əsas marşrutlar |
| ------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/v1/node/*` | `capabilities` üçün yoxdur; proyeksiyalar üçün operator və ya hesab | Qovşağın ABI versiyasını, məlumat modelinin versiyasını və sorğu imkanlarını oxuyur |
| `/v1/configuration`, `/v1/policy` | Operator | Qovşağın aktiv konfiqurasiyasını və qəbul siyasətini oxuyur |
| `/v1/operator/auth/*` | WebAuthn və ya giriş məlumatlarını idarə etmək üçün operator | Operatorun təhlükəsizlik açarlarını qeydiyyata alır və [operator sessiyalarını](#operator-request-protocol) açır |
| `/v1/telemetry/*` | Yoxdur | Qovşaq telemetriyasının ən son anlıq görüntüsünü oxuyur və ya şəbəkənin canlı telemetriyasını axınla ötürür |
| `/v1/sumeragi/*`, `/v1/runtime/*` | Bax: [konsensus və icra mühiti](#consensus-and-runtime-endpoints) | Konsensusu müşahidə edir və icra mühitinin yenilənməsini hazırlayır |
| `/v1/debug/*`, `/debug/pprof/profile` | Operator | Məlumat məkanları arasında sübut keşini təhlil edir; CPU profilinin çıxarılması üçün `profiling-endpoint` funksiyası olan yığma lazımdır |

### Konveyer statusunun oxunma limitləri {#pipeline-status-read-limits}

`GET /v1/pipeline/transactions/status` resurs limitlərinə görə oxumanı rədd edə bilər:

- **413, `history_read_exceeds_request_budget`:** Tələb olunan tarixçə elementi sorğunun büdcəsini aşır. `details.field` resursu, `details.actual` tələb olunan miqdarı, `details.expected` isə limiti göstərir. Cavabda təkrar cəhd göstərişi yoxdur; eyni sorğunu eyni büdcə ilə təkrarlamaq bu limiti aradan qaldırmır.
- **429:** Lokal oxuma tutumu sorğunun tamamlanmasına imkan vermədi. Yenidən cəhd etməzdən əvvəl `Retry-After` və ona uyğun `details.retry_after_seconds` göstərişi qədər gözləyin.

Bu rəddlərin heç biri tranzaksiyanın olmadığını və ya icranın son nəticəsini sübut etmir.

## Kolleksiya sorğuları {#collection-queries}

`/v1/accounts`, `/v1/assets/definitions`, `/v1/nfts`, `/v1/transactions/query` və `/v1/subscriptions` kimi kolleksiya sadalayan marşrutlar bir sorğu dilindən istifadə edir. İdarəetmə parametrlərini `GET` marşrutuna sorğu parametrləri kimi, uyğun `POST .../query` marşrutuna isə JSON üzvləri kimi göndərin.

| İdarəetmə parametri | Mənası |
| --------------- | -------------------------------------------------------------------------------------------- |
| `filter` | Sətir sahələri üzrə şərt, ən çoxu 32 KiB |
| `sort` | Vergüllə ayrılmış ən çoxu 8 sahə; əvvəldəki `-` azalan sıra ilə düzür |
| `select` | Qaytarılacaq ən çoxu 64 sahə |
| `limit` | Səhifədəki sətirlər; operator dəyişməyibsə, standart dəyər 100, ən böyük dəyər 500-dür |
| `cursor` | Əvvəlki səhifənin `next_cursor` dəyəri |
| `include_total` | Uyğun gələn bütün sətirləri sayır və sayı `total` kimi qaytarır |
| `aggregate` | Yalnız `POST`: sətirləri qruplaşdırır və `count`, `sum`, `min`, `max`, `avg` və ya `distinct_count` hesablayır |

Filtr sahələri `=`, `!=`, `<`, `<=`, `>`, `>=`, `in`, `not in`, `is null` və ya `exists()` ilə müqayisə edir, şərtləri isə `and`, `or` və `not` ilə birləşdirir. Cavabın quruluşu həmişə eynidir:

```json
{ "items": [], "next_cursor": null }
```

`next_cursor` `null` olana qədər davam edin. Səhifə qısa və ya boş olsa da, növbəti səhifəsi ola bilər. Tranzaksiyalar, hesab tarixçəsi, aktiv hərəkətləri və müqavilə hadisələri kimi tarixçə kolleksiyaları əvvəlcə ən yeni sətirləri qaytarır və `sort`, `include_total` və `aggregate` parametrlərini rədd edir.

Torii heç nəyi səssizcə nəzərdən qaçırmır: naməlum parametr, kolleksiyanın təqdim etmədiyi sahə və ya səhv formatlı dəyər `400` qaytarır və cavabda idarəetmə parametrini göstərən kod olur, məsələn, `invalid_filter` və ya `invalid_cursor`. Həddindən artıq sətri yoxlayan sorğu `query_scan_limit_exceeded` xətası ilə uğursuz olur; filtri daraldın. Hər kolleksiyanın sahələri [kolleksiya sorğusu spesifikasiyasında](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md) sadalanır.

Bu kolleksiyalar vahid sorğu dili və səhifə zərfindən istifadə edir. Hər iki metod mövcud olduqda `GET` və `POST …/query` eyni sorğu semantikasına malikdir və `aggregate` parametrini yalnız `POST` qəbul edir. Repo müqavilələri üçün `POST` kanonik hesab imzası tələb edir, `GET` isə imzasız oxumalara icazə verir:

| Kolleksiya | Siyahı | Sorğu |
| --- | --- | --- |
| domenlər | `GET /v1/domains` | `POST /v1/domains/query` |
| hesablar | `GET /v1/accounts` | `POST /v1/accounts/query` |
|aktivlərin tərifləri |`GET /v1/assets/definitions` |`POST /v1/assets/definitions/query` |
|NFTs |`GET /v1/nfts` |`POST /v1/nfts/query` |
| RWA lotları | `GET /v1/rwas` | `POST /v1/rwas/query` |
|Hesab balansları |`GET /v1/accounts/{account_id}/assets` |`POST /v1/accounts/{account_id}/assets/query` |
|aktivlərin sahibləri |`GET /v1/assets/{definition_id}/holders` |`POST /v1/assets/{definition_id}/holders/query` |
| aktiv hərəkətləri | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
|əməliyyatlar | — |`POST /v1/transactions/query` |
|Hesab əməliyyatları |`GET /v1/accounts/{account_id}/transactions` |`POST /v1/accounts/{account_id}/transactions/query` |
|repo müqavilələri |`GET /v1/repo/agreements` |`POST /v1/repo/agreements/query` |
|Hesab icazələri |`GET /v1/accounts/{account_id}/permissions` |`POST /v1/accounts/{account_id}/permissions/query` |
|abunə planları |`GET /v1/subscriptions/plans` |`POST /v1/subscriptions/plans/query` |
| abunəliklər | `GET /v1/subscriptions` | `POST /v1/subscriptions/query` |
|UAID manifestləri |`GET /v1/space-directory/uaids/{uaid}/manifests` |`POST /v1/space-directory/uaids/{uaid}/manifests/query` |
|Hesab hərəkətləri |`GET /v1/accounts/{account_id}/history` |`POST /v1/accounts/{account_id}/history/query` |
|müqavilə fəaliyyəti |`GET /v1/contracts/activity` |`POST /v1/contracts/activity/query` |
| müqavilə hadisələri | `GET /v1/contracts/events` | `POST /v1/contracts/events/query` |
| istiqrazlar | `GET /v1/bonds` | — |
| istiqraz hüquqları | `GET /v1/bonds/{bond_id}/entitlements` | — |

İcazə sətirləri birbaşa və rollardan miras alınmış icazələr də daxil olmaqla `name` və `payload` ehtiva edir. Abunə planları `id`, `provider`, `billing` və `pricing` ehtiva edir. Abunəliklər `id`, `owned_by`, kiçik hərfli `status`, onların vəziyyət sahələri, `invoice` və `plan` olan düz sətirlərdir. UAID manifest qeydləri `items` daxilindədir; UAID yolu və kursoru məhdudlaşdırır.

## Hesabın autentifikasiyası, görünmə və eksplorer kursorları {#account-authentication-visibility-and-explorer-cursors}

### Tətbiq hesabı sorğu protokolu {#app-account-request-protocol}

<FlowScene name="signedRequest">

1. Müştəri sorğu baytlarını bir şəbəkə üçün qurur və imzalayır.
2. Sorğu hesabı, açıq açarı, imzanı, vaxtı və nonce dəyərini daşıyır.
3. Torii açarın hesaba aid olduğunu, imzanın etibarlı olduğunu və sorğunun vaxtının keçmədiyini və təkrar olmadığını yoxlayır.
4. Torii yalnız bu hesabın görə biləcəyi məlumat məkanlarını oxuyur.
5. Müştəri nəticəni alır.

</FlowScene>

Tətbiqlərə yönəlmiş marşrutlar ya autentifikasiya başlıqları olmayan sorğunu, ya bir birbaşa tək açarlı sübutu, ya da bir çoximzalı təsdiq strukturunu qəbul edir. Hər autentifikasiya başlığı ən çoxu bir dəfə olmalıdır.

Birbaşa sübut üçün beş başlığın hamısını birlikdə göndərin:

- `X-Iroha-Account`: hesab ünvanının dəqiq kanonik, kiçik hərfli `0x` onaltılıq forması və ya aktiv kanonik ASCII hesab ləqəbi. I105 mətni HTTP sahəsinin dəyəri kimi təhlükəsiz deyil; həmin hesab üçün kanonik onaltılıq yazılışdan istifadə edin.
- `X-Iroha-Public-Key`: imzalayanın açıq açarının alqoritm teqi olmayan kanonik baytları, doldurmalı ciddi base64 formatında. Hesab ID-si kontrollerin kommitmentidir və açarı ehtiva etmir, ona görə sorğu açarı təqdim etməlidir.
- `X-Iroha-Signature`: doldurmalı ciddi base64 formatında imza məzmunu.
- `X-Iroha-Timestamp-Ms`: konfiqurasiya edilmiş saat fərqi pəncərəsi daxilində, millisaniyə ilə kanonik işarəsiz onluq Unix vaxt nişanı.
- `X-Iroha-Nonce`: təkrar göndərmə pəncərəsi daxilində unikal olan, 1-dən 256-ya qədər çap edilə bilən ASCII baytı (`0x21` ilə `0x7e` arasında).

Qeydiyyatdan keçmiş tək açarlı kontroller dəqiq bu baytları imzalayır:

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

Kanonik sorğu sətri belə qurulur: xam sorğu sətri `application/x-www-form-urlencoded` kimi təhlil edilir (`+` boşluq deməkdir), cütlərinin faiz kodlaşdırması açılır, cütlər `(key, value)` üzrə sıralanır və yenidən forma kodlaşdırması ilə yazılır. Protokol ən çoxu 64 dekodlaşdırılmış cüt və 64 KiB xam sorğu mətni qəbul edir. Gövdə baytlarını məhz ötürüldüyü kimi heşləyin. Sabit 32 baytlıq şəbəkə ID-si ilə böyük hərflərlə yazılmış metod arasına ayırıcı qoymayın.

V1 yoxlayıcısı təhlildən əvvəl metod tokenini 32 baytla, faizlə kodlaşdırılmış sorğu yolunu 64 KiB ilə, birbaşa hesab kimliyini isə 36 KiB ilə məhdudlaşdırır. Hesab ləqəbləri üçün daha sərt struktur limiti var: üç ad seqmenti və onların ayırıcıları. Həddin aşılması imza yoxlanmazdan və mənbənin ölçüsünə uyğun yaddaş ayrılmazdan əvvəl autentifikasiyanı uğursuz edir.

Şəbəkə `iroha.account.signing_key.v1` əlavəsini aktivləşdirdikdən sonra hesab ayrıca zəncirdənkənar imza açarını qeydiyyatdan keçirə bilər. Belə hesab Torii sorğularını yalnız həmin açarla autentifikasiya edir: kontrollerinin imzaladığı sorğular və çoximzalı təsdiq strukturları rədd edilir. Bu halda imza təkcə sorğu baytlarını deyil, sorğunu əhatə edən və məqsədə bağlı zərfi əhatə edir. Qeydiyyatdan keçmiş açarı və onun nəslini `GET /v1/accounts/{account_id}/signing-key` ilə oxuyun, zərf üçün isə [imza açarı spesifikasiyasına](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md) baxın.

Çoximzalı kontroller isə `X-Iroha-Witness` başlığını doldurmalı ciddi base64 formatında kanonik Norito kimi göndərməli və `X-Iroha-Public-Key`, `X-Iroha-Signature`, `X-Iroha-Timestamp-Ms` və `X-Iroha-Nonce` başlıqlarını buraxmalıdır. Bu formada `X-Iroha-Account` məcburi deyil; göndərildikdə o, təsdiq strukturundakı `subject_account` dəyərinə bərabər olmalıdır. `CanonicalRequestWitnessV1` strukturunda `schema_version`, `subject_account`, `timestamp_ms`, `nonce`, dəqiq şəbəkə üçün sorğu baytlarının gövdə daycestinə qədər olan, lakin təzəlik sahələrini daxil etməyən Iroha `Hash` dəyəri, ən çoxu 64 üzv imzası və hesabın çoximzalı siyasəti olur. Hər imza öz üzvünü artan sıra ilə indekslə göstərir. Hər üzv həmin məzmunun imzalar və siyasət olmadan kanonik Norito kodlaşdırmasını imzalayır. Torii siyasətin hesab kommitmentinə uyğun olduğunu yoxlayır və yoxlanmış üzvlər bu siyasətin tələblərini ödəməlidir. Kodlaşdırılmış təsdiq strukturunun ölçüsü 1 MiB ilə məhdudlaşır.

Autentifikasiya başlıqlarının verilməməsi anonim girişi seçir. Natamam, qarışıq, təkrarlanan, düzgün qurulmamış, köhnəlmiş və ya təkrar göndərilmiş hər hansı sübutun verilməsi autentifikasiyanı uğursuz edir; bu halda heç vaxt anonim görünməyə keçilmir.

### Operator sorğu protokolu {#operator-request-protocol}

Operator autentifikasiyası tələb edən kimi işarələnmiş marşrutlar hər biri bir dəfə verilən dörd başlığın hamısını tələb edir:

- `x-iroha-operator-public-key`: kanonik Iroha multihash açıq açarı.
- `x-iroha-operator-timestamp-ms`: millisaniyə ilə kanonik işarəsiz onluq Unix vaxt nişanı.
- `x-iroha-operator-nonce`: həmin açar üçün təkrar göndərmə pəncərəsi daxilində unikal olan, 1-dən 256-ya qədər çap edilə bilən ASCII baytı.
- `x-iroha-operator-signature`: doldurmalı ciddi base64 formatında imza məzmunu.

Başlıq dəyərlərinin kənarlarında boşluq olmamalıdır. Operator açarı bunu imzalayır:

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

Yol, sorğu sətri, gövdə, vaxt nişanı və nonce qaydaları tətbiq protokolunun istifadə etdiyi eyni kanonik qaydalardır. Açar `[torii.operator_signatures]` tərəfindən də qəbul edilməlidir: onu `allowed_public_keys` siyahısına əlavə edin və ya qovşağın açarından istifadə edərkən `allow_node_key` ayarını açıq şəkildə aktivləşdirin. Təkrar göndərmə keşi dolduqda sorğu şübhəli hal kimi `503 Service Unavailable` ilə rədd edilir.

Sorğunun dəqiq imzası həmişə məcburidir. `[torii.operator_auth].enabled = true` olduqda hər adi operator marşrutu etibarlı `x-iroha-operator-session` da tələb edir; `require_mtls = true` olduqda isə əlavə olaraq etibarlı giriş proksisindən gələn `x-forwarded-client-cert` tələb olunur. Bu amillərin heç biri sorğunun imzasını əvəz etmir.

WebAuthn qeydiyyatı və girişi bu dörd JSON son nöqtəsindən istifadə edir:

| Metod və son nöqtə | Təyinatı |
| --------------------------------------------- | ---------------------------------------- |
| `POST /v1/operator/auth/registration/options` | WebAuthn giriş açarının qeydiyyatını başladır |
| `POST /v1/operator/auth/registration/verify` | Giriş açarını yoxlayır və daimi saxlayır |
| `POST /v1/operator/auth/login/options` | WebAuthn autentifikasiyasını başladır |
| `POST /v1/operator/auth/login/verify` | Giriş təsdiqini yoxlayır və sessiya verir |

`torii.operator_auth.tokens` ayarında ilkin quraşdırma üçün ayrılmış xüsusi dəyərləri təyin edin. Hələ heç bir giriş açarı yoxdursa, birinci qeydiyyata başlamaq üçün onlardan birini `x-iroha-operator-token` kimi göndərin. Bu token heç vaxt adi operator marşrutuna icazə vermir və dinləyicinin `x-api-token` dəyərləri heç vaxt bu axında təkrar istifadə olunmur. Giriş açarı mövcud olduqdan sonra daha birini qeydiyyata almaq üçün autentifikasiya olunmuş sessiya tələb edilir. Girişin yoxlanması hər yeni, dəqiq şəbəkəyə aid operator sorğusunun imzası ilə birlikdə göndəriləcək sessiya tokenini qaytarır. Giriş açarları `<torii.data_dir>/operator_auth/operator_webauthn.json` faylında daimi saxlanılır. Operator onları `GET /v1/operator/auth/credentials` ilə sadalayır, birini isə `DELETE /v1/operator/auth/credentials/{credential_id}` ilə silir.

ISO 20022 marşrutları iki müstəqil yoxlama tətbiq edir. Sorğu əvvəlcə bu operator icazə siyahısı və imza protokolundan keçməlidir; sonra ISO emalçısı eyni açarın aşağıda təsvir edilən dəqiq iştirakçı və ya audit rolunda olmasını tələb edir.

### Reyestrin görünməsi və eksplorer kursorları {#ledger-visibility-and-explorer-cursors}

Tətbiqlərə xidmət edən reyestr oxumaları yuxarıdakı məcburi olmayan tətbiq hesabı sərhədindən istifadə edir. İmzasız sorğu yalnız açıq konfiqurasiya edilmiş məlumat məkanlarını alır. Etibarlı imzalanmış sorğu çağıranın cari UAID-sinə bağlı məlumat məkanlarını, dəqiq `CanReadRestrictedDataspace { dataspace }` icazəsində göstərilən hər məhdud məlumat məkanını, yaxud hesabda `CanReadAllLedgerData` olduqda bütün marşrutları əlavə edir.

Çağıranın səlahiyyətinə uyğun marşrutdan istifadə edin:

| Metod və son nöqtə | Autentifikasiya və görünmə |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `POST /v1/transactions/query` | İstəyə bağlı hesab imzası; çağıran tərəfin görmə hüququnu tətbiq edir |
| `POST /v1/pipeline/transactions/details` | İmzalanmış sorğu gövdəsi; bir tranzaksiyanı tam oxuyur |
| `GET /v1/triggers/completed` | Operatorun sorğu imzası; təsdiqlənmiş icra nəticələrindən triggerlərin tamamlanmasını oxuyur |

Eyni görünmə obyekti hesab, domen, aktiv tərifi, aktiv, NFT, RWA, sahib və eksplorer oxumalarını filtrləyir. Mövcud olmayan obyekt ilə çağıranın görə bildiyi marşrutlardan kənarda olan obyekt qəsdən fərqləndirilmir. Təsdiqlənmiş tranzaksiya və təlimat tarixçəsi yalnız tranzaksiya üçün qeydə alınmış hər marşrut hissəsi görünən olduqda göstərilir. Buna görə bir iştirakçı hissəsi belə çağıranın əhatəsindən kənardadırsa, bir neçə məlumat məkanını əhatə edən tranzaksiya gizlədilir; çatışmayan, köhnəlmiş və ya düzgün qurulmamış marşrutlaşdırma konteksti yalnız qlobal oxuyan üçün görünür.

Torii bu əhatə dairəsini SSE, WebSocket, müqavilə hadisələri və keçmiş hadisələrin təkrar göndərilməsi yollarında istifadəçi filtrlərindən, səhifələmədən, saylardan və proyeksiyalardan əvvəl tətbiq edir. Uzunmüddətli axınlar reyestr icazələri dəyişdikcə eyni avtorizasiyanı yenidən qiymətləndirir və giriş geri alındıqdan sonra ümumi avtorizasiya xətası ilə bitir.

Eksplorer kolleksiyaları [kolleksiya sorğularının](#collection-queries) `filter`, `select`, `limit` və `cursor` parametrlərini qəbul edir, `sort`, `include_total` və `aggregate` parametrlərini isə rədd edir. Qlobal vəziyyətə əsaslanan kolleksiyalar (hesablar, domenlər, aktiv tərifləri, aktivlər, NFT və RWA) qeyri-şəffaf kanonik base64url açar kursorlarından istifadə edir. Səhifənin standart limiti 25, ən böyük limiti 100-dür və bir səhifə ən çoxu 512 namizəd açarı yoxlayır. Hər kursor öz kolleksiyasına, filtrlərinə, kanonik son açarına və çağıran tərəfin görə bildiyi marşrutlar dəstinin daycestinə bağlıdır, ona görə onu başqa sorğuda və ya çağıran tərəfin görmə hüququ dəyişdikdən sonra təkrar istifadə etmək olmaz.

Lentlər bunlardır: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` və `instructions/latest`. Onlardan birini `GET /v1/explorer/{collection}` və ya `POST /v1/explorer/{collection}/query` ilə oxuyun. `blocks` səhifəsində 1,000-ə qədər sətir ola bilər. Üzvlük filtrləri xarici konyunksiyada bir sətir bərabərliyi qəbul edir: hesablar üçün `domain` və `with_asset`, NFTs və RWAs üçün `domain`, əməliyyatlar üçün `asset_id`, təlimatlar üçün isə `account` və ya `asset_id`.

Blokların, tranzaksiyaların, ən son tranzaksiyaların, təlimatların və ən son təlimatların tarixçə kursorları, əlavə olaraq, təsdiqlənmiş anlıq görüntünün hündürlüyünü və blok heşini bərkidir. Hər cavabda `items` və `next_cursor` olur. Başqa marşruta və ya filtr dəstinə, dəyişmiş görünmə daycestinə, yaxud qovşağın artıq yoxlaya bilmədiyi anlıq görüntüyə aid kursor şübhəli hal kimi rədd edilir. Bloklayan işçi axın işlədiyi müddətdə tarixçənin skanı Torii-nin sorğu qəbulu icazəsi daxilində qalır.

Explorer SSE axınları filtrlənmiş xülasələr göndərir və reyestr icazələri dəyişdikcə görünürlüyü yenidən hesablayır: qəbul zamanı mövcud olan girişin itirilməsi lenti bağlayır, sonradan əldə edilmiş məlumat məkanı icazəsinin ləğvi isə sonrakı çıxışı daraldır. `GET /v1/events/sse` kimi hadisə axınları oxucu axının müşahidə etdiyi hər hansı məlumat məkanı əhatəsini itirdikdə sona çatır. Yerli `GET /v1/blocks/stream` marşrutu fərqlidir: o, tam imzalanmış bloklar göndərir, əl sıxma zamanı `CanReadAllLedgerData` tələb edir və bu icazə sonradan ləğv edilərsə bağlanır. Məlumat məkanları ilə məhdudlaşan blok kəşfiyyatçısı üçün yerli axından istifadə etməyin.

Canlı `GET /v1/sumeragi/status/sse` konsensus diaqnostikası axını da məlumat məkanının anonim axını deyil. O, hər qoşulma cəhdində operator imzası başlıqlarının tam dördlüyünü tələb edir. Müştərilər axının dəqiq URI ünvanı üçün yeni imza yaradır, yönləndirmələri izləmir və imzalanmış cəhdi nəqliyyat səviyyəsində avtomatik təkrar cəhdlə yenidən göndərmir.

## ISO 20022 körpüsü {#iso-20022-bridge}

Torii hər yığımda ISO 20022 körpüsünü `/v1/iso20022/*` altında qoşur; körpü göndərişlərə yalnız `torii.iso_bridge.enabled` təyin edildikdə xidmət göstərir. Körpü qəsdən müəyyən sahə ilə məhdudlaşdırılıb: bu, ümumi məqsədli ISO 20022 klirinq şlüzü deyil, lakin seçilmiş ödəniş mesajlarını Iroha-da imzalı atomik hesablaşmalara çevirmək və onların blokçeyn dəftər statusunu izləmək üçün dəstəklənən bir alt dəstdir.

Hər hansı mesajı qəbul etməzdən əvvəl davamlı lokal `torii.iso_bridge.store_dir` qovluğunu konfiqurasiya edin. Bu sahə yalnız ona görə istəyə bağlıdır ki, qovşaq yalnız oxuma və ya diaqnostika üçün işə düşə bilsin: autentifikasiya olunmuş hər ISO göndərişi bu qovluğu tələb edir və daimi yaddaş olmadıqda və ya artıq istifadə edilmiş mesaj işarəsinin (tombstone), yaxud tam qeydin yazılması uğursuz olduqda təkrar cəhd edilə bilən `503 Service Unavailable` qaytarır.

### Torii ISO 20022 son nöqtələri {#torii-iso-20022-endpoints}

| Metod və son nöqtə | Təyinatı |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `POST /v1/iso20022/pacs008` | FI-to-FI müştəri kredit köçürməsini göndərir və uyğun atomik hesablaşmanı qurur |
| `POST /v1/iso20022/pacs009` | PvP və ya qiymətli kağızlarla bağlı pul maliyyələşdirməsi üçün istifadə edilən FI-to-FI kredit köçürməsini göndərir |
| `POST /v1/iso20022/pacs002` | Qarşı tərəfə məxsus ödəniş statusu hesabatını göndərir; hesablaşma üçün təsdiqlənmiş tranzaksiya dəlili lazımdır |
| `POST /v1/iso20022/pacs004` | Qarşı tərəfə məxsus ödəniş qaytarılmasını göndərir |
| `POST /v1/iso20022/camt056` | Göndərənə məxsus ödəniş ləğvi sorğusunu göndərir |
| `POST /v1/iso20022/sese023` | Qiymətli kağızlar üzrə hesablaşma təlimatını göndərir |
| `POST /v1/iso20022/sese024` | Qarşı tərəfə məxsus qiymətli kağızlar üzrə hesablaşma statusu mesajını göndərir |
| `POST /v1/iso20022/sese025` | Qarşı tərəfə məxsus qiymətli kağızlar üzrə hesablaşma təsdiqini göndərir |
| `POST /v1/iso20022/colr012` | Təminatın əvəz edilməsi mesajını göndərir |
| `GET /v1/iso20022/messages/{msg_id}` | Bir mesaj üçün körpünün kanonik qeydini oxuyur |
| `GET /v1/iso20022/audit/messages` | Dəyişdirilməsi aşkar edilə bilən mesaj auditi manifestini oxuyur |
| `GET /v1/iso20022/messages/{msg_id}/pacs002` | Ödənişin cari statusunu `pacs.002` XML kimi yaradır |
| `GET /v1/iso20022/messages/{msg_id}/pacs004` | Ödənişin cari qaytarılmasını `pacs.004` XML kimi yaradır |
| `GET /v1/iso20022/messages/{msg_id}/camt029` | Ləğv sorğusunun cari nəticəsini `camt.029` XML kimi yaradır |
| `GET /v1/iso20022/messages/{msg_id}/sese024` | Hesablaşmanın cari statusunu `sese.024` XML kimi yaradır |
| `GET /v1/iso20022/messages/{msg_id}/sese025` | Hesablaşmanın cari təsdiqini `sese.025` XML kimi yaradır |

`pacs.008` mesajlarında mesajın ID-si, UETR, banklararası hesablaşma məbləği, valyuta, hesablaşma tarixi, borclu və kreditor üçün IBAN və BIC göstərilməlidir. Arayış məlumatları konfiqurasiya edildikdə körpü, yaradılmış tranzaksiya konveyerə daxil olmazdan əvvəl BIC, IBAN və ISO 4217 valyuta uyğunluq cədvəllərini də yoxlayır.

`pacs.009` mesajlarında biznes mesajının ID-si, mesaj tərifinin ID-si, yaradılma vaxtı, UETR, banklararası hesablaşma məbləği, valyuta, hesablaşma tarixi, təlimat verən və təlimat alan agentlər üçün BIC, borclu və kreditor üçün IBAN göstərilməlidir. Mesajda `Purp` varsa, körpü yalnız qiymətli kağızlar məqsədilə maliyyələşdirməni qəbul edir: `Purp=SECU`.

Hər iki son nöqtə yalnız XML ISO zərflərini qəbul edir. Hər mesajda, həmçinin `SplmtryData/Envlp` daxilində `urn:iroha:iso20022:nexus:v1` ad məkanında bir `NexusSettlement` elementi olmalıdır. O, göndərənin hesablaşma niyyətini bildirir və bütün sahələri məcburidir:

| Sahə | Mənası |
| ------------------- | ------------------------------------------------------------------ |
| `NetworkId` | Hesablaşmanı icra etməli olan şəbəkə |
| `ExpiresAtHeight` | Hesablaşmanın icrasına icazə verilən son təsdiqlənmiş blok hündürlüyü |
| `SourceAccountId` | Borclunun IBAN nömrəsinə uyğun gələn hesab |
| `TargetAccountId` | Kreditorun IBAN nömrəsinə uyğun gələn hesab |
| `AssetDefinitionId` | Valyutaya uyğun gələn aktiv |

Dəyərlər şlüz operatorunun mesaj üçün konfiqurasiya etdiyi hesablara və aktivə bərabər olmalıdır; körpü tərəflərdən birini seçmək əvəzinə uyğunsuzluğu rədd edir. Konfiqurasiya edilmiş hər valyutanın həm də ən böyük məbləği var. Sonra körpü bir `SettleAtomic` təlimatı göndərir, ona görə hesablaşma ya tam başa çatır, ya da heç nəyi dəyişmir.

Cavab `message_id`, `transaction_hash`, `status`, `pacs002_code` və müəyyən edilmiş reyestr, hesab və aktiv konteksti ilə `202 Accepted` olur. Qəbul hesablaşma demək deyil: tranzaksiya təsdiqlənənə qədər mesaj qeydini və ya onun `pacs.002` sənədini vaxtaşırı yoxlayın.

### İştirakçının avtorizasiyası və həyat dövrünə sahiblik {#participant-authorization-and-lifecycle-ownership}

Aktivləşdirilmiş hər körpünün iştirakçılar kataloqu var. Hər iştirakçı yazısında unikal iştirakçı ID-si, bir və ya bir neçə operator açıq açarı, bir və ya bir neçə maliyyə identifikatoru, icazə verilən profillər dəsti və `originator`, `counterparty` rollarından biri və ya hər ikisi olur. Operator açarları və maliyyə identifikatorları birdən çox iştirakçıya aid ola bilməz. `audit_admin_keys` ayarını ayrıca konfiqurasiya edin; audit inzibatçısının açarı eyni zamanda iştirakçının dəyişiklik açarı ola bilməz.

Bütün ISO marşrutları yeni operator imzası tələb edir. İlkin `pacs.008`, `pacs.009`, `sese.023` və ya `colr.012` mesajı göndərildikdə autentifikasiya olunmuş operator tətbiq başlığındakı `From` maliyyə kimliyinin göstərdiyi iştirakçıya aid olmalıdır. `To` kimliyi `counterparty` rolu olan konfiqurasiya edilmiş iştirakçıya uyğun gəlməli, seçilmiş profilə isə hər iki tərəf üçün icazə verilməlidir. Davamlı qəbul qeydi göndərəni, qarşı tərəfi, qəbul edən iştirakçını və operator açarını, həmçinin ilkin profili və daxil edilmiş imza siyasətini saxlayır.

Həyat dövrü avtorizasiyası çağıranın seçdiyi dəyərlərdən deyil, həmin dəyişməz qeyddən törədilir:

| Həyat dövrü mesajı | Tələb olunan iştirakçı |
| ---------------------------------------------- | -------------------------------------------------- |
| `pacs.002`, `pacs.004`, `sese.024`, `sese.025` | `counterparty` rolu olan ilkin qarşı tərəf |
| `camt.056` | `originator` rolu olan ilkin göndərən |

İlkin profil və imza siyasəti bütün həyat dövrü ərzində bərkidilmiş qalır, ona görə çağıran tərəf yeniləmə üçün daha zəif profil seçə bilməz. Hesablaşmanı bildirən `pacs.002` kodu (`ACSC`, `ACCP`, `SETT` və ya `SETTLED`) ilkin qeydi yalnız Torii-də tranzaksiyanın uğurlu olduğuna dair təsdiqlənmiş dəlil olduqda hesablaşma aparılmış vəziyyətə keçirir. O vaxta qədər sorğu `iso_settlement_outcome_pending` kodu ilə `503` qaytarır.

İlkin tərəflərin hər biri öz mesaj qeydini və yaradılmış göndərmə qutusu sənədlərini oxuya bilər. Audit son nöqtəsi yalnız autentifikasiya olunmuş iştirakçının göndərən və ya qarşı tərəf olduğu qeydləri qaytarır. Ayrıca konfiqurasiya edilmiş audit inzibatçısı yalnız oxuma üçün qlobal audit görünüşü alır və mesaj göndərə və ya dəyişə bilməz. Naməlum iştirakçılar və aidiyyəti olmayan mesaj identifikatorları açıqlanmır.

### Təkrar göndərməyə qarşı davamlı identifikator və imzalanmış göndərmə qutusu sənədləri {#durable-replay-identity-and-signed-outbox-documents}

Təkrar istifadənin qarşısını alan, artıq istifadə edilmiş mesajların işarələri (tombstone) ciddi qəbul sərhədidir. İşarə oxunmursa, həddən artıq böyükdürsə, düzgün qurulmayıbsa, adı yanlışdırsa, ziddiyyətlidirsə və ya açıq şəkildə uyğunsuzdursa, Torii işəsalmanı dayandırır. Tam qeydin sxem versiyası açıq şəkildə uyğunsuzdursa, onun iştirakçısı, profili və ya imza siyasəti cari konfiqurasiyada yoxdursa, yaxud ona uyğun qüvvədə olan işarə çatışmır və ya uyğun gəlmirsə, işəsalma yenə dayandırılır.

Tam qeydlərin digər zədələri fərqli emal olunur: oxunmayan və ya həddən artıq böyük fayllar, yanlış JSON, cari sxem üzrə yanlış qeydlər, kanonik olmayan fayl adları və ziddiyyətli təkrar göndərmə kimlikləri loqlanır və ya ötürülür. Oxunmayan və ya yanlış cari versiyalı audit indeksi saxlanılan qeydlərdən yenidən yaradılır; işəsalmanı yalnız açıq şəkildə uyğunsuz audit indeksi versiyası dayandırır. Hər zədələnmiş tam qeyd faylının qovşağın xidmət göstərməsinə mane olduğunu fərz etmək əvəzinə işəsalma loqlarını izləyin və yenidən yaradılmış audit manifestini tutuşdurun.

Saxlanılan hər tam qeyd iştirakçının dəyişməz mənşəyini qoruyur. Ayrıca davamlı işarə (tombstone) mesaj ID-sini, məzmun heşini, biznes mesajının ID-sini və UETR dəyərini təkrarların aradan qaldırılması üçün ayrılmış bütün TTL müddətində, hətta tam qeydin təfərrüatları silindikdən sonra da saxlayır.

Torii həyat dövrü mesajını imzalamazdan və ya emal etməzdən əvvəl təkrar göndərmə yoxlaması üçün qəbul qeydini daimi yaddaşa yazır. O, vaxtı bitməmiş mesaj kimliyini heç vaxt çıxarmır. Konfiqurasiya edilmiş tutum tamamilə qorunan qeydlər və ya vaxtı bitməmiş mesaj kimlikləri ilə doludursa, göndərişlər həyat dövrü və ya uçot vəziyyəti dəyişmədən təkrar cəhd edilə bilən `503 Service Unavailable` cavabını alır.

Yaradılmış hər `pacs.002`, `pacs.004`, `camt.029`, `sese.024` və ya `sese.025` sənədi bu cavab başlıqları ilə `application/xml` kimi qaytarılır:

| Başlıq | Mənası |
| ------------------------------ | ----------------------------------------------------- |
| `X-Iroha-Iso-Signature-Domain` | Həmişə `iroha.iso20022.outbound.v2` |
| `X-Iroha-Iso-Signer` | Körpünün konfiqurasiya edilmiş imzalayanının kanonik açıq açarı |
| `X-Iroha-Iso-Signature` | Domen üzrə ayrılmış XML baytlarının Base64 imzası |

İmzanı `iroha.iso20022.outbound.v2` UTF-8 bayt ardıcıllığı, bir sıfır bayt və cavabın dəqiq gövdəsi üzrə yoxlayın. Yoxlamadan əvvəl XML-i yenidən formatlamayın və normallaşdırmayın.

### Əlavə analizator və uyğunlaşdırma dəstəyi {#additional-parser-and-mapping-support}

IVM ISO köməkçisi zərfin yoxlanması, hesablaşma uyğunluqlarının qurulması və ya sonrakı tutuşdurma üçün aşağıdakı mesaj ailələrini də yoxlayır və obyektə çevirir. Onların ayrıca Torii marşrutları yoxdur.

| Mesaj ailəsi | Cari dəstək |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `head.001` | `BizMsgIdr`, `MsgDefIdr`, yaradılma vaxtı və istəyə bağlı göndərən/alıcı BIC sahələri daxil olmaqla ISO zərfləri üçün biznes tətbiqi başlığının yoxlanması |
| `pacs.007`, `pacs.028`, `pacs.029` | Ödənişin əks əməliyyatının (storno), status sorğusunun və araşdırma nəticəsinin/statusunun təhlili |
| `pain.001`, `pain.002` | Müştəri ödənişinin başladılmasının və ödəniş statusu hesabatının yoxlanması |
| `camt.052`, `camt.053`, `camt.054` | Hesab hesabatının, çıxarışının və bildirişinin yoxlanması |

## Kaigi sessiyaları {#kaigi-sessions}

Kaigi görüşün yaradılmasını, üzvlük dəyişikliklərini, retranslyator manifestlərini, istifadəni və bitmə vəziyyətini Iroha-da qeydə alır. Media və siqnalizasiya nəqliyyatı tətbiqlərin öhdəsindədir. Məxfi əməliyyatlar reyestrin dəqiq autentifikasiya olunmuş kontekstinə qarşı kommitmentin açılışının bilindiyini sübut edir; imzalayanlar, iştirakçıların ilkin hesabları, müddət və hesablanmış gas reyestrdə görünən qalır.

Həyat dövrü `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `RecordKaigiUsage` və `EndKaigi` təlimatlarından ibarətdir. `ZkRosterV1` rejimində yaratma, qoşulma, ayrılma və bitirmənin hər biri tam kommitment, nullifikator, üzv siyahısının cari kökü və avtorizasiya sübutu tələb edir. Məxfi istifadə qeydi özünün ayrıca istifadə sübutunu tələb edir. Təşkilatçının imzası təkbaşına təşkilatçının yaratma və ya bitirmə avtorizasiyasını əvəz edə bilməz.

Torii tətbiqlər üçün bu oxumaları təqdim edir:

| Marşrut | Autentifikasiya | Təyinatı |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
| `/v1/kaigi/calls/{call_id}` | yoxdur | cari zəng qeydi |
| `/v1/kaigi/calls/{call_id}/participation` |tək protokol-standart dəqiq-şəbəkə hesab sorğusu|imzalayan çağıranın öz iştirak vəziyyəti|
| `/v1/kaigi/calls/{call_id}/signals` | məhz həmin şəbəkə üçün kanonik hesab sorğusu | təsdiqlənmiş siqnalizasiya metaməlumatı, səhifələrlə |
| `/v1/kaigi/calls/{call_id}/events` | məhz həmin şəbəkə üçün kanonik hesab sorğusu | zəngin həyat dövrü axını |
| `/v1/kaigi/relays` | icazə siyahısındakı operatorun sorğusu | retranslyatorların xülasəsi |
| `/v1/kaigi/relays/{relay_id}` | icazə siyahısındakı operatorun sorğusu | bir retranslyatorun qeydiyyat və sağlamlıq təfərrüatı |
| `/v1/kaigi/relays/health` | icazə siyahısındakı operatorun sorğusu | retranslyatorların ümumi sağlamlığı |
| `/v1/kaigi/relays/events` | məhz həmin şəbəkə üçün kanonik hesab sorğusu | retranslyatorların qeydiyyat və sağlamlıq hadisələri axını |

Tətbiqlərə yönəlmiş görünüş tam və mötəbər iştirak reyestri deyil, proyeksiyadır. Sübut hazırlayarkən ilkin kimlikləri və iştirak ardıcıllıqlarını autentifikasiya olunmuş saxlanılan vəziyyətdən alın.

`participation` və `events` zəng marşrutları `/openapi.json` sənədində yoxdur.

Retranslyator marşrutları yerləşdirmənin tətbiq API-si və telemetriya konfiqurasiyasından da asılıdır. Kaigi domen hadisələrinə `KaigiRosterSummary`, `KaigiRelayManifestUpdated`, `KaigiRelayHealthUpdated` və `KaigiUsageSummary` daxildir. Marşruta qoşulmağın mümkün olması təkbaşına sübutun, medianın, retranslyator nəqliyyatının və ya yerləşdirmənin yararlılığını təsdiqləmir.

### CLI ilə ilkin yoxlama {#cli-smoke-test}

Sürətli başlanğıc əmri şəffaf zəng yaradır, onun identifikatorunu və qoşulma göstərişlərini çap edir. Konfiqurasiya edilmiş hesabın seçilmiş mövcud, tam adlı domen üzrə səlahiyyəti olmalıdır. Tranzaksiya göndərən hər əmrdə komissiyanı ödəyən açıq göstərilməlidir: `--fee-payer authority` komissiyanı göndərən hesabdan tutur.

```bash
iroha --fee-payer authority app kaigi quickstart \
  --domain streaming.universal --summary-out kaigi-summary.json
```

Açıq göstərilən şəffaf həyat dövrü üçün təşkilatçının və iştirakçının ayrı qeydiyyatlı hesablarından istifadə edin. Təşkilatçının əməliyyatlarını onun müştəri konfiqurasiyası ilə, iştirakçının əməliyyatlarını isə iştirakçının konfiqurasiyası ilə icra edin.

```bash
iroha --config host.toml --fee-payer authority app kaigi create \
  --domain streaming.universal \
  --call-name daily \
  --host <host-i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha --config host.toml --fee-payer authority app kaigi invite \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi join \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi leave \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config host.toml --fee-payer authority app kaigi record-usage \
  --domain streaming.universal --call-name daily --duration-ms 120000 --billed-gas 1500

iroha --config host.toml --fee-payer authority app kaigi end \
  --domain streaming.universal --call-name daily
```

Standart seçim olan autentifikasiyalı otaqda hər qoşulma üçün təşkilatçının bir dəvəti lazımdır. İstənilən hesabın qoşulmasına icazə vermək üçün `--room-policy public` seçin.

Məxfi zənglər üçün ən sadə seçim `--secret-file`-dır: CLI zəng edənin gizli dəyərini yalnız sahibinin oxuya bildiyi həmin faylda saxlayır və hər əməliyyatı lokal olaraq sübut edir. Bunun əvəzinə xarici sübut yaradan moduldan istifadə etmək üçün `create --privacy-mode zk-roster-v1` əmrini `--commitment-hex`, `--nullifier-hex`, `--roster-root-hex` və `--proof-hex` ilə işə salın; sonrakı hər məxfi həyat dövrü əməliyyatı üçün də onun tam sübut artefaktları lazımdır. Skalyar arqumentlər işarələnmiş reyestr heşləri deyil, kanonik 32 baytlıq little-endian Pasta dəyərləridir. Qovşaqda idarəetmə ilə təsdiqlənən, `zk.kaigi_authorization_vk` və `zk.kaigi_usage_vk` ilə seçilən aktiv açarlar olmalıdır. Sübut və ya siyasət uğursuz olduqda tələb edilən məxfi əməliyyat rədd edilir.

Cari sübut generatoru, saxlanılan vəziyyətlə iş axını və yararlılıq hədləri üçün [JavaScript-də Kaigi avtorizasiyası](/az/guide/tutorials/kaigi.md) səhifəsinə baxın.

## Status və metrikalar {#status-and-metrics}

İdarəetmə panellərinə ilk növbədə status və metrika son nöqtələrini qoşun:

- `/status` qovşaq, blok, növbə və konsensus üzrə yuxarı səviyyəli sahələri təqdim edir
- `/metrics` Prometheus sayğaclarını, göstəricilərini və histoqramlarını təqdim edir

Qovşaq reyestrin yenilənməsi ilə məşğul olduqda `/status` `status_state_busy` kodu ilə `503` cavabını verir. Bir az sonra yenidən cəhd edin; `/status/blocks` və `/health` daha yüngül yoxlamalardır.

SORA Nexus marşrutlaşdırması məcburidir. Vəziyyət çıxışı konfiqurasiya edilmiş məlumat məkanlarını və zolaqları ehtiva edir; bildirilən topologiyanı onların kataloqları və təsdiqlənmiş marşrut vəziyyəti müəyyən edir.

## JSON və Norito {#json-vs-norito}

Hər iki təqdimatı təklif edən son nöqtələr, məsələn, `/status` və `/v1/sumeragi/status`, sorğuda `Accept` başlığı olmadıqda və ya yalnız sıfırdan fərqli keyfiyyətli `*/*` və ya `application/*` diapazonları olduqda JSON ilə cavab verir. Norito-nu açıq şəkildə tələb edin:

```http
Accept: application/x-norito
```

Yalnız bir təqdimat yaradan son nöqtə onu istisna edən `Accept` dəyərini `406` ilə rədd edir. Son nöqtə tipli Norito-nu birbaşa qəbul etdikdə sorğunun məzmun növü kimi `application/x-norito` istifadə edin. Nəqliyyat təfərrüatları üçün [Norito](/az/reference/norito.md#torii-and-norito-rpc) bölməsinə baxın.

## Telemetriya profilləri {#telemetry-profiles}

Son nöqtələrin görünməsi qovşağın kök səviyyəli `telemetry_profile` parametrindən asılıdır. Hazırkı konfiqurasiya beş profil səviyyəsi təqdim edir:

| Profil | `/status` | `/metrics` | Tərtibatçı marşrutları |
| ----------- | --------- | ---------- | ---------------- |
| `disabled` | xeyr | xeyr | xeyr |
| `operator` | bəli | xeyr | xeyr |
| `extended` | bəli | bəli | xeyr |
| `developer` | bəli | xeyr | bəli |
| `full` | bəli | bəli | bəli |

Standart profil `operator`-dur. Tərtibatçı marşrutları `/v1/sumeragi/params`, `/v1/sumeragi/bls-keys` və `/v1/debug/axt/cache`-dir. `/v1/sumeragi/status/sse` konsensus axını üçün `extended`, `developer` və ya `full` lazımdır. Qalan konsensus və telemetriya marşrutları `disabled` istisna olmaqla bütün profillərdə işləyir.

## CLI qısayolları {#cli-shortcuts}

`iroha` CLI bu son nöqtələrin çoxunu artıq əhatə edir:

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

`ops sumeragi params` yalnız `developer` və ya `full` [telemetriya profili](#telemetry-profiles) olan qovşaqda işləyir.

## Əsas repozitoriyaya istinadlar {#upstream-references}

- [README-də API və müşahidə imkanlarına ümumi baxış](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/README.md)
- [ISO 20022 körpüsünün reallaşdırması](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/iso20022_bridge.rs)
- [Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md)
