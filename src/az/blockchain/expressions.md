---
translation_locale: az
translation_source: /blockchain/expressions.md
translation_source_hash: 4d8b08b24d706210d724dfdf68b033f0cf1943a749eb7e1d8c760b7503c6a442
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# İfadələr, şərtlər, məntiq {#expressions-conditionals-logic}

[Iroha xüsusi təlimatlarında](./instructions.md) ifadələr deyil, dəqiq dəyərlər olur. `Transfer` bir mənbəni, bir təyinatı və bir məbləği göstərir və ya uğurla başa çatır, ya da uğursuz olur. Hesablama, şərt və ya reyestrin vəziyyətindən asılı qərar lazım olduqda bu səhifədəki alətlərdən birini seçin.

| Nə etmək istəyirsiniz | Nədən istifadə etməli |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Bir neçə addımı elə icra etmək ki, ya hamısı tətbiq edilsin, ya da heç biri | Bir neçə təlimatlı bir tranzaksiya və ya `Batch` |
| Zəncirdə dəyər hesablamaq və ya budaqlanma seçmək | Kotodama dilində yazılmış [smart müqavilə](./smart-contracts.md) |
| Nəsə baş verdikdə reaksiya vermək | [Hadisə filtri](./filters.md) olan [trigger](./triggers.md) |
| Şərt yerinə yetirilənə qədər aktivi saxlamaq | [Daxili aktiv eskrousu](./escrow.md) |
| Əməliyyata yalnız müəyyən hesablar üçün icazə vermək | [İcazələr və rollar](./permissions.md) |
| Reyestrdən kənar məlumatla qərar vermək | Tətbiqinizdə hesablayın, sonra dəqiq dəyərlərlə təlimatları göndərin |

## Müqaviləsiz şərtlər {#conditions-without-a-contract}

Təlimat öz ilkin şərtlərini yoxlayır. Mövcud olmayan aktiv tərifi üçün `Mint` uğursuz olur, balansdan çox məbləğ üçün `Transfer` də eyni nəticəni verir. Uğursuz təlimat bütün tranzaksiyanın rədd edilməsinə səbəb olur, ona görə də bir-birindən asılı təlimatları eyni tranzaksiyaya yerləşdirin.

Vəziyyəti [sorğu](./queries.md) ilə oxuyub onun dəyişməz qalacağını güman etməyin. Sizin tranzaksiyanız icra edilməzdən əvvəl başqa tranzaksiya onu dəyişə bilər. Şərti icra zamanı təlimatın və ya müqavilənin yoxlamasına imkan verin.

## Müqavilədə şərtlər {#conditions-in-a-contract}

Kotodama-da hesab, müqayisə və məntiq operatorları, `if` və dövrlər var. Bu müqavilə hər qəhvə üçün 10 xal qaytarır və mənfi ədədi saymaqdan imtina edir:

```kotodama
seiyaku CoffeeClub {
    fn points(int coffees) -> int {
        if coffees < 0 {
            return 0;
        }
        return coffees * 10;
    }

    view fn quote(int coffees) authorize(anyone) -> int {
        return points(coffees: coffees);
    }
}
```

`quote` yalnız oxunan giriş nöqtəsidir: onu hər kəs çağıra bilər və o, heç nəyi dəyişmir. Bütün validatorlar eyni baytkodu eyni girişlərlə icra edir, ona görə də hamısı eyni nəticəni alır. Müqavilənin kompilyasiyası, yerləşdirilməsi və çağırılması üçün [Smart müqavilələr](./smart-contracts.md) səhifəsinə baxın.
