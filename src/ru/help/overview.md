---
translation_locale: ru
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Устранение неполадок {#troubleshooting}

Этот раздел поможет, если у вас возникли проблемы при работе с Iroha. Если что-то пошло не так, сначала [проверьте ключи](#check-the-keys). Если это не помогло, обратитесь к инструкциям по устранению неполадок для каждого этапа:

- [Неполадки при установке](./installation-issues.md)
- [Неполадки с конфигурацией](./configuration-issues.md)
- [Неполадки при развёртывании](./deployment-issues.md)
- [Неполадки при интеграции](./integration-issues.md)

Если ваша проблема здесь не описана, свяжитесь с нами через [Telegram](https://t.me/hyperledgeriroha).

## Проверьте ключи {#check-the-keys}

Большинство проблем возникает из-за несовпадающих ключей. Поэтому мы рекомендуем следовать правилу: **если что-то пошло не так, сначала проверьте ключи**.

Краткое объяснение: сообщения об ошибках, которые возникают, когда ключи узлов не совпадают с ключами в массиве доверенных узлов, различить невозможно, потому что это раскрыло бы открытый ключ узлов. Прежде чем исследовать сбои более высокого уровня, сравните на каждом узле следующие значения:

- [`public_key`](/ru/reference/peer-config/params.md#param-public-key) и ключ в файле `secrets/validator.key` этого узла
- [`trusted_peers`](/ru/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ru/reference/peer-config/params.md#param-trusted-peers-pop), где должно быть доказательство владения ключом для каждого валидатора

`iroha3d --config <file> --check-config` сообщает, если закрытый ключ не соответствует `public_key`.

Если сомневаетесь, [сгенерируйте новую пару ключей](/ru/guide/security/generating-cryptographic-keys.md).
