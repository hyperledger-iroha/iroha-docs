---
translation_locale: uz
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: 0547dc3da166f31e397381b2a6642000a7bc88f95903eab85f4ee972c945acdd
translation_status: machine-validated
translation_engine: nllb-200-ct2
---
# Iroha 3 orqali CLI orqali harakatlaning {#operate-iroha-3-via-cli}

`iroha` binari - bu Iroha 3 uchun buyruq satri mijozi. Uni katta daftar holatini so'rash, bitimlarni taqdim etish va operator oxirgi nuqtalarini tekshirish uchun ishlating.

## 1. Oldindan ko'rsatilgan shartlar {#_1-prerequisites}

Hujjatda ko‘rsatilgan manba reviziyasidagi [Iroha](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c) manba kodi nusxasidan to‘rt tugunli mahalliy tarmoqni yarating va ishga tushiring:

```bash
cargo build --locked -p irohad --bin iroha3d -p iroha_cli --bin iroha
cargo run --locked --bin kagami -- localnet --peers 4 --bind-host 127.0.0.1 --out-dir ./localnet
bash ./localnet/start.sh
```

Quyidagi misollar uning yaratilgan mijoz konfiguratsiyasidan — `./localnet/client.toml` dan foydalanadi.

## 2. Asosiy CLI o'rnatish {#_2-basic-cli-setup}

Eng yuqori darajadagi yordamni koʻrsating:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml --help
```

CLI ushbu yuqori darajadagi qo'mondonlik guruhlariga joylashtirilgan:

- `account` hisob-kitobga yo'naltirilgan qisqartmalar uchun
- `tx` tranzaksiya darajasida yordamchilar uchun
- `ledger` uchun hisobda o'qish va yozish uchun
- Operator diagnostikasi uchun `ops`
- `app` uchun qo'llanma API yordamchilari
- `contract` shartnomalarni ishga tushirish va qo'ng'iroqlar uchun
- `tools` diagnostika va ishlab chiquvchi qo'llab-quvvatlash vositalari uchun
- `taira` uchun Taira va Nexus-maqsadli ish oqimlari

`ledger` guruhi, shuningdek, `ledger transaction` kabi domenga oid tranzaksiya yordamchilari ham mavjud.

Inson tomonidan o'qiladigan operator ishlab chiqarishi uchun `--output-format text` va qat'iy avtomatlashtirish rejimi uchun `--machine` dan foydalaning.

## 3. Jamoat testnetini sinab ko'ring Taira {#_3-try-the-public-taira-testnet}

Mahalliy tugunni ishga tushirishdan yoki imzochi yaratishdan oldin faqat o'qish uchun ishlatiladigan Taira tekshiruvlarini sinab ko'rishingiz mumkin. Ushbu buyruqlar ommaviy Torii JSON yo'nalishlaridan foydalanadi va testnet XOR ni sarflamaydi.

Taira holatini tekshirish:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

`universal` ma’lumotlar makonida ommaviy domenlarni ro'yxatdan o'tkazish:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Bir nechta aktivlar tavsiflari va ularning joriy ta'minotini ko'rsating:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Agar sizda hozirgi `iroha` ikkilamchi bo'lsa, Taira diagnostik yordamchisini ishga tushiring:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml` faylini faqat imzolangan buyruqlarni sinashga tayyor bo‘lganda yarating. Sozlash, sinov mablag‘ini olish va nazorat tranzaksiyasi jarayoni uchun [SORA Nexus ma’lumotlar makonlariga ulanish](/uz/get-started/sora-nexus-dataspaces.md) bo‘limiga qarang. Hisob sinov mablag‘i xizmati orqali haq aktivi bilan ta’minlanmaguncha Taira-ga yozish buyruqlarini yubormang.

Har qanday haq to'lash uchun Taira CLI Misol uchun, kran yordamchisini saqlash [Testnetni olish XOR bilan Taira](/uz/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) koʻrsatilgan `taira_faucet_claim.py`, so'ngra talabnoma testnet XOR Birinchidan:

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

curl -fsS https://taira.sora.org/v1/accounts/faucet/puzzle | jq .
python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

Agar kran puzzli yoki talabnoma yo'nalishi `502` qaytarsa, kuting va yana sinab ko'ring. Bu testnetning ochiq mavjudligi muammosi, hisob kalitlarini qayta tiklash uchun signal emasdir.

Saldo ko'rinadigan bo'lganidan so'ng, to'lov aktivlari metadatalarini quyidagicha yozish uchun ilova qiling:

```bash
printf '{"gas_asset_id":"%s"}\n' "$TAIRA_FEE_ASSET" > taira.tx-metadata.json

iroha --config ./taira.client.toml \
  --metadata ./taira.tx-metadata.json \
  ledger transaction ping --msg "hello from faucet-funded taira"
```

## 4. Reyestrning asosiy buyruqlari {#_4-basic-ledger-commands}

Barcha domenlarni roʻyxatdan oʻtkazish:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list all
```

Oddiy domen yaratish deklarativ alias rejalashtiruvchidan foydalanadi; `ledger domain` buyruqida `register` kichik buyruq yo'q. `docs.universal` uchun sirsiz `AliasSetupPlanRequestV1` niyatni SDK yoki onboarding xizmati bilan tayyorlang, so'ngra uni rejalashtiring va qo'llash:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

cargo run --bin iroha -- --config ./localnet/client.toml \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

Niyat pinslar ma’lumotlar makoni ID, kanonik egasi hisob raqami, ijara muddati va joriy quote himoya. rejalashtiruvchi jonli holatni tekshiradi va taqdim etish uchun aniq atom `EnsureAlias` rejasini qaytarib beradi. Boshqa tarmoqdan qo'l nusxasi saqlanish qiymatlari emas.

Sodda ping-transaksiya yuboring:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger transaction ping --msg "hello from iroha"
```

Oxirgi blokni oʻqing yoki blok tadbirlariga obuna boʻling:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events block
```

## 5. Operatorlar qo'mondonlari {#_5-operator-commands}

Konsens operatorining buyruqlari uchun ruxsatnomalar ro'yxatidan o'tkaziladigan ishga tushirish kalitini talab qiladi. Uni `client.toml` dan saqlang va faqat egasiga tegishli faylni aniq ko'rsating:

```bash
: "${OPERATOR_KEY_FILE:=./secrets/operator.key}"

cargo run --bin iroha -- \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

O'rinsiz navbat, konveyer, saylov va yo'nalish diagnostikasi:

```bash
cargo run --bin iroha -- \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Eng yuqori va qulfli quorum sertifikatlari:

```bash
cargo run --bin iroha -- \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi qc
```

Zaryaddagi konsensus parametrlari:

```bash
cargo run --bin iroha -- \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi params
```

## 6. Keyin qayerga borish kerak? {#_6-where-to-go-next}

- [SDK qo'llanmalar](/uz/guide/tutorials/)
- [Torii oxirgi nuqtalari](/uz/reference/torii-endpoints.md)
- [Iroha ikkilamchilar bilan ishlash](/uz/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_cli/README.md)

Manba hisobidan to'liq Markdown yordam snapshotini qayta tiklash uchun quyidagilarni ishga tushiring:

```bash
cargo run -p iroha_cli --bin iroha -- tools markdown-help > crates/iroha_cli/CommandLineHelp.md
```
