---
translation_locale: az
translation_source: /guide/best-practices/operations.md
translation_source_hash: 08b7cd72ef330f75260c2d29121e61be5cdcf44bd0121ef4f629bab2677c04ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+reviewed-first-release-source-amendment
---

# İstismar {#operations}

İstismara hazırlıq o deməkdir ki, validatorların serverlərinə plansız girişə arxalanmadan şəbəkəni müşahidə etmək, dəyişmək, ehtiyat nüsxəsini çıxarmaq və bərpa etmək mümkündür.

## Müşahidə imkanları {#observability}

- Telemetriya profilini düşünərək seçin. Standart `operator` profili `/status` marşrutuna, həmçinin operator açarı ilə imzalanmış sorğular üçün Sumeragi status marşrutlarına xidmət edir. `/metrics` lazım olduqda `extended`, tərtibatçı marşrutlarının da lazım olduğu test icralarında isə `full` profilindən istifadə edin.
- Panellərdə qəbul edilən və rədd edilən ötürmə qabiliyyətini, təsdiqləmə gecikməsini, növbənin dərinliyini və doluluğunu, raund dəyişikliklərini, atılmış konsensus mesajlarını və yaddaşa düşən yükü göstərin.
- Statusun anlıq görüntülərini, toplanmış metrikaları, loqları və yerləşdirmə konfiqurasiyasını eyni insident və ya məhsuldarlıq testi artefaktları dəstində saxlayın.
- Növbənin davamlı böyüməsi, rəddlərin gözlənilməz artımı, dayanmış blok hündürlüyü, tez-tez təkrarlanan raund dəyişiklikləri və qovşaqların sağlamlıq dəyişiklikləri barədə xəbərdarlıq qurun.

[Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md) səhifəsinə baxın.

## İstismar reqlamentləri {#runbooks}

- Şəbəkə həmkarının yenidən başlaması, Torii azalması, açar pozulması, icazə səhvləri, ödəniş sponsorunun tükənməsi, ilişmiş növbələr və şəbəkə parçalanması simptomları üçün runbuklar yazın.
- Yazma əməliyyatlarından, xüsusən qovşaq qeydiyyatından, icazə verilməsindən və parametr dəyişikliklərindən əvvəl yerinə yetirilməli dəqiq, yalnız oxuyan yoxlamaları daxil edin.
- Fövqəladə əlaqə məlumatlarında və məsələnin yuxarı səviyyəyə qaldırılması qaydalarında özəl istismar məlumatları varsa, onları sənədləşdirmə repozitoriyasından kənarda saxlayın.
- İstismar reqlamentlərini hər insidentdən, sınaqdan və ya böyük yeniləmədən sonra nəzərdən keçirin.

[İstismar təhlükəsizliyi](/az/guide/security/operational-security.md) səhifəsinə baxın.

Müxtəlif qovşaqlardan bir neçə ölçməni müqayisə edin. Nümunələr lokal şəbəkədən istifadə edir.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

### Dayanmış konsensus {#stalled-consensus}

`blocks` reyestrin hündürlüyüdür, `peers` qoşulmuş qovşaqların, `queue_size` isə gözləyən tranzaksiyaların sayını göstərir. Validatorlar boş blok yaratmır, ona görə də boş dayanan şəbəkədə hündürlüyün dəyişməməsi normaldır.

Növbədə iş varsa və hündürlük hər yerdə dayanıbsa, kvorumu yoxlayın və əlaqəni bərpa edin. Blokların təsdiqi bərpa olunmazsa, növbətçi komandaya xəbər verin.

::: details Sürətli yoxlamalar · Sumeragi

Qovşağın açıq anlıq görüntüsü və Prometheus metrikalarının toplanması ilə başlayın, sonra operator autentifikasiyası tələb edən konsensus vəziyyəti üçün CLI-dən istifadə edin. Hədəf qovşaq operator açarına icazə verməlidir və açar yalnız icra zamanı yüklənir. Onun yolu mütləq yol olmalıdır və faylı yalnız sahibi oxuya bilməlidir. `kagami localnet generate` ilə yaradılmış lokal şəbəkədə istifadəyə hazır açar var:

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -fsS -H 'Accept: application/json' "$TORII/status" | jq .
curl -fsS "$TORII/metrics" | grep -E '^sumeragi_(halted|committed_height|applied_height)'

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

:::

| Siqnal | Prometheus nümunələri | Nəyi izləməli |
| --- | --- | --- |
| İrəliləyiş | `sumeragi_committed_height`, `sumeragi_applied_height` | Yük altında hər ikisi birlikdə artmalıdır |
| Raund dəyişiklikləri | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Artan dəyərlər vaxt ayarları, topologiya, məzmun və ya şəbəkə problemini göstərir |
| Dayanmış konsensus | `sumeragi_halted` | 1 dəyəri həmişə operatorun müdaxiləsini tələb edir; səbəbi `reason` etiketi göstərir |

