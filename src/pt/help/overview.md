---
translation_locale: pt
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Solução de problemas {#troubleshooting}

Esta seção destina-se a ajudar se você encontrar problemas ao trabalhar com o Iroha. Se algo der errado, [verifique as chaves](#check-the-keys) primeiro. Se isso não ajudar, consulte as instruções de solução de problemas de cada etapa:

- [Problemas de instalação](./installation-issues.md)
- [Problemas de configuração](./configuration-issues.md)
- [Problemas de implantação](./deployment-issues.md)
- [Problemas de integração](./integration-issues.md)

Se o problema que você está enfrentando não estiver descrito aqui, entre em contato conosco pelo [Telegram](https://t.me/hyperledgeriroha).

## Verificar as chaves {#check-the-keys}

A maioria dos problemas decorre de chaves que não correspondem entre si. Por isso, recomendamos seguir esta regra: **se algo der errado, verifique primeiro as chaves**.

Uma explicação rápida: não é possível diferenciar as mensagens de erro que surgem quando as chaves dos nós não correspondem às chaves da lista de nós confiáveis, porque isso exporia a chave pública dos nós. Antes de investigar falhas de nível mais alto, compare estes valores em todos os nós:

- [`public_key`](/pt/reference/peer-config/params.md#param-public-key) e a chave no arquivo `secrets/validator.key` do nó
- [`trusted_peers`](/pt/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/pt/reference/peer-config/params.md#param-trusted-peers-pop), que deve conter uma prova de posse para cada validador

`iroha3d --config <file> --check-config` informa uma chave privada que não corresponde a `public_key`.

Em caso de dúvida, [gere um novo par de chaves](/pt/guide/security/generating-cryptographic-keys.md).
