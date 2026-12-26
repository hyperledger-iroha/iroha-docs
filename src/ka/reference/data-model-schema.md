---
translation_locale: ka
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# მონაცემთა მოდელის სქემა {#data-model-schema}

მონაცემთა მოდელის სქემა ჩამოთვლის ყველა ტიპს, რომელსაც Iroha ტრანზაქციებში, მოთხოვნებში, მოვლენებსა და შენახულ მდგომარეობაში იყენებს. გამოიყენეთ ის კლიენტის ტიპების გენერაციისთვის ან ორი აწყობის შესადარებლად.

## სრული სქემის მიღება {#get-the-full-schema}

Kagami საკუთარი აწყობის სქემას JSON-ის სახით წერს:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami` ააწყვეთ იმავე რევიზიიდან, რომლიდანაცაა კვანძი, რომელთანაც ინტეგრაციას აკეთებთ, და ფაილი იმ აწყობის გვერდით შეინახეთ, რომელსაც აღწერს. ამ რევიზიის ფაილი რეპოზიტორიაშიც არის: [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json).

ფაილი ერთი JSON ობიექტია. ყოველი გასაღები ტიპის სახელია, ყოველი მნიშვნელობა კი აღწერს, როგორ არის ეს ტიპი სხვა ტიპებისგან აგებული. მაგალითად, იპოვეთ სახელები, რომლებიც `Transfer`-ს შეიცავს, და შემდეგ ერთი განსაზღვრება დაბეჭდეთ:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

გენეზისის მანიფესტის სქემის ჩასაწერად დაამატეთ `--genesis-out <FILE>`.

## მომუშავე კვანძის შემოწმება {#check-a-running-node}

Torii მოკლე შეჯამებას `GET /v1/schema`-ზე გასცემს. მასშია თითოეული სახეობის ტიპების რაოდენობა და ანბანური თანმიმდევრობით პირველი 64 ტიპის სახელი. ტიპების განსაზღვრებებს ის არ შეიცავს.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

განსხვავებული რაოდენობები აჩვენებს, რომ ორი კვანძი მონაცემთა სხვადასხვა მოდელს იყენებს. ტოლი რაოდენობები მოდელების იდენტურობას არ ამტკიცებს, ამიტომ ამისთვის საწყისი კოდის ერთნაირი რევიზიები გამოიყენეთ.

ეს მარშრუტი `iroha3d`-ის ნაგულისხმევი აწყობის ნაწილია. აწყობა Cargo-ს ფუნქციის `schema-endpoint` გარეშე `404`-ს აბრუნებს.

## დაკავშირებული ცნობარები {#related-references}

სქემა ტიპებს აღწერს და არა HTTP მარშრუტებს. მოთხოვნებისა და პასუხებისთვის გამოიყენეთ [Torii API-ის კონსოლი](./torii-api-console.md). ამ ტიპების ბინარული ფორმა აღწერილია გვერდზე [Norito](./norito.md).
