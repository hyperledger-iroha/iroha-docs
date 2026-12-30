---
translation_locale: uz
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha-ni Kubernetes muhitida ishga tushirish {#run-iroha-on-kubernetes}

Bu qo‘llanma Kubernetes muhitida to‘rtta validatordan iborat tarmoqni qanday ishga tushirishni ko‘rsatadi. Har bir validatorning o‘z StatefulSet obyekti, tomi, kalitlari va tarmoq nomi bo‘ladi.

Sizga quyidagilar kerak:

- StorageClass orqali doimiy tomlar beradigan klaster
- `kubectl`, shuningdek, o‘z kompyuteringizda `kagami` va `iroha` bajariladigan fayllari
- `kagami` bilan bir xil yig‘madan olingan `iroha3d` bor obraz. Unga dayjest orqali havola qiling, shunda tegning ko‘chishi validatorni o‘zgartira olmaydi

Agar Iroha-ni faqat sinab ko‘rmoqchi bo‘lsangiz, [mahalliy tarmoqdan](/uz/get-started/launch-iroha.md) foydalaning. Unga klaster kerak emas.

## Kubernetes muhitida nima farq qiladi {#what-is-different-on-kubernetes}

Validator holatni saqlamaydigan xizmat emas. Bu qoidalar quyidagi manifestlarni tushuntiradi:

| Qoida | Sabab |
| --- | --- |
| Har bir validator uchun bitta replikali bitta StatefulSet | Har bir validatorning o‘z kaliti bor. StatefulSet birinchi pod yo‘qolmaguncha ikkinchisini hech qachon ishga tushirmaydi |
| Validator replikalari sonini hech qachon bittadan oshirmang | Bitta kalitli ikkita pod bir-biriga zid ikkita ovozni imzolashi mumkin |
| Javob bermayotgan klaster tugunidagi podni hech qachon majburan o‘chirmang | Eski pod hali ham o‘sha kalit bilan ishlayotgan bo‘lishi mumkin |
| Ishga tushirishdan oldin fayllarni tomga nusxalang | Kubernetes Secret va ConfigMaps obyektlarini ramziy havolalar sifatida ulaydi. `iroha3d` ramziy havola bo‘lgan tugun faylini yoki maxfiy kalitni rad etadi |
| `fsGroup` sozlamasini bermang | U guruhga tomga yozish imkonini beradi. `iroha3d` bunday katalogdagi maxfiy kalitni rad etadi |
| Tayyor bo‘lmagan podlarning manzillarini ham e’lon qiling | Validatorlar bir-birini topishi shart, hatto ulardan ba’zilari ishga tushayotgan yoki boshqalarga yetib olayotgan paytda ham |

Replikalar ko‘paygani bilan tarmoq tezlashmaydi. Validatorlar sonini o‘zgartirish uchun yangi tarmoq yoki NPoS tarmog‘ida saylov kerak. [Tugunlarni boshqarish](/uz/guide/configure/peer-management.md) sahifasiga qarang.

## 1. Kalitlar va genezisni yaratish {#_1-create-the-keys-and-genesis}

Bu buyruqlarni o‘z kompyuteringizda bajaring. Validatorning ochiq manzili uning Service obyekti oladigan DNS nomidir. Torii boshqa podlardan ulanishlarni qabul qilishi shart, shuning uchun u barcha interfeyslarda tinglaydi:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

Har bir buyruq faqat ochiq qiymatlardan iborat `validator:` satrini chiqaradi. Tarmoqni shu to‘rtta satr bilan yarating:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

Tarmoq fayllarini har bir tugunning o‘z fayli yoniga qo‘ying va natijani tekshiring. Tekshirish uchun kompyuteringizda xuddi shu yig‘madan olingan `iroha3d` kerak:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

Ishlab chiqarish muhitida har bir tashkilot `kagami node init` buyrug‘ini o‘zi bajaradi va faqat o‘zining `validator:` satrini yuboradi. Shunda uning kalitlari hech qachon o‘z klasteridan tashqariga chiqmaydi.

## 2. Fayllarni klasterga yuklash {#_2-load-the-files-into-the-cluster}

Har bir validator uchun bitta Secret, uning ochiq fayllari uchun esa bitta ConfigMap yarating. `load_files` funksiyasi mavjud ConfigMap obyektini ham almashtiradi, shuning uchun o‘zgarishdan keyin uni qayta chaqirishingiz mumkin:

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

Secret klasteringiz qanchalik himoyalangan bo‘lsa, faqat shunchalik himoyalangan bo‘ladi. Saqlanayotgan ma’lumotlarni shifrlashni yoqing va bu nomlar fazosida kim Secret obyektlarini o‘qishi va buyruqlarni bajarishi mumkinligini cheklang. Kuchliroq himoya uchun aynan shu fayllarni maxfiy ma’lumotlarni boshqarish tizimi yetkazib bersin.

`nodes` va `network` kataloglarida, jumladan, `network/client.toml` va `network/secrets` ichida maxfiy kalitlar bor. Ularni versiyalarni boshqarish tizimiga qo‘shmang va klasterga faqat yuqoridagi fayllarni yuklang.

:::

## 3. Ishga tushirish skriptlarini qo‘shish {#_3-add-the-start-scripts}

`prepare.sh` tugundan oldin bajariladi. U fayllarni `iroha3d` talab qiladigan ega va kirish rejimi bilan tomga nusxalaydi. `start.sh` tugunni ishga tushiradi.

Bu faylni `scripts.yaml` nomi bilan saqlang:

<<< @/public/examples/kubernetes/scripts.yaml

Skriptlar birinchi ishga tushirishga ehtiyotkorlik bilan yondashadi. Yangi validator o‘z kaliti bilan hech qachon hech narsa imzolanmaganini bildirishi shart. Tomini yo‘qotgan validator buni bildirmasligi kerak, chunki uning kaliti bilan ilgari ovozlar imzolangan bo‘lishi mumkin. Skriptlar bu farqni ko‘ra olmaydi, shuning uchun tomi bo‘sh pod sizning qaroringizni kutadi.

## 4. Validatorlarni qo‘shish {#_4-add-the-validators}

Bu faylni `validator.yaml` nomi bilan saqlang. U bitta validator uchun andozadir:

<<< @/public/examples/kubernetes/validator.yaml

`prepare` root nomidan bajariladi, chunki fayllarni tugun foydalanuvchisiga faqat root bera oladi. Tugunning o‘zi qo‘shimcha imtiyozlarsiz, 1001 foydalanuvchisi nomidan ishlaydi. Podlar xavfsizligining `restricted` darajasini majburiy qiladigan nomlar fazosi bu tayyorlov konteynerini rad etadi. `baseline` darajasidan foydalaning.

Skriptlarni va to‘rtala validatorni klasterga qo‘llang:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. Tarmoqni birinchi marta ishga tushirish {#_5-start-the-network-for-the-first-time}

Endi barcha podlar `prepare` konteynerida kutmoqda:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

Bu yangi tarmoq, shuning uchun hech bir kalit bilan hech narsa imzolanmagan. Har bir validatorning birinchi ishga tushirish tokenini yarating:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

Ishga tushirish skripti tokendan bir marta foydalanadi va uni o‘chiradi. Barcha validatorlar tayyor bo‘lguncha kuting:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. Tarmoqni tekshirish {#_6-check-the-network}

Bitta validatorning Torii portini o‘z kompyuteringizga yo‘naltiring:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

Boshqa terminalda uning holatini o‘qing:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

`peers` qiymati `3` bo‘lguncha buyruqni takrorlang: shunda bu validator qolgan uchtasiga ulangan bo‘ladi. Ulanishlar o‘rnatilishi bir necha soniya vaqt olishi mumkin. So‘ngra `kagami network create` yaratgan mijoz bilan birinchi tranzaksiyani yuboring:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## Holat tekshiruvlari {#probes}

| Tekshiruv | Yo‘l | Ma’nosi |
| --- | --- | --- |
| Boshlanish (startup), ishlab turish (liveness) | `/livez` | Jarayon javob beradi. Bu konsensus haqida hech narsa bildirmaydi |
| Tayyorlik (readiness) | `/readyz` | Tugunning o‘z konsensus jarayoni ishlayapti. Aks holda tugun `503` javobini beradi, sababi esa uning jurnalida ko‘rinadi |

`/readyz` yo‘lidan ishlab turish tekshiruvi sifatida foydalanmang. Ishga tushayotgan yoki boshqalarga yetib olayotgan tugun bir muddat tayyor bo‘lmaydi va Kubernetes uni shu jarayon tugamasidan qayta ishga tushirgan bo‘lardi.

`Ready` javobi tarmoq oldinga siljiyotganini bildirmaydi. To‘rtta validatordan ikkitasi ishlamayotgan bo‘lsa, qolgan ikkitasi baribir `Ready` javobini beradi, lekin hech bir tranzaksiya qo‘llanmaydi. `/status` javobidagi `blocks` qiymatini ham kuzatib boring.

## Ilovalarga kirish imkonini berish {#give-applications-access}

Ommaviy trafikni validatorlarga yubormang. Uning uchun bitta yoki bir nechta kuzatuvchini ishga tushiring:

1. Kuzatuvchi fayllarini `kagami node init` bilan yarating va tarmoq fayllarini yuqoridagidek nusxalang.
2. Uning `config.toml` faylidagi `[sumeragi]` jadvalida `role = "observer"` qiymatini bering va validatorlar uni qabul qiladigan qiling. Ikkalasi ham [Kuzatuvchi qo‘shish](/uz/guide/configure/peer-management.md#add-an-observer) bo‘limida tushuntirilgan.
3. Validator uchun yaratilgan obyektlarning aynan o‘zini yarating. Kuzatuvchi hech qachon ovoz bermaydi, shuning uchun `sumeragi-first-boot` o‘rniga `sumeragi-reanchor` tokenini yarating.
4. TLS bilan himoyalangan Ingress yoki yuklama balanslagichini kuzatuvchining 8080 portiga yo‘naltiring.

1337 portiga faqat tugunlar orasida ruxsat bering. Buni [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) ta’minlashi mumkin.

## Turli klasterlardagi validatorlar {#validators-in-different-clusters}

`.svc.cluster.local` bilan tugaydigan nom faqat bitta klaster ichida ishlaydi. Validatorlar turli klasterlarda bo‘lsa, 1337 porti uchun har biriga barqaror ochiq nom yoki manzil bering, masalan, `LoadBalancer` turidagi Service orqali. Tarmoqni yaratishdan oldin shu nomni `--public-address` parametrida ko‘rsating.

## Ishlab turgan tarmoqni o‘zgartirish {#change-a-running-network}

Bir vaqtda faqat bitta validator ustida ishlang. To‘rtta validatorli tarmoq bitta validator ishlamay qolganda ham ishlashda davom etadi, ikkitasi ishlamay qolganda esa yo‘q. `scripts.yaml` faylidagi PodDisruptionBudget kimdir klaster tugunini podlardan bo‘shatganda ham sizni himoya qiladi.

**Sozlamani o‘zgartirish.** Faylni tahrirlang, uni tekshiring, ConfigMap obyektini almashtiring va podni qayta ishga tushiring:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**`iroha3d` dasturini yangilash.** Avval yangi yig‘ma zanjirni aynan qayta hosil qilishini tekshiring. [Yangilashdan oldin fayllarni tekshirish](/uz/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade) bo‘limiga amal qiling. Keyin yangi obrazni bitta StatefulSet uchun belgilang, pod tayyor bo‘lguncha va uning balandligi boshqalarnikiga tenglashguncha kuting, so‘ngra keyingisiga o‘ting.

Ishlab turgan tarmoqning genezis fayllarini yoki kalitlarini **o‘zgartirmang**. Boshqa genezisli validator boshqa tarmoqqa tegishli.

## Tom yo‘qolganda yoki tiklanganda {#when-a-volume-is-lost-or-restored}

Tom bo‘sh bo‘lsa, pod yana `prepare` bosqichida kutadi. Endi `sumeragi-first-boot` tokenini yaratmang: bu kalit bilan ovozlar allaqachon imzolangan.

- **Tom yo‘qolgan.** Qayta langarlash tokenini yarating. Tugun zanjirni yuklab oladi va ishlab turgan validatorlar uning kalitini qayta qayd etmaguncha hech narsani imzolamaydi:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **Siz tomni holat nusxasidan tikladingiz.** Holat nusxasida eski xavfsizlik yozuvlari bo‘lishi mumkin. Tiklashdan keyingi birinchi ishga tushirishdan oldin tiklangan saqlash joyi tokenini yarating:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  Pod faqat yozuvlar yo‘q bo‘lganda qarorni kutadi. Tiklashdan oldin StatefulSet replikalari sonini nolga tushiring va bu ishga tushirish uchun `validator.yaml` faylida `WAIT_FOR_DECISION` qiymatini `always` qiling.

To‘rtta validatordan bir vaqtda ko‘pi bilan bittasini tiklang. [Validatorni tiklash](/uz/guide/best-practices/operations.md#validator-recovery) bo‘limiga qarang.

## Muammolarni bartaraf etish {#troubleshooting}

| Nimani ko‘ryapsiz | Nimani tekshirish kerak |
| --- | --- |
| Pod `Init:0/1` holatida qoladi | `prepare` jurnalini o‘qing. Pod birinchi ishga tushirish haqidagi qaroringizni kutmoqda |
| Jurnalda katalogga boshqa foydalanuvchilar yoza olishi aytilgan | Poddan `fsGroup` sozlamasini olib tashlang |
| Jurnalda fayl ramziy havola ekani aytilgan | Tugun ulangan Secret yoki ConfigMap obyektini bevosita o‘qimoqda. Avval faylni nusxalang, `prepare.sh` ham shunday qiladi |
| Pod ishlaydi, lekin hech qachon tayyor bo‘lmaydi | Uning jurnalini o‘qing. Sababi o‘sha yerda ko‘rsatilgan |
| `peers` `3` dan kam bo‘lib qolmoqda | Har bir Service obyektining DNS nomi manzilga aylantirilishini, podlar orasida 1337 porti ochiqligini va `genesis.expected_hash` qiymati barcha validatorlarda bir xil ekanini tekshiring |
| Bitta validator tayyor, lekin ovoz bermayapti | Uning birinchi ishga tushirish tokeni yo‘q yoki u ma’lumotlarini yo‘qotgan. [Validatorni tiklash](/uz/guide/best-practices/operations.md#validator-recovery) bo‘limiga qarang |

## Tegishli sahifalar {#related-pages}

- [Tugunlarni boshqarish](/uz/guide/configure/peer-management.md)
- [Jismoniy serverda ishga tushirish](/uz/guide/advanced/running-iroha-on-bare-metal.md)
- [Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md)
- [`iroha3d` CLI](/uz/reference/iroha3d-cli.md)
