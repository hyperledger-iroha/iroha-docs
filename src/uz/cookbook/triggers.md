---
translation_locale: uz
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Triggerlar {#triggers}

## Natija {#outcome}

Reyestrda kichik dasturni saqlang va uni keyinroq bajaring. Siz uch marta bajarilishi mumkin bo‘lgan triggerni ro‘yxatdan o‘tkazasiz, uni bir marta bajarasiz, Applied yakuniyligini kutasiz va uning muvaffaqiyatli tugaganini yakunlangan bloklar tarixidan tasdiqlaysiz.

## Dastlabki talablar {#prerequisites}

- [Iroha-ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasida yaratilgan, `./localnet/client.toml` fayli bor mahalliy tarmoq va joriy `iroha` CLI vositasi.
- Tugallanish tarixini o‘qish uchun tarmoqning operator kaliti. Yaratilgan tarmoq uni `./localnet/runtime/operator-signer.key` faylida saqlaydi.

Hisob o‘z triggerlarini maxsus ruxsatsiz ro‘yxatdan o‘tkazishi, bajarishi va o‘chirishi mumkin. Amaliy misolni Taira tarmog‘ida bajarish uchun `taira.client.toml` dan foydalaning va tugallanishni 3-qadamda tavsiflanganidek o‘qing.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Qadamlar {#steps}

### 1. Ko‘rsatmalarga asoslangan triggerni ro‘yxatdan o‘tkazish {#_1-register-an-instruction-backed-trigger}

Triggerda amal, qachon ishga tushishini belgilaydigan filtr, takrorlanish soni va vakolatli hisob bor. `--emit-instructions` buyruqning ko‘rsatmalarini yubormasdan ekranga chiqaradi, shuning uchun CLI vositasining istalgan yozish buyrug‘idan amal sifatida foydalanish mumkin. Jurnal xabari bu misolni ixcham saqlaydi:

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` faqat kimdir chaqirganda bajariladigan trigger yaratadi. Boshqa filtrlar: boshlanish vaqti va ixtiyoriy davr uchun `time` hamda hisob yoki aktiv o‘zgarishi kabi reyestr hodisalari uchun `data`.

Amal ichidagi ko‘rsatmalarga triggerning vakolatli hisobi ruxsat beradi. `--authority` berilmasa, bu imzolovchining o‘zi bo‘ladi.

### 2. Bajarishdan oldin deklaratsiyani ko‘rib chiqish {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Yana bir to‘lov sarflashdan oldin I105 avtorizatsiya prinsipalini, bajarish filtrini, qolgan takrorlashlar sonini va `executable` dagi yagona kodlangan ko‘rsatmani tasdiqlang.

### 3. Bajarish va ikkala qatlamni kutish {#_3-execute-and-wait-for-both-layers}

Tranzaksiya va trigger amalining natijalari alohida bo‘ladi. `--wait` tranzaksiya Applied holatiga o‘tguncha kutadi. `--trace` esa triggerning tugallanishini bloklar tarixidan ham o‘qiydi, buning uchun operator kaliti kerak:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

Siz operator bo‘lmagan tarmoqda kalitni va `--trace` ni ko‘rsatmang. Triggerni bajarishdan oldin ikkinchi terminalda quyidagi buyruqni ishga tushiring:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust mijozlari xuddi shu ikkita tiplangan ko‘rsatmani tuzadi. Bu yerda `client` — `authority` ichidagi `AccountId` nomidan imzolaydigan `iroha::blocking::Client`:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## Tekshirish {#verify}

Tugallanishni yakunlangan bloklar tarixidan o‘qing va kamaygan takrorlanish sonini ko‘rib chiqing:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Kamida bitta tugallanish muvaffaqiyatni bildirishi shart. Trigger faol qolishi va yana ikki marta bajarilishi mumkin bo‘lishi kerak. Triggerning muvaffaqiyatli tugallanishisiz yuborishning muvaffaqiyatli bo‘lishi yetarli tekshiruv emas.

Ish tugagach, triggerni o‘chiring:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Muammolarni bartaraf etish {#troubleshooting}

- `Can't register trigger owned by another account` xatosi `--authority` da imzolovchidan boshqa hisob ko‘rsatilganini bildiradi. Buning uchun ko‘rsatilgan hisob bo‘yicha `CanRegisterTrigger` kerak. Boshqa hisobga triggeringizni bajarish uchun `CanExecuteTrigger`, uni o‘chirish uchun esa `CanUnregisterTrigger` kerak.
- Trigger amali xato bildirgan holda ham tranzaksiya Applied holatiga yetishi mumkin. Tugallanish natijasi va xatosini o‘qing, keyin triggerning vakolatli hisobida har bir ichki ko‘rsatma uchun ruxsat borligini tekshiring.
- Trigger topilmasa, ro‘yxatdan o‘tkazish rad etilgan yoki siz boshqa tarmoqdan foydalanyapsiz.
- Operator vakolati haqidagi xato kalit fayli yo‘qligini, uning yo‘li mutlaq emasligini yoki tugun kalitni qabul qilmasligini bildiradi.
- Takrorlanishlar soni nolga yetganda tarmoq triggerni o‘chiradi. Undan oldin `trigger mint --id "$TRIGGER_ID" --repetitions 3` bilan yana qo‘shing yoki triggerni qayta ro‘yxatdan o‘tkazing.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi chaqiruv bo‘yicha triggerlar integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Qat’iy belgilangan kommitdagi hodisa va trigger integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Qat’iy belgilangan kommitdagi trigger ko‘rsatmalarining bajarilishi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Triggerlar](/uz/blockchain/triggers.md)
- [Trigger misollari](/uz/blockchain/trigger-examples.md)
- [Hodisalar](./stream-events.md)
