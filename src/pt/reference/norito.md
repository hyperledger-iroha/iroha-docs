---
translation_locale: pt
translation_source: /reference/norito.md
translation_source_hash: 38f263305df28e815e6c35a8f6d34e3b1017de3626f7c86ded2a01d33a0ae1e9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Norito {#norito}

Norito é a camada de serialização canônica do Iroha. É o formato de bytes usado quando nós, SDKs, ferramentas de CLI, Torii, Kura e artefatos gerados precisam concordar exatamente quanto à mesma carga útil.

Use Norito quando os dados fizerem parte do consenso, da assinatura, do cálculo de hashes, da persistência ou da interoperabilidade de um SDK com outro. Use JSON quando um endpoint oferecer explicitamente uma projeção legível por pessoas para operadores, painéis ou depuração rápida.

Esta página explica como um frame Norito é construído, como os decodificadores o verificam e quais funções auxiliares e opções os desenvolvedores do Iroha usam. Os desenvolvedores de aplicações normalmente podem deixar que um SDK produza e leia esses bytes.

## Onde o Norito aparece {#where-norito-appears}

| Superfície | Como o Norito é usado |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Transações e consultas | As cargas úteis assinadas de transações e consultas enviadas pelo Torii são codificadas como Norito. |
| Gênesis | `kagami genesis sign` produz um bloco `.nrt` assinado que os nós carregam na inicialização. |
| Respostas tipadas do Torii | Os endpoints com suporte a respostas binárias tipadas usam `Accept: application/x-norito`. |
| SDKs | Os clientes Rust, Python, JavaScript, Kotlin/Java, Swift, Android e .NET usam construtores ou bindings Norito em vez de bytes montados à mão. |
| Armazenamento do Kura | Os blocos, seus registros sidecar e os diários de recuperação são armazenados como dados Norito. |
| Manifestos | Os manifestos do SORA Nexus, de disponibilidade de dados, do SoraFS, de streaming e voltados a aplicações usam Norito quando o manifesto precisa ser assinado ou ter seu hash calculado. |
| Streaming | O Norito Streaming usa manifestos Norito, cabeçalhos de segmento, frames de controle e dados de teste de conformidade. |

Norito não é uma linguagem de contratos inteligentes. É o envelope e o codec determinísticos que transportam transações, chamadas de contrato, manifestos e cargas úteis tipadas de API.

## Modelo de carga útil {#payload-model}

Toda carga útil Norito transmitida ou gravada em disco é enquadrada por um cabeçalho seguido dos bytes codificados da carga útil. As cargas úteis sem cabeçalho são reservadas para o cálculo interno de hashes, benchmarks e APIs auxiliares que imediatamente colocam o resultado em um cabeçalho antes do transporte.

| Campo do cabeçalho | Tamanho | Finalidade |
| -------------- | -------: | ---------------------------------------------------------------------------- |
| Assinatura de formato | 4 bytes | ASCII `NRT0`, usado para rejeitar logo de início dados que não sejam Norito. |
| Versão principal | 1 byte | Versão principal do formato. As cargas úteis atuais usam `0`. |
| Versão secundária | 1 byte | Layout da carga útil: `0x00` para o layout padrão, `0x01` para o layout denso. |
| Hash do esquema | 16 bytes | Identidade do tipo, usada pelos decodificadores tipados para rejeitar cargas úteis inesperadas. |
| Compressão | 1 byte | `0 = None`, `1 = Zstd`. Valores desconhecidos são rejeitados. |
| Comprimento da carga útil | 8 bytes | Comprimento da carga útil não comprimida, como `u64` little-endian. |
| CRC64 | 8 bytes | Soma de verificação CRC64-XZ da carga útil não comprimida, little-endian. |
| Flags | 1 byte | Flags de layout do layout padrão; sempre `0x00` no layout denso. |

<ByteLayout name="norito">

1. Os quatro primeiros bytes formam `NRT0`. Qualquer outra coisa não é Norito.
2. A versão principal é `0`.
3. A versão secundária seleciona o layout da carga útil: `00` para o layout padrão.
4. O hash do esquema indica o tipo, de modo que um decodificador nunca lê o tipo errado.
5. O byte de compressão é `00` para nenhuma ou `01` para Zstd.
6. O comprimento da carga útil conta os bytes depois da descompressão.
7. A soma de verificação CRC64 detecta bytes danificados na carga útil.
8. As flags descrevem o layout dos prefixos de comprimento.

</ByteLayout>

O cabeçalho tem 40 bytes. Os decodificadores validam a assinatura de formato, a versão, a máscara de flags compatíveis, o comprimento da carga útil, a soma de verificação e o hash do esquema antes de reconstruir o valor tipado. Um frame não comprimido no layout padrão pode ter bytes zero entre o cabeçalho e a carga útil, para que esta comece no alinhamento exigido por seu tipo. Os decodificadores verificam o número exato desses bytes.

## Flags de layout {#layout-flags}

O Norito armazena as opções de layout no último byte do cabeçalho. As funções auxiliares padrão da v1 emitem `COMPACT_LEN` (`0x02`) para prefixos compactos de comprimento por valor. Os prefixos explícitos de comprimento com largura fixa continuam legíveis quando os chamadores codificam com `flags = 0x00`.

| Flag | Hex | Efeito |
| ------------- | -----: | -------------------------------------------------------------- |
| `COMPACT_LEN` | `0x02` | Usa varints canônicos sem sinal para os prefixos de comprimento de cada valor. |

Todos os outros bits são reservados. Os codificadores nunca emitem um bit reservado, e os decodificadores rejeitam um cabeçalho que contenha algum.

As flags são explícitas. Os decodificadores não deduzem o layout a partir da forma da carga útil nem de heurísticas. Combinações desconhecidas ou inválidas são rejeitadas para que todos os nós interpretem uma carga útil da mesma maneira.

### Layout denso {#dense-layout}

O layout denso é um segundo layout de carga útil, menor. Um frame o seleciona com a versão secundária `0x01` e as flags `0x00`. Ele difere do layout padrão nestes pontos:

- todo prefixo de comprimento e toda contagem de sequência, mapa e conjunto é um varint em sua forma mais curta
- arrays de bytes de tamanho fixo e sequências de bytes são armazenados como bytes brutos, sem um comprimento para cada byte
- a tag de um enum é um varint em vez de um inteiro de 4 bytes
- o frame não tem preenchimento de alinhamento

Os codificadores produzem o layout padrão, a menos que o chamador peça o denso, e um frame em um layout nunca é decodificado como o outro. A função auxiliar de armazenamento `to_storage_bytes` grava frames densos. Nenhuma definição do livro-razão seleciona o layout denso, portanto transações, consultas e blocos usam o padrão.

## Regras de codificação {#encoding-rules}

O Norito usa layouts determinísticos para as formas de dados comuns que aparecem no modelo de dados do Iroha:

As regras abaixo descrevem o layout padrão.

- As strings são `[len][utf8-bytes]`; `len` segue `COMPACT_LEN` quando está habilitado.
- Quando `COMPACT_LEN` está definido, o comprimento de cada valor usa um varint compacto.
- Quando `COMPACT_LEN` está ausente, o comprimento de cada valor é um `u64` little-endian de 8 bytes.
- Os cabeçalhos de comprimento de sequências são `u64` little-endian fixos de 8 bytes na v1.
- `Vec<u8>` é codificado como `[len_u64][raw-bytes]` em vez de um comprimento por byte.
- As demais sequências armazenam cada elemento como `[len][payload]`.
- As structs armazenam seus campos na ordem de declaração, cada um como `[len][payload]`. A forma binária não contém nomes de campos, contagem de campos nem tabela de deslocamentos.
- Um enum é uma tag `u32` little-endian de 4 bytes seguida dos campos da variante.
- Os mapas codificam o número de entradas com um `u64` fixo e usam uma ordem determinística de chaves. As entradas de `HashMap` são ordenadas por chave antes da codificação; `BTreeMap` usa sua ordem natural.
- `BigInt` usa bytes mínimos em complemento de dois little-endian, com um comprimento em bytes `u32`. O valor é um inteiro com sinal de 4.096 bits, portanto precisa de no máximo 512 bytes.
- `Numeric` é codificado como `(mantissa, scale)`, em que a mantissa armazena o valor inteiro e a escala armazena o número de dígitos fracionários.

Essas regras são importantes para assinaturas e hashes. Dois SDKs que montam a mesma transação lógica devem produzir os mesmos bytes canônicos.

## Hashes de esquema {#schema-hashes}

As cargas úteis Norito tipadas levam no cabeçalho um hash de esquema de 16 bytes. O hash é o início de um digest SHA-256 do nome de protocolo declarado do tipo, como `iroha.numeric.QuantityValueV1`. Os tipos Rust declaram esse nome com `#[derive(NoritoSchema)]` e `#[norito_schema(name = "...")]`, de modo que mover ou renomear um tipo Rust não altera seus frames.

Os decodificadores tipados rejeitam divergências de esquema. Isso protege os clientes contra a decodificação acidental de um frame Norito válido como o tipo errado e é o modo de falha habitual quando um pacote de dados de teste de um SDK se distancia do modelo de dados do nó.

## Compressão e aceleração {#compression-and-acceleration}

O Norito oferece compressão explícita e adaptativa sem alterar a carga útil lógica:

| Recurso | Finalidade |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `to_bytes` | Codifica um cabeçalho seguido de uma carga útil não comprimida. |
| `to_compressed_bytes` | Codifica com Zstd e registra a tag de compressão no cabeçalho. |
| `to_bytes_auto` | Aplica heurísticas determinísticas para decidir se a compressão vale a pena. |
| Aceleração de CRC64 | Usa CRC64-XZ portável em todos os casos, com CLMUL em x86_64 ou PMULL em aarch64 quando disponíveis. |
| `to_storage_bytes` | Codifica um registro de armazenamento no layout denso e mantém a menor entre a forma simples e a forma Zstd. |
| CRC64 e compressão em GPU | Funções auxiliares opcionais podem acelerar cargas úteis grandes e, se necessário, recorrem aos caminhos de CPU. O CRC64 tem suporte a Metal e CUDA; a compressão tem suporte a Metal. |

A aceleração por hardware nunca altera o conteúdo decodificado. Os aceleradores de CRC e JSON devem corresponder bit a bit à saída portável. Os bytes dos frames Zstd podem diferir entre codificadores de CPU e de GPU, mas a carga útil decodificada e os metadados do cabeçalho Norito permanecem determinísticos para a validação.

## Suporte a JSON {#json-support}

O Norito inclui uma pilha JSON nativa para endpoints e ferramentas que precisam de JSON sem sair do sistema de tipos do Norito.

| Recurso JSON | Caso de uso |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `norito::json::{to_json, from_json}` | Codificação e decodificação JSON tipadas e determinísticas. |
| Auxiliares de formatação e de escrita | Saída da CLI, dados de teste e integração de streaming com `std::io`. |
| Valores DOM | Manipulação programática por meio do modelo de valores JSON do Norito. |
| JSON tipado rápido | Decodificação e codificação baseadas em fita estrutural para tipos de resposta muito usados. |
| Leitor sem cópia | Análise de tokens que, sempre que possível, toma strings emprestadas da entrada. |
| Aceleradores de estágio 1 | Indexação estrutural opcional com AVX2, NEON, Metal ou CUDA, com alternativa escalar. |

O código do Iroha deve preferir as funções auxiliares de `norito::json` para cargas úteis tipadas de API. Adicionar `serde_json` puro a caminhos de produção traz o risco de divergir do esquema e do tratamento de campos que os SDKs e os extratores do Torii esperam.

## Suporte a macros derive {#derive-support}

Os tipos de dados em Rust geralmente usam macros derive em vez de código manual de codec. A camada de derive pode gerar codecs binários Norito, esquemas e funções auxiliares de JSON.

Os atributos de campo comuns são:

| Atributo | Efeito |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `#[norito(rename = "other")]` | Usa um nome estável no esquema e no JSON. A forma binária não armazena nomes de campos. |
| `#[norito(skip)]` | O codificador omite o campo. O decodificador fornece seu valor `Default`. |
| `#[norito(default)]` | Usa `Default` quando o campo está ausente do JSON. O campo continua obrigatório na forma binária. |
| `#[norito(skip_serializing_if = "...")]` | Omite o campo do JSON quando o predicado é satisfeito. |
| `#[norito(flatten)]` | Coloca os campos de uma struct aninhada diretamente no objeto que a contém. |
| `#[norito(with = "module")]` | Delega a codificação e a decodificação JSON do campo a um módulo auxiliar. |

Os contêineres também aceitam `rename_all`, `deny_unknown_fields`, `tag`, `content` e `validate`, que indica uma função que verifica um valor depois da decodificação binária. O conjunto é fechado: um atributo desconhecido é um erro de compilação.

Os derives também expõem estimativas de comprimento codificado e, quando possível, cálculos do comprimento exato. Os codificadores usam essas estimativas para reservar buffers e evitar cópias adicionais.

## Famílias de recursos do crate {#crate-feature-families}

Ao compilar o Iroha ou os bindings dos SDKs a partir do código-fonte, os recursos do Norito selecionam quais funções auxiliares e aceleradores ficam disponíveis:

| Família de recursos | O que habilita |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `node-codec` | O conjunto padrão: compressão, codificação colunar, leitores e escritores JSON e aceleração portável. |
| `base-codec` | O codec mínimo, com suporte a JSON. |
| `compression` | Suporte a Zstd para cargas úteis enquadradas com cabeçalho. |
| `columnar` | Blocos de colunas do Norito, codecs de linha adaptativos e visualizações emprestadas para caminhos com muita varredura; incluído no conjunto de recursos padrão `node-codec`. |
| `simd-accel` | Aceleração por CPU quando disponível, com alternativa determinística. |
| `json` | Analisador e escritor JSON nativos, DOM, derives tipados e caminhos rápidos. |
| `json-std-io` | Auxiliares de leitura e escrita sobre a pilha JSON. |
| `parallel-stage1-rayon` | Indexação estrutural de JSON em várias threads. |
| `metal-stage1`, `cuda-stage1` | Backends opcionais de índice estrutural de JSON em GPU. |
| `metal-crc64`, `cuda-crc64` | Auxiliares opcionais de CRC64 em GPU para cargas úteis grandes. |
| `gpu-compression` | Aceleração Zstd opcional com Metal para cargas úteis grandes. |
| `stage1-validate` | Validação de depuração que compara os índices estruturais de JSON acelerados com a saída escalar. |

A disponibilidade dos recursos pode variar entre os SDKs e os perfis de versão. O formato de transmissão continua regido pelo cabeçalho e pelo esquema, não por flags de compilação locais. As macros derive, os comprimentos compactos e as verificações de panic em torno de decodificadores falíveis estão sempre disponíveis e não precisam de nenhum recurso.

## Torii e Norito RPC {#torii-and-norito-rpc}

O Torii expõe JSON em muitas rotas de operador, mas as rotas binárias tipadas usam Norito. O tipo de mídia dos corpos HTTP atuais em Norito tipado é `application/x-norito`.

Use estes cabeçalhos quando um endpoint aceitar ou retornar Norito tipado:

```http
Content-Type: application/x-norito
Accept: application/x-norito
```

Quando um endpoint oferece as duas representações, os clientes podem enviar uma lista de preferências explícita:

```http
Accept: application/x-norito, application/json
```

As falhas de decodificação são apresentadas como erros tipados do Torii e contabilizadas pela telemetria. Os motivos comuns incluem assinatura de formato inválida, versão incompatível, flag de recurso incompatível, divergência na soma de verificação, UTF-8 malformado, tag de enum inválida e divergência de esquema.

As configurações `torii.transport.norito_rpc` controlam quem pode enviar corpos de requisição Norito. `stage = "ga"`, o padrão, admite todos os clientes; `"canary"` admite apenas os tokens em `allowed_clients`; `"disabled"` recusa corpos Norito. Defina `require_mtls` quando um proxy de entrada precisar apresentar um certificado de cliente. Convém que os painéis de operação acompanhem a latência das requisições, as falhas, as conexões ativas, os bytes de resposta e `torii_norito_decode_failures_total` separadamente do tráfego JSON.

## Norito Streaming {#norito-streaming}

O Norito Streaming estende a mesma abordagem determinística às interfaces de mídia e de transporte em tempo real. Suas partes principais são:

| Recurso de streaming | Finalidade |
| --- | --- |
| Manifestos | Declaram compromissos de segmentos, rotas de privacidade, capacidades, perfil de codec, conjunto de criptografia e metadados da chave de conteúdo. |
| Cabeçalhos de segmento | Vinculam o número do segmento, a duração, o número de chunks, a temporização, o modo de entropia, o resumo de áudio e as raízes de Merkle. |
| Compromissos de chunks | Permitem que espectadores e nós de retransmissão verifiquem os chunks da carga útil em relação ao manifesto antes de servi-los ou decodificá-los. |
| Frames de controle | Transportam anúncios de manifestos, feedback, atualizações de chaves e negociação de capacidades. |
| Atualizações de chaves HPKE | Fazem a rotação dos segredos de transporte com o conjunto negociado e contadores monotonicamente crescentes. |
| Negociação de capacidades | Faz a interseção dos bits de recursos compatíveis, dos limites de datagramas, da cadência de feedback e dos requisitos de privacidade. |
| FEC e feedback | Usam relatórios determinísticos do receptor e decisões de paridade para caminhos em tempo real com perdas. |
| Vetores de conformidade | Os dados de teste entre linguagens provam que os SDKs decodificam os mesmos manifestos, segmentos e streams de entropia. |

Os codecs e perfis de entropia específicos de streaming são separados do formato central de transações e consultas do Norito, mas os manifestos e os dados de controle ainda usam Norito, para que as evidências de roteamento, cobrança e auditoria possam ser reproduzidas.

## Orientações operacionais {#operational-guidance}

- Prefira os construtores dos SDKs e os bindings gerados a bytes Norito montados à mão.
- Trate uma divergência de esquema como um problema de versão ou de dados de teste, não como uma falha transitória de rede.
- Arquive os artefatos `.nrt`, `.norito` e de manifesto no pacote da versão ou do incidente que os produziu.
- Use Norito como fonte da verdade para dados assinados, com hash calculado ou persistidos. Use projeções JSON para painéis e inspeção manual.
- Ao adicionar um novo endpoint tipado do Torii, documente se ele aceita JSON, Norito ou ambos e exponha os tipos de conteúdo aceitos em `/openapi.json`.
- Antes de habilitar um acelerador, execute testes de paridade em relação à saída escalar. Se um acelerador falhar, use a alternativa escalar determinística. A semântica da carga útil deve permanecer inalterada.

## Páginas relacionadas {#related-pages}

- [Endpoints do Torii](/pt/reference/torii-endpoints.md)
- [Referência do gênesis](/pt/reference/genesis.md)
- [Esquema do modelo de dados](/pt/reference/data-model-schema.md)
- [JavaScript / TypeScript SDK](/pt/guide/tutorials/javascript.md)
- [Python SDK](/pt/guide/tutorials/python.md)
- [SDK para Swift e iOS](/pt/guide/tutorials/swift.md)

## Referências do repositório upstream {#upstream-references}

- [Especificação do formato Norito](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/norito.md)
- [Norito crate README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/norito/README.md)
