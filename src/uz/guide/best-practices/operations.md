---
translation_locale: uz
translation_source: /guide/best-practices/operations.md
translation_source_hash: 08b7cd72ef330f75260c2d29121e61be5cdcf44bd0121ef4f629bab2677c04ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+reviewed-first-release-source-amendment
---

# Ekspluatatsiya {#operations}

Operatsion tayyorlik tarmoqni validator xostlariga shoshilinch va rejasiz kirishga tayanmasdan kuzatish, o‘zgartirish, zaxiralash va tiklash mumkinligini anglatadi.

## Kuzatuvchanlik {#observability}

- Telemetriya profilini ongli ravishda tanlang. Standart `operator` profili `/status` ma’lumotini, shuningdek, operator kaliti bilan imzolangan so‘rovlar uchun Sumeragi holati marshrutlarini taqdim etadi. `/metrics` kerak bo‘lsa, `extended` profilidan, ishlab chiquvchi marshrutlari ham kerak bo‘lgan sinovlarda esa `full` profilidan foydalaning.
- Boshqaruv panelida qabul qilingan va rad etilgan tranzaksiyalar tezligi, yakunlash kechikishi, navbat chuqurligi, navbatning to‘lib qolishi, ko‘rinishni almashtirishlar, tashlab yuborilgan konsensus xabarlari va ombor to‘lishini ko‘rsating.
- Holat nusxalari, metrikalar o‘lchovlari, jurnallar va joylashtirish konfiguratsiyasini hodisa yoki unumdorlik sinovi artefaktlarining bitta to‘plamida saqlang.
- Navbatning uzluksiz o‘sishi, rad etishlarning kutilmagan ko‘payishi, blok balandligining to‘xtab qolishi, ko‘rinishning tez-tez almashishi va tugunlar holatidagi o‘zgarishlar haqida ogohlantirish yuboring.

[Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md) sahifasiga qarang.

## Amaliy yo‘riqnomalar {#runbooks}

- Tarmoq tengdoshini qayta ishga tushirish, Torii pasayishi, kalit buzilishi, ruxsat xatolari, to'lov homiysi tugashi, tiqilib qolgan navbatlar va tarmoq bo'linishi simptomlari uchun ish kitoblarini yozing.
- Yozish amallaridan oldin, ayniqsa tugunni ro‘yxatdan o‘tkazish, ruxsat berish va parametrlarni o‘zgartirishda, faqat o‘qiydigan aniq tekshiruvlarni kiriting.
- Favqulodda aloqa ma’lumotlari va muammoni yuqoriga uzatish qoidalarida maxfiy operatsion ma’lumotlar bo‘lsa, ularni hujjatlar repozitoriysidan tashqarida saqlang.
- Ish yo‘riqnomalarini har bir hodisa, mashq yoki yirik yangilashdan keyin qayta ko‘rib chiqing.

[Operatsion xavfsizlik](/uz/guide/security/operational-security.md) sahifasiga qarang.

Turli tugunlardan bir nechta o‘lchovni solishtiring. Misollarda mahalliy tarmoq ishlatiladi.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

### To‘xtagan konsensus {#stalled-consensus}

`blocks` — reyestr balandligi, `peers` ulangan tugunlar sonini, `queue_size` esa kutayotgan tranzaksiyalar sonini ko‘rsatadi. Validatorlar bo‘sh blok yaratmaydi, shuning uchun bo‘sh turgan tarmoqda balandlikning o‘zgarmasligi normal holat.

Navbatda ish bo‘lsa-yu, balandlik hamma joyda o‘sishdan to‘xtasa, kvorumni tekshiring va aloqani tiklang. Bloklar tasdiqlanishi qayta boshlanmasa, navbatchi guruhga xabar bering.

::: details Tezkor tekshiruvlar · Sumeragi

Avval tugunning ochiq holat nusxasi va Prometheus o‘qiydigan metrikalardan boshlang, so‘ngra operator autentifikatsiyasini talab qiladigan konsensus holatini CLI orqali oling. Operator kalitiga maqsadli tugun ruxsat bergan bo‘lishi kerak; kalit faqat ish vaqtida yuklanadi. Uning yo‘li mutlaq bo‘lishi, faylni esa faqat egasi o‘qiy olishi shart. `kagami localnet generate` bilan yaratilgan mahalliy tarmoqda tayyor kalit bor:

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

| Ko‘rsatkich | Prometheus misollari | Nimaga e’tibor berish kerak |
| --- | --- | --- |
| Oldinga siljish | `sumeragi_committed_height`, `sumeragi_applied_height` | Yuklama ostida ikkalasi birga o‘sishi kerak |
| Ko‘rinishni almashtirishlar | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | O‘sayotgan qiymatlar vaqt sozlamalari, topologiya, foydali yuk yoki tarmoqdagi muammoni bildiradi |
| To‘xtagan konsensus | `sumeragi_halted` | Qiymat 1 bo‘lsa, operator aralashuvi kerak; sababi `reason` yorlig‘ida ko‘rsatiladi |