[Qovşaqların sayı və kvorum](/az/guide/advanced/metrics.md#node-count-and-quorum) · [Nəyi ölçmək lazımdır](/az/guide/advanced/metrics.md#what-to-measure)

### Torii ləngdir və ya əlçatmazdır {#torii-degraded}

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

Konsensusa qəbul mümkün olduqda `/readyz` `Ready` qaytarır. Konsensus sürücüsü olmadıqda və ya dayandıqda, qovşaq fövqəladə Fast rejimində işlədikdə, yaxud aktivləşdirilmiş ISO 20022 körpüsü öz audit qeydlərini daimi yaddaşa yaza bilmədikdə o, `503` qaytarır. Trafikin buraxılmasını `/readyz` ilə tənzimləyin, yenidən işəsalma qərarını isə `/livez` əsasında verin.

**Yoxlama**

Hazır olmayan qovşaqlara trafik yönəltməyin. Yalnız xarici oxumalar uğursuzdursa, proksini yoxlayın. `Ready` cavabından və uğurlu oxumadan sonra trafiki bərpa edin.

### Növbənin dolması {#queue-saturation}

Əsas qayda növbənin istiqamətidir. Göndərilən TPS təsdiqlənən TPS dəyərindən böyükdürsə və növbə böyüməyə davam edirsə, qısa ölçmələr sağlam görünsə də, yerləşdirmə həddindən artıq yüklənib.

::: details Sürətli yoxlamalar · /metrics

```bash
curl -fsS --max-time 10 http://127.0.0.1:8080/metrics | grep -E '^(queue_size|sumeragi_tx_queue_(depth|saturated))'
```

| Profil | `/status` | İmzalı status, zolaqlar və diaqnostika | `/metrics` | İmzalı konsensus parametrləri |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | xeyr | xeyr | xeyr | xeyr |
| `operator` (standart) | bəli | bəli | xeyr | xeyr |
| `extended` | bəli | bəli | bəli | xeyr |
| `developer` | bəli | bəli | xeyr | bəli |
| `full` | bəli | bəli | bəli | bəli |

:::

| Siqnal | Prometheus nümunələri | Nəyi izləməli |
| --- | --- | --- |
| Növbənin dərinliyi | `queue_size`, `sumeragi_tx_queue_depth` | Pik yük zamanı məhdud qalmalıdır |
| Növbənin dolması | `sumeragi_tx_queue_saturated` | Uzun müddət sıfırdan fərqli dəyərlər həddindən artıq yük deməkdir |

**Yoxlama**

Göndərişləri və təkrar cəhdləri azaldın. Növbə azaldıqda, yüklənmə aradan qalxdıqda və bloklar irəlilədikdə tempi tədricən bərpa edin.

### Validatorun bərpası {#validator-recovery}

Saxlama sahəsi salamatdırsa, konfiqurasiya səhvlərini düzəldin və adi qaydada yenidən başladın. Məlumat itibsə, aşağıdakı bərpa prosedurunu yerinə yetirin.

```bash
iroha3d --config node/config.toml --check-config
```

Yekun konfiqurasiyanı və mövcud genezis materialını yoxlayır, sonra şəbəkə soketlərinə bağlanmadan işini bitirir. Konfiqurasiya və genezis etibarlı olduqda qovşaq proqramı `Ready`, konfiqurasiya etibarlı olduqda, lakin genezis bloku lokal olaraq mövcud olmadıqda isə `Pending` yazır. Həqiqi işəsalmada olduğu kimi, çatışmayan SoraNet nəqliyyat və ya axın yayımı kimliyi əvvəlcə yaradılır.

::: warning `--sumeragi-assert-fresh-key`
Verilənlərini itirmiş validatorlar üçün bu seçimdən heç vaxt istifadə etməyin. Belə validatorlar işləyən qovşaqlar onların açarını yenidən qeyd edənə qədər heç nə imzalamır. `kagami localnet generate` ilə yaradılmış dəstdə validatoru bir dəfə bu şəkildə işə salmaq üçün boş `nodes/peerN/state/sumeragi-reanchor` faylını yaradın.
:::

**Yoxlama**

Başqa validatora keçməzdən əvvəl qovşağın digərlərinə çatdığını və yenidən səs verdiyini təsdiqləyin.

| Siqnal | Prometheus nümunələri | Nəyi izləməli |
| --- | --- | --- |
| İrəliləyiş | `sumeragi_committed_height`, `sumeragi_applied_height` | Yük altında hər ikisi birlikdə artmalıdır |
| İmzalama | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Bu qovşağın səs verib-vermədiyini göstərir. Açarı təsbit olunmamış validatorlar imzalamır |

### Ehtiyat nüsxədən bərpa {#restore-backup}

İlkin validatoru dayandırın. Bərpa edilmiş nüsxəni oflayn yoxlayın. Hər hansı xəta olarsa, validatoru işə salmayın və növbətçi komandaya xəbər verin.

Bərpanı real istismarda olmayan serverlərdə yoxlayın. Qovşaq dayandırılmış halda blokların oxuna bildiyini təsdiqləmək üçün `iroha3d --config <file> --check-storage`, onları yenidən icra edib nəticələri sertifikatlaşdırılmış nəticələrlə müqayisə etmək üçün isə `--check-replay` seçimindən istifadə edin.

```bash
iroha3d --config node/config.toml --check-storage && \
  iroha3d --config node/config.toml --check-replay
```

Validatorun məlumatlarını bərpa etdikdən və ya klonladıqdan sonra onu bir dəfə `--sumeragi-storage-restored` ilə işə salın. Eyni vaxtda ən çoxu `f` validatoru bərpa edin.

**Yoxlama**

Başqa validatora keçməzdən əvvəl qovşağın digərlərinə çatdığını və yenidən səs verdiyini təsdiqləyin.

[`--sumeragi-storage-restored`](/az/reference/iroha3d-cli.md#arg-sumeragi-storage-restored)

## Ehtiyat nüsxələr və bərpa {#backups-and-recovery}

- Qovşaq yaddaşının ehtiyat nüsxəsini yerləşdirmənin tələb etdiyi bərpa nöqtəsinə uyğun çıxarın. Nüsxənin ardıcıl olması üçün əvvəlcə qovşağı dayandırın.
- `<data_dir>/state/kura-sumeragi-records` qovluğunu heç bir ehtiyat nüsxəyə və disk imicinə daxil etməyin. Bunlar validatorun imzalama təhlükəsizliyi qeydləridir və köhnə nüsxə onu iki dəfə səs verməkdən qoruya bilməz.
- İmzalanmış genezisi, buraxılış metaməlumatını, qovşaq konfiqurasiyasını və açar kastodisi qeydlərini validatorun serveri əlçatan olmadıqda belə bərpa edilə bilən vəziyyətdə saxlayın.
- Bərpa prosedurunun digər qovşaqlardan sinxronlaşdırdığını, ehtiyat nüsxədən bərpa etdiyini, yoxsa nasaz qovşağı yeni kimliklə əvəz etdiyini sənədləşdirin.
- Bərpa prosedurlarını heç vaxt ilk dəfə real istismardakı insident zamanı sınaqdan keçirməyin.

[Ehtiyat nüsxədən bərpa](#restore-backup)

## Dəyişikliklərin idarə edilməsi {#change-management}

- Zəncirdaxili konfiqurasiya dəyişikliklərinə nəzərdən keçirmə, ilkin yoxlama oxumaları, avtorizasiya və dəyişiklikdən sonra yoxlama tələb edən tranzaksiyalar kimi yanaşın.
- Qovşaq ayarlarını dəyişmək üçün qovşağın faylını redaktə edin, onu `--check-config` ilə yoxlayın və qovşağı yenidən işə salın. Bu ayarları dəyişən uzaq interfeys yoxdur.
- Validatorları bir-bir yenidən işə salın və növbətisinə keçməzdən əvvəl yenidən işə salınan validatorun geriliyi aradan qaldırmasını gözləyin.
- Qovşağın icra faylı yeniləmələrini uyğunluq planı və əvvəlki versiyaya qayıdış barədə qərar nöqtəsi ilə tətbiq edin.
- Qovşaq proqramının buraxılışını quraşdırmazdan əvvəl onun şəbəkənin həqiqiliyi yoxlanmış icra mühiti seçimini və başlanğıc yoxlama nöqtəsindən sonrakı tarixçəni reallaşdırdığını yoxlayın. Protokol təriflərində dəyişikliklər idarəetmə qaydaları ilə təsdiqlənən və uyğunluğu yoxlanmış seçim keçidi tələb edir; aktivləşdirmədən sonra bərpa uyğun olmayan ikili proqramın əvvəlki versiyasına qayıtmaqla deyil, düzəldici keçidlə aparılır.
- Miqrasiya planı tələb etmirsə, qovşaq topologiyasını, konsensus ayarlarını və tətbiqin iş yükünü eyni texniki xidmət pəncərəsində dəyişməyin.
- İstismar dəyişikliklərinin tranzaksiya heşlərini və blok hündürlüklərini qeyd edin.

[Operativ yenilənmə](/az/guide/advanced/hot-reload.md) və [Uyğunluq matrisi](/az/reference/compatibility-matrix.md) səhifələrinə baxın.

## Tutumun yoxlanması {#capacity-reviews}

- Validatorların sayı, avadanlıq, şəbəkədəki yerləşmə, iş yükünün tərkibi və ya konsensus parametrləri dəyişdikdə yük yoxlamalarını yenidən icra edin.
- Ötürmə qabiliyyətinin ən yaxşı şəraitdəki qısa ölçməsinə güvənmək əvəzinə isinmə mərhələsini, sabit vəziyyəti və gözlənilən pik yükü ölçün.
- Qəbul edilən ötürmə qabiliyyətini təsdiqlənmiş ötürmə qabiliyyəti və növbənin dərinliyi ilə müqayisə edin. Göndərilən TPS təsdiqlənmiş TPS-dən çoxdursa və növbələr böyüyürsə, şəbəkə davamlı saxlaya biləcəyi həddi aşıb.
