---
translation_locale: mn
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha-г Kubernetes дээр ажиллуулах {#run-iroha-on-kubernetes}

Энэ гарын авлагаар дөрвөн баталгаажуулагчтай сүлжээг Kubernetes дээр ажиллуулна. Баталгаажуулагч бүр өөрийн StatefulSet, эзлэхүүн, түлхүүр, сүлжээн дэх нэртэй байна.

Танд дараах зүйлс хэрэгтэй:

- байнгын хадгалалтын эзлэхүүн олгодог StorageClass-тай кластер
- өөрийн машин дээрх `kubectl`, мөн `kagami` ба `iroha` бинар файлууд
- `kagami`-тай ижил билдийн `iroha3d`-г агуулсан дүрс (image). Түүнийг дайжестаар нь заана уу. Ингэснээр шошго (tag) өөр дүрс рүү шилжсэн ч баталгаажуулагч өөрчлөгдөхгүй

Iroha-г зөвхөн туршиж үзэх бол [дотоод сүлжээ](/mn/get-started/launch-iroha.md) ашиглана уу. Түүнд кластер хэрэггүй.

## Kubernetes дээр юу өөр вэ {#what-is-different-on-kubernetes}

Баталгаажуулагч бол төлөвгүй үйлчилгээ биш. Доорх манифестууд яагаад ийм байгааг эдгээр дүрэм тайлбарлана:

| Дүрэм | Шалтгаан |
| --- | --- |
| Баталгаажуулагч бүрд нэг хуулбартай нэг StatefulSet ашиглах | Баталгаажуулагч бүр өөрийн түлхүүртэй. StatefulSet эхний pod алга болохоос өмнө хоёр дахь pod-ыг хэзээ ч эхлүүлдэггүй |
| Баталгаажуулагчийн хуулбарыг хэзээ ч нэгээс олон болгохгүй байх | Нэг түлхүүртэй хоёр pod зөрчилтэй хоёр саналд гарын үсэг зурж болзошгүй |
| Хариу өгөхгүй байгаа кластерын зангилаан дээрх pod-ыг хэзээ ч хүчээр устгахгүй байх | Хуучин pod ижил түлхүүрээр ажилласаар байж болзошгүй |
| Эхлүүлэхээс өмнө файлуудыг эзлэхүүн рүү хуулах | Kubernetes нь Secrets болон ConfigMaps-ийг симболик холбоос болгон холбодог. `iroha3d` симболик холбоос болох зангилааны файл эсвэл хувийн түлхүүрээс татгалздаг |
| `fsGroup` тохируулахгүй байх | Энэ нь эзлэхүүнд бүлгийн эрхээр бичих боломж олгодог. `iroha3d` ийм хавтаст байгаа хувийн түлхүүрээс татгалздаг |
| Бэлэн болоогүй pod-уудын хаягийг ч нийтлэх | Зарим нь эхэлж эсвэл гинжийг гүйцэж байх үед ч баталгаажуулагчид бие биеэ олох ёстой |

Хуулбар нэмэхэд сүлжээ хурдсахгүй. Баталгаажуулагчийн тоог өөрчлөхийн тулд шинэ сүлжээ, харин NPoS сүлжээнд сонгууль хэрэгтэй. [Пирийн удирдлага](/mn/guide/configure/peer-management.md) хуудсыг үзнэ үү.

## 1. Түлхүүр ба генезис үүсгэх {#_1-create-the-keys-and-genesis}

Эдгээр командыг өөрийн машин дээр ажиллуулна уу. Баталгаажуулагчийн нийтийн хаяг нь түүний Service-ийн авах DNS нэр юм. Torii бусад pod-оос ирэх холболтыг хүлээн авах ёстой тул бүх интерфейс дээр холболт хүлээнэ:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

Команд бүр зөвхөн ил утгатай `validator:` мөрийг хэвлэнэ. Энэ дөрвөн мөрөөр сүлжээг үүсгэнэ үү:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

Сүлжээний файлуудыг зангилаа бүрийн өөрийн файлын хажууд байрлуулж, үр дүнг шалгана уу. Энэ шалгалтад таны машин дээр ижил билдийн `iroha3d` хэрэгтэй:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

Бодит ашиглалтад байгууллага бүр `kagami node init`-ийг өөрөө ажиллуулж, зөвхөн `validator:` мөрөө илгээнэ. Ингэснээр түлхүүрүүд нь өөрийнх нь кластераас хэзээ ч гарахгүй.

## 2. Файлуудыг кластерт ачаалах {#_2-load-the-files-into-the-cluster}

Баталгаажуулагч бүрд нэг Secret, ил файлуудад нь нэг ConfigMap үүсгэнэ үү. `load_files` функц байгаа ConfigMap-ийг ч солидог тул өөрчлөлтийн дараа түүнийг дахин дуудаж болно:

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

Secret-ийн нууцлал таны кластерын нууцлалаас илүү байж чадахгүй. Хадгалагдаж буй өгөгдлийн шифрлэлтийг идэвхжүүлж, тухайн нэрийн орон зайд хэн Secret уншиж, команд ажиллуулж болохыг хязгаарлана уу. Илүү хүчтэй хамгаалалт хэрэгтэй бол мөн эдгээр файлыг нууц утгын менежерээр хүргүүлнэ үү.

`nodes` ба `network` хавтаснуудад хувийн түлхүүрүүд бий. `network/client.toml` болон `network/secrets`-д ч мөн бий. Тэдгээрийг хувилбарын хяналтад бүү оруул. Кластерт зөвхөн дээрх файлуудыг ачаална уу.

:::

## 3. Эхлүүлэх скриптүүдийг нэмэх {#_3-add-the-start-scripts}

`prepare.sh` зангилаанаас өмнө ажиллана. Тэр нь файлуудыг `iroha3d`-ийн шаарддаг эзэмшигч, эрхийн горимтойгоор эзлэхүүн рүү хуулна. `start.sh` зангилааг эхлүүлнэ.

Энэ файлыг `scripts.yaml` нэрээр хадгална уу:

<<< @/public/examples/kubernetes/scripts.yaml

Скриптүүд анхны эхлүүлэлтэд болгоомжтой ханддаг. Шинэ баталгаажуулагч түлхүүрээрээ хэзээ ч юунд ч гарын үсэг зураагүйгээ мэдэгдэх ёстой. Эзлэхүүнээ алдсан баталгаажуулагч ингэж мэдэгдэж болохгүй, учир нь түлхүүрээр нь өмнө нь саналд гарын үсэг зурсан байж болзошгүй. Скриптүүд энэ ялгааг мэдэж чадахгүй тул хоосон эзлэхүүнтэй pod таныг шийдэх хүртэл хүлээнэ.

## 4. Баталгаажуулагчдыг нэмэх {#_4-add-the-validators}

Энэ файлыг `validator.yaml` нэрээр хадгална уу. Энэ нь нэг баталгаажуулагчийн загвар юм:

<<< @/public/examples/kubernetes/validator.yaml

Зөвхөн root файлуудыг зангилааны хэрэглэгчийн эзэмшилд шилжүүлж чаддаг тул `prepare` root эрхээр ажиллана. Зангилаа өөрөө нэмэлт давуу эрхгүйгээр 1001 хэрэглэгчээр ажиллана. Pod Security-ийн `restricted` түвшнийг мөрдүүлдэг нэрийн орон зай энэ init контейнерээс татгалзана. `baseline` түвшнийг ашиглана уу.

Скриптүүд болон бүх дөрвөн баталгаажуулагчийг хэрэгжүүлнэ үү:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. Сүлжээг анх удаа эхлүүлэх {#_5-start-the-network-for-the-first-time}

Одоо бүх pod `prepare` контейнерт хүлээж байна:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

Энэ бол шинэ сүлжээ тул аль ч түлхүүрээр юунд ч гарын үсэг зураагүй. Баталгаажуулагч бүрийн анхны эхлүүлэлтийн тэмдэг файлыг үүсгэнэ үү:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

Эхлүүлэх скрипт энэ тэмдэг файлыг нэг удаа ашиглаад устгана. Бүх баталгаажуулагч бэлэн болохыг хүлээнэ үү:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. Сүлжээг шалгах {#_6-check-the-network}

Нэг баталгаажуулагчийн Torii портыг өөрийн машин руу дамжуулна уу:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

Өөр терминалд түүний төлөвийг уншина уу:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

`peers` нь `3` болтол командыг давтана уу. Тэр үед энэ баталгаажуулагч бусад гуравтай холбогдсон байна. Холбогдоход хэдэн секунд шаардагдаж болно. Дараа нь `kagami network create`-ийн үүсгэсэн клиентээр анхны гүйлгээг илгээнэ үү:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## Төлөв шалгагч (probe) {#probes}

| Шалгагч | Зам | Юу гэсэн үг вэ |
| --- | --- | --- |
| Эхэлсэн эсэх (startup), ажиллаж байгаа эсэх (liveness) | `/livez` | Процесс хариу өгч байна. Энэ нь зөвшилцлийн талаар юу ч хэлэхгүй |
| Бэлэн эсэх (readiness) | `/readyz` | Зангилааны өөрийн зөвшилцлийн процесс ажиллаж байна. Үгүй бол `503` буцаах бөгөөд шалтгаан нь зангилааны логт гарна |

`/readyz`-ийг ажиллаж байгаа эсэхийг шалгах (liveness) шалгагч болгон бүү ашигла. Эхэлж буй эсвэл гинжийг гүйцэж буй зангилаа хэсэг хугацаанд бэлэн биш байдаг. Ингэж ашиглавал Kubernetes зангилааг дуусгаж амжихаас нь өмнө дахин эхлүүлнэ.

`Ready` нь сүлжээ урагшилж байна гэсэн үг биш. Дөрвөн баталгаажуулагчийн хоёр нь зогссон бол үлдсэн хоёр нь `Ready` гэж хариулсаар байх боловч ямар ч гүйлгээ хэрэгжихгүй. `/status` дахь `blocks`-ийг ч ажиглана уу.

## Аппликейшнд хандалт өгөх {#give-applications-access}

Нийтийн урсгалыг баталгаажуулагчид руу бүү илгээ. Түүнд зориулж нэг эсвэл хэд хэдэн ажиглагч ажиллуулна уу:

1. Ажиглагчийн файлуудыг `kagami node init`-ээр үүсгэж, сүлжээний файлуудыг дээрхтэй адил хуулна уу.
2. Түүний `config.toml`-ийн `[sumeragi]` хүснэгтэд `role = "observer"` тохируулж, баталгаажуулагчдад түүнийг хүлээн авахуулна уу. Хоёуланг нь [Ажиглагч нэмэх](/mn/guide/configure/peer-management.md#add-an-observer) хэсэгт тайлбарласан.
3. Баталгаажуулагчийнхтай ижил объектуудыг үүсгэнэ үү. Ажиглагч хэзээ ч санал өгдөггүй тул `sumeragi-first-boot`-ийн оронд `sumeragi-reanchor` тэмдэг файлыг үүсгэнэ үү.
4. TLS-тэй Ingress эсвэл ачаалал тэнцвэржүүлэгчийг ажиглагчийн 8080 порт руу чиглүүлнэ үү.

1337 портыг зөвхөн зангилаануудын хооронд зөвшөөрнө үү. Үүнийг [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/)-оор мөрдүүлж болно.

## Өөр өөр кластерт байгаа баталгаажуулагчид {#validators-in-different-clusters}

`.svc.cluster.local`-оор төгссөн нэр зөвхөн нэг кластер дотор ажиллана. Баталгаажуулагчид өөр өөр кластерт байвал тус бүрийн 1337 портод тогтвортой нийтийн нэр эсвэл хаяг өгнө үү, жишээ нь `LoadBalancer` төрлийн Service ашиглана. Сүлжээг үүсгэхээс өмнө тэр нэрийг `--public-address`-д ашиглана уу.

## Ажиллаж буй сүлжээг өөрчлөх {#change-a-running-network}

Нэг удаад нэг л баталгаажуулагч дээр ажиллана уу. Дөрвөн баталгаажуулагчтай сүлжээ нэг нь зогссон үед ажиллах боломжтой хэвээр байх боловч хоёр нь зогсвол боломжгүй. Хэн нэгэн кластерын зангилааг чөлөөлөх (drain) үед `scripts.yaml` дахь PodDisruptionBudget мөн таныг хамгаална.

**Тохиргоо өөрчлөх.** Файлыг засаж, шалгаад, ConfigMap-ийг сольж, pod-ыг дахин эхлүүлнэ үү:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**`iroha3d`-г шинэчлэх.** Эхлээд шинэ билд гинжийг адилхан давтан гаргаж байгаа эсэхийг шалгана уу. [Шинэчлэхээс өмнө файлуудаа шалгах](/mn/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade) хэсгийг дагана уу. Дараа нь нэг StatefulSet дээр шинэ дүрсийг тохируулж, pod бэлэн болж, блокийн өндөр нь бусадтай тэнцэх хүртэл хүлээгээд, дараагийнх руу шилжинэ үү.

Ажиллаж буй сүлжээний генезисийн файл, түлхүүрийг **бүү өөрчил**. Өөр генезистэй баталгаажуулагч өөр сүлжээнд хамаарна.

## Эзлэхүүн алдагдсан эсвэл сэргээгдсэн үед {#when-a-volume-is-lost-or-restored}

Эзлэхүүн хоосон бол pod `prepare`-д дахин хүлээнэ. Энэ үед `sumeragi-first-boot` тэмдэг файлыг бүү үүсгэ: энэ түлхүүрээр саналд аль хэдийн гарын үсэг зурсан.

- **Эзлэхүүн алдагдсан.** Дахин бэхлэх тэмдэг файлыг үүсгэнэ үү. Зангилаа гинжийг татаж авах бөгөөд ажиллаж буй баталгаажуулагчид түлхүүрийг нь дахин бүртгэх хүртэл юунд ч гарын үсэг зурахгүй:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **Та эзлэхүүний агшны хуулбарыг сэргээсэн.** Агшны хуулбарт аюулгүй байдлын хуучин бичлэгүүд байж болзошгүй. Сэргээснээс хойших анхны эхлүүлэлтээс өмнө сэргээсэн хадгалалтын тэмдэг файлыг үүсгэнэ үү:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  Pod зөвхөн эдгээр бичлэг байхгүй үед л шийдвэр хүлээнэ. Сэргээхээс өмнө StatefulSet-ийн хуулбарын тоог тэг болгож, энэ эхлүүлэлтэд зориулж `validator.yaml`-д `WAIT_FOR_DECISION`-ийг `always` болгон тохируулна уу.

Дөрвөн баталгаажуулагчаас нэг удаад дээд тал нь нэгийг засна уу. [Баталгаажуулагчийг сэргээх](/mn/guide/best-practices/operations.md#validator-recovery) хэсгийг үзнэ үү.

## Асуудал шийдвэрлэх {#troubleshooting}

| Юу ажиглагдаж байна | Юуг шалгах |
| --- | --- |
| Pod `Init:0/1` төлөвт удаан байна | `prepare`-ийн логийг уншина уу. Pod анхны эхлүүлэлтийн талаарх таны шийдвэрийг хүлээж байна |
| Логт бусад хэрэглэгч хавтаст бичих боломжтой гэж гарна | Pod-оос `fsGroup`-ийг хасна уу |
| Логт файл симболик холбоос байна гэж гарна | Зангилаа холбосон Secret эсвэл ConfigMap-ийг шууд уншиж байна. `prepare.sh`-ийн адил эхлээд файлыг хуулна уу |
| Pod ажиллаж байгаа ч огт бэлэн болохгүй байна | Логийг нь уншина уу. Шалтгаан нь тэнд гарна |
| `peers` `3`-аас бага хэвээр байна | Service бүрийн DNS нэр тодорхойлогдож байгаа эсэх, pod-уудын хооронд 1337 порт нээлттэй эсэх, `genesis.expected_hash` бүх баталгаажуулагч дээр ижил эсэхийг шалгана уу |
| Нэг баталгаажуулагч бэлэн боловч санал өгөхгүй байна | Түүнд анхны эхлүүлэлтийн тэмдэг файл байхгүй, эсвэл өгөгдлөө алдсан. [Баталгаажуулагчийг сэргээх](/mn/guide/best-practices/operations.md#validator-recovery) хэсгийг үзнэ үү |

## Холбоотой хуудсууд {#related-pages}

- [Пирийн удирдлага](/mn/guide/configure/peer-management.md)
- [Физик серверт ажиллуулах](/mn/guide/advanced/running-iroha-on-bare-metal.md)
- [Гүйцэтгэл ба хэмжүүр](/mn/guide/advanced/metrics.md)
- [`iroha3d` CLI](/mn/reference/iroha3d-cli.md)
