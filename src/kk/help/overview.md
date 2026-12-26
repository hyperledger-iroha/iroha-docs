---
translation_locale: kk
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Ақауларды жою {#troubleshooting}

Бұл бөлім Iroha жүйесімен жұмыс кезінде мәселе туындағанда көмектесуге арналған. Бірдеңе дұрыс болмаса, алдымен [кілттерді тексеріңіз](#check-the-keys). Ол көмектеспесе, әр кезеңге арналған ақауларды жою нұсқауларын қараңыз:

- [Орнату ақаулары](./installation-issues.md)
- [Конфигурация ақаулары](./configuration-issues.md)
- [Орналастыру мәселелері](./deployment-issues.md)
- [Интеграция ақаулары](./integration-issues.md)

Кездескен мәселе мұнда сипатталмаған болса, бізге [Telegram](https://t.me/hyperledgeriroha) арқылы хабарласыңыз.

## Кілттерді тексеру {#check-the-keys}

Мәселелердің көбі сәйкес келмейтін кілттерден туындайды. Сондықтан мына ережені ұстануды ұсынамыз: **Бірдеңе дұрыс болмаса, алдымен кілттерді тексеріңіз**.

Қысқаша түсіндірме: түйін кілттері сенімді түйіндер массивіндегі кілттерге сәйкес келмегенде шығатын қате хабарларын ажырату мүмкін емес, себебі бұл түйіндердің ашық кілтін жария етер еді. Жоғары деңгейдегі ақауларды зерттемес бұрын, әр түйінде мына мәндерді салыстырыңыз:

- [`public_key`](/kk/reference/peer-config/params.md#param-public-key) және түйіннің `secrets/validator.key` файлындағы кілт
- [`trusted_peers`](/kk/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/kk/reference/peer-config/params.md#param-trusted-peers-pop), онда әр валидатордың кілтке иелік дәлелдемесі болуы тиіс

`iroha3d --config <file> --check-config` пәрмені `public_key` мәніне сәйкес келмейтін жеке кілт туралы хабарлайды.

Күмәніңіз болса, [кілттердің жаңа жұбын жасаңыз](/kk/guide/security/generating-cryptographic-keys.md).
