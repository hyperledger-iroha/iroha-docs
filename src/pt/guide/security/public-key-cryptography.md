---
translation_locale: pt
translation_source: /guide/security/public-key-cryptography.md
translation_source_hash: c1cb678143fd2ccb8acb38549dfa34d3f09156bc99a11ee41dffef10849f585b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Criptografia de chave pública {#public-key-cryptography}

A criptografia de chave pública usa uma chave pública e uma chave privada relacionadas. A chave pública pode ser compartilhada. A chave privada deve permanecer sob o controle da autoridade. A segurança depende do uso de um algoritmo compatível, da geração de chaves com aleatoriedade segura e da proteção da chave privada.

## Assinaturas digitais {#digital-signatures}

Um signatário cria uma assinatura digital com uma chave privada. Um verificador confere a assinatura com a chave pública correspondente.

Uma assinatura válida mostra que os bytes assinados não foram alterados e que o titular da chave privada os aprovou. Por si só, ela não identifica uma pessoa. A identidade depende de como a chave pública ou o controlador da conta foi registrado e governado.

As assinaturas fornecem evidência de integridade e de autorização. Elas não criptografam o conteúdo assinado.

O Iroha oferece suporte a vários algoritmos de assinatura, incluindo Ed25519, secp256k1 e ML-DSA-65. O ML-DSA-65 foi projetado para resistir a ataques de computadores quânticos. Cada rede decide quais algoritmos suas contas podem usar. Consulte [Algoritmos](./generating-cryptographic-keys.md#algorithms).

## Cifragem com chave pública {#public-key-encryption}

Alguns esquemas de chave pública criptografam dados para a chave pública de um destinatário. O destinatário descriptografa esses dados com a chave privada correspondente. Criptografia e assinatura são operações separadas e podem usar chaves ou algoritmos diferentes.

A assinatura de transações do Iroha não torna confidenciais os dados públicos do livro-razão. Use o mecanismo de confidencialidade aprovado da implantação quando o conteúdo da carga útil precisar permanecer privado.

## Chaves no lado do cliente {#keys-on-the-client-side}

Toda transação deve satisfazer a política configurada do controlador da conta. Uma conta simples pode usar uma única chave de assinatura. Uma conta governada pode usar uma política de controlador mais complexa.

O software cliente deve proteger as chaves privadas e os demais materiais do controlador. A configuração de cliente em texto simples é adequada somente para desenvolvimento local e testes controlados. As integrações de produção devem usar um gerenciador de segredos, armazenamento de chaves protegido por hardware, um serviço de assinatura isolado ou outro ambiente de assinatura auditado.

Use chaves separadas para ambientes e finalidades distintos. Reutilizar uma chave vincula esses usos e aumenta o impacto de uma exposição.

Consulte [Gerar chaves criptográficas](./generating-cryptographic-keys.md), [Armazenar chaves criptográficas](./storing-cryptographic-keys.md) e [Segurança operacional](./operational-security.md).