[Tugunlar soni va kvorum](/uz/guide/advanced/metrics.md#node-count-and-quorum) · [Nimani o‘lchash kerak](/uz/guide/advanced/metrics.md#what-to-measure)

### Torii sekin ishlayapti yoki unga ulanib bo‘lmayapti {#torii-degraded}

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

Konsensusga qabul qilish mumkin bo‘lganda `/readyz` `Ready` javobini qaytaradi. Konsensus drayveri yo‘q yoki to‘xtagan bo‘lsa, tugun favqulodda Fast rejimida ishlayotgan bo‘lsa yoki yoqilgan ISO 20022 ko‘prigi audit yozuvlarini saqlay olmasa, u `503` qaytaradi. Trafikni o‘tkazish yoki to‘xtatish uchun `/readyz` dan, qayta ishga tushirish haqida qaror qilish uchun `/livez` dan foydalaning.

**Tekshirish**

Tayyor bo‘lmagan tugunlarga trafik yubormang. Faqat tashqi o‘qishlar ishlamasa, proksini tekshiring. `Ready` javobi va muvaffaqiyatli o‘qishdan so‘ng trafikni tiklang.

### Navbatning to‘lib qolishi {#queue-saturation}

Asosiy qoida — navbatning o‘zgarish yo‘nalishi. Yuborilgan TPS yakunlangan TPS dan katta bo‘lib, navbat o‘sishda davom etsa, qisqa o‘lchovlar yaxshi ko‘rinsa ham, tarmoq haddan tashqari yuklangan bo‘ladi.

::: details Tezkor tekshiruvlar · /metrics

```bash
curl -fsS --max-time 10 http://127.0.0.1:8080/metrics | grep -E '^(queue_size|sumeragi_tx_queue_(depth|saturated))'
```

| Profil | `/status` | Imzolangan holat, yo‘laklar va diagnostika | `/metrics` | Imzolangan konsensus parametrlari |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | yo‘q | yo‘q | yo‘q | yo‘q |
| `operator` (standart) | ha | ha | yo‘q | yo‘q |
| `extended` | ha | ha | ha | yo‘q |
| `developer` | ha | ha | yo‘q | ha |
| `full` | ha | ha | ha | ha |

:::

| Ko‘rsatkich | Prometheus misollari | Nimaga e’tibor berish kerak |
| --- | --- | --- |
| Navbat chuqurligi | `queue_size`, `sumeragi_tx_queue_depth` | Eng yuqori yuk paytida ham chegaradan chiqmasligi kerak |
| Navbatning to‘lib qolishi | `sumeragi_tx_queue_saturated` | Uzoq vaqt noldan farqli qiymatlar haddan tashqari yuklanishni bildiradi |

**Tekshirish**

Yuborish va qayta urinishlarni kamaytiring. Navbat qisqarib, ortiqcha yuk yo‘qolgach va bloklar o‘sa boshlagach, asta-sekin avvalgi tezlikka qayting.

### Validatorni tiklash {#validator-recovery}

Saqlash joyi butun bo‘lsa, konfiguratsiya xatolarini tuzating va odatdagidek qayta ishga tushiring. Ma’lumotlar yo‘qolsa, quyidagi tiklash tartibiga amal qiling.

```bash
iroha3d --config node/config.toml --check-config
```

Aniqlangan konfiguratsiya va mavjud genezis materialini tekshiradi, so‘ngra tarmoq soketlarini ochmasdan ishni tugatadi. Konfiguratsiya va genezis yaroqli bo‘lsa, fon xizmati `Ready` yozuvini chiqaradi; konfiguratsiya yaroqli bo‘lib, genezis bloki mahalliy ravishda mavjud bo‘lmasa, `Pending` yozuvini chiqaradi. Haqiqiy ishga tushirishdagi kabi, yetishmayotgan SoraNet transport yoki oqim identifikatsiyasi avval yaratiladi.

::: warning `--sumeragi-assert-fresh-key`
Ma’lumotlarini yo‘qotgan validator uchun bu bayroqdan hech qachon foydalanmang. Bunday validator ishlab turgan tugunlar uning kalitini qayta qayd etmaguncha hech narsani imzolamaydi. `kagami localnet generate` yaratgan to‘plamda validatorni bir marta shu tarzda ishga tushirish uchun bo‘sh `nodes/peerN/state/sumeragi-reanchor` faylini yarating.
:::

**Tekshirish**

Boshqa validatorga o‘tishdan oldin tugun qolganlariga yetib olib, qayta ovoz berayotganini tekshiring.

| Ko‘rsatkich | Prometheus misollari | Nimaga e’tibor berish kerak |
| --- | --- | --- |
| Oldinga siljish | `sumeragi_committed_height`, `sumeragi_applied_height` | Yuklama ostida ikkalasi birga o‘sishi kerak |
| Imzolash | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Bu tugun ovoz berayotganini ko‘rsatadi. Kaliti langarlanmagan validator imzolamaydi |

### Zaxira nusxadan tiklash {#restore-backup}

Asl validatorni to‘xtating. Tiklangan nusxani oflayn tekshiring. Har qanday xatoda uni to‘xtatilgan holda qoldiring va navbatchi guruhga xabar bering.

Tiklashni ishlab chiqarishga tegishli bo‘lmagan xostlarda tekshiring. Tugun to‘xtatilgan holatda bloklar o‘qilishini tasdiqlash uchun `iroha3d --config <file> --check-storage` buyrug‘ini, ularni qayta bajarib, natijalarni sertifikatlangan natijalar bilan solishtirish uchun esa `--check-replay` parametrini ishlating.

```bash
iroha3d --config node/config.toml --check-storage && \
  iroha3d --config node/config.toml --check-replay
```

Validator ma’lumotlarini tiklagan yoki nusxalagandan keyin uni bir marta `--sumeragi-storage-restored` bilan ishga tushiring. Bir vaqtda ko‘pi bilan `f` ta validatorni tiklang.

**Tekshirish**

Boshqa validatorga o‘tishdan oldin tugun qolganlariga yetib olib, qayta ovoz berayotganini tekshiring.

[`--sumeragi-storage-restored`](/uz/reference/iroha3d-cli.md#arg-sumeragi-storage-restored)

## Zaxira nusxalar va tiklash {#backups-and-recovery}

- Tugun omborining zaxira nusxasini joylashtirish talab qiladigan tiklash nuqtasiga muvofiq oling. Nusxa izchil bo‘lishi uchun avval tugunni to‘xtating.
- `<data_dir>/state/kura-sumeragi-records` katalogini har qanday zaxira nusxa va disk obrazidan chiqarib tashlang. Bular validatorning imzolash xavfsizligi yozuvlari bo‘lib, eski nusxa uni ikki marta ovoz berishdan himoya qila olmaydi.
- Imzolangan genezis, reliz metama’lumotlari, tugun konfiguratsiyasi va kalitlarni saqlash yozuvlarini validator xosti ishlamay qolganda ham tiklab bo‘ladigan qilib saqlang.
- Tiklash tartibi boshqa tugunlardan sinxronlashi, zaxira nusxadan tiklashi yoki ishdan chiqqan tugunni yangi identifikatorli tugun bilan almashtirishini hujjatlashtiring.
- Tiklash tartiblarini hech qachon birinchi marta ishlab chiqarish muhitidagi hodisa paytida sinab ko‘rmang.

[Zaxira nusxadan tiklash](#restore-backup)

## O‘zgarishlarni boshqarish {#change-management}

- Zanjirdagi konfiguratsiya o‘zgarishlarini ko‘rib chiqish, oldindan o‘qib tekshirish, avtorizatsiya va o‘zgarishdan keyingi tekshiruvni talab qiladigan tranzaksiyalar deb hisoblang.
- Tugun sozlamalarini o‘zgartirish uchun uning faylini tahrirlang, `--check-config` bilan tekshiring va tugunni qayta ishga tushiring. Ularni o‘zgartiradigan masofaviy interfeys yo‘q.
- Validatorlarni bittadan qayta ishga tushiring va keyingisiga o‘tishdan oldin joriysi tarmoqqa yetib olishini kuting.
- Tugunlarning bajariladigan faylini moslik rejasi va ortga qaytarish to‘g‘risida qaror qabul qilinadigan nuqta bilan bosqichma-bosqich yangilang.
- Tugun dasturining chiqarilishini o‘rnatishdan oldin u tarmoqning haqiqiyligi tasdiqlangan bajarilish muhiti tanlovini va ishga tushish nazorat nuqtasidan keyingi tarixni qo‘llashini tekshiring. Protokol ta’riflarini o‘zgartirish uchun yaroqliligi tekshirilgan, boshqaruv qoidalariga muvofiq tanlov o‘tishi kerak; faollashtirilganidan keyin tiklash uchun mos kelmaydigan eski binar versiyaga qaytish emas, tuzatuvchi o‘tish ishlatiladi.
- Migratsiya rejasi talab qilmasa, tugunlar topologiyasi, konsensus sozlamalari va ilova yuklamasini bitta texnik xizmat oralig‘ida birga o‘zgartirmang.
- Operatsion o‘zgarishlarning tranzaksiya xeshlari va blok balandliklarini qayd eting.

[To‘xtatmasdan almashtirish](/uz/guide/advanced/hot-reload.md) va [Moslik jadvali](/uz/reference/compatibility-matrix.md) sahifalariga qarang.

## Sig‘imni qayta ko‘rib chiqish {#capacity-reviews}

- Validatorlar soni, apparat, tarmoqdagi joylashuv, ish yuki tarkibi yoki konsensus parametrlari o‘zgarganda yuklama tekshiruvlarini qayta o‘tkazing.
- O‘tkazish qobiliyatining eng qulay sharoitdagi qisqa o‘lchoviga tayanmang; qizish davrini, barqaror holatni va kutilayotgan eng yuqori yukni o‘lchang.
- Qabul qilingan tranzaksiyalar tezligini yakunlangan tranzaksiyalar tezligi va navbat chuqurligi bilan solishtiring. Yuborilgan TPS yakunlangan TPS qiymatidan oshsa va navbatlar o‘ssa, tarmoq barqaror ishlay oladigan chegaradan o‘tib ketgan bo‘ladi.
