---
translation_locale: hy
translation_source: /reference/peer-config/index.md
translation_source_hash: e38a9deb1287321a1043c2c114899fcb79fb95bd7a354f3b61f58786256f00b0
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Iroha-ի կազմաձևում {#configuring-iroha}

Հանգույցի տեղային կազմաձևումը սահմանվում է TOML ֆայլերում։ Այն տարբերվում է շղթայում պահվող կազմաձևումից, որը փոխվում է [`SetParameter`](/hy/blockchain/instructions.md#setparameter) հրահանգներով։ Արտադրական վարքագիծը պետք է ներկայացված լինի կազմաձևման ֆայլում կամ շղթայում պահվող պարամետրում. միջավայրի փոփոխականները հնարավորություններ միացնելու և անջատելու միջոց չեն։

Այս էջը ցույց է տալիս, թե ինչպես գրել հանգույցի ֆայլ, այն բաժանել մի քանի ֆայլի և ստուգել արդյունքը։ Ներածության համար տե՛ս [Հանգույցի կազմաձևում](/hy/guide/configure/overview.md)։

Կազմաձևման ֆայլի ուղին նշելու համար օգտագործեք CLI-ի [`--config`](../iroha3d-cli#arg-config) արգումենտը։

Աշխատող հանգույցի՝ հաճախորդներին հասանելի կարգավորումները կարդալու համար ստորագրեք [`GET /v1/configuration`](/hy/reference/torii-endpoints.md#operator-request-protocol) հարցումը օպերատորի թույլատրված բանալիով։ TOML ֆայլը խմբագրելուց հետո վերագործարկեք հանգույցը։

`kagami node init`-ը գրում է հանգույցի աշխատող ֆայլ։ Ամենափոքր օգտակար ֆայլն ընդլայնում է բոլոր հանգույցների համար ընդհանուր ֆայլը և ավելացնում մեկ հանգույցի արժեքները՝

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## Ձևանմուշ {#template}

Յուրաքանչյուր պարամետրի մանրամասն նկարագրությունը տե՛ս [Պարամետրեր](./params.md) տեղեկատուում։

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Կազմաձևման ֆայլերի համակցում {#composing-configuration-files}

Կազմաձևման TOML ֆայլերն ունեն լրացուցիչ `extends` դաշտ, որը մատնանշում է TOML այլ ֆայլ(եր)։ Այն կարող է լինել մեկ կամ մի քանի ուղի՝

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha-ն ռեկուրսիվ կարդում է `extends`-ում նշված բոլոր ֆայլերը և դրանք դասավորում շերտերով, որտեղ հաջորդները պարամետրերի մակարդակում վերագրում են նախորդներին։ Օրինակ՝ `config.toml`-ը կարդալիս՝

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

Ստացված կազմաձևման մեջ `chain`-ը կլինի `a.toml`-ից, `max_content_len`-ը՝ `b.toml`-ից, իսկ `torii.address`-ը՝ `config.toml`-ից (վերագրում է `b.toml`-ինը)։

Գործում են նաև հետևյալ կանոնները՝

- `extends`-ում նշված ուղին սկսվում է այն պարունակող ֆայլի գրացուցակից։
- Երբ հանգույցը գործարկում եք `--config`-ով, այն միջավայրի փոփոխականներից կազմաձևման արժեքներ չի կարդում։
- Ցանկը մեկ արժեք է։ Հաջորդ ֆայլը փոխարինում է ամբողջ ցանկը։
- Հանգույցի մեկ ֆայլը կարող է բեռնել առավելագույնը 64 ֆայլ՝ 32 մակարդակ խորությամբ։ Ֆայլերը չեն կարող շրջանաձև հղվել միմյանց և չեն կարող լինել սիմվոլային հղումներ։

## Խնդիրների լուծում {#troubleshooting}

Ստուգեք ֆայլն առանց հանգույցը գործարկելու։ Հրամանը հաղորդում է բացակայող, սխալ և անհայտ կարգավորումների մասին՝

```bash
iroha3d --config config.toml --check-config
```

Կազմաձևման ընթերցման և վերլուծության հետագիծը տեսնելու համար փոխանցեք CLI-ի [`--trace-config`](../iroha3d-cli#arg-trace-config) ընտրանքը։
