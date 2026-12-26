---
translation_locale: uz
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# Ilova yarating {#build-an-application}

Node.js 24 bilan oltita kichik dasturni ishga tushiring. Har biri mahalliy misol ma'lumotlaridan boshlanadi va uning natijasini tekshiradi. Keyin misol ma'lumotlarini daftar operatsiyalari bilan almashtirish uchun bog'langan retseptlarga amal qiling. Har bir yozish mashqini yangi mahalliy tarmoqda boshlang.

[Mahalliy tarmoqni ishga tushiring](/uz/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">Misollarni yuklab oling</a>

## Sodiqlik ballari {#loyalty-points}

Yuklab olish katalogidagi birinchi misolni ishga tushiring. 100 ball chiqaring, mijozga 25 ball bering va 10ni qaytarib oling. Emitent 75ni, mijoz esa 15ni ushlab turadi. Qolgan ta'minot 90.

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[Ballarni ro'yxatdan o'tkazing va zarb qiling](/uz/cookbook/fungible-assets.md)

Alohida mijoz hisobidan foydalaning. Mukofotdan so'ng, mijozga sotib olishga ruxsat bering. Kuyishdan keyin ikkala balansni va umumiy ta'minotni solishtiring. Yalpiz ruxsatisiz ikkinchi hisob bilan kim ballar berishi mumkinligini tekshiring.

[Ko'lamli ruxsatlarni bering](/uz/cookbook/permissions-and-roles.md)

## Raqamli chiptalar {#digital-tickets}

Bitta raqamlangan chiptani chiqaring va uni mehmonga o'tkazing. Eshik oldida, joriy egasini tekshiring va bir marta kirishni yozing. Ikkinchi skanerlash muvaffaqiyatsiz bo'lishi kerak.

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[Ro'yxatdan o'ting va chiptani o'tkazing](/uz/cookbook/nfts.md)

Qabul qilish qarorini bitta atom operatsiyasida saqlang. Bir eshikda skanerlashni ketma-ketlashtiring yoki bir nechta eshiklar uchun shartnomada qoidani qo'llang. Darvozani ochishdan oldin yozilgan kirishni kuting.

[Shartnoma tuzing va sinovdan o'tkazing](/uz/cookbook/smart-contracts.md)

## Bozor {#marketplace}

Buyurtma uchun 12 tokenni zaxiralang. Yetkazib berilgandan keyin ularni sotuvchiga qo'yib yuboring yoki bekor qilinganda xaridorga qaytaring. Ikkala filialni ham sinab ko'ring va eskrow ikki marta to'lay olmasligiga ishonch hosil qiling.

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[Eskrovni oching va tekshiring](/uz/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

Buyurtma ma'lumotnomasini eskrow identifikatori bilan saqlang. Chiqarilgandan so'ng, yakuniy holat va sotuvchi balansini tekshiring. Hisob-kitobdan keyin pulni qaytarish - bu asl kvitansiya bilan bog'langan alohida to'lov.

[To'lovni qaytarib berish](/uz/blockchain/payments.md)

## G'aznachilik tasdiqlari {#treasury-approvals}

Og'irligi 1, 1 va 2 bo'lgan uchta imzolovchi yarating. Jami 3 talab qiling. Birinchi ikkitasi faqat to'lovga ruxsat bera olmaydi. Imzoni takrorlash hech qanday og'irlik qilmaydi.

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[Siyosatni ro'yxatdan o'tkazing va taklifni tasdiqlang](/uz/cookbook/multisig.md)

G'aznachilikni moliyalashtiring, namunaviy metama'lumotlar yo'riqnomasini uzatish bilan almashtiring va tasdiqlashdan oldin aniq ko'rsatma xeshini ko'rib chiqing. Eshik chegarasiga erishilgandan so'ng, qabul qiluvchi balansini tekshiring.

## Hamyonni to'lash {#wallet-checkout}

Hamyonni to'lov seansi bilan bog'lang. Miqdor va maqsadni ko'rsating. Rad etish buyurtmani to'lanmagan holda qoldirishi kerak. Tasdiqlangach, tranzaksiya xeshini buyurtma bilan birga saqlang.

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[Brauzer va hamyonni ulang](/uz/cookbook/wallet-connect.md)

Avval rad etishga harakat qiling. Keyin bitta tasdiqlangan to'lovni topshiring va buyurtmani bajarishdan oldin uning kvitansiyasini so'ralgan miqdor va maqsad bilan solishtiring.

## To'lov monitori {#payment-monitor}

Ikkita to'lovni kuzating. Birinchisidan keyin aloqani uzing, dublikatni takrorlang va saqlangan yozuvlardan ikkinchisini tiklang. Har bir muvaffaqiyatli to'lovni bir marta hisoblang.

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[Jonli tadbirlarga obuna bo'ling](/uz/cookbook/stream-events.md)

Yuborishdan oldin oqimni oching. Oxirgi qayta ishlangan blok va tranzaksiya xeshini saqlab qoling. Qayta ulangandan so'ng, har bir etishmayotgan blokni yarashtiring va takroriy xeshlarga e'tibor bermang. Buyurtmani kreditlashdan oldin natijani tasdiqlang.

[Saqlangan tranzaksiyani tekshiring](/uz/cookbook/submit-and-verify-transactions.md)
