---
translation_locale: uz
translation_source: /blockchain/fastpq.md
translation_source_hash: ae59df8ce2d7991d136985a0a2b653d72ddbf87c1e60bb8cd6a91ef09f7bee33
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# FASTPQ {#fastpq}

FASTPQ aktiv balanslari ochiq bayonotda aytilganidek aniq o‘zgarganining ixcham isbotini yaratadi. Bayonotga ega bo‘lgan kishi tranzaksiyalarni qayta bajarmasdan isbotni tekshirishi mumkin. Isbot faqat xesh funksiyalari va maydon arifmetikasidan foydalanadi, shuning uchun unga ishonchli dastlabki sozlash kerak emas.

FASTPQ konsensusning o‘rnini bosmaydi, balki uni to‘ldiradi. Tranzaksiyalar ISI yoki IVM orqali bajariladi va Sumeragi orqali yakuniylikka erishadi. Mahalliy tekshirilgan artefakt manbaning vakolatini ham, yakuniylikni ham, sarflash ruxsatini ham tasdiqlamaydi.

::: warning Ishlab chiqarish muhiti uchun tasdiqlanmagan

Isbotlovchi va tekshiruvchi implementatsiya qilingan, lekin ular mustaqil kriptografik tekshiruvdan o‘tmagan. Haqiqiy qiymatni himoya qilish uchun FASTPQ isbotiga tayanmang.

:::

Artefaktlarning ikki turi bor:

| Artefakt | Nimani isbotlaydi | Kim yaratadi |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| Oddiy | Bitta reyestr yozuvidagi o‘tkazmalar, zarb qilish, yo‘q qilish va aktivlarni muomaladan chiqarish amallarini tartibi bilan | Tugun, blok yakuniy bo‘lgandan keyin fon rejimida |
| AXT | Bitta atomik o‘zaro bog‘liq tranzaksiyaning (AXT) aniq kontekstiga bog‘langan o‘tkazmalarini | Ilova |

## Dasturchilar uchun API {#developer-api}

Kanonik oddiy yoki AXT miqdor artefaktlari uchun `fastpq_prover::offline_compact` dan foydalaning. Tugunning oddiy yo‘lagi ham aynan shu niqoblangan isbot tuzuvchi va cheklovli tekshiruvchidan foydalanadi. Chaqiruvchilar tasdiqlanadigan da’vo va resurs cheklovlarini tanlaydi; qat’iy belgilangan isbot sxemasi, transkript, niqoblar va isbot geometriyasini implementatsiya tanlaydi.

Bu misol AXT artefaktini isbotlaydi va tekshiradi:

```rust
use fastpq_prover::offline_compact::{
    ExpectedAxtContext, ExpectedStatement, ProvingLimits, VerificationLimits,
    prove_quantity_axt_artifact, verify_quantity_axt_artifact,
};
use iroha_allocation::{AllocationBudget, AllocationReservation};
use iroha_data_model::fastpq::FastpqPublicTransferStatementV1;

fn prove_and_check(
    authenticated_statement: &FastpqPublicTransferStatementV1,
    context: ExpectedAxtContext<'_>,
    budget: &AllocationBudget,
    reservation: &mut AllocationReservation,
) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
    let expected = ExpectedStatement::from_statement(authenticated_statement)?;
    let limits = VerificationLimits::default();
    let bytes = prove_quantity_axt_artifact(
        authenticated_statement, expected, context,
        ProvingLimits::default(), limits, budget, reservation,
    )?;
    verify_quantity_axt_artifact(&bytes, expected, context, limits)?;
    Ok(bytes)
}
```

Yaratuvchi natijani qaytarishdan oldin o‘zini o‘zi tekshiradi. Alohida tekshiruvchi `ExpectedStatement::from_statement` ni tekshirilayotgan artefaktdan emas, balki faqat o‘zining autentifikatsiyalangan bayonotidan hosil qiladi. AXT konteksti ham chaqiruvchining o‘z autentifikatsiyalangan ma’lumotlaridan olinadi. `budget` va `reservation` isbotlovchi balanslar daraxti uchun ishlatishi mumkin bo‘lgan xotirani cheklaydi.

Oddiy artefakt uchun `prove_quantity_ordinary_artifact` va `verify_quantity_ordinary_artifact` dan foydalaning. Ular `ExpectedStatement` o‘rniga `ExpectedExecutionEffects` ni qabul qiladi: chaqiruvchi yakuniylik orqali autentifikatsiya qilgan reyestr yozuvining manba qaydi va uning ta’sirlarining kutilgan dayjestlari.

## Bayonot va vakolat {#statement-and-authority}

