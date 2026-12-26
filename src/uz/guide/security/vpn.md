---
translation_locale: uz
translation_source: /guide/security/vpn.md
translation_source_hash: 10d5236f3c1b252f5b90347791580363e4fae1e5d306fc2aacdfffdf8cf94e9e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Virtual xususiy tarmoqlar {#virtual-private-networks}

<abbr title="Virtual Private Network">VPN</abbr> — Iroha xizmatlariga kimlar ulana olishini cheklaydigan tarmoq nazorati vositasi. U validatorlar, ilova serverlari va operatorlar ochiq internet marshrutlari o‘rniga yopiq manzillar orqali aloqa qilishi kerak bo‘lgan yopiq va konsorsium joylashtirishlarida ayniqsa foydali.

VPN Iroha tugun kalitlari, hisob kalitlari, ruxsatlar, xavfsizlik devori qoidalari, monitoring yoki kalitlarni xavfsiz saqlash o‘rnini bosmaydi. Uni joylashtirish himoyasining bir qatlami deb hisoblang: VPN tarmoq orqali yetib borish doirasini toraytiradi, qaysi tugun va hisoblarga ishonishni esa Iroha konfiguratsiyasi va boshqaruvi hal qiladi.

## VPN qachon kerak {#when-to-use-a-vpn}

VPN-dan quyidagi hollarda foydalaning:

- validatorlarni turli tashkilotlar yoki turli xosting muhitlarida ishlatganda
- Torii xizmatiga faqat ilova serverlari, operatorlar yoki ishonchli mijozlar yetib borishi kerak bo‘lganda
- metrikalar, jurnallar, SSH yoki boshqa ma’muriy so‘nggi nuqtalar operatorning maxfiy tarmog‘ida qolishi shart
- sinov yoki oraliq tarmoq ishlab chiqarish muhitidagi kirish nazoratiga o‘xshashi, lekin ochiq so‘nggi nuqtalarni tashqariga chiqarmasligi kerak

VPN hamma joylashtirishlar uchun ham shart emas. Ommaviy tarmoqlar Torii xizmatini ommaviy shlyuz, yuklama balanslagichi yoki teskari proksi orqali ataylab ochiq qoldirishi mumkin. Shunda ham imkon qadar validatorlarning tugunlararo trafigini va ma’muriy so‘nggi nuqtalarni cheklangan tarmoqda saqlang.

::: tip

Brauzerdagi VPN faqat shu brauzer trafigini himoya qiladi. `iroha3d`, CLI, SDK, SSH, metrikalar yoki zaxira nusxa trafigi ham shu yopiq tarmoq orqali yo‘naltirilmasa, u ularni himoya qilmaydi.

:::

## Joylashtirish shabloni {#deployment-pattern}

Validatorlarning yopiq tarmog‘i uchun har bir validatorga doimiy VPN manzili yoki ichki DNS nomini bering. Har bir tugunni yaratishda VPN manzilini ko‘rsating:

```bash
kagami node init --dir ./node \
  --public-address 10.20.0.11:1337 --api-address 10.20.0.11:8080
```

Shundan so‘ng `kagami network create` barcha VPN manzillarini umumiy `network.toml` fayliga yozadi:

```toml
trusted_peers = [
  "PUBLIC_KEY_1@10.20.0.11:1337",
  "PUBLIC_KEY_2@10.20.0.12:1337",
  "PUBLIC_KEY_3@10.20.0.13:1337",
  "PUBLIC_KEY_4@10.20.0.14:1337",
]
```

Har bir tugunning o‘z `config.toml` faylida tugunlararo aloqa tinglovchisini ham VPN manziliga bog‘lang. `kagami node init` uni barcha interfeyslarga, ya’ni `0.0.0.0` manziliga bog‘laydi:

```toml
[network]
address = "10.20.0.11:1337"
public_address = "10.20.0.11:1337"

[torii]
address = "10.20.0.11:8080"
```

`network.address` va `network.public_address` maydonlarida joriy tugunga berilgan manzildan foydalaning. `trusted_peers` ichidagi manzillarga har bir tugunning VPN marshrutlash jadvali orqali yetib borish mumkin bo‘lishi kerak.

Mijoz va CLI konfiguratsiyalari VPN yoki nazorat qilinadigan ichki shlyuz orqali yetib boriladigan Torii so‘nggi nuqtasini ko‘rsatishi kerak:

```toml
torii_url = "http://10.20.0.11:8080"
```

Torii xizmatiga VPN tashqarisidan ulanish kerak bo‘lsa, uni TLS, autentifikatsiya, so‘rovlar tezligini cheklash va jurnal yuritishni ta’minlaydigan teskari proksi yoki yuklama balanslagichi ortiga joylang. Tugunlararo portlar yoki ma’muriy so‘nggi nuqtalarni ommaviy internetga bevosita ochib qo‘ymang.

## Xavfsizlik devori qoidalari {#firewall-rules}

VPN bo‘lsa ham, xost va bulut xavfsizlik devori qoidalaridan foydalaning:

| Xizmat | Tavsiya etilgan kirish |
| --- | --- |
| Tugunlararo port | Faqat boshqa validatorlarning VPN manzillari |
| Torii | Ilova serverlari, operatorlar yoki ishonchli mijozlarning VPN diapazonlari |
| Metrikalar va holat tekshiruvlari | Operator tarmog‘idagi monitoring tizimlari |
| SSH va ma’muriy boshqaruv | Bastion xost, imtiyozli operatorlarning VPN diapazoni yoki favqulodda kirish tartibi |
| Zaxira nusxalar va ombor replikatsiyasi | Yopiq tarmoqdagi zaxiralash tizimlari |

Standart holatda taqiqlaydigan qoidalarni audit qilish keng ruxsat beruvchi qoidalarga qaraganda osonroq. Tarmoqqa yangi tugun qo‘shilganda avval VPN a’zoligini va xavfsizlik devorining ruxsat ro‘yxatini yangilang, keyin tugunni ishga tushiring.

## Ekspluatatsiya uchun nazorat ro‘yxati {#operational-checklist}

- Auditdan o‘tgan va faol qo‘llab-quvvatlanadigan VPN yechimini tanlang, masalan, WireGuard, IPsec yoki tashkilot tasdiqlagan boshqariladigan yopiq tarmoq.
- Har bir xost va operator uchun alohida VPN-ga kirish ma’lumotlaridan foydalaning. VPN kalitlarini validatorlar o‘rtasida umumiy qilmang.
- VPN-ga kirish ma’lumotlarini Iroha maxfiy kalitlari va genezisni imzolash kalitlaridan alohida saqlang.
- VPN kechikishi, paketlar yo‘qolishi, qayta ulanishlar va marshrut o‘zgarishlarini monitoring qiling. Konsensus tarmoqning uzoq davom etadigan beqarorligiga sezgir.
- Amaldagi MTU qiymatini sinab ko‘ring. Paketlarning bo‘laklanishi tugun yoki Torii xizmatining vaqti-vaqti bilan yuz beradigan nosozligiga o‘xshab ko‘rinishi mumkin.
- Tugunlararo, Torii, metrikalar, SSH va zaxiralash so‘nggi nuqtalariga qaysi VPN diapazonlari ulana olishini hujjatlashtiring.
- Xost, operator hisobi yoki tashkilot tarmoqdan chiqqanda VPN-ga kirish ma’lumotlarini almashtiring.
- Bitta VPN shlyuzi validatorlar o‘rtasidagi yagona marshrut bo‘lib qolishiga yo‘l qo‘ymang. Ishlab chiqarish tarmoqlari uchun zaxira shlyuzlar yoki tarmoqlararo (site-to-site) marshrutlarni rejalashtiring.
- Hodisalarga javob berish mashqlariga VPN nosozliklarini ham kiriting. Shunda operatorlar tarmoq bo‘linishini Iroha jarayoni nosozligidan qachon farqlash kerakligini biladi.

## Tegishli sahifalar {#related-pages}

- [Xavfsizlik tamoyillari](/uz/guide/security/security-principles.md)
- [Operatsion xavfsizlik](/uz/guide/security/operational-security.md)
- [Tarmoqni joylashtirish uchun kalitlar](/uz/guide/configure/keys-for-network-deployment.md)
- [Tugunlarni boshqarish](/uz/guide/configure/peer-management.md)
- [Tugun konfiguratsiyasi ma’lumotnomasi](/uz/reference/peer-config/index.md)
