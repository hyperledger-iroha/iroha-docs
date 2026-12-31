---
translation_locale: ka
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# მეტამონაცემები {#metadata}

## შედეგი {#outcome}

წაიკითხეთ მეტამონაცემები Taira-ზე, დააყენეთ და შეამოწმეთ ანგარიშის ერთი მეტამონაცემის მნიშვნელობა ტრანზაქციით, რომელშიც საკომისიოს გადამხდელი ცხადადაა მითითებული, და ბოლოს მნიშვნელობა ისევ წაშალეთ. მეტამონაცემები JSON მნიშვნელობების პატარა ასახვაა (map), რომელიც ინახება ანგარიშზე, დომენზე, აქტივის განსაზღვრებაზე, NFT-ზე ან ტრიგერზე.

## წინაპირობები {#prerequisites}

- `curl`, `jq`, Python 3.11 ან უფრო ახალი ვერსია და `iroha` CLI-ს მიმდინარე ვერსია.
- დაფინანსებული `taira.client.toml` გვერდიდან [Taira-სთან დაკავშირება](./connect-to-taira.md).
- სამიზნე ანგარიშის მეტამონაცემებზე უფლებამოსილება. მაგალითის სამიზნე თავად კონფიგურირებული უფლებამოსილი ანგარიშია; სხვა ანგარიშს ზუსტი უფლება სჭირდება.

## ნაბიჯები {#steps}

### 1. მეტამონაცემების წაკითხვა ხელმომწერის გარეშე {#_1-read-metadata-without-a-signer}

მეტამონაცემები შემოწმებული ასახვაა `Name`-დან JSON-ზე. ცარიელი ასახვა და ფილტრის ცარიელი შედეგი დასაშვებია.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

მეტამონაცემები მცირე აღწერითი ან ინდექსაციის ველებისთვის გამოიყენეთ. დიდი შიგთავსი რეესტრის გარეთ მოათავსეთ და მის ნაცვლად დაიჯესტი, URI ან SoraFS მითითება შეინახეთ.

### 2. სამიზნე ანგარიშის გამოყვანა {#_2-derive-the-target-account}

Taira-ს კონფიგურაციიდან მხოლოდ საჯარო გასაღები წაიკითხეთ და კანონიკურ, უდომენო I105 ფორმად გარდაქმენით.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. ერთი JSON მნიშვნელობის დაყენება {#_3-set-one-json-value}

სტანდარტული შესატანი ნაკადიდან წაკითხული JSON ანგარიშის `cookbook_profile` მნიშვნელობა ხდება. ის [კანონიკური JSON](/ka/blockchain/metadata.md#json-input-for-the-cli) უნდა იყოს: დალაგებული გასაღებები, ჰარებისა და ბოლოში ახალ ხაზზე გადასვლის გარეშე. გლობალური პარამეტრი `--metadata <PATH>` სხვაა: ის ასახვას თავად ტრანზაქციას ურთავს და არა ანგარიშს.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI ხელმოწერამდე იღებს ზუსტი საფასურის შეფასებას Taira-ს საფასურის აქტივში, შემდეგ აგზავნის ტრანზაქციას და მუშაობის დასრულებამდე ელოდება Applied საბოლოობას.

::: warning უფლებების საზღვარი

ვის შეუძლია თითოეული ობიექტის შეცვლა, ქსელის შემსრულებელი წყვეტს. სხვა ანგარიშის განახლებას ჩვეულებრივ `CanModifyAccountMetadata` სჭირდება; დომენებს, აქტივების განსაზღვრებებს, NFT-სა და ტრიგერებს მეტამონაცემების საკუთარი, კონკრეტულ ობიექტზე მორგებული უფლებები აქვს. ლოკალურად გასავარჯიშებლად იგივე ბრძანებები გაუშვით `./localnet/client.toml`-ითა და იმ ანგარიშის კანონიკური I105 ID-ით.

:::

### 4. გასაღების წაშლა {#_4-remove-the-key}

ჯერ დაფიქსირებული მნიშვნელობა წაიკითხეთ, შემდეგ კი წაშლის ცალკე ტრანზაქცია გააგზავნეთ.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Python აპლიკაციებისთვის შესაბამისი ტიპიზებული ამგებებია `Instruction.set_account_key_value` და `Instruction.remove_account_key_value`; გაგზავნეთ ისინი დამხმარე ფუნქციით, რომელიც შედეგს ელოდება და აღწერილია გვერდზე [Python-ის პრაქტიკული გაკვეთილი](/ka/guide/tutorials/python.md#shared-setup).

## შემოწმება {#verify}

ჩაწერის ტრანზაქციის შემდეგ `meta get`-მა უნდა დააბრუნოს ობიექტი `version: 1`-ით. წაშლის შემდეგ პირდაპირმა ძებნამ მნიშვნელობა აღარ უნდა დააბრუნოს:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

ანგარიშის ცალკე წაკითხვა მეტამონაცემების არარსებულ გასაღებს ქსელის ან ანგარიშის შეცდომისგან განასხვავებს. საწარმოო კოდმა ჩაწერის შემდეგ მთლიანი JSON მნიშვნელობაც უნდა შეამოწმოს.

## პრობლემების აღმოფხვრა {#troubleshooting}

- სტანდარტული შესავალი ერთ სწორ JSON მნიშვნელობას უნდა შეიცავდეს. სტრიქონებს JSON-ის ბრჭყალები სჭირდება; ობიექტები და მასივები სწორად უნდა იყოს ფორმირებული.
- მეტამონაცემების გასაღებები `Name` მნიშვნელობებია და გარჩევის შემდეგ ასოების რეგისტრს განასხვავებს. შეინარჩუნეთ გასაღებების მუდმივი ლექსიკა და სქემის ყოველი ცვლილებისთვის ახალ ვერსიიან გასაღებებს ნუ შექმნით.
- `--metadata` ტრანზაქციის მეტამონაცემებია; ის რეესტრის ობიექტის მეტამონაცემებს არ აყენებს. ამისთვის ობიექტის ქვებრძანება `meta set` გამოიყენეთ.
- თუ ჩაწერის შემდეგ მაშინვე ძველ მნიშვნელობას ხედავთ, წაკითხვა შეიძლება ერთი ბლოკით ჩამორჩენილ კვანძთან მოხვდა. ტრანზაქციის ხელახლა გაგზავნამდე გაიმეორეთ მოთხოვნა.
- უფლებების გამო უარყოფა სამიზნე ობიექტსა და უფლებამოსილების საზღვარს ასახელებს. ივარჯიშეთ ლოკალურად ან მოითხოვეთ ზუსტი ტოკენი; წვდომის კონტროლის თავიდან ასაცილებლად აპლიკაციის კონფიდენციალურ მონაცემებს მეტამონაცემების საჯარო ველში ნუ გადაიტანთ.
- მეტამონაცემებში არასოდეს შეინახოთ პირადი გასაღებები, დაუმუშავებელი პირადი იდენტიფიკატორები, წვდომის ტოკენები ან დიდი დოკუმენტები.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [მეტამონაცემების მოთხოვნების ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Python SDK-ის ტრანზაქციების ამგები ფუნქციები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [მეტამონაცემები](/ka/blockchain/metadata.md)
- [მეტამონაცემებისა და რეესტრის მონაცემების შენახვის ვარიანტები](/ka/guide/configure/metadata-and-store-assets.md)
- [ინსტრუქციების ცნობარი](/ka/reference/instructions.md)
- [უფლებების ტოკენები](/ka/reference/permissions.md)
