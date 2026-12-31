---
translation_locale: uz
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Tarmoq namunasi: a’zolar klubi {#example-network-a-members-club}

Bu o‘quv qo‘llanmada mahalliy tarmoqda bitta kichik, tugallangan ilova quriladi. Klubning a’zolik badali to‘laydigan a’zolari, ikki kishi nazorat qiladigan xazinasi va kim a’zo bo‘la olishi haqida o‘z qoidasi bor.

Iroha-ning quyidagi qismlaridan birgalikda foydalanasiz:

| Klubga nima kerak | Iroha qismi |
| --- | --- |
| Kimdir klubni tashkil qiladi | [Administrator hisobi](#_1-start-the-network) |
| Hech kim pulni yolg‘iz o‘zi sarflay olmaydi | [Ko‘p imzoli xazina](#_3-create-the-treasury) |
| A’zolar har oy eslatmasiz to‘laydi | [Vaqt triggeri bor shartnoma](#_4-collect-the-dues) |
| A’zolar bir-biriga ishonishi shart bo‘lmagan holda savdo qiladi | [Atomik ayirboshlash](#_5-exchange-two-assets) |
| Klubning o‘z kirish qoidasi bor | [Shartnoma ruxsati](#_6-add-your-own-access-rule) |

Bu video 1–5-qadamlarni ikki yarim daqiqada ko‘rsatadi. Unda ovoz yo‘q, matni esa ingliz tilida:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Sizga `iroha`, `iroha3d`, `kagami` va `musubi` bajariladigan fayllari hamda `jq` kerak. [Iroha-ni o‘rnatish](/uz/get-started/install-iroha.md) sahifasiga qarang. Barcha buyruqlarni bitta terminalda va bitta yangi katalogda bajaring.

## 1. Tarmoqni ishga tushirish {#_1-start-the-network}

Kagami to‘rtta validator va mablag‘i allaqachon bor hisob yaratadi. Bu hisob klub administratoridir:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Sekin kompyuterga ko‘proq vaqt kerak bo‘lsa, `kagami localnet up --timeout 600` buyrug‘idan foydalaning.

::: tip Kalitlar qayerda

Reyestrda hech qachon maxfiy kalit bo‘lmaydi. Har bir kalit o‘z egasining faylida yoki qurilmasida qoladi, tarmoq esa faqat imzolarni ko‘radi. [Metama’lumotlarga](/uz/blockchain/metadata.md) kalit, parol yoki shaxsiy hujjat yozmang: ularni har bir tugun saqlaydi va siz ularni tarixdan o‘chira olmaysiz. [Kriptografik kalitlarni saqlash](/uz/guide/security/storing-cryptographic-keys.md) sahifasiga qarang.

:::

## 2. Ishtirokchilarni yaratish {#_2-create-the-people}

Har bir kishi uchun mijoz faylini yarating. O‘tkazma ularga komissiyalar uchun mablag‘ beradi va hisoblarini ro‘yxatdan o‘tkazadi:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice va Bob — a’zolar. Carol va Dan xazina uchun mas’ul.

## 3. Xazinani yaratish {#_3-create-the-treasury}

Xazina — [ko‘p imzoli hisob](/uz/cookbook/multisig.md). Uning maxfiy kaliti yo‘q. Pul undan faqat ikkala mas’ul shaxs rozi bo‘lganda chiqadi:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

Ishni taqsimlashning yana bir usuli — rol. Roli bor har bir kishi **yolg‘iz o‘zi** harakat qila oladi. Kundalik ishlar uchun roldan, bir necha kishi kerak bo‘lgan amallar uchun esa ko‘p imzoli hisobdan foydalaning.

## 4. A’zolik badallarini yig‘ish {#_4-collect-the-dues}

Bu shartnoma a’zolar ro‘yxatini saqlaydi. Vaqt triggeri `collect` funksiyasini har daqiqada chaqiradi, shunda uning ishini kuzata olasiz. Haqiqiy klub 30 kundan foydalangan bo‘lardi:

<<< @/public/examples/contracts/dues.ko{kotodama}

Taymer faqat blokda ishlaydi, bo‘sh turgan tarmoq esa blok yaratmaydi. `native_progress_attempts` tufayli yig‘im vaqti kelganda validatorlar blok yaratadi. [Bo‘sh turgan tarmoqdagi jadvallar](/uz/blockchain/triggers.md#schedules-on-an-idle-network) bo‘limiga qarang.

Iroha 3 da hisobning domeni yo‘q, shuning uchun “domenning barcha hisoblari” degan tushuncha ham yo‘q. Buning o‘rniga shartnoma o‘z ro‘yxatini yuritadi. Bu xavfsizroq ham: kishi faqat o‘z imzosi bilan a’zo bo‘ladi.

Shartnomani `dues.ko` nomi bilan saqlang. [Musubi](/uz/guide/tutorials/musubi.md) uni yig‘adi, joylashtiradi va unga chaqiruvlar yuboradi. Shartnoma nomi domenga tegishli, shuning uchun administrator avval domenni ijaraga oladi. Quyidagi ikkita funksiya keyinchalik yozishni kamaytiradi:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

Har bir chaqiruv avval butun gaz limiti uchun komissiyani, bu yerda taxminan 75 XOR, zaxiralab qo‘yadi. Keyin faqat ishlatgan gazi uchun to‘laydi, bu esa 1 XOR dan kam.

Shartnomani joylashtiring va uning boshlang‘ich holatini belgilang:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` o‘z namunasi uchun test ham yaratadi. `musubi test` buyrug‘ini bajarishdan oldin bu testni almashtiring.

Shartnoma o‘z hisobi bilan harakat qiladi. Unga ikkita huquq kerak va har birini tegishli obyektning egasi beradi:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

Bu yerda hamma bitta terminaldan foydalanadi. Haqiqiy klubda har bir a’zoda paketning o‘z nusxasi va faqat o‘zining mijoz fayli bo‘ladi.

Bir daqiqadan ko‘proq kuting va natijani o‘qing:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` ikkita a’zoni va yig‘imlar sonini ko‘rsatadi; bu songa birinchi a’zo qo‘shilishidan oldingi yig‘imlar ham kiradi. Ikkita a’zo bilan xazina har safar 10 XOR ga ko‘payadi. To‘xtatmoqchi bo‘lgan a’zo `leave` funksiyasini chaqiradi va ruxsatni qaytarib oladi.

::: warning Cheklovsiz ruxsat

`CanTransferAsset` ruxsatida eng katta miqdor belgilanmagan. A’zolar shartnoma kodiga ishonadi, uning egasi esa bu kodni almashtira oladi. Bunday shartnomaga egalikni ko‘p imzoli hisobga bering va manba kodini e’lon qiling.

:::

## 5. Ikki aktivni ayirboshlash {#_5-exchange-two-assets}

Alice va Bob ikkala aktivni ushlab turadigan uchinchi shaxssiz savdo qilmoqchi. Bu shartnomada `accept` ikkala o‘tkazmani bitta tranzaksiyada bajaradi. Ulardan biri muvaffaqiyatsiz tugasa, hech qaysisi amalga oshmaydi:

<<< @/public/examples/contracts/exchange.ko{kotodama}

Avval administrator ikkinchi aktivni, ya’ni klub ballarini yaratadi va ulardan 10 tasini Alice hisobiga beradi:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Shartnomani `exchange.ko` nomi bilan saqlang va joylashtiring. Unda `hajimari` funksiyasi yo‘q, shuning uchun undan darhol foydalanishingiz mumkin. Alice 3 ballni 6 XOR ga sotadi. Har bir tomon shartnomaga faqat o‘zi beradigan aktivni o‘tkazishga ruxsat beradi:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

Endi Bobda 3 ball, Alice hisobida esa 7 ball bor:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Himoyani ko‘rish uchun Alice nomidan unda boridan ko‘proq ball taklif qiling. Tarmoq Bobning `accept` chaqiruvini rad etadi. Uning 6 XOR mablag‘i o‘zida qoladi va u faqat komissiyani to‘laydi. Tashkilotlar o‘rtasidagi bitimlar uchun [hisob-kitob ko‘rsatmalaridan](/uz/blockchain/payments.md#settle-trades) foydalaning. Ularga shartnoma kerak emas.

## 6. O‘z kirish qoidangizni qo‘shish {#_6-add-your-own-access-rule}

Klub o‘z qoidasini xohlaydi: faqat a’zolar kira oladi. Buning uchun tarmoqni o‘zgartirish shart emas. O‘z ruxsati bor shartnoma yetarli:

<<< @/public/examples/contracts/club.ko{kotodama}

[Kirish huquqini shartnoma orqali boshqarish](/uz/blockchain/executor.md#let-a-contract-manage-access) bo‘limi shartnoma `Member` ruxsatini qanday berishini tushuntiradi. Tarmoqning **barcha** tranzaksiyalari uchun qoida esa yangi ijrochini talab qiladi. [Ijrochini almashtirish](/uz/blockchain/executor.md#replace-the-executor) bo‘limi buyruqni, xavflarni va o‘zgarishni ko‘rib chiqishni ko‘rsatadi.

## Metama’lumotlarmi yoki kalitlarmi {#metadata-or-keys}

Klub uch turdagi ma’lumotni uch joyda saqlaydi:

| Ma’lumot | Joy | Sabab |
| --- | --- | --- |
| Maxfiy kalitlar | Har bir kishining qurilmasi yoki fayli | Kalit kimda bo‘lsa, hisobni o‘sha nazorat qiladi |
| A’zolar ro‘yxati, ochiq takliflar | Shartnoma holati | Har bir o‘zgarishni shartnoma qoidalari himoya qilishi shart |
| Ko‘rsatiladigan nom, klub qoidalariga havola | Hisob yoki domen [metama’lumotlari](/uz/blockchain/metadata.md) | Obyektni tavsiflaydi va o‘qish huquqi bor har bir kishi uni ko‘ra oladi |

## Tarmoqni to‘xtatish {#stop-the-network}

```bash
kagami localnet down
```

Reyestr diskda qoladi. `kagami localnet up` to‘xtagan joyingizdan davom etadi, `kagami localnet reset local` esa bu reyestrni foydalanishdan chiqaradi.

## Tegishli sahifalar {#related-pages}

- [Vaznli ko‘p imzoli hisob](/uz/cookbook/multisig.md)
- [Aqlli shartnomani yig‘ish va joylashtirish](/uz/cookbook/smart-contracts.md)
- [Triggerlar](/uz/blockchain/triggers.md)
- [Ruxsatlar va rollar](/uz/cookbook/permissions-and-roles.md)
