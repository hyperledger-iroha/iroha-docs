---
translation_locale: az
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha-nın Kubernetes-də işə salınması {#run-iroha-on-kubernetes}

Bu təlimat Kubernetes-də dörd validatordan ibarət şəbəkənin necə işə salındığını göstərir. Hər validatorun öz StatefulSet obyekti, disk həcmi, açarları və şəbəkə adı olur.

Sizə bunlar lazımdır:

- StorageClass vasitəsilə daimi disk həcmləri təqdim edən klaster
- `kubectl`, həmçinin öz kompüterinizdə `kagami` və `iroha` icra faylları
- `kagami` ilə eyni yığmadan olan `iroha3d` proqramını ehtiva edən imic. Ona daycestlə istinad edin ki, teqin yerinin dəyişməsi validatoru dəyişdirə bilməsin

Iroha-nı yalnız sınamaq istəyirsinizsə, [lokal şəbəkədən](/az/get-started/launch-iroha.md) istifadə edin. Ona klaster lazım deyil.

## Kubernetes-də nə fərqlidir {#what-is-different-on-kubernetes}

Validatorlar vəziyyət saxlamayan xidmət deyil. Bu qaydalar aşağıdakı manifestləri izah edir:

| Qayda | Səbəb |
| --- | --- |
| Validatorların hər biri üçün tək replikası olan bir StatefulSet | Hər validatorun öz açarı var. StatefulSet birinci pod yox olana qədər ikincisini heç vaxt işə salmır |
| Validatorun replika sayını heç vaxt birdən yuxarı qaldırmayın | Eyni açarı olan iki pod bir-birinə zidd iki səs imzalaya bilər |
| Cavab verməyən klaster qovşağındakı podu heç vaxt məcburi silməyin | Köhnə pod hələ də eyni açarla işləməkdə ola bilər |
| İşəsalmadan əvvəl faylları disk həcminə kopyalayın | Kubernetes Secret və ConfigMaps obyektlərini simvolik keçidlər kimi qoşur. `iroha3d` simvolik keçid olan qovşaq faylını və ya şəxsi açarı rədd edir |
| `fsGroup` təyin etməyin | O, qrupa disk həcminə yazmaq imkanı verir. `iroha3d` belə qovluqdakı şəxsi açarı rədd edir |
| Hazır olmayan podların da ünvanlarını dərc edin | Validatorlar bir-birini tapmalıdır, hətta bəziləri işə düşərkən və ya digərlərinə çatmağa çalışarkən də |

Daha çox replika şəbəkəni sürətləndirmir. Validatorların sayını dəyişmək üçün yeni şəbəkə və ya NPoS şəbəkəsində seçki lazımdır. [Qovşaqların idarə edilməsi](/az/guide/configure/peer-management.md) səhifəsinə baxın.

## 1. Açarların və genezisin yaradılması {#_1-create-the-keys-and-genesis}

Bu əmrləri öz kompüterinizdə icra edin. Validatorun açıq ünvanı onun Service obyektinin daşıyacağı DNS adıdır. Torii digər podlardan gələn bağlantıları qəbul etməlidir, ona görə də bütün interfeyslərdə dinləyir:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

Hər əmr yalnız açıq dəyərləri olan `validator:` sətrini çap edir. Şəbəkəni bu dörd sətirlə yaradın:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

Şəbəkə fayllarını hər qovşağın öz faylının yanına qoyun və nəticəni yoxlayın. Yoxlama üçün kompüterinizdə eyni yığmadan olan `iroha3d` lazımdır:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

Real istismarda hər təşkilat `kagami node init` əmrini özü icra edir və yalnız öz `validator:` sətrini göndərir. Onda təşkilatın açarları heç vaxt öz klasterindən kənara çıxmır.

## 2. Faylların klasterə yüklənməsi {#_2-load-the-files-into-the-cluster}

Validatorların hər biri üçün bir Secret, onun açıq faylları üçün isə bir ConfigMap yaradın. `load_files` funksiyası mövcud ConfigMap obyektini də əvəz edir, ona görə dəyişiklikdən sonra onu yenidən çağıra bilərsiniz:

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

Secret yalnız klasteriniz qədər məxfidir. Saxlanılan məlumatların şifrələnməsini aktivləşdirin və bu ad məkanında kimin Secret obyektlərini oxuya və əmrlər icra edə biləcəyini məhdudlaşdırın. Daha güclü qorunma üçün eyni faylları məxfi məlumatları idarə edən sistem çatdırsın.

`nodes` və `network` qovluqlarında, o cümlədən `network/client.toml` və `network/secrets` daxilində şəxsi açarlar var. Onları versiyalara nəzarət sisteminə əlavə etməyin və klasterə yalnız yuxarıdakı faylları yükləyin.

:::

## 3. İşəsalma skriptlərinin əlavə edilməsi {#_3-add-the-start-scripts}

`prepare.sh` qovşaqdan əvvəl icra olunur. O, faylları `iroha3d` proqramının tələb etdiyi sahib və giriş rejimi ilə disk həcminə kopyalayır. `start.sh` qovşağı işə salır.

Bu faylı `scripts.yaml` adı ilə saxlayın:

<<< @/public/examples/kubernetes/scripts.yaml

Skriptlər ilk işəsalmaya ehtiyatla yanaşır. Yeni validatorlar öz açarları ilə heç vaxt heç nə imzalanmadığını bəyan etməlidir. Disk həcmini itirmiş validatorlar bunu bəyan etməməlidir, çünki onların açarları ilə əvvəllər səslər imzalanmış ola bilər. Skriptlər bu fərqi görə bilmir, ona görə də boş disk həcmi olan pod sizin qərarınızı gözləyir.

## 4. Validatorların əlavə edilməsi {#_4-add-the-validators}

Bu faylı `validator.yaml` adı ilə saxlayın. O, bir validatorun şablonudur:

<<< @/public/examples/kubernetes/validator.yaml

`prepare` root kimi icra olunur, çünki faylları qovşağın istifadəçisinə yalnız root verə bilər. Qovşağın özü əlavə imtiyazlar olmadan 1001 istifadəçisi kimi işləyir. Podların təhlükəsizliyi üçün `restricted` səviyyəsini məcburi edən ad məkanı bu ilkin hazırlıq konteynerini rədd edir. `baseline` səviyyəsindən istifadə edin.

Skriptləri və dörd validatorun hamısını klasterə tətbiq edin:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. Şəbəkənin ilk dəfə işə salınması {#_5-start-the-network-for-the-first-time}

İndi bütün podlar `prepare` konteynerində gözləyir:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

Bu, yeni şəbəkədir, ona görə də heç bir açarla heç nə imzalanmayıb. Hər validatorun ilk işəsalma tokenini yaradın:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

İşəsalma skripti tokendən bir dəfə istifadə edir və onu silir. Bütün validatorlar hazır olana qədər gözləyin:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. Şəbəkənin yoxlanması {#_6-check-the-network}

Bir validatorun Torii portunu öz kompüterinizə yönləndirin:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

Başqa terminalda onun vəziyyətini oxuyun:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

`peers` dəyəri `3` olana qədər əmri təkrarlayın: onda bu validatorun digər üçü ilə bağlantısı var. Bağlantıların qurulması bir neçə saniyə çəkə bilər. Sonra `kagami network create` əmrinin yaratdığı müştəri ilə ilk tranzaksiyanı göndərin:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## Vəziyyət yoxlamaları {#probes}

| Yoxlama | Yol | Mənası |
| --- | --- | --- |
| Başlanğıc (startup), canlılıq (liveness) | `/livez` | Proses cavab verir. Bu, konsensus haqqında heç nə demir |
| Hazırlıq (readiness) | `/readyz` | Qovşağın öz konsensus prosesi işləyir. Əks halda qovşaq `503` cavabını verir, səbəb isə onun jurnalında görünür |

`/readyz` yolundan canlılıq yoxlaması kimi istifadə etməyin. İşə düşən və ya digərlərinə çatmağa çalışan qovşaq bir müddət hazır olmur və Kubernetes onu bu prosesi bitirməmiş yenidən başladardı.

`Ready` cavabı şəbəkənin irəlilədiyini bildirmir. Dörd validatordan ikisi işləmirsə, digər ikisi yenə də `Ready` cavabını verir, lakin heç bir tranzaksiya tətbiq olunmur. `/status` cavabındakı `blocks` dəyərini də izləyin.

## Tətbiqlərə girişin verilməsi {#give-applications-access}

İctimai trafiki validatorlara göndərməyin. Onun üçün bir və ya bir neçə müşahidəçi işə salın:

1. Müşahidəçinin fayllarını `kagami node init` ilə yaradın və şəbəkə fayllarını yuxarıdakı kimi kopyalayın.
2. Onun `config.toml` faylının `[sumeragi]` cədvəlində `role = "observer"` təyin edin və validatorların onu qəbul etməsini təmin edin. Hər ikisi [Müşahidəçinin əlavə edilməsi](/az/guide/configure/peer-management.md#add-an-observer) bölməsində izah olunur.
3. Validatorda olduğu kimi eyni obyektləri yaradın. Müşahidəçi heç vaxt səs vermir, ona görə `sumeragi-first-boot` əvəzinə `sumeragi-reanchor` tokenini yaradın.
4. TLS ilə qorunan Ingress və ya yük balanslaşdırıcısını müşahidəçinin 8080 portuna yönəldin.

1337 portuna yalnız qovşaqlar arasında icazə verin. Bunu [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) təmin edə bilər.

## Müxtəlif klasterlərdəki validatorlar {#validators-in-different-clusters}

`.svc.cluster.local` ilə bitən ad yalnız bir klasterin daxilində işləyir. Validatorlar müxtəlif klasterlərdədirsə, 1337 portu üçün hər birinə sabit ictimai ad və ya ünvan verin, məsələn, `LoadBalancer` tipli Service ilə. Şəbəkəni yaratmazdan əvvəl bu adı `--public-address` seçimində göstərin.

## İşləyən şəbəkənin dəyişdirilməsi {#change-a-running-network}

Eyni vaxtda validatorların yalnız biri üzərində işləyin. Dörd validatorlu şəbəkə validatorlardan biri işləmədikdə əlçatan qalır, ikisi işləmədikdə isə yox. `scripts.yaml` faylındakı PodDisruptionBudget kimsə klaster qovşağını podlardan boşaltdıqda da sizi qoruyur.

**Ayarın dəyişdirilməsi.** Faylı redaktə edin, onu yoxlayın, ConfigMap obyektini əvəz edin və podu yenidən başladın:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**`iroha3d` proqramının yenilənməsi.** Əvvəlcə yeni yığmanın zənciri eyni şəkildə təkrar yaratdığını yoxlayın. [Yeniləmədən əvvəl faylların yoxlanması](/az/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade) bölməsinə əməl edin. Sonra yeni imici bir StatefulSet üçün təyin edin, pod hazır olana və hündürlüyü digərlərininki ilə üst-üstə düşənə qədər gözləyin, ardınca növbətisinə keçin.

İşləyən şəbəkənin genezis fayllarını və ya açarlarını **dəyişməyin**. Başqa genezisi olan validatorlar başqa şəbəkəyə aiddir.

## Disk həcmi itdikdə və ya bərpa edildikdə {#when-a-volume-is-lost-or-restored}

Disk həcmi boş olduqda pod yenidən `prepare` mərhələsində gözləyir. İndi `sumeragi-first-boot` tokenini yaratmayın: bu açarla artıq səslər imzalanıb.

- **Disk həcmi itib.** Yenidən təsbitetmə tokenini yaradın. Qovşaq zənciri endirir və işləyən validatorlar onun açarını yenidən qeyd edənə qədər heç nə imzalamır:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **Disk həcmini anlıq görüntüdən bərpa etmisiniz.** Anlıq görüntüdə köhnə təhlükəsizlik qeydləri ola bilər. Bərpadan sonrakı ilk işəsalmadan əvvəl bərpa edilmiş saxlama sahəsi tokenini yaradın:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  Pod yalnız qeydlər olmadıqda qərar gözləyir. Bərpadan əvvəl StatefulSet replikalarının sayını sıfıra endirin və bu işəsalma üçün `validator.yaml` faylında `WAIT_FOR_DECISION` dəyərini `always` edin.

Dörd validatordan eyni vaxtda ən çoxu birini bərpa edin. [Validatorun bərpası](/az/guide/best-practices/operations.md#validator-recovery) bölməsinə baxın.

## Problemlərin həlli {#troubleshooting}

| Nə görürsünüz | Nəyi yoxlamalı |
| --- | --- |
| Pod `Init:0/1` vəziyyətində qalır | `prepare` jurnalını oxuyun. Pod ilk işəsalma haqqında qərarınızı gözləyir |
| Jurnalda qovluğa digər istifadəçilərin yaza bildiyi göstərilir | Poddan `fsGroup` ayarını silin |
| Jurnalda faylın simvolik keçid olduğu göstərilir | Qovşaq qoşulmuş Secret və ya ConfigMap obyektini birbaşa oxuyur. `prepare.sh` skriptinin etdiyi kimi əvvəlcə faylı kopyalayın |
| Pod işləyir, lakin heç vaxt hazır olmur | Onun jurnalını oxuyun. Səbəb orada göstərilir |
| `peers` `3`-dən az qalır | Hər Service obyektinin DNS adının ünvana çevrildiyini, podlar arasında 1337 portunun açıq olduğunu və `genesis.expected_hash` dəyərinin bütün validatorlarda eyni olduğunu yoxlayın |
| Validatorlardan biri hazırdır, lakin səs vermir | Onun ilk işəsalma tokeni yoxdur və ya verilənləri itib. [Validatorun bərpası](/az/guide/best-practices/operations.md#validator-recovery) bölməsinə baxın |

## Əlaqəli səhifələr {#related-pages}

- [Qovşaqların idarə edilməsi](/az/guide/configure/peer-management.md)
- [Birbaşa serverdə işə salınma](/az/guide/advanced/running-iroha-on-bare-metal.md)
- [Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md)
- [`iroha3d` CLI](/az/reference/iroha3d-cli.md)
