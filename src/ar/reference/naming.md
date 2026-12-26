---
translation_locale: ar
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# اصطلاحات التسمية {#naming-conventions}

تستخدم الحسابات والنطاقات والأصول والكائنات الأخرى القواعد نفسها للأسماء. تسرد هذه الصفحة المحارف التي يمكن أن يحتوي عليها الاسم، وتبيّن كيف تجتمع الأسماء في أسماء مستعارة ومعرّفات.

## قواعد الاسم {#rules-for-a-name}

يجب أن يستوفي الاسم ما يلي:

- أن يحتوي على بايت واحد على الأقل وعلى 255 بايت على الأكثر بترميز UTF-8
- ألا يحتوي على مسافات بيضاء أو محارف تحكم أو محارف تغيّر اتجاه النص
- ألا يحتوي على أي من المحارف المحجوزة `@` و`#` و`$`
- أن يكون مكتوبًا أصلًا بصيغة Unicode المركّبة، NFC. يرفض Iroha المحرف `e` متبوعًا بعلامة نبر مدمجة، ويقبل المحرف الواحد `é`. وهو لا يحوّل النص نيابةً عنك.

الأسماء حساسة لحالة الأحرف.

تخضع تسميات النطاقات ومساحات البيانات لقواعد أشد، لأنها تتبع قواعد أسماء المضيفين على الإنترنت. تتكون كل تسمية من 1–63 محرفًا، وتستخدم الأحرف الصغيرة، ولا تحتوي إلا على أحرف ASCII وأرقامه وشرطات. حوّل الاسم الدولي إلى صيغة `xn--` أولًا.

## الفواصل {#separators}

تجمع الفواصل الأسماء في معرّف أطول:

| الفاصل | الاستخدام | الصيغة | مثال |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | نطاق في مساحة بيانات | `domain.dataspace` | `wonderland.universal` |
| `@` | الاسم المستعار للحساب | `name@dataspace` أو `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | الاسم المستعار لتعريف الأصل | `name#dataspace` أو `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | رصيد أصل واحد في حساب | `definition#account`، مع إضافة `#dataspace:<id>` لرصيد مساحة بيانات | راجع [الأصول](/ar/blockchain/assets.md) |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | وحدة من أصول العالم الحقيقي | `hash$domain.dataspace` | راجع [RWA](/ar/blockchain/rwas.md) |
| `::` | الاسم المستعار للعقد | `name::dataspace` أو `name::domain.dataspace` | `router::dex.universal` |

الاسم المستعار تسمية مقروءة تشير إلى كائن. يمكن أن تنتقل التسمية إلى كائن آخر، لكن المعرّف المعياري لا يمكن أن يتغير:

- معرّف الحساب هو [عنوان I105](./i105.md)، وليس اسمًا.
- معرّف تعريف الأصل سلسلة Base58.

خزّن المعرّف المعياري عندما يعتمد عليه دفع أو إذن، وأعد تحليل الاسم المستعار إلى معرّفه في كل مرة تتلقاه فيها من شخص.

## التجربة على Taira {#try-it-on-taira}

حوّل اسمًا مستعارًا علنيًا لأصل إلى معرّف تعريف الأصل المعياري الخاص به:

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

قارن ذلك بقائمة تعريفات الأصول:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

يعيد الأمر الأول خطأً إذا لم يكن على Taira أصل بذلك الاسم المستعار. اختر اسمًا مستعارًا من القائمة الثانية وحاول مجددًا.
