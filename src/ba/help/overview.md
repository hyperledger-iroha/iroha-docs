---
translation_locale: ba
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# Проблемаларҙы хәл итеү {#troubleshooting}

Был бүлек Iroha менән эшләгәндә килеп сыҡҡан проблемаларҙы хәл итергә ярҙам итә. Берәй нәмә дөрөҫ эшләмәһә, тәүҙә [асҡыстарҙы тикшерегеҙ](#check-the-keys). Был ярҙам итмәһә, һәр этап өсөн проблемаларҙы хәл итеү буйынса күрһәтмәләрҙе ҡарағыҙ:

- [Урынлаштырыу проблемаларын хәл итеү](./installation-issues.md)
- [Конфигурация проблемаларын хәл итеү](./configuration-issues.md)
- [Йәйелдереү проблемаларын хәл итеү](./deployment-issues.md)
- [Интеграция проблемаларын хәл итеү](./integration-issues.md)

Һеҙ осратҡан проблема бында тасуирланмаһа, [Telegram](https://t.me/hyperledgeriroha) аша беҙгә мөрәжәғәт итегеҙ.

## Асҡыстарҙы тикшереү {#check-the-keys}

Проблемаларҙың күбеһе асҡыстарҙың бер-береһенә тап килмәүенән килеп сыға. Шуға күрә ошо ҡағиҙәне үтәргә кәңәш итәбеҙ: **берәй нәмә дөрөҫ эшләмәһә, тәүҙә асҡыстарҙы тикшерегеҙ**.

Сәбәбе ябай. Төйөндәрҙең асҡыстары ышаныслы төйөндәр массивындағы асҡыстарға тап килмәгәндә һәр осраҡ өсөн айырым хата хәбәре биреп булмай, сөнки был төйөндөң асыҡ асҡысын фаш итер ине. Юғарыраҡ кимәлдәге етешһеҙлектәрҙең сәбәптәрен эҙләр алдынан һәр төйөндә түбәндәге ҡиммәттәрҙе сағыштырығыҙ:

- [`public_key`](/ba/reference/peer-config/params.md#param-public-key) һәм төйөндөң `secrets/validator.key` файлындағы асҡыс
- [`trusted_peers`](/ba/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ba/reference/peer-config/params.md#param-trusted-peers-pop), унда һәр валидатор өсөн асҡысҡа эйә булыуын иҫбатлау булырға тейеш

`iroha3d --config <file> --check-config` командаһы йәшерен асҡыс `public_key` ҡиммәтенә тап килмәһә, был турала хәбәр итә.

Шикләнһәгеҙ, [яңы асҡыстар пары булдырығыҙ](/ba/guide/security/generating-cryptographic-keys.md).
