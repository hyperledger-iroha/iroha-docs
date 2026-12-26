---
translation_locale: hy
translation_source: /reference/peer-config/index.md
translation_source_hash: d82e506560e46db46767c35e94fd37786856596f36d1dd2de6e1dce0b057a6d7
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Iroha կազմավորումը {#configuring-iroha}

Տեղական հանգույցային կոֆիգուրացիան սահմանվում է TOML ֆայլերում: Սա տարբերվում է շղթայի վրա փոփոխված կոնֆիգորացիայից, որը փոխվում է [`SetParameter`](/hy/blockchain/instructions.md#setparameter) հրահանգների միջոցով: Արտադրման վարքագիծը պետք է ներկայացվի կազմավորման ֆայլում կամ շղթայի մեջ պարամետրով. Շրջակա միջավայրի փոփոխվողները չեն առանձնահատկությունների դարպասներ.

Օգտագործեք [`--config`](../iroha3d-cli#arg-config) CLI փաստարկը ՝ կոնֆիգուրացիոն ֆայլի ուղին նշելու համար:

Աշխատող հանգույցի՝ հաճախորդներին հասանելի կարգավորումները կարդալու համար ստորագրեք [`GET /v1/configuration`](/hy/reference/torii-endpoints.md#configuration-reads-and-updates) հարցումը օպերատորի թույլատրված բանալիով։ TOML ֆայլը խմբագրելուց հետո վերագործարկեք հանգույցը։

## Թեմա {#template}

Յուրաքանչյուր պարամետրի մանրամասն նկարագրության համար խնդրում ենք ծանոթանալ [Parameters](./params.md) հղմանը:

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Կոմպոզիտորային ֆայլերի կազմում {#composing-configuration-files}

TOML կոնֆիգուրացիոն ֆայլերը ունեն լրացուցիչ `extends` դաշտ, որը ցույց է տալիս այլ TOML ֆայլեր: Դա կարող է լինել մեկ ուղին կամ բազմաթիվ ուղիներ.

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha-ը կրկնօրինակի կերպով կարդում է `extends` կետում նշված բոլոր ֆայլերը եւ դրանք կազմում շերտերով, որտեղ վերջինները վերագրում են նախորդները պարամետրային մակարդակով: Օրինակ, եթե կարդում են `config.toml`-ը՝

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

Արդյունքում կազմավորումը կլինի `chain`՝ `a.toml`, `max_content_len` ՝ `b.toml` եւ `torii.address` ՝ `config.toml` (overscreened `b.toml`) ։

## Խնդիրների լուծում {#troubleshooting}

Անցնել [`--trace-config`](../iroha3d-cli#arg-trace-config)CLI դրոշը ՝ տեսնելու համար, թե ինչպես է ընթերցվում եւ վերլուծվում կոնֆիգուրացիան:
