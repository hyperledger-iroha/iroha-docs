---
translation_locale: az
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# SORA Nexus xidmətləri {#sora-nexus-services}

SORA Nexus Iroha 3 ətrafında tətbiqlərə yönəlmiş xidmət müstəviləri əlavə edir. Bu xidmətlər ayrı reyestrlər deyil. Onlar Iroha-nın qlobal vəziyyətinə, Norito manifestlərinə, idarəetmə qeydlərinə və Torii marşrut ailələrinə əsaslanır.

Əlçatanlıq qovşağın yığmasından və şəbəkə profilindən asılıdır. Hədəf qovşaqda yaradılmış tətbiq API marşrutlarını tapmaq üçün [`/openapi.json`](/az/reference/torii-endpoints.md#app-and-sora-route-families) istifadə edin. Açıq lokal SoraFS CID və well-known marşrutları bu yaradılmış sənəddən kənarda qoşulur, ona görə də yerləşdirməni yoxlayarkən həmin marşrutları birbaşa sınayın.

## Komponentlərin xəritəsi {#component-map}

| Komponent | Rolu | Əsas interfeyslər |
| --- | --- | --- |
| [Soracloud](#soracloud) | Tətbiqlərin yerləşdirilməsi, yerləşdirilən xidmətlər və xidmətlərin həyat dövrünün idarə edilməsi. | `/v1/soracloud/*`, `/api/*`, `iroha soracloud ...` |
| [Inrou](#inrou) | Canlı HTTP qatına ehtiyacı olan Soracloud xidmət redaksiyaları üçün HTTP icra mühiti. | Soracloud icra mühitinin konfiqurasiyası, serverlərin imkan elanları, replikaların icra vəziyyəti |
| [SoraNet](#soranet) | Bərkidilmiş açıq SoraFS məzmununun üç keçidli oxunuşu və bir çıxış retranslyatoru olan ödənişli VPN. | `iroha app sorafs private-read`, `/v1/vpn/*` |
| [Məlumat əlçatanlığı (DA)](#data-availability-da) | Nexus zolaqlarının, SoraFS manifestlərinin və sübut axınlarının istinad etdiyi məzmun üçün kommitmentlər və bərkitmə niyyətləri. | `/v1/da/*`, `iroha app da`, `FindDaPinIntent*`, `[nexus.da]` |
| [SoraFS](#sorafs) | Manifestlər, CAR məzmunu, bərkidilmiş məzmun, şlüzdən yükləmələr və əldə edilə bilmə sübutları üçün məzmununa görə ünvanlanan yaddaş. | `/v1/sorafs/*`, `/sorafs/*`, `sorafs_cli`, `FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | SORA-da yerləşdirilən xidmətlər və məzmun üçün deterministik adlandırma və həlledici attestasiyası. | `/v1/soradns/*`, `/soradns/*`, həlledici kataloqunun hadisələri |
| [Məzmunun yerləşdirilməsi](#content-hosting) | Reyestrdə saxlanılan və Torii-nin təqdim etdiyi kiçik statik dəstlər. | `/v1/content/*`, `iroha app content` |
| [Kaigi](#kaigi) | Zənglər üzrə reyestr qeydləri: üzvlük, istifadə və ödəniş. | `/v1/kaigi/*`, `iroha app kaigi` |
| [Taikai](#taikai) | Canlı yayımın DA vasitəsilə dərc olunan imzalanmış seqmentləri. | `iroha app taikai`, `/v1/da/ingest` |
| [Aitai](#aitai) | Ayrıca reyestrə deyil, daxili eskrou qeydlərinə əsaslanan, tətbiq səviyyəsində fiat və aktiv hesablaşması. | `OpenAssetEscrow`, `FindAssetEscrow*`, `EscrowEventFilter`, Kotodama `escrow_*` daxili funksiyaları |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## Tipik iş axınları {#common-flows}

### Hissələrə bölünmüş yerləşdirilən tətbiq {#hosted-split-application}

Bir neçə müstəvidən istifadə edən adi tətbiq bütün hissələri birlikdə işlədir:

<FlowScene name="hostedApp">

1. Brauzer SoraDNS vasitəsilə qeydiyyatdan keçmiş açıq host adını, məsələn, `<app>.sora` ünvanını açır.
2. Statik interfeys faylları paketləndiyi və bərkidildiyi SoraFS-dən gəlir.
3. Soracloud `/api/v1/search` sorğusunu Inrou HTTP xidmətinə yönəldir.
4. Soracloud `/api/auth` və `/api/v1/user` sorğularını deterministik IVM emalçılarına yönəldir.

</FlowScene>

| Yol | Əsas müstəvi | Səbəb |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | SoraFS statik məzmunu | Təkrar yaradıla bilən məzmun kökü və şlüzdə keşləmə |
| `/assets/*` | SoraFS statik məzmunu | Məzmununa görə ünvanlanan fayllar və manifest sübutları |
| `/api/auth*` | Soracloud IVM | Təkrar göndərmədən qorunan autentifikasiya və pulqabı yoxlama dəyərlərinin vəziyyəti |
| `/api/v1/user*` | Soracloud IVM | İdarəetmə baxımından həssas vəziyyət dəyişiklikləri |
| `/api/v1/search*` | Soracloud Inrou | Öz keşi və ya indeksi olan canlı HTTP xidməti |

### Məzmunun dərci {#content-publication}

SoraFS-də dərc ad məzmunu göstərməzdən əvvəl saxlamanı və yekunluğu təmin edir:

<FlowScene name="sorafsPublish">

1. Dərc edən məzmunu və onun manifestini paketləyir.
2. Dərc edən ödənişli bərkitməni qeydiyyatdan keçirir, reyestr isə provayderləri təyin edir.
3. Dərc edən parçaları təyin edilmiş provayderlərə yükləyir.
4. Hər provayder tam məzmunu yoxlayır və işi tamamladığını qeydə alır.
5. Dərc edən məzmunu geri oxuyur və hər daycesti yoxlayır.

</FlowScene>

Tam prosedur belədir:

1. Məzmunu deterministik CAR, parça planı və Norito manifesti kimi paketləyin.
2. Ödənişli bərkitməni qeydiyyatdan keçirin və provayderlərin yekunlaşmış təyinatını konfiqurasiya edilmiş şəbəkə üçün müstəqil şəkildə etibar edilən nəzarət nöqtəsi ilə yoxlayın.
3. Autentifikasiya olunmuş mənbə parçalarını təyin edilmiş provayderlərə yükləyin. Hər provayder tam məzmunu yoxlayır və öz daxili tamamlama təlimatını göndərir.
4. Təyin edilmiş hər provayder üçün yekunlaşmış tamamlamanı yoxlayın, sonra paketlənmiş hər faylı geri oxuyub onun daycestini və uzunluğunu yoxlayın.
5. Hədəf profilin tələb etdiyi əlavə DA dəlillərini qeydə alın və yoxlanmış məzmunu SoraDNS adına və ya Soracloud-un statik interfeys marşrutuna bağlayın.

## Aitai {#aitai}

Aitai ticarət meydançası tipli hesablaşma üçün SORA tətbiq dəhlizidir: alıcı və satıcı zəncirdənkənar ödənişi razılaşdırır, aktivin zəncirdəki kastodisini isə Iroha idarə edir. Ədədi aktivlərin yeni kastodi axınları üçün o, müqaviləyə məxsus eskrou hesabı əvəzinə daxili eskrou təlimatları ailəsindən istifadə etməlidir.

Daxili eskrou kastodini reyestrdə saxlayır. Satıcı `OpenAssetEscrow` ilə təklif yaradır, alıcı `AcceptAssetEscrow` ilə təklifi qəbul edir və `MarkEscrowPaymentSent` ilə zəncirdənkənar ödənişi qeyd edir, satıcı isə `ReleaseAssetEscrow` ilə vəsaiti buraxır və ya ödəniş qeyd edilməzdən əvvəl eskrounu ləğv edir. Alıcı və satıcı razılaşmırsa, tərəflərdən hər biri mübahisə aça bilər və `CanResolveEscrowDispute` icazəsi olan, mübahisəni həll edən hesab kilidlənmiş məbləği bölə bilər.

Tam həyat dövrü, ümumi aktiv kilidləri, anonim eskrou, sorğular, hadisələr və Rust nümunələri üçün [Daxili aktiv eskrousu](/az/blockchain/escrow.md) səhifəsinə baxın.

| Aitai interfeysi | Nə üçün istifadə etməli |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow` | XOR ilə ifadə olunan hesablaşma axınları daxil olmaqla, ədədi aktivlər üzrə açıq təkliflər. |
| `OpenAnonymousAssetEscrow`, `AcceptAnonymousAssetEscrow`, `MarkAnonymousEscrowPaymentSent`, `ReleaseAnonymousAssetEscrow`, `CancelAnonymousAssetEscrow` | Maliyyələşdirmə və bağlanış hərəkətləri üçün sübut qoşmalarından istifadə edən qorunan təkliflər. |
| `OpenEscrowDispute`, `ResolveEscrowDispute`, `OpenAnonymousEscrowDispute`, `ResolveAnonymousEscrowDispute` | Mübahisənin açılması və məhkəmə tipli həlli. |
| `FindAssetEscrowById`, `FindAssetEscrowsBySeller`, `FindAssetEscrowsByBuyer`, `FindAssetEscrowsByStatus` | Tətbiqin status səhifələri, uzlaşdırma işləri və dəstək alətləri. |
| `EscrowEventFilter` | Eskrou ID-si, satıcı, alıcı, status və ya hadisə növü üzrə açıq eskrou hadisələrinə canlı abunələr. |
| Kotodama `escrow_open_offer`, `escrow_accept`, `escrow_mark_payment_sent`, `escrow_release`, `escrow_cancel`, `escrow_open_dispute`, `escrow_resolve_dispute` | V1 eskrou sistem çağırışlarına əsaslanan Kotodama müqavilə çağırışları. |

İctimai Taira və ya Minamoto-dan istifadə edərkən zəncirdənkənar ödəniş kanalını və hər hansı dəstək və ya məhkəmə iş axınını tətbiqin siyasəti sayın. Iroha kastodi vəziyyətini, həyat dövrü hadisələrini, dəlil heşlərini və aktivin yekun hərəkətini qeydə alır; fiat hesablaşmasını özü yoxlamır.

## Hədəf qovşağın yoxlanması {#check-a-target-node}

Bu səhifədəki nümunələrdən istifadə etməzdən əvvəl marşrut ailəsinin hədəf qovşaqda mövcud olduğunu yoxlayın:

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` kanonik OpenAPI son nöqtəsidir. Marşrutların dəqiq mövcudluğu yığmanın imkanlarından və şəbəkə konfiqurasiyasından asılıdır. Sənəddə açıq lokal SoraFS CID və well-known marşrutları sadalanmır; həmin son nöqtələri aşağıda təsvir edildiyi kimi birbaşa yoxlayın.

### Taira üçün yalnız oxuyan ilkin yoxlamalar {#taira-read-only-smoke-checks}

Açıq Taira son nöqtəsi oxuma yoxlamaları üçün faydalıdır, lakin ondan dəyişiklik edən nümunələr üçün yalnız səlahiyyətli hesabı idarə etdikdə və ictimai test şəbəkəsinin vəziyyətini bilərəkdən dəyişmək istədikdə istifadə edin.

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

Taira OpenAPI yol xəritəsində sadalanmayan, yerləşdirməyə xas idarəetmə müstəvisi marşrutlarını təqdim edə bilər. `/openapi.json` sənədini tərkibindəki marşrutlar üçün yaradılmış spesifikasiya sayın, sonra yerləşdirməyə xas marşrutları və açıq lokal SoraFS marşrutlarını əlçatan kimi sənədləşdirməzdən əvvəl birbaşa yoxlayın.

## Soracloud {#soracloud}

Soracloud SORA tətbiqlərinin idarəetmə müstəvisidir. O, yerləşdirmə dəstlərini, xidmət redaksiyalarını, marşrutlaşdırmanı, mərhələli yayımın vəziyyətini, əsas sayılan konfiqurasiya yazılarını, xidmətlərin şifrələnmiş sirlərini, model reyestrinin qeydlərini və icra qəbzlərini izləyir.

Soracloud iki icra müstəvisindən istifadə edir:

| İcra müstəvisi | Proqram icra mühiti | İstifadə sahəsi |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | Autentifikasiya, seyf vəziyyəti, sertifikatlaşdırılmış oxunuşlar, sıralı poçt qutusu emalçıları, idarəetmə baxımından həssas dəyişikliklər |
| `HttpService` | `Inrou` | Canlı HTTP API və keşə və ya indeksə əsaslanan xidmətlər |

Əsas mənbə idarəetmə müstəvisidir. Yerləşdirmə, yeniləmə, geri qaytarma, konfiqurasiya, sirr, model və status əmrləri Torii vasitəsilə göndərilir və təsdiqlənmiş qlobal vəziyyəti oxuyur; onlar CLI-nin ayrıca lokal surətinə arxalanmır. Açıq marşrutlaşdırma ən uzun prefiksə əsaslanır, ona görə də qeydiyyatdan keçmiş bir host trafiki yerləşdirilmiş HTTP marşrutları ilə deterministik API marşrutları arasında bölə bilər.

Soracloud agentlər, modellər, təlim işləri və Hugging Face icarələri üçün də reyestr qeydləri saxlayır (`iroha soracloud agent`, `model` və `hf`). Bu əmrlər qeydləri, artefaktları və icarələri idarə edir. Soracloud yüklənmiş modeldə və ya icarəyə götürülmüş Hugging Face modelində nəticə çıxarmanı icra etmir.

### Hissələrə bölünmüş tətbiqin ilkin strukturu {#scaffold-a-split-app}

Bölünmüş tətbiq şablonu statik interfeys, yerləşdirilmiş bir canlı API və bir deterministik seyf/API xidməti yaradır:

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` marşrutların bölgüsünü, tabe xidmətlərin manifestlərini, iş sahəsi skriptlərinin yollarını və interfeysin gözlənilən dərc rejimini çap edir. `doctor` siz Torii-yə müraciət etməzdən əvvəl lokal buraxılış tələblərini yoxlayır.

### Tətbiqin yerləşdirilməsi və vəziyyətinin yoxlanması {#deploy-and-inspect-app-state}

Buraxılışın hər təkrar cəhdində SoraFS üçün gələcəkdəki eyni saxlanma epoxasından istifadə edin. Bölünmüş tətbiq şablonunda Inrou xidməti olduğundan, onlayn dəyişiklikdən əvvəl onun dəqiq artefaktının yararlılığını seçilmiş oflayn provayder yaddaşlarında yoxlayın:

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Yerləşdirmə siyasətinin tələb etdiyi hər provayder yaddaşı üçün `--inrou-preseed-target` seçimini təkrarlayın. `release` manifestləri yığır və sinxronlaşdırır, tətbiqin diaqnostikasını işə salır, bir kanonik tətbiq infrastrukturu dəyişikliyini göndərir, əsas sayılan statusu uzlaşdırır və elan edilmiş canlı hədəfləri yoxlayır. Inrou artefaktları olan tətbiqə ya ilkin yükləmə qəbzi, ya da planlaşdırılmış hər server üçün `--inrou-host-receipt` ilə ötürülən, validatorun imzaladığı bir qəbz lazımdır.

Artıq yerləşdirilmiş xidmət üçün xidmət səviyyəsindəki əmrlərdən istifadə edin:

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### Konfiqurasiya və gizli verilənlər {#config-and-secret-material}

Soracloud-un konfiqurasiya və sirr yazıları əsas sayılan yerləşdirmə vəziyyətinin bir hissəsidir. Tələb olunan konfiqurasiya və ya sirr bağlamaları çatışmadıqda və ya aktiv manifestlərə uyğun gəlmədikdə yerləşdirmə, yeniləmə və geri qaytarma rədd edilir.

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Profilinizin tələb etdiyi dəqiq giriş məlumatı seçimləri üçün CLI yardımından istifadə edin:

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou {#inrou}

Inrou Soracloud-un istifadə etdiyi HTTP icra mühitidir. Daxili Soracloud icra mühiti olan Iroha qovşağı qəbul edilmiş Soracloud vəziyyətini lokal reallaşdırma planına çevirir, ona təyin edilmiş xidmət replikalarını loopback xidmətləri kimi işə salır və replikaların icra vəziyyətini əsas sayılan modelə bildirir. Xidmət yerləşdirilməsi standart olaraq söndürülüb. Operator onu qonaq virtual maşınları işlədə bilən serverdə `[soracloud_runtime.inrou] enabled = true` ilə yandırır.

Inrou-dan axtarış API və keşə əsaslanan emalçılar kimi canlı HTTP interfeysi tələb edən iş yükləri üçün istifadə edin. Replika sorğulara cavab verir, lakin çıxan şəbəkə bağlantıları aça bilmir, ona görə də başqa saytlardan məlumat toplaya bilməz. `text/event-stream` cavabı yalnız replika sorğunu qəbul edən qovşaqda işlədikdə mümkündür. İstənilən qovşaq vasitəsilə işləməli olan tətbiq bunun əvəzinə vaxtaşırı sorğulamadan istifadə etməlidir.

### İcra mühiti tələbləri {#runtime-requirements}

- Konteyner manifestində icra mühiti `Inrou` olmalıdır.
- Xidmət manifestində icra müstəvisi `HttpService` olmalıdır.
- `HttpService + Inrou` üçün `/` yoluna qoşulmuş dəqiq bir `PersistentRootLeaseVolume` lazımdır.
- Xidmət 32-yə qədər məlumat diski əlavə edə bilər. Hər biri `/var/lib/soracloud/volumes/<volume_name>` yoluna qoşulur, adı isə ən çoxu 15 baytdır.
- Hər məlumat diski bir replikaya aiddir. Replikaların ortaq diski yoxdur, ona görə də bütün replikalara lazım olan vəziyyəti deterministik xidmətdə saxlayın.
- Xidmətin birdən dördə qədər replikası olur və hər replikaya öz serveri lazımdır.
- Real istismarda xidmət yerləşdirən qovşaqlar yalnız proksi kimi işləmək əvəzinə həqiqi Inrou tutumunu elan etməlidir.

### Manifest fraqmenti {#manifest-fragment}

Aşağıdakı nümunə iki manifestin formasını göstərir. O, tam yerləşdirmə dəsti deyil, fraqmentdir. `guest_images` üçün ən azı bir təlimat dəsti lazımdır. `published_artifact` dərc addımı imicin manifest daycestini və məzmun ID-sini doldurana qədər `null` qalır.

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

İcra zamanı qoşulmuş hər icarə diski onun adından törədilən mühit dəyişənləri vasitəsilə təqdim edilir:

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

SoraNet müştəri ilə xidmət arasında duran retranslyatorlar şəbəkəsidir. Onun iki istifadə sahəsi var: açıq SoraFS məzmununun məxfi oxunuşu və ödənişli VPN. Hər ikisi reallaşdırılıb, lakin bağlıdır. QUIC nəqliyyatının buraxılış üçün yararlılığı təsdiqlənənə qədər müştəri və retranslyator bağlantı açmaqdan imtina edir və birbaşa bağlantıya keçid kimi ehtiyat variant yoxdur.

### Məxfi oxunuşlar {#private-reads}

Məxfi oxunuş bərkidilmiş açıq SoraFS obyektini giriş, orta və çıxış retranslyatorları vasitəsilə alır. Giriş retranslyatoru kimin oxuduğunu, çıxış retranslyatoru isə nəyin oxunduğunu görür. Heç bir retranslyator təkbaşına hər ikisini görmür. Üç retranslyator birlikdə və ya hər iki ucda vaxtı və həcmi müqayisə edən müşahidəçi yenə də oxuyanı məzmunla əlaqələndirə bilər. SoraNet trafik analizinə qarşı heç bir zəmanət vermir.

Reyestr cari retranslyator kataloquna `soranet_directory_v1` xüsusi parametrində kommitment saxlayır. Müştəri kataloqu yekun blokda həmin parametrin sübutu ilə yoxlayır, sonra mühafizə qovşaqları adlanan kiçik giriş retranslyatorları dəstini 30 gün saxlayır. Standart olaraq o, iki mühafizə qovşağından istifadə edir.

CLI-də üç addım var:

| Əmr | Nə edir |
| --- | --- |
| `iroha app sorafs private-read evidence` | Kataloqu və onun yekunluq sübutunu toplayır |
| `iroha app sorafs private-read update` | Həmin dəlilləri yoxlayır və lokal kataloq arxivini yeniləyir |
| `iroha app sorafs private-read fetch` | Bir obyekti retranslyatorlar vasitəsilə oxuyur |

`fetch` etibar edilən manifest daycestini və parça planını qəbul edir. O, həm manifest, həm də hər parça qrupu üçün ayrıca yeni kanaldan istifadə edir, hər retranslyatorla autentifikasiyalı hibrid əlaqə razılaşdırması aparır və aldığı baytları yoxlayır. Obyektin ölçüsü 64 MiB-ə qədər ola bilər. Rust tətbiqləri `sorafs_orchestrator` crate-indən istifadə edə bilər.

CLI və ya SDK-dan birbaşa SoraFS şlüz çağırışları `soranet-strict` və `upload-pq-only` siyasətlərini şəbəkəyə çıxışdan əvvəl rədd edir. `RoutePlan` yalnız namizəd retranslyatorları göstərir.

### Ödənişli VPN {#paid-vpn}

Ödənişli VPN müştərinin IP trafikini bir retranslyator vasitəsilə açıq internetə çıxarır. Həmin retranslyator çıxış nöqtəsidir. Onun operatoru hər təyinat ünvanını görür və onu müştərinin şəbəkə ünvanı və ödənişi ilə əlaqələndirə bilər, ona görə də VPN trafiki yalnız çıxışdan əvvəlki şəbəkələrdən gizlədir.

1. Müştəri açıq şərtləri `GET /v1/vpn/profile` marşrutundan oxuyur və qiyməti `POST /v1/vpn/quotes` ilə istəyir.
2. Ödəyən icarə üçün XOR-u `OpenVpnLeaseEscrow` ilə kilidləyir.
3. `POST /v1/vpn/sessions` retranslyator üçün bilet qaytarır.
4. Müştəri istifadə etdiyi həcm üçün vauçerlər imzalayır.
5. Operator istifadə olunmuş məbləği almaq və qalanını qaytarmaq üçün `SettleVpnLease` göndərir. Operator standart olaraq 15 dəqiqə olan güzəşt müddətində hesablaşmasa, istənilən şəxs bütün haqqı ödəyənə qaytarmaq üçün `RefundExpiredVpnLease` göndərə bilər.

Reyestr kimin hansı operatora, nə vaxt və nə qədər ödədiyini, həmçinin baytların ümumi sayını və xidmət müddətini göstərir. Öz validatorlarınızın şəbəkəsini qoruyan VPN üçün [Virtual özəl şəbəkələr](/az/guide/security/vpn.md) səhifəsinə baxın.

### Retranslyator mükafatlarını yoxlayanların siyahısı {#relay-incentive-verifier-roster}

Retranslyator təşviqləri qəbul edilərkən şübhəli hallar rədd olunur. `incentives.enable` doğru olduqda `incentives.trusted_verifier_ids` siyahısında ən azı bir kanonik hesab ID-si olmalıdır. Təşviqlər söndürülmüş olsa belə, siyahı heç vaxt 64 yazıdan çox ola bilməz. İcra mühiti onu deterministik sıralanmış dəst kimi saxlayır və quruluşu etibarsız olan siyahını retranslyator işə düşərkən rədd edir.

Hər `RelayBandwidthProofV1` sabit çərçivə və yaddaş ayırma büdcəsi ilə dekodlaşdırılır və bütün çərçivəni tam sərf etməlidir. Retranslyator məhsuldarlıq toplayıcısını kilidləməzdən və ya dəyişməzdən əvvəl sübutun yoxlayıcı hesabı konfiqurasiya edilmiş siyahıda olmalı və `RelayBandwidthProofV1::verify_signature()` uğurla başa çatmalıdır. Buna görə etibarsız imzalayan və ya imzası etibarsız, yaxud dəyişdirilmiş sübut heç bir ölçmə əlavə etmir və təşviq üçün anlıq görüntü yarada bilmir.

## Məlumat əlçatanlığı (DA) {#data-availability-da}

DA birbaşa qlobal vəziyyətə yerləşdirmək üçün həddən artıq böyük, məxfiliyə həddən artıq həssas və ya bir xidmətə həddən artıq xas olan məzmun üçün əlçatanlıq dəlilləri qatıdır. O, deterministik kommitmentləri və məzmunu təqdim etmək tələblərini qeydə alır ki, validatorlar, şlüzlər və müştərilər hansı baytların vəd edildiyi və hansı siyasətin tətbiq olunduğu barədə razılığa gələ bilsin.

DA nə Kura-nı, nə də SoraFS-i əvəz edir:

- Kura yekunlaşmış bloklar axınını və konsensusun bərpa məlumatını saxlayır.
- SoraFS məzmununa görə ünvanlanan baytları, CAR məzmununu və manifestləri saxlayır və təqdim edir.
- DA həmin baytların planlaşdırılmasına, auditinə və reyestr vəziyyəti ilə yenidən əlaqələndirilməsinə imkan verən kriptoqrafik öhdəlikləri, sübut siyasətlərini, sübut açılışlarını və pin niyyətlərini qeyd edir.

Tətbiqə və ya Nexus zolağına zəncirdənkənar məlumatın əldə edilə bilən qalacağına dair reyestrdə görünən vəd lazım olduqda DA istifadə edin. Geniş yayılmış nümunələrə hesablaşma axınları üçün zolaq məzmununun kommitmentləri, dərc edilmiş məzmun üçün SoraFS bərkitmə niyyətləri, sonrakı yoxlama üçün saxlanmalı olan sübut dəstləri və açıq vəziyyəti tam məzmun deyil, daycest olmalı olan tətbiq artefaktları daxildir.

### Həyat dövrü {#lifecycle}

| Mərhələ | Nə baş verir |
| --- | --- |
| Niyyət | Məzmunu yaradan tərəf zolaq, epoxa və ardıcıllıq nömrəsi üçün qəbul sorğusunu imzalayır. Qovşaq həmin tərəfdən razılıq istədiyi dəqiq bərkitmə əhatəsi ilə imzalanmış qəbz qaytarır. |
| Kommitment | Məzmunu yaradan tərəf həmin əhatəni imzalayır. Sonra blok kommitment qeydini və bərkitmə niyyətini ehtiva edir, validatorların hər biri isə hər ikisini yoxlayır. |
| Saxlama | SoraFS provayderləri məzmunu saxlayır və tamamlama qeydlərini özləri göndərir. |
| Sorğu | Müştərilər bərkitmə niyyətlərini `FindDaPinIntentByTicket`, `FindDaPinIntentByManifest`, `FindDaPinIntentByAlias` və ya `FindDaPinIntentByLaneEpochSequence` ilə tapır. |

Şəbəkə `iroha:da_ingest_admission_policy_v1` xüsusi parametrini təyin edənə qədər DA qəbulu bağlıdır; bu parametr hər zolaqda dərc edə bilən hesabları və bunu edə biləcəkləri epoxaları sadalayır. Onu `CanSetParameters` icazəsi olan hesab təyin edir. Hazır şəbəkə şablonlarının heç biri bunu etmir. [Taikai](#taikai) axını istisnadır: o, qəbulu üçün özü ödəyir.

DA-ya əsaslanan adi dərc axını belədir:

1. Məzmunu WSV-dən kənarda qurun və ya qəbul edin, məsələn, SoraFS CAR faylı və ya Nexus zolağının məzmunu.
2. Onu `iroha app da submit` ilə və ya `POST /v1/da/ingest` ilə göndərin. Birinci sorğu `pending_pin_authorization` statuslu qəbz qaytarır.
3. Qəbzi yoxlayın, qaytarılmış bərkitmə əhatəsini imzalayın və həmin imza ilə eyni sorğunu yenidən göndərin. `iroha app da submit` hər iki sorğunu yerinə yetirir.
4. Kommitmenti və bərkitmə niyyətini ehtiva edən bloku gözləyin.
5. Məzmundan asılı olan ləqəbi, hesablaşma sübutunu və ya şlüz marşrutunu istifadəyə verməzdən əvvəl yaranmış bərkitmə niyyətini və ya kommitmenti sorğulayın.

### Alqoritmik model {#algorithmic-model}

DA məzmunu imzalanmış, təkrar göndərmədən qorunan və blok üzrə indekslənən kommitmentə çevirir. Əsas alqoritmlər deterministikdir ki, validatorlar və şlüzlər eyni baytlardan eyni daycestləri yenidən hesablaya bilsin.

1. **Göndərilən məzmunun kanonik formaya salınması.** Torii şəbəkə ID-si, `(lane_id, epoch, sequence)`, məzmun baytları, sıxılma metaməlumatı, parça ölçüsü, itkiyə davamlılıq profili, saxlanma siyasəti, sahib hesab və göndərənin imzası olan qəbul sorğusunu qəbul edir. Tələb olunduqda qovşaq gzip, deflate və ya Zstandard məzmununu açır, sonra kanonik bayt uzunluğunun `total_size` dəyərinə bərabər olduğunu yoxlayır. Məzmun ən çoxu 64 MiB ola bilər.
2. **Zolaq və parça parametrlərinin yoxlanması.** Zolaq Nexus zolaqlar kataloqunda olmalıdır. `chunk_size` 1 KiB-dən 2 MiB-ə qədər ikinin qüvvəti olmalıdır və məzmunun ən çoxu 1,024 mənbə parçası ola bilər. İtkiyə davamlılıq profilində 1-dən 64-ə qədər məlumat şardı, 2-dən 64-ə qədər paritet şardı və ən çoxu 64 paritet sətir qrupu olur. Hər zolaq `sorafs_por_blake3` sübut sxemindən, yəni BLAKE3 parça ağacı üzərində əldə edilə bilmə sübutundan istifadə edir.
3. **Şəbəkə siyasətinin tətbiqi.** Qovşaq blob sinfi üçün konfiqurasiya edilmiş replikasiya və saxlanma müddəti minimumunu tətbiq edir. Açıq metaməlumat açıq mətnlə qalmalıdır; yalnız idarəetmə üçün olan metaməlumat manifestə yazılmazdan əvvəl qovşağın konfiqurasiya edilmiş idarəetmə metaməlumatı açarı ilə şifrələnir.
4. **Parçalara bölmə və kommitment.** Kanonik məzmun `chunk_size` dəyərindən törədilən sabit ölçülü profil ilə parçalara bölünür. Torii məzmunun daycestini, əldə edilə bilmə sübutu ağacının kökünü və hər parçanın kommitmentini hesablayır. Məlumat parçaları öz baytları üzrə BLAKE3 kommitmentləri daşıyır.
5. **İtkiyə davamlı kod kommitmentlərinin əlavə edilməsi.** Parçalar `data_shards` ölçülü sətir qruplarına yığılır. Son qrupun çatışmayan xanaları paritetin hesablanması üçün sıfırlarla doldurulur. RS(16) pariteti sətir/qlobal paritet şardları yaradır; istəyə bağlı `row_parity_stripes` matris boyunca sütun tipli qrup pariteti əlavə edir. Paritet şardlarının kommitmentləri little-endian `u16` simvollarının BLAKE3 daycestləridir.
6. **Manifestin qurulması.** `DaManifestV1` zolağı, epoxanı, blob sinfini, kodeki, məzmun daycestini, parça kökünü, parça ölçüsünü, itkiyə davamlılıq profilini, saxlanma siyasətini, icarə haqqı təxminini, parça kommitmentlərini, istəyə bağlı IPA kommitmentini, metaməlumatı və buraxılma vaxtını qeyd edir. Saxlama bileti deterministikdir: qovşaq əvvəlcə bileti boş olan manifest şablonunu heşləyir, sonra bu barmaq izini yekun `storage_ticket` kimi geri yazır.
7. **Təkrar göndərmə ziddiyyətlərinin rədd edilməsi.** Təkrar göndərməni müəyyən edən açar `(lane_id, epoch, sequence, manifest_fingerprint)` toplusudur. Barmaq izi eyni olan təkrar idempotentdir. Köhnəlmiş ardıcıllıq nömrəsi və ya fərqli barmaq izi olan eyni ardıcıllıq nömrəsi rədd edilir.
8. **İmzalanmış artefaktların yaradılması.** Torii PDP kommitmentini hesablayır və `DaIngestReceipt` imzalayır. Məzmunu yaradan tərəf bərkitmə əhatəsini imzaladıqdan sonra Torii `DaCommitmentRecord` və bərkitmə niyyəti qurur və hər ikisini blok üçün növbəyə qoyur. Qəbz kursoru hər `(lane_id, epoch)` üzrə monoton artır.

Bloklar kommitment qeydlərini daşıyır. Qeyd bunları bağlayır:

- zolaq, epoxa və ardıcıllıq nömrəsi
- çağıranın blob ID-si və kanonik manifest heşi
- zolağın sübut sxemi
- parça kökü
- PDP/sübut daycesti, mövcud olduqda
- saxlanma sinfi və saxlama bileti
- Torii-nin DA qəbul təsdiqi imzası

Bloka DA qeydləri daxil edilməzdən əvvəl blokun yığılması mərhələsi dəsti yoxlayır:

- `(lane_id, epoch, sequence)` dəst daxilində unikal olmalıdır.
- Manifest heşləri və saxlama biletləri sıfırdan fərqli və dəst daxilində unikal olmalıdır.
- Kommitmentin sübut sxemi zolağın konfiqurasiya edilmiş siyasətinə uyğun olmalıdır.
- Qeydlər kanonik ardıcıllıqla olmalıdır.
- Bərkitmə niyyətləri kanonik formaya salınır, sıralanır və zolaq, manifest heşi, saxlama bileti, sahib hesab və ləqəb toqquşması qaydaları üzrə süzülür.

Blok başlığı DA sübut siyasətlərinin, kommitmentlərin və bərkitmə niyyətlərinin heşlərini saxlayır. Kommitment heşi versiyanı, qeydlərin sayını və Merkle kökünü əhatə edir. Yarpaqlar kanonik Norito ilə kodlaşdırılmış `DaCommitmentRecord` dəyərlərinin heşləridir. Ana düyünlər sol və sağ törəmələri fərqli ayırma etiketi ilə heşləyir, tək qalan yarpaq isə dəyişmədən növbəti qata keçirilir.

### Sübutun yoxlanması {#proof-verification}

`/v1/da/commitments/prove` blokdakı bir kommitment üçün sübut yarada bilər. Sübutda kommitment, blok hündürlüyü, dəstdəki indeks, dəstin heşi, dəstin uzunluğu, Merkle kökü və yanaşı düyünlərin yolu olur. Yoxlama bunları nəzərdən keçirir:

1. Sübutdakı dəst heşi blok başlığındakı DA kommitment heşinə uyğundur.
2. Sübutdakı blok hündürlüyü istinad edilən blok başlığına uyğundur.
3. İndeks sərhədlər daxilindədir və yanaşı yarpaqların yolu bu indeksin və dəst uzunluğunun tələb etdiyi formadadır.
4. Sübut siyasətləri blok başlığındakı heşə uyğundur və zolağın siyasəti kommitmenti qəbul edir.
5. Yanaşı düyünlərin yolunun kommitment yarpağından başlayaraq ardıcıl birləşdirilməsi təqdim edilmiş kökü yenidən verir.
6. Versiya, dəst uzunluğu və kök birlikdə heşlənərək blok başlığındakı DA kommitment heşini verir.

Bu, konkret əlçatanlıq kommitmentinin konkret blok məzmununa daxil edildiyini sübut edir; hər replikanın onlayn olduğunu sübut etmir. Məzmunun hazırda əldə edilə bilməsi SoraFS provayderlərindən yükləmələr və əldə edilə bilmə sübutunun yoxlamaları ilə ayrıca yoxlanılır.

### Konsensusla əlaqə {#consensus-interaction}

Konsensusun bloklar üçün bu səhifədəki DA qeydlərindən ayrı, öz məlumat əlçatanlığı qaydası var. Validatorlar bloka yalnız onun tam gövdəsinə sahib olduqdan sonra səs verir, sertifikatı imzalayan qovşaqlar isə həmin gövdəni onu qaçırmış istənilən qovşağa təqdim edir. Heç bir ayar bunu söndürmür. Bax: [Məlumat əlçatanlığı və məzmunun bərpası](/az/blockchain/consensus.md#data-availability-and-payload-recovery).

### Operator üçün qeydlər {#operator-notes}

Marşrutları tapmaq üçün qovşağın OpenAPI sənədindən başlayın:

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

Cari DA sorğularının adları üçün [sorğular üzrə istinaddan](/az/reference/queries.md#nexus-data-availability-and-packages), tətbiq səviyyəsindəki `[nexus.da]` qəbul, seçmə yoxlama, audit və bərpa hədləri, həmçinin lokal Sumeragi blok və növbə limitləri üçün [qovşaq konfiqurasiyası şablonundan](/az/reference/peer-config/) istifadə edin.

## SoraFS {#sorafs}

SoraFS məzmununa görə ünvanlanan mərkəzləşdirilməmiş saxlama şəbəkəsidir. O, baytları deterministik parçalara, CAR arxivlərinə və Norito manifestlərinə paketləyir; manifestlər məzmun köklərini, parçalama profillərini, bərkitmə siyasətlərini və idarəetmə attestasiyalarını bağlayır. Saxlama provayderləri tutumu və məzmunun əlçatanlığını elan edir, şlüzlər isə məzmunu təqdim etməzdən əvvəl manifestləri və parça kommitmentlərini yoxlayır.

SoraFS adətən statik tətbiq faylları, yığılmış sənədlər, zona dəstləri, model və ya artefakt istinadları və idarəetmə dəlilləri dəstləri üçün istifadə olunur. Iroha məlumat modeli SoraFS şlüz hadisələrini və provayderin sahibini müəyyən etmək üçün [`FindSorafsProviderOwner`](/az/reference/queries.md#nexus-data-availability-and-packages) sorğusunu təqdim edir.

### Taira test şəbəkəsinin profili {#taira-testnet-profile}

Taira kanonik ictimai SoraFS test şəbəkəsidir. Onun repozitoriyadakı validatorlar profili `fc56984b-2be7-431d-840e-21514d1883f0` zəncirindən və `369` zəncir diskriminantından istifadə edir. `NetworkId` imzalanmış genezisdən törədilir, ona görə də Taira-nın sıfırlanması onu dəyişə bilər, zəncir etiketi isə eyni qalır. Onu heç vaxt zəncirin UUID dəyərindən törətməyin. Son nöqtənin təqdim etdiyi dəyəri oxuyun:

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

Hər hansı bir şeyi imzalamazdan əvvəl onu etibar edilən yerləşdirmə profilindəki dəyərlə müqayisə edin. Taira-nın qüvvədə olan SoraFS ayarları bunlardır:

- şlüzün əsas URL ünvanı: `https://taira.sora.org`
- bərkitmə üçün Torii URL: `https://taira-validator-1.sora.org` ünvanından `https://taira-validator-4.sora.org` ünvanına qədər
- kəşf imkanları: `torii_gateway`, `chunk_range_fetch` və `potr_mldsa`
- məzmun üçün təcrid olunmuş mənbə (origin): `https://{cid}.sorafs.taira.sora.org/{path}`
- açıq bərkitmə siyasəti: xüsusi icazə tələb etmir, lakin komissiya ödənilməlidir, `require_council_signatures = false`

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

Üst səviyyəli üç şlüz dəyəri, həmçinin `[sorafs.repair]` və `[sorafs.gc]` cədvəlləri miras alınmış standart dəyərlərdir; çıxarışdakı bütün digər dəyərlər Taira-nın repozitoriyadakı profilində açıq göstərilib. Xidmət göstərilən hər sorğu manifest zərfini daşımalı, provayder qəbulundan keçməli və elan edilmiş imkandan istifadə etməlidir.

Taira validatorlarında daxili SoraFS saxlaması, bərpası və lazımsız məlumatların təmizlənməsi söndürülüb. Onların konfiqurasiya edilmiş tutumu validatorun disk büdcəsi yoxlamasının bir hissəsi olaraq qalır; bu, onun saxlama provayderi olması demək deyil. Testdən əvvəl konfiqurasiya edilmiş cari şlüz və bərkitmə ünvanlarını oxumaq üçün `GET /v1/sorafs/storage/peers?limit=4` istifadə edin.

Taira-nın sxem konfiqurasiyası CID host şəkilçisinin həm `live`, həm də `taira` açarını qəbul edir. İctimai test şəbəkəsi manifestləri, mənbə (origin) yoxlamaları və brauzer testləri `sorafs.taira.sora.org` istifadə etməlidir ki, onların mənbəyinin Taira-ya bağlı olduğu aydın görünsün; `live` açarının qəbul edilməsini test şəbəkəsinin məzmununu real istismar ünvanına bənzəyən mənbədə dərc etmək tövsiyəsi saymayın. Digər yerləşdirmələr öz şəbəkə kimliyindən, idarəetmə açarlarından, bərkitmə son nöqtələrindən və tutum/bərpa siyasətindən istifadə etməlidir.

### Açıq lokal CID və sayt şlüzləri {#public-local-cid-and-site-gateways}

İstəyə bağlı tətbiq API-si yığılmadıqda belə, SoraFS aktiv olan hər Torii qovşağı bu anonim açıq marşrutları qoşur:

| Metod və son nöqtə | Təyinatı |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | Sorğunun kanonik hostunun seçdiyi manifesti qaytarır |
| `GET /v1/sorafs/cid/{cid}` | Bir CID üçün həcmi məhdud lokal manifest metaməlumatını və fayl yazılarını qaytarır |
| `GET /sorafs/cid/{cid}` | Məzmununa görə ünvanlanan bir lokal saytın kök sənədini təqdim edir |
| `GET /sorafs/cid/{cid}/{*path}` | Həmin CID altında bir normallaşdırılmış yolu və ya bir məhdud bayt aralığını təqdim edir |

Bu marşrutlar heç vaxt `x-sorafs-stream-token` və ya `x-sorafs-token-id` qəbul etmir. Bu başlıqlardan hər hansı biri olan sorğu yanlış sorğu sayılır. Qovşağın əsas sayılan lokal yaddaşında artıq mövcud olan kanonik manifest özü açıq oxuma hüququdur; keşdə tapılmama məzmunu uzaq provayderdən yükləməyə icazə vermir. Provayderlərin qorunan CAR və parça marşrutları autentifikasiya tələb edən ayrıca protokol interfeysləri olaraq qalır.

Baytları oxumazdan əvvəl Torii lokal manifestin kanonik kodlaşdırmasını, semantik məhdudiyyətlərini, daycestini və kök CID-sini yoxlayır. Sonra o, lokal provayderin mötəbər kimliyini, idarəetmə tərəfindən qəbulunu, həmçinin manifest, CID və provayder üçün idarəetmə ilə təsdiqlənən uyğunluq və məzmunun götürülməsi yoxlamalarını tələb edir. Şlüzün tezlik və qadağa siyasəti müştərinin faktiki ünvanından istifadə edir, ötürülmüş ünvanları isə yalnız konfiqurasiya edilmiş etibarlı proksilər vasitəsilə nəzərə alır. Siyasət, uyğunluq, götürülmə, kimlik və ya qəbul vəziyyəti çatışmırsa, sorğu rədd edilir.

Bir sorğu başdan sona açıq şlüz üzrə bir icazə tutur; bütün proses üçün limit eyni vaxtda 64 oxunuşdur və artıq sorğular `503 Service Unavailable` və `Retry-After: 1` qaytarır. Manifest cavabları 16 MiB ilə məhdudlaşır, fayl siyahıları standart olaraq 50, ən çoxu 500 yazı qaytarır, tam fayl və ya tək bayt aralığı isə 8 MiB ilə məhdudlaşır. Sorğu sətrinin təhlili yığmadan asılıdır. Buraxılan `app_api` yığması dekodlaşdırılmış işarəsiz 32 bitlik `limit` qəbul edir, digər sorğu açarlarını nəzərə almır, təkrarlanan `limit` dəyərlərindən sonuncusunu götürür və dəyəri `1..=500` aralığına salır. `app_api` olmayan minimal yığma yalnız bir kanonik `limit=1..500` cütünü qəbul edir və naməlum, təkrarlanan, faizlə kodlaşdırılmış və ya kanonik olmayan formaları rədd edir. Davranışın bütün yığmalarda eyni olması üçün dəqiq bir `limit=<1..500>` cütü göndərin. CID, hostlar, yollar və aralıq başlıqları hər iki yığmada kanonik və tək dəyərli qalır. Aktiv HTML, CSS, JavaScript, SVG, XML, PDF və ya Wasm məzmunu yalnız CID-dən törədilən, konfiqurasiya edilmiş təcrid olunmuş mənbədən (origin) təqdim edilir və ya oraya yönləndirilir; bu, ortaq yol əsaslı şlüz mənbəyinin etibarsız məzmunu icra etməsinin qarşısını alır.

### Moderasiya etirazları {#moderation-challenges}

SoraFS moderasiya etirazlarının iqtisadi qaydaları konsensus vəziyyətidir. Aktiv siyasət idarəetmədə səsvermə aktivini, həmçinin eskrou və cərimə üçün istifadə olunan idarəetmə hesablarını göstərir. Hər etiraz həmin aktivin dəqiq 150 vahidini tələb edir; etirazın verilməsi girovu atomik şəkildə eskrouya köçürür. İş təkrarlanan etiraz identifikatorunu, eyni hesabın ikinci etirazını və ya təkrar istifadə edilən dəlil daycestini balansları və etiraz sayğaclarını dəyişmədən rədd edir. İş açıldıqdan sonra maliyyələşdirmə və hesablaşma üçün onun siyasətinin tam anlıq görüntüsü əsas götürülür. İdarəetmə konfiqurasiyasının və ya aktiv siyasətin sonrakı redaksiyası həmin işin aktivini, kastodi hesablarını, girovunu, cəriməsini və ya güzəşt müddətini dəyişə bilməz.

Etirazın verilməsi üçün son müddət ilə etirazın həlli üçün son müddət fərqlidir. Etirazların qəbulu bağlandıqdan sonra gözləyən etirazı qəbul və ya rədd etmək üçün idarəetməyə dəqiq 24 saat verilir. Gözləyən etirazlar səslərin açılışını yalnız həmin həll müddətinin sonuna qədər bloklayır:

- qəbul edilmiş etiraz işi dayandırır və girovu tam geri qaytarır;
- rədd edilmiş etiraz işin davam etməsinə imkan verir, girovun 25%-ni (səsvermə aktivinin dəqiqliyində aşağı yuvarlaqlaşdırılmaqla) cərimə alan hesaba göndərir və qalanını geri qaytarır;
- həll edilməmiş etirazın vaxtı güzəşt müddətindən sonra bitir, etiraz işin davamına mane olmur və girov tam geri qaytarılır.

`ExpireSorafsModerationChallenge` xüsusi icazə tələb etmir və vaxtı artıq bitmiş etiraz üçün idempotentdir. İşin yekunlaşdırılması ehtiyat tədbiri kimi vaxtın bitməsi ilə bağlı eyni hesablaşmanı aparır, ona görə də keeper xidmətinin olmaması vəsaiti kilidli saxlaya və ya səslərin açılışını bloklaya bilməz. Hər hesablaşma atomikdir: geri qaytarma və ya cərimə hissələrindən hər hansı biri uğursuz olarsa, hesablaşma bütövlükdə əvvəlki vəziyyətinə qaytarılır.

Hər gözləyən etiraz onun dəqiq aktiv və eskrou balansı üzrə ümumi öhdəlik məbləğinə əlavə olunur. Adi köçürmələr, məhvetmələr, toplu hərəkətlər və protokol kastodisindən digər buraxılışlar, o cümlədən üst-üstə düşən SCCP marşrutu bu birləşmiş rezervi tam təmin edilmiş saxlamalıdır. Etirazın əsas məbləğini yalnız həmin etirazın tipləşdirilmiş geri qaytarma və cərimə hesablaşması sərf edə bilər. Cari və ya tarixi moderasiya vəziyyətinə kastodini yoxlamaq və ya hesablaşmaq üçün hələ lazım olduqca hesablar və aktiv tərifləri aktiv siyasətin rotasiyasından sonra da saxlanılır.

### Dərc və tamamlanmanın yoxlanması {#publish-and-verify-completion}

Yerləşdirmə nümunəsindən ödənişli və avtomatik təsdiqlənən bərkitmələr üçün açıq şəkildə `sorafs.gateway.require_manifest_envelope = false` ilə konfiqurasiya edilmiş şlüzlə istifadə edin. Ödəniş, qəbul, imkan, uyğunluq və yekunluq yoxlamaları yenə də tətbiq olunur.

Standart `require_manifest_envelope = true` dəqiq daycesti uğurlu `ApprovePinManifest` ilə qeydə alınmış zərf tələb edir. Daxili təsdiq konfiqurasiya edilmiş aktiv şuranın üzv siyahısını və kvorumunu yoxlayır. Məzmunun lokal yoxlanması şuranın razılığını əvəz etmir.

`sorafs_manifest_builder` alətindəki `--manifest-signatures-out=PATH` seçimi `--council-signing-key-file=PATH` ilə verilən, yalnız sahibin oxuya bildiyi, icra zamanı istifadə olunan ilkin dəyər (seed) faylını tələb edir (32 xam Ed25519 baytı). O, imzalanmamış manifest üzrə daxili imzalardan ayrı olaraq yekun kanonik manifest daycestini imzalayır. Şlüz sorğuları üçün təsdiqlənmiş JSON baytlarını dəqiq olduğu kimi saxlayın. Açarların proqram səviyyəsində autentifikasiyalı saxlanması HSM tələb etmir; yaradılmış imza təkbaşına razılığın verildiyini göstərmir.

Dərc alətini orkestrator crate-indən yığın və nəzərdə tutulan şəbəkə üçün müştəri konfiqurasiyasından istifadə edin:

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

Nəzarət nöqtəsi müstəqil şəkildə autentifikasiya olunmuş kanaldan alınan kanonik `SumeragiFinalityCheckpoint` obyektidir. Onun genezisdən törədilmiş `network_id` dəyəri müştəri konfiqurasiyasına uyğun olmalıdır. Etibar edilməyən dərc son nöqtəsinin qaytardığı nəzarət nöqtəsi etibar üçün əsas ola bilməz. Nəzarət nöqtəsi dərc bəyanatından əvvəl təsdiqlənmiş bloku göstərməlidir və validatorların ən çoxu 256 epoxası qədər köhnə ola bilər. `/v1/sorafs/publish/proof` sübutu yalnız bəyanatı imzalayan hesaba qaytarır, ona görə də dərc edənə bütün reyestri oxumaq icazəsi lazım deyil. Lakin ona şəbəkənin tələb etdiyi bərkitmə icazələri və komissiya balansı lazımdır. Yığcam nəzarət nöqtəsi imzalanmış genezisi, seçilmiş ilkin üzv siyahısını, sertifikatlaşdırılmış son bloku və ən çoxu iki əvvəlki qərarı saxlayır; yoxlama daxil edilmiş Commit sertifikatlarını və konfiqurasiyadakı `chain` dəyərini yoxlayır.

`deploy` təyinat və tamamlama üçün yoxlama dəyərinə cavab olan daxili bəyanatları yoxlayır, ölçüsü məhdud mənbə parçalarını hazırlayır, təyin edilmiş bütün daxili tamamlamaları gözləyir və paketlənmiş hər şlüz faylının daycestini və uzunluğunu yoxlayır. O, təyinat sübutunu, tamamlama sübutunu və yoxlanmış növbəti nəzarət nöqtəsini çıxış qovluğunda saxlayır. Göndərilmiş tranzaksiya, uğurlu HTTP cavabı və ya manifest sorğusu təkbaşına dərcin tamamlandığını sübut etmir. Dərcin son müddəti standart olaraq on dəqiqədir; `--client-deadline-secs` 60-dan 86,400 saniyəyə qədər dəyər qəbul edir. Başqa bitmə vaxtı seçməsəniz, yaradılmış manifestin vaxtı yaradıldıqdan 48 saat sonra bitir. Sonrakı oflayn saxlama həmin vaxtı uzatmır. Daha aşağı səviyyəli `car pack`, `manifest build` və `manifest submit` əmrləri artefaktlar yaradır və ya qeydiyyatı göndərir, lakin bu tam yoxlamanı aparmır.

`--name=site` ilə çıxış qovluğunda `site.car`, `site.plan.json` və `site.manifest.to` olur. Sübut faylları `publication.assigned.proof.to` və `publication.completed.proof.to` fayllarıdır; hər biri ona uyğun `.assertion.to` faylının yanındadır. Əmr bitənə qədər mənbə qovluğunu dəyişməyin, çünki `deploy` parçaları hazırlayarkən onu yenidən oxuyur.

Oflayn `sorafs_cli manifest build` əmri `--pin-retention-epoch=UNIX_SECS`, `iroha app sorafs toolkit pack` isə `--retention-epoch=UNIX_SECS` tələb edir. Planlaşdırılan yekunlaşmış qeydiyyatdan və tam qəbul SLA müddətindən sonraya düşən müsbət mütləq Unix bitmə vaxtı verin. Bu əmrlər saatı oxumur və bununla çıxışın deterministikliyini qoruyur.

### Provayderin ilkin qurulması və bərpası {#provider-bootstrap-and-recovery}

İlkin qəbul imzalanmış genezislə `InitializeSorafsProviderAdmissionV1` vasitəsilə autentifikasiya olunur; bu təlimat provayderin şəbəkədən asılı olmayan materialını faktiki şəbəkəyə bağlayır. Sonrakı qəbul, yenilənmə və geri alma Parlamentin daxili idarəetməsi ilə aparılır. Lokal elan və ya operator konfiqurasiyası qəbul hüququ vermir. Provayderlərə həmçinin idarəetmə ilə təsdiqlənən tutum, maliyyələşdirilmiş rezervlər, cari sahib və tamamlama siyasəti, həmçinin təyinatları tamamlamaq icazəsi lazımdır.

Standart qovşaq proqramı açarların proqram səviyyəsində autentifikasiyalı saxlanmasını dəstəkləyir. Bunu `sorafs.storage.provider_ingest_runtime.native_completion_credential` ilə seçin: bu, konfiqurasiya edilmiş açıq bağlamaya və daxili provayder sahibinə uyğun gələn, yalnız sahibin oxuya bildiyi şəxsi açar faylının mütləq yoludur. Validatorun konsensusu və `proof_outcome`, `repair`, `reserve` və `orderbook` tranzaksiya rolları üçün ayrı-ayrı giriş məlumatlarından istifadə edin; onların bağlamaları `software_credential` qəbul edir. Fayl sistemindəki nəzarət nöqtələri proses qəzasına davamlılığı və eyni vaxtda bir neçə yazanın istisna edilməsini təmin edir. Bərpa yenə də yekunlaşmış reyestrin təkrar icrasını autentifikasiya edir; proqram faylları köhnə vəziyyətə qaytarılmaya qarşı aparat möhürü vermir.

Dərc edənlərin yükləmələri `/v1/sorafs/publish/source` marşrutundan istifadə edir və adi qəbul tam CAR-ı və kommitmentləri yoxlayana qədər təqdimat indeksindən kənarda hazır saxlanılır. İstəyə bağlı `native_source_origins` təyin edilmiş qovşaqlara `/v1/sorafs/provider/source` vasitəsilə hər dəfə bir yoxlanmış parça almağa imkan verir. Bərpa ayrıca `sorafs.repair.source` konfiqurasiyasından və cari səlahiyyətli bərpa icarəsi tələb edən `/v1/sorafs/repair/source` marşrutundan istifadə edir. Hər iki mənbə yolu məzmunun oxunmasından əvvəl və sonra cari qəbulu, icazəni, dəqiq daxili təyinatı və ya icarəni və yekunlaşmış əcdad zəncirini yoxlayır. Real istismar mənbələri (origin) HTTPS istifadə edir; açıq mətnli HTTP yalnız lokal şəbəkələrdə açıq göstərilmiş rəqəmli loopback ünvanları üçün mümkündür.

İstəyə bağlı `[sorafs.repair.recovery]` ayarı reyestr bərpanın uğursuzluğunu və ya məsələnin yuxarı səviyyəyə qaldırılmasını sertifikatlaşdırdıqdan sonra `iroha3d` proqramına sadalanan ilkin replikaların əvəzini sifariş etməyə imkan verir. `CanIssueSorafsReplicationOrder` icazəsi olan ayrıca hesabdan istifadə edin. Özəl jurnalı toxunulmaz qaldıqda bu sifarişçi hər replika üçün ən çoxu bir göndərmə cəhdi edir. Qeyri-müəyyən nəticələri əl ilə yoxlayın. Sifarişin verilməsi məzmunun uğurla qəbul edildiyini təsdiqləmir.

Avtomatik əvəzləmə üçün həm bərpa hesabatı, həm də onun reyestrə göndərilməsi ilkin replikanın tamamlandığı saniyədən daha sonrakı saniyəyə düşməlidir. Daha erkən və ya eyni saniyəyə düşən hesabatları əl ilə yoxlayın. Sifarişçi ehtiyat provayderin və tamamlanmış nüsxəsi qalan ən azı bir provayderin cari sertifikatlaşdırılmış qəbulunu yoxlayır. Bərpa zamanı qəbul edən tərəf metaməlumat və ya yoxlanmış parçalar vermiş hər qovşağın, o cümlədən ehtiyat qovşaqların səlahiyyətini yenidən yoxlayır.

Yenidən işə düşdükdə çatışmayan və ya zədələnmiş məzmunun autentifikasiya olunmuş manifest metaməlumatı saxlanılır, lakin özü yükləmə və sübutlar üçün əlçatan olmur. Daxili bərpa karantini yalnız məzmunun kommitmentlərini yenidən qurub yoxladıqdan sonra ləğv edir. Lazımsız məlumatların təmizlənməsi yekunlaşmış saxlanma qeydlərinə əsaslanır; yalnız müvəqqəti yaddaşda olan son giriş vaxtı saxlanma hüququ vermir. Axın tokenlərini qəbul edən şlüz qəbul etdiyi hər sorğunu qeydə almalıdır. Bunun üçün o, əlavə olaraq konfiqurasiya edilmiş atomik kvota, ardıcıllıq və reputasiya üzrə icra mühiti provayderlərini tələb edir. Daxili proqram imzalayanları təkbaşına bu tələbləri ödəmir.

### Paketləmə, qurma və göndərmə {#pack-build-and-submit}

Dəyişiklik edən aşağıdakı nümunə Taira-nın bərkitmə son nöqtəsindən, minimum replika sayından və idarəetmə siyasətindən istifadə edir. `TAIRA_NETWORK_ID` dəyişəninə [Taira test şəbəkəsinin profili](#taira-testnet-profile) bölməsində yoxladığınız kimliyi yazın. Balansı doldurulmuş test hesabından və yalnız sahibin oxuya bildiyi birdəfəlik açar faylından istifadə edin. Taira şura imzaları olmadan hər kəsə açıq bərkitmələri qəbul edir, lakin yenə də idarəetmə ilə təsdiqlənən komissiyanı tutur.

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

Saxlanma epoxası 24 saatlıq qəbul pəncərəsindən sonraya düşməlidir, əks halda reyestr bərkitməni rədd edir. Nümunə məzmunu iki gün saxlayır.

`manifest submit` üçün `/v1/sorafs/pin/register` lazımdır. Hədəf qovşaqda bu marşrut yoxdursa, əmr uğursuz olur.

### Yoxlama və yükləmə {#verify-and-fetch}

Torii `/routing/v1/providers/{cid}` və `/routing/v1/peers/{peer_id}` sorğularını sertifikatlaşdırılmış reyestr vəziyyətindən və provayderlərin cari elanlarından istifadə edərək onlayn həll edir. Cavablar `Cache-Control: no-store` daşıyır. Hər dəfə yeni marşrut istəyin.

Qorunan yükləmə üçün parametrlər dəsti hər provayderə xasdır. Onun provayder ID-sini və elan edilmiş əsas URL ünvanını Taira-nın provayder kataloqundan, şlüz açarını və axın tokenini isə həmin provayderin qəbul axınından əldə edin. Bu dəyərlər validatorun saxlama ayarları deyil. Repozitoriyadakı Taira validatorlarında daxili saxlama söndürülüb, ona görə də provayder URL-i əvəzinə validatorun bərkitmə URL-ini yazmayın.

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

Arxivdə birdən çox fayl olduqda `proof verify` əmrinə ilkin mənbə qovluğunu göstərən `--payload` lazımdır.

### Əldə edilə bilmə sübutunun yoxlamaları {#proof-of-retrievability-checks}

Operatorlar əldə edilə bilmə sübutlarının nəticələrini yoxlaya, ixrac edə və hesabat kimi təqdim edə bilər. Yoxlama tapşırıqlarını şəbəkənin sübut konveyeri planlaşdırır; CLI onların nəticələrini göstərir.

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

SoraDNS SORA xidmətləri və məzmunu üçün deterministik adlandırma qatıdır. O, adları normallaşdırır, həlledici kataloqunun yeniləmələrini Iroha-da qeydə alır və imzalanmış zona və ya həlledici dəstlərini SoraFS vasitəsilə yayır. Həlledicilər və şlüzlər kəşf metaməlumatına etibar etməzdən əvvəl həlledicinin attestasiya sənədlərini yoxlayır.

Brauzerdən giriş üçün SoraDNS şlüz hostlarını qeydiyyatdan keçmiş FQDN-dən törədir. Qeydiyyatdan keçmiş fərdi host tətbiqin kanonik mənbəyi (origin) olaraq qalır, yerləşdirilmiş şlüz profilləri isə həmin mənbə üçün brauzer marşrutunu və ehtiyat Torii marşrutunu təqdim edir.

### Host adlarının formaları {#host-forms}

| Forma | Nümunə | Təyinatı |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| Fərdi mənbə (origin) | `https://<fqdn>/<path>` | Manifestlərdə və buraxılış qeydlərində yazılan kanonik tətbiq URL-i |
| Taira brauzer şlüzü | `https://<fqdn>.mon.taira.sora.net/<path>` | Aktiv ləqəb üçün açıq brauzer şlüzü |
| Ehtiyat Torii yolu | `https://taira.sora.org/soradns/<fqdn>/<path>` | Aktiv ləqəb üçün Torii-nin sazlama və ehtiyat marşrutu |
| Kanonik heş şlüzü | `<base32(blake3(name))>.gw.sora.id` | Deterministik şlüz kimliyi və GAR yoxlaması |

Ehtiyat `/soradns/<alias>/...` yolu üstünlük verilən açıq URL deyil. Alətlər, tətbiq manifestləri və interfeys konfiqurasiyası fərdi hostun özünə üstünlük verməlidir. Ləqəb Taira-da aktiv deyilsə, brauzer şlüzü və ya ehtiyat yol tətbiqin marşrutlaşdırılması başlamazdan əvvəl `404` qaytara və ya TLS mərhələsində uğursuz ola bilər.

### Şlüzlərin host adlarının törədilməsi {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

GAR məzmunu kanonik heş hostunu, kanonik ümumiləşdirici hostu və seçilmiş oxunaqlı hostu əhatə etməlidir.

### Resolver kataloqunun anlıq görüntüsünün alınması {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

Yığanın açarı və gözlənilən kök etibarınızın əsasıdır. Onları yoxladığınız qovşaqdan deyil, dərc edilmiş idarəetmə qərarından götürün.

Şlüzlər attestasiya sənədi olmayan, vaxtı bitmiş, imzalanmamış və ya kataloqun ən son Merkle kökündə qeydə alınmamış həllediciləri rədd etməlidir. Hələ heç bir həlledici kataloqu dərc edilməmiş şəbəkədə `/v1/soradns/directory/latest` marşrutu aktiv olsa belə, `404` qaytara bilər.

Daxili icraçı ilə kataloqu dərc edən, buraxılış imzalayanlarını idarə edən və həlledicilərin səlahiyyətini geri alan təlimatlar yalnız genezisdə icra olunur. Kataloqunu sonradan dəyişməli olan şəbəkə onları qəbul edən icraçı quraşdırmalıdır.

### İctimai DNS delegasiyası {#public-dns-delegation}

SoraDNS hostlarının törədilməsi adi internet DNS həvaləsini əvəz etmir. Açıq DNS adı SoraDNS şlüzünü göstərməlidirsə:

- alt domenlər üçün seçilmiş oxunaqlı hosta CNAME dərc edin
- kök domen adları üçün ALIAS/ANAME və ya şlüzün anycast IP ünvanlarına A/AAAA qeydlərindən istifadə edin
- GAR yoxlamaları üçün kanonik heş hostunu SoraDNS şlüz domeninin altında saxlayın

## Məzmunun yerləşdirilməsi {#content-hosting}

Məzmunun yerləşdirilməsi kiçik statik dəsti reyestrdə saxlayır, Torii isə onun fayllarını təqdim edir. Ondan hər qovşaqda saxlanılmalı olan kiçik səhifə və ya sənəd dəsti üçün istifadə edin. Daha böyük hər şey üçün [SoraFS](#sorafs) istifadə edin. Dəst standart olaraq ən çoxu 1 MiB və 128 fayldan ibarət tar arxividir, onun ID-si isə arxivin BLAKE2b heşidir.

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

Cavablar `ETag` daşıyır və bayt aralıqlarını dəstəkləyir. Manifest keş qaydalarını və kimin oxuya biləcəyini təyin edir: hamı, müəyyən rolu olanlar və ya bir UAID-in arxasındakı hesab.

Daxili icraçı ilə `PublishContentBundle` idarəetmə `iroha.permission.content_publish.v1` əlavəsini aktivləşdirənə qədər yalnız genezisdə icra olunur. Bundan sonra hesaba həm də birbaşa verilmiş `CanPublishContentBundle` icazəsi lazımdır. Bax: [İdarəetmə və icra mühiti yeniləmələri](/az/blockchain/governance.md).

## Kaigi {#kaigi}

Kaigi zəngin reyestrə aid tərəfini aparır: onu kim təşkil edir, kim qoşula bilər, kim üzvdür və nə qədər xidmət istifadə olunub. Reyestr, validatorlar və Torii səs və ya video daşımır, ona görə də tətbiq öz media nəqliyyatını təmin etməlidir. SoraNet retranslyatoru vasitəsilə şifrələnmiş media marşrutu [SoraNet](#soranet) ilə eyni səbəbdən bağlıdır.

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

Zəng iki otaq siyasətindən birini istifadə edir. Standart olan autentifikasiyalı otaqda hər üzvə təşkilatçının dəvəti lazımdır. Açıq otaqda iştirakçı öz imzası ilə qoşulur. Zəngdə eyni vaxtda ən çoxu 4,096 üzv olur və o, ən çoxu 24 saat davam edir.

Zəngin məxfilik rejimi də var. `Transparent` sübut tələb etmir. `ZkRosterV1` hər əməliyyat üçün sıfır bilik sübutu tələb edir. Heç bir rejim tranzaksiyanı kimin və nə vaxt imzaladığını gizlətmir.

İdarəetmə `iroha.kaigi.sessions.v1` əlavəsini aktivləşdirdikdən sonra üzvlər zəng üçün ödəyə bilər:

1. Təşkilatçı `SetKaigiTariffV1` ilə bir dəqiqəyə görə vahid qiymət və tələb müddəti təyin edir. Zəng zamanı qiymət dəyişə bilməz.
2. Üzv `FundKaigiUsageV1` ilə depozit qoyur. Üzv ən çoxu depozit qədər itirə bilər.
3. Zəng zamanı üzv aldığı xidmət üçün vauçerlər imzalayır.
4. Təşkilatçı ən yeni vauçeri `ClaimKaigiUsageV1` ilə göndərir.
5. Qalan vəsait `RefundKaigiUsageV1` ilə üzvə qayıdır.

Bu əlavə olmadan təşkilatçı istifadəni `RecordKaigiUsage` ilə qeydə ala bilər, lakin vəsait köçürülmür. Müştəri qurmaq üçün [Kaigi avtorizasiyasının JavaScript tətbiqinə inteqrasiyası](/az/guide/tutorials/kaigi.md) səhifəsinə baxın.

## Taikai {#taikai}

Taikai canlı yayımı izləyicilərin yoxlaya bildiyi imzalanmış media seqmentləri kimi dərc edir. İstənilən şəxs axın aça bilər. Dərc edən onun haqqını komissiyası olan adi tranzaksiya ilə ödəyir və həmin tranzaksiyanın heşi axını müəyyən edir.

1. `iroha app taikai open-stream` açılış tranzaksiyasını göndərir.
2. Kodlaşdırıcı qovluğa qısa video və ya səs hissələri olan CMAF fraqmentlərini yazır.
3. `iroha app taikai ingest watch` hər fraqmenti CAR arxivinə və imzalanmış zərfə paketləyir, sonra onu `/v1/da/ingest` vasitəsilə göndərir.
4. İzləyici seqmenti oynatmazdan əvvəl dərc edənin imzasını, manifesti və arxivi yoxlayır.

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` bir seqmenti paketləyir. `published` qəbzi qəbul edən qovşağın seqmenti saxladığını təsdiq edir. O, digər provayderlərdə nüsxə olduğunu sübut etmir. Formatları [seqment zərfi spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md) müəyyən edir.

## FHE və UAID {#fhe-and-uaid}

Universal hesab ID-si (UAID) bir hesabı onun identifikator bağlamaları və hər məlumat məkanındakı hüquqları ilə əlaqələndirir. Tam homomorf şifrələmə (FHE) xidmətə şifrələnmiş dəyərlər üzərində hesablama aparmağa imkan verir. Bu buraxılış UAID dəstəkləyir. O, FHE təqdim etmir: mövcud BFV şifrələmə profili təhlükəsiz deyil, ona görə də Taira test şəbəkəsindən başqa bütün şəbəkələr FHE vəziyyətini, siyasətlərini və işlərini rədd edir. Taira onları yalnız açıq test açarı ilə qəbul edir. Taira-dakı FHE-dən yalnız sintetik verilənlərlə istifadə edin, çünki onu hər kəs deşifrə edə bilər.

### Universal hesab ID-ləri {#universal-account-ids}

Hesab telefon nömrəsini və ya e-poçt ünvanını dəyəri reyestrə yazmadan özünə bağlaya bilər. Siyasətin sahibi normallaşdırılmış dəyəri qovşağa göndərir, qovşaq `OpaqueAccountId` törədir və qəbzi imzalayır, `ClaimIdentifier` isə həmin qəbzi hədəf hesabın UAID-inə bağlayır. Dəyəri həm sahib, həm də qovşaq görür. Addımlar və etibar modeli üçün [RAM-LFE](/az/blockchain/ram-lfe.md) səhifəsinə baxın.

Bu axının mərkəzində kimlik və imkanların dayağı kimi UAID durur. Məlumat modelində `UniversalAccountId` heşə əsaslanır və 64 kiçik hərfli onaltılıq rəqəmlə `uaid:<hash>` kimi göstərilir. Analizatorlar yalnız bu formanı qəbul edir. `Account` və `NewAccount` istəyə bağlı `uaid` və `opaque_ids` sahələrinə malikdir. İcra mühitində qeydiyyat UAID ilə hesab arasında bir-birə indeksi təmin edir, təkrarlanan və ya toqquşan qeyri-şəffaf identifikatorları, həmçinin UAID olmadan verilən qeyri-şəffaf identifikatorları rədd edir. UAID-in hesab bağlaması dəyişdikdə icra mühiti həmin UAID üçün məkan kataloqundakı məlumat məkanı bağlamalarını yenidən qurur.

Məkan kataloqunun manifestləri UAID-ə imkanlar əlavə edir. `AssetPermissionManifest` UAID-i, məlumat məkanını, aktivləşmə epoxasını və istəyə bağlı bitmə epoxasını, həmçinin məlumat məkanı, proqram, metod, aktiv və AMX rolu üzrə məhdudlaşdırılmış ardıcıl icazə/qadağa yazılarını göstərir. Qiymətləndirmədə qadağa üstündür: uyğun gələn ilk qadağa sorğunu rədd edir, əks halda uyğun gələn ən son icazə namizədi məbləğ limitinə (varsa) görə yoxlanılır. Bu manifestləri `iroha app space-directory manifest` ilə dərc edin, vaxtını bitirin və ya geri alın. İmzalayana bu icazələrdən biri lazımdır:

| İcazə | Əhatə dairəsi |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | Bir məlumat məkanındakı bütün manifestlər |
| `CanPublishSpaceDirectoryManifestForUaid` | Bir məlumat məkanında bir UAID |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | Bir məlumat məkanında bir ləqəb domeninə bağlı hesablar |

### Şifrələnmiş xidmət vəziyyəti {#encrypted-service-state}

Soracloud xidmətinin vəziyyəti həm açıq mətnli dəyərləri, həm də müştərinin göndərməzdən əvvəl şifrələdiyi dəyərləri qəbul edir. Aşağıdakı sxemlər FHE iş yüklərini təsvir edir. Onları lokal olaraq qurub yoxlaya və yuxarıdakı məhdudiyyətlər daxilində Taira-da istifadə edə bilərsiniz:

| Sxem | Nəyi idarə edir |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `FheCiphertext` ilə `SoraStateBindingV1` | Vəziyyət açarı prefiksi altındakı dəyərlərin FHE şifrəli mətnləri olduğunu elan edir. |
| `FheParamSetV1` | Sxemi, backend-i, modul zəncirini, çoxhədlinin dərəcəsini, yuvaların sayını, təhlükəsizlik hədəfini, həyat dövrünü və parametrlərin daycestini göstərir. |
| `FheExecutionPolicyV1` | Şifrəli və açıq mətnin ölçüsünü, giriş/çıxış sayını, vurma dərinliyini, dövri sürüşdürmələri, bootstrap əməliyyatlarını və yuvarlaqlaşdırma rejimini məhdudlaşdırır. |
| `FheGovernanceBundleV1` | Qəbul yoxlaması üçün bir parametrlər dəstini bir icra siyasəti ilə birləşdirir. |
| `FheJobSpecV1` | Şifrəli mətnin vəziyyət açarları və kommitmentləri üzərində deterministik `Add`, `Multiply`, `RotateLeft` və ya `Bootstrap` işini təsvir edir. |
| `CiphertextQuerySpecV1` | Yalnız şifrəli mətn olan vəziyyəti xidmət, bağlama, açar prefiksi, nəticə limiti, metaməlumat səviyyəsi və istəyə bağlı daxiletmə sübutu üzrə sorğulayır. |
| `DecryptionRequestV1` | Deşifrə səlahiyyəti siyasəti altında bir şifrəli mətn kommitmentinin açıqlanmasını istəyir. |

`FheJobSpecV1::validate_for_execution` qəbuldan əvvəl işin, icra siyasətinin və parametrlər dəstinin bir-birinə uyğun olduğunu yoxlayır. O, əməliyyata xas qaydaları da tətbiq edir: toplama və vurma üçün ən azı iki giriş, dövri sürüşdürmə və bootstrap üçün isə dəqiq bir giriş lazımdır; tələb olunan dərinlik, sürüşdürmələrin sayı, bootstrap sayı, girişlərin sayı, məzmunun baytları və deterministik çıxışın ölçüsü siyasətin hədləri daxilində qalmalıdır. Şifrəli mətn sorğularının nəticələri açıq mətnli sətirlər qaytarmamalıdır.

UAID nə şifrəli mətndir, nə də FHE siyasətinin özüdür. O, hesabı, qeyri-şəffaf identifikator iddialarını və xidmət və ya məlumat məkanı axınına icazə verən Məkan kataloqu bağlamalarını tapmaq üçün istifadə olunan sabit hesab imkanları dayağıdır. FHE sxemləri şifrələnmiş məzmunun qəbulunu və icrasını ayrıca, parametrlər dəstləri, icra siyasətləri, şifrəli mətn kommitmentləri və deşifrə səlahiyyəti siyasətləri vasitəsilə idarə edir.

Müvafiq Torii interfeysləri bunlardır:

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

Açıq metaməlumatın sərhədi sxemlərdə aydın göstərilib: UAID bağlamaları, qeyri-şəffaf identifikator qeydləri, manifestlərin həyat dövrü, vəziyyət açarlarının daycestləri, şifrəli mətnlərin ölçüləri və kommitmentləri, siyasət adları, parametrlər dəstinin versiyaları, iş əməliyyatları, çıxışın vəziyyət açarları və açıqlama sorğusunun metaməlumatı görünə bilər. İdentifikatorların açıq mətnləri, deşifrə edilmiş vəziyyət, modellərin girişləri və çıxışları və FHE məxfi açarları bu açıq sorğu qeydlərindən kənardadır.

## İstismar yoxlama siyahısı {#operational-checklist}

- Yaradılmış xidmət ailələrini hədəf Torii qovşağında `/openapi.json` ilə təsdiqləyin, açıq lokal SoraFS CID və well-known marşrutlarını isə birbaşa sınayın.
- Soracloud yerləşdirmə manifestlərinə, SoraFS manifestlərinə, SoraDNS həlledici kataloqunun qeydlərinə, SoraNet retranslyator kataloqunun qeydlərinə və DA bərkitmə niyyətlərinə və ya əlçatanlıq kommitmentlərinə idarəetmə baxımından həssas artefaktlar kimi yanaşın.
- Bir şəbəkənin bütün validatorlarında eyni SORA Nexus profilindən istifadə edin.
- Müvəqqəti, qovşağa xas lokal yollara güvənmək əvəzinə Inrou-nun kök və məlumat disklərini manifestlərdə saxlayın.
- Məzmun ləqəblərini istifadəyə verməzdən əvvəl SoraFS sübutlarını yoxlayın.
- Sumeragi gövdələrinin vəziyyətini və çatışmayan məzmunun bərpasını, SoraFS şlüzünün rədd cavablarını, SoraDNS RAD məlumatının təzəliyini və Soracloud mərhələli yayımının sağlamlığını izləyin.
- İctimai test şəbəkəsindən istifadə üçün Taira profilini seçin və [SORA Nexus məlumat məkanlarına qoşulma](/az/get-started/sora-nexus-dataspaces.md) səhifəsindən başlayın.

Həmçinin bax:

- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
- [Məlumat hadisəsi filtrləri](/az/blockchain/filters.md#data-event-filters)
- [Sorğular üzrə istinad](/az/reference/queries.md#nexus-data-availability-and-packages)
- [Bərkidilmiş kommitdə Taira validatorunun kanonik konfiqurasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