Tekshirish to‘liq tartiblangan bayonot, ochiq kirish ma’lumotlari va artefakt identifikatorini o‘zaro bog‘laydi. Bayonotga ma’lumotlar makoni, slot, ta’sirlangan balanslar ildizlari, ruxsat konteksti, tranzaksiya kommitmenti va tartib kommitmenti kiradi. Ildizlar to‘liq global holatni emas, ta’sirlangan balanslar daraxtini qamraydi.

Oddiy artefaktlar o‘tkazmalar, zarb qilish, yo‘q qilish va taklif hajmi nol bo‘lgan aktivni muomaladan chiqarishni qamraydi. AXT artefaktlari faqat o‘tkazmalarni qamraydi. Ularning hech biri ruxsatlar o‘zgarishini yoki metama’lumotlar yangilanishini isbotlamaydi. Mazmuni yashirin metama’lumotlarni olib yuruvchi tranzaksiya o‘tkazma isboti emas. AXT izchilligining o‘zi masofaviy sarfga ruxsat bermaydi; uni ishlatadigan ilova manbaning autentifikatsiyalangan yakuniyligini, aniq niyatni, takrorlashdan himoyani va sarflarning doimiy qayd etilishini ta’minlashi shart.

## Maxfiylik va tekshirish {#privacy-and-verification}

Isbot tuzuvchi maxfiy iz ustunlarini, bo‘linma bo‘laklarini va kompozitsiyani yangi kriptografik entropiya bilan niqoblaydi. Tekshiruvchi maxfiy kirish ma’lumotlarini qayta tiklamasdan autentifikatsiyalangan ochilishlarni, to‘liq bog‘langan munosabatni va FRI-ni tekshiradi. Bu konstruksiyaga hali ham ishonchlilik (soundness), yashirish va kvant tasodifiy orakuli bo‘yicha mustaqil ekspertiza kerak. Ochiq da’vo qiymatlari ochiq qoladi.

Har bir qat’iy quyi isbot Goldilocks arifmetikasi, to‘rtinchi darajali kengaytma chaqiriqlari, olti yo‘lakli kommitmentlar, `65,536` ta iz qatori, `8,388,608` ta baholash qatori va `77` ta takrorlanmas so‘rovdan foydalanadi. Kommitment qilingan izda `301` ta maxfiy ustun bor; `41` ta ochiq ustun qayta tiklanadi. Ilovalar bu parametrlarni tanlamaydi.

## Resurslar va apparat ta’minoti {#resources-and-hardware}

Isbotlash — ko‘p resurs talab qiladigan sinxron ish. Uni ishchi jarayonda bajaring va `ProvingError::Busy` ni hajmi cheklangan navbat yoki qayta urinish siyosati bilan qayta ishlang. Implementatsiya har bir jarayonda bitta isbot tuzuvchiga ruxsat beradi va to‘plam segmentlarini ketma-ket tuzadi.

Standart cheklovlar har bir quyi isbot uchun `524,288` bayt, har bir segment uchun hisobga olinadigan `2 GiB` ish foydali yuki va `2^42` strukturaviy ish birligini o‘z ichiga oladi. To‘liq artefaktlar, dekodlash va manbani tayyorlash uchun qo‘shimcha cheklovlar bor. Maxfiy kirish ma’lumotlarisiz rejalashtirish uchun `quantity_artifact_resources` dan foydalaning; haqiqiy isbot tuzuvchi o‘zining aniq rejasini mustaqil tekshiradi. Foydali yuk hisobi jarayon xotirasining o‘lchovi emas.

`ProvingLimits.digest_execution` standart holatda CPU-ni tanlaydi. Qurilma aniq tanlansa, maxfiy ishdan oldin uning mavjudligi tekshiriladi; qurilma bo‘lmasa, amal indamay zaxira variantga o‘tmasdan xato bilan tugaydi. Metal yo‘li ko‘p sonli barglar va quyi Merkle ota tugunlarini tezlashtiradi; u butun isbotni GPU-ga ko‘chirmaydi. Qurilma yadrolari CPU natijasini aynan saqlashi shart. Apparatning mavjudligi o‘z-o‘zidan yaroqlilik tasdig‘i emas.

## Ishlab chiqarish muhiti uchun tasdiqlash {#qualification}

Manba repozitoriysida CPU va Metal yordamida baytma-bayt qayta hosil qilingan hamda alohida tekshiruvchidan o‘tgan to‘liq quyi isbot qayd etilgan. Ilovalar uchun eng katta o‘lchamlar, bir nechta quyi isbotdagi resurs sarfi, tarmoqqa yakuniy integratsiya va mustaqil kriptografik tekshiruv tasdiqlash bo‘yicha alohida ishlar bo‘lib qoladi.

Implementatsiyaning [API va protokol spetsifikatsiyasiga](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_deep_protocol_contract.md) hamda [manba kodiga bog‘langan tekshiruv yozuviga](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_production_readiness.md) qarang. Mahalliy testlarning muvaffaqiyatli o‘tishi relizga tayyorlikni isbotlamaydi.
