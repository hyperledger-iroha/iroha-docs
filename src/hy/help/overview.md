---
translation_locale: hy
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Խնդիրների լուծում {#troubleshooting}

Այս բաժինը նախատեսված է օգնելու, երբ Iroha-ի հետ աշխատելիս խնդիրներ եք ունենում։ Եթե ինչ-որ բան սխալ է ընթանում, նախ [ստուգեք բանալիները](#check-the-keys)։ Եթե դա չի օգնում, յուրաքանչյուր փուլի համար տե՛ս խնդիրների լուծման ցուցումները՝

- [Տեղադրման խնդիրներ](./installation-issues.md)
- [Կազմաձևման խնդիրներ](./configuration-issues.md)
- [Տեղակայման խնդիրներ](./deployment-issues.md)
- [Ինտեգրման խնդիրներ](./integration-issues.md)

Եթե ձեր հանդիպած խնդիրն այստեղ նկարագրված չէ, կապվեք մեզ հետ [Telegram](https://t.me/hyperledgeriroha)-ով։

## Բանալիների ստուգում {#check-the-keys}

Խնդիրների մեծ մասն առաջանում է չհամապատասխանող բանալիների պատճառով։ Ուստի խորհուրդ ենք տալիս հետևել այս կանոնին. **եթե ինչ-որ բան սխալ է ընթանում, նախ ստուգեք բանալիները**։

Համառոտ բացատրություն. հնարավոր չէ տարբերակել սխալի հաղորդագրությունները, որոնք առաջանում են, երբ հանգույցների բանալիները չեն համապատասխանում վստահելի հանգույցների զանգվածի բանալիներին, քանի որ դա կբացահայտեր հանգույցների հանրային բանալին։ Նախքան ավելի բարձր մակարդակի ձախողումներն ուսումնասիրելը յուրաքանչյուր հանգույցում համեմատեք հետևյալ արժեքները՝

- [`public_key`](/hy/reference/peer-config/params.md#param-public-key)-ը և հանգույցի `secrets/validator.key`-ում գտնվող բանալին
- [`trusted_peers`](/hy/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/hy/reference/peer-config/params.md#param-trusted-peers-pop)-ը, որը պետք է պարունակի յուրաքանչյուր վալիդատորի տիրապետման ապացույցը

`iroha3d --config <file> --check-config`-ը հաղորդում է, եթե գաղտնի բանալին չի համապատասխանում `public_key`-ին։

Կասկածի դեպքում [գեներացրեք բանալիների նոր զույգ](/hy/guide/security/generating-cryptographic-keys.md)։
