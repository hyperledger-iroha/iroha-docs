---
translation_locale: uz
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Mijoz konfiguratsiyasi {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Iroha CLI va SDK mijozlari TOML konfiguratsiyasidan foydalanadi. Repozitoriyda joriy standart fayl `defaults/client.toml` da joylashgan; yaratilgan mahalliy tarmoqlar ham o‘z chiqish katalogiga mos `client.toml` faylini yozadi.

::: details Mijoz konfiguratsiyasi shabloni

<<< @/snippets/client.template.toml

:::

## Mijoz konfiguratsiyasini yarating {#build-a-client-configuration}

Tarmoqni tanlang va boshlang'ich shablonni yuklab oling. O'zingizning mashinangizda to'ldirgichlarni almashtiring. Operator bilan zanjir va tarmoq identifikatorlarini tekshiring. Shaxsiy kalitni alohida faylda saqlang.

<ClientTemplate />

## Asosiy maydonlar {#core-fields}

Mijoz konfiguratsiyasi eng kamida zanjirni, tarmoqni, Torii so‘nggi nuqtasini va imzolovchi hisobni ko‘rsatadi:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` yuboriladigan tranzaksiyalar tegishli bo‘lgan zanjirni tanlaydi.
- `network_id_file` Kagami imzolangan genezis yoniga yozadigan `genesis.expected_hash` faylini ko‘rsatadi. Qiymatni faylning o‘ziga yozish uchun `network_id = "hash:..."` dan foydalaning. Ikkalasidan aynan bittasini belgilang. Tarmoq identifikatori genezis blokidan olinadi, shuning uchun u zanjir identifikatori bir xil bo‘lgan ikki tarmoqni farqlaydi.
- `network_id` — har bir imzolangan so‘rov bog‘lanadigan, genesisdan hosil qilingan tarmoq identifikatori. `network_id` yoki `network_id_file`dan aniq bittasini sozlang; tugun bu qiymatni `GET /v1/accounts/capabilities`da e’lon qiladi.
- `torii_url` tugunning Torii HTTP API manzilini ko‘rsatadi.
- `[account].chain_discriminant` [I105 hisob manzillarining](/uz/reference/i105.md) tarmoq prefiksini tanlaydi. Ommaviy SORA tarmog‘i uchun buning o‘rniga `profile = "taira"` yoki `profile = "minamoto"` deb yozish mumkin.
- `[account].public_key` va uning maxfiy kaliti tranzaksiyalarni imzolaydi. `private_key_file` va `private_key` dan aynan bittasini belgilang. Kalit fayli faqat egasi o‘qiy oladigan oddiy fayl bo‘lishi shart.

Noma’lum kalitlar rad etiladi. Hisob identifikatorida domen yo‘q, shuning uchun `[account]` da `domain` maydoni ham yo‘q.

Hisob zanjirda oldindan mavjud bo‘lishi shart. Standart mahalliy tarmoqda buni to‘plamdagi genezis manifesti ta’minlaydi.

## Oddiy autentifikatsiya {#basic-authentication}

Ixtiyoriy `[basic_auth]` bo‘limi mijoz so‘rovlariga HTTP `Authorization` sarlavhasini qo‘shadi. Iroha tugunlari bu hisobga kirish ma’lumotlarini bevosita talqin qilmaydi; ulardan Torii Nginx kabi teskari proksi ortida turganda foydalaning.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Tranzaksiya sozlamalari {#transaction-settings}

Tranzaksiyalarning ishlash tartibi `[transaction]` bo‘limida sozlanadi:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` — tranzaksiyaning millisekundlarda ko‘rsatilgan amal qilish muddati.
- `status_timeout_ms` mijoz tranzaksiya holatini qancha vaqt kutishini belgilaydi.
- `nonce = true` mijozdan nonce qiymatini qo‘shishni so‘raydi, shunda takroriy tranzaksiyalar turli xeshlar hosil qiladi.

Ko‘rsatilgan qiymatlar — standart qiymatlar. `time_to_live_ms` kamida 1000 bo‘lishi shart, `status_timeout_ms` esa `time_to_live_ms` dan uzun bo‘lishi mumkin emas.

Konfiguratsiyada tranzaksiya komissiyalarini kim to‘lashi ko‘rsatilmaydi. CLI vositasida to‘lovchini tranzaksiya yuboradigan har bir buyruqda tanlang, masalan `--fee-payer authority`.

## Muhit o‘zgaruvchilari bilan almashtirish {#environment-overrides}

SDK va CLI quyidagi o‘zgaruvchilarni o‘qiydi. Belgilangan o‘zgaruvchi fayldagi qiymatdan ustun turadi:

| O‘zgaruvchi | Maydon |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect navbati sozlamalari {#connect-queue-settings}

`iroha` CLI vositasi navbatning mahalliy holati uchun ixtiyoriy `[connect]` bo‘limini ham o‘qiydi:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI bu katalogdan [Iroha Connect](/uz/cookbook/wallet-connect.md) navbati diagnostikasini ko‘rish va eksport qilish uchun foydalanadi. Standart qiymat — `~/.iroha/connect`. Bu bo‘lim faqat CLI uchun: xuddi shu faylni Rust SDK bilan yuklaydigan dastur avval uni olib tashlashi shart.

## Konfiguratsiyalarni yaratish {#generating-configurations}

Vaqtinchalik mahalliy tarmoqlar uchun Kagami vositasini afzal ko‘ring, chunki u bir-biriga mos Iroha 3 konfiguratsiyalari, genezis, skriptlar va README faylini yozadi:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Tugunlarni `bash ./localnet/start.sh` bilan ishga tushiring, so‘ng CLI bilan yaratilgan `./localnet/client.toml` dan foydalaning:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Alohida mashinalardan iborat tarmoq uchun `kagami network create` operator hisobiga mo‘ljallangan `client.toml` ni yozadi. [Tarmoqni joylashtirish uchun kalitlar](/uz/guide/configure/keys-for-network-deployment.md) sahifasiga qarang.
