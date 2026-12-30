---
translation_locale: ka
translation_source: /reference/peer-config/index.md
translation_source_hash: e38a9deb1287321a1043c2c114899fcb79fb95bd7a354f3b61f58786256f00b0
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Iroha-ს კონფიგურაცია {#configuring-iroha}

კვანძის ლოკალური კონფიგურაცია TOML ფაილებში ყენდება. ის განსხვავდება ჯაჭვზე შენახული კონფიგურაციისგან, რომელიც [`SetParameter`](/ka/blockchain/instructions.md#setparameter) ინსტრუქციებით იცვლება. საწარმოო გარემოს ქცევა კონფიგურაციის ფაილში ან ჯაჭვზე შენახულ პარამეტრში უნდა იყოს ასახული; გარემოს ცვლადები ფუნქციების ჩამრთველი არ არის.

ამ გვერდზე ნაჩვენებია, როგორ დაწეროთ კვანძის ფაილი, როგორ დაყოთ ის რამდენიმე ფაილად და როგორ შეამოწმოთ შედეგი. შესავლისთვის იხილეთ [კვანძის კონფიგურაცია](/ka/guide/configure/overview.md).

კონფიგურაციის ფაილის გზის მისათითებლად გამოიყენეთ CLI არგუმენტი [`--config`](../iroha3d-cli#arg-config).

იმ პარამეტრების წასაკითხად, რომლებსაც მოქმედი კვანძი კლიენტებს აჩვენებს, ხელი მოაწერეთ [`GET /v1/configuration`](/ka/reference/torii-endpoints.md#operator-request-protocol) მოთხოვნას ოპერატორის ნებადართული გასაღებით. TOML ფაილის შეცვლის შემდეგ კვანძი ხელახლა გაუშვით.

`kagami node init` კვანძის გამართულ ფაილს წერს. ყველაზე მცირე სასარგებლო ფაილი აფართოებს ფაილს, რომელსაც ყველა კვანძი იზიარებს, და ერთი კვანძის მნიშვნელობებს ამატებს:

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

## შაბლონი {#template}

ყოველი პარამეტრის დეტალური აღწერა იხილეთ ცნობარში [პარამეტრები](./params.md).

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## კონფიგურაციის ფაილების შედგენა {#composing-configuration-files}

კონფიგურაციის TOML ფაილებს აქვს დამატებითი ველი `extends`, რომელიც სხვა TOML ფაილზე ან ფაილებზე მიუთითებს. ის შეიძლება ერთი გზა ან რამდენიმე გზა იყოს:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha რეკურსიულად კითხულობს `extends`-ში მითითებულ ყველა ფაილს და შრეებად აერთიანებს, სადაც მომდევნო ფაილები წინა ფაილების მნიშვნელობებს ცალკეული პარამეტრების დონეზე ცვლის. მაგალითად, `config.toml`-ის წაკითხვისას:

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

საბოლოო კონფიგურაციაში იქნება `chain` ფაილიდან `a.toml`, `max_content_len` ფაილიდან `b.toml` და `torii.address` ფაილიდან `config.toml` (ცვლის `b.toml`-ის მნიშვნელობას).

ასევე მოქმედებს ეს წესები:

- `extends`-ში მითითებული გზა იმ ფაილის დირექტორიიდან იწყება, რომელიც მას შეიცავს.
- როცა კვანძს `--config`-ით უშვებთ, ის კონფიგურაციის მნიშვნელობებს გარემოს ცვლადებიდან არ კითხულობს.
- სია ერთი მნიშვნელობაა. მოგვიანებით ჩატვირთული ფაილი მთელ სიას ანაცვლებს.
- კვანძის ერთ ფაილს შეუძლია მაქსიმუმ 64 ფაილი ჩატვირთოს, მაქსიმუმ 32 დონის სიღრმეზე. ფაილები ერთმანეთზე წრიულად ვერ მიუთითებს და სიმბოლური ბმულები ვერ იქნება.

## პრობლემების აღმოფხვრა {#troubleshooting}

შეამოწმეთ ფაილი კვანძის გაუშვებლად. ბრძანება გაცნობებთ გამოტოვებული, არასწორი და უცნობი პარამეტრების შესახებ:

```bash
iroha3d --config config.toml --check-config
```

იმის სანახავად, როგორ იკითხება და გაირჩევა კონფიგურაცია, გადაეცით CLI-ს ალამი [`--trace-config`](../iroha3d-cli#arg-trace-config).
