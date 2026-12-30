---
translation_locale: ka
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# კლიენტის კონფიგურაცია {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

Iroha CLI და SDK კლიენტები TOML კონფიგურაციას იყენებს. რეპოზიტორიაში მიმდინარე ნაგულისხმევი ფაილია `defaults/client.toml`; გენერირებული ლოკალური ქსელები თავის გამოსავალ დირექტორიაში შესაბამის `client.toml`-საც წერს.

::: details კლიენტის კონფიგურაციის შაბლონი

<<< @/snippets/client.template.toml

:::

## შექმენით კლიენტის კონფიგურაცია {#build-a-client-configuration}

აირჩიეთ ქსელი და ჩამოტვირთეთ საწყისი შაბლონი. შეცვალეთ ჩანაცვლების ველები თქვენს საკუთარ აპარატზე. გადაამოწმეთ ჯაჭვის და ქსელის იდენტიფიკატორები ოპერატორთან. შეინახეთ პირადი გასაღები ცალკე ფაილში.

<ClientTemplate />

## ძირითადი ველები {#core-fields}

კლიენტის კონფიგურაცია სულ მცირე ჯაჭვს, ქსელს, Torii ენდპოინტსა და ხელმომწერ ანგარიშს განსაზღვრავს:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` ირჩევს ჯაჭვს, რომელსაც გაგზავნილი ტრანზაქციები ეკუთვნის.
- `network_id_file` ასახელებს `genesis.expected_hash` ფაილს, რომელსაც Kagami ხელმოწერილი გენეზისის გვერდით წერს. მნიშვნელობის თავად ფაილში ჩასაწერად გამოიყენეთ `network_id = "hash:..."`. მიუთითეთ ამ ორიდან ზუსტად ერთი. ქსელის ID გენეზისის ბლოკიდან მოდის, ამიტომ ერთი და იმავე ჯაჭვის ID-ის მქონე ორ ქსელს ერთმანეთისგან განასხვავებს.
- `network_id` არის გენეზისიდან მიღებული ქსელური იდენტობა, რომელსაც ყოველი ხელმოწერილი მოთხოვნა ებმის. დააკონფიგურირეთ ზუსტად ერთი: `network_id` ან `network_id_file`; კვანძი მნიშვნელობას `GET /v1/accounts/capabilities`-ზე აქვეყნებს.
- `torii_url` კვანძის Torii HTTP API-ზე მიუთითებს.
- `[account].chain_discriminant` ირჩევს [I105 ანგარიშის მისამართების](/ka/reference/i105.md) ქსელის პრეფიქსს. SORA-ს საჯარო ქსელისთვის ამის ნაცვლად შეგიძლიათ დაწეროთ `profile = "taira"` ან `profile = "minamoto"`.
- `[account].public_key` და მისი პირადი გასაღები ტრანზაქციებს აწერს ხელს. მიუთითეთ `private_key_file`-სა და `private_key`-ს შორის ზუსტად ერთი. გასაღების ფაილი ჩვეულებრივი ფაილი უნდა იყოს, რომლის წაკითხვაც მხოლოდ მის მფლობელს შეუძლია.

უცნობი გასაღებები უარიყოფა. ანგარიშის ID-ს დომენი არ აქვს, ამიტომ `[account]`-ს ველი `domain` არ აქვს.

ანგარიში ჯაჭვზე უკვე უნდა არსებობდეს. ნაგულისხმევ ლოკალურ ქსელში ამას თანდართული გენეზისის მანიფესტი უზრუნველყოფს.

## საბაზისო ავთენტიფიკაცია {#basic-authentication}

არასავალდებულო `[basic_auth]` სექცია კლიენტის მოთხოვნებს HTTP სათაურს `Authorization` უმატებს. Iroha-ს კვანძები ამ რწმუნებათა მონაცემებს პირდაპირ არ ამუშავებს; გამოიყენეთ ისინი, როცა Torii შებრუნებული პროქსის უკან არის, მაგალითად Nginx-ის.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## ტრანზაქციის პარამეტრები {#transaction-settings}

ტრანზაქციის ქცევა `[transaction]` სექციით კონფიგურირდება:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` ტრანზაქციის მოქმედების ხანგრძლივობაა მილიწამებში.
- `status_timeout_ms` განსაზღვრავს, რამდენ ხანს ელოდება კლიენტი ტრანზაქციის სტატუსს.
- `nonce = true` კლიენტს სთხოვს, ერთჯერადი რიცხვი დაურთოს, რომ განმეორებულ ტრანზაქციებს სხვადასხვა ჰეში ჰქონდეს.

ნაჩვენები მნიშვნელობები ნაგულისხმევია. `time_to_live_ms` სულ მცირე 1000 უნდა იყოს, `status_timeout_ms` კი `time_to_live_ms`-ზე გრძელი ვერ იქნება.

კონფიგურაცია არ განსაზღვრავს, ვინ იხდის ტრანზაქციის საკომისიოს. CLI-ში გადამხდელი ტრანზაქციის გამგზავნ ყოველ ბრძანებაში აირჩიეთ, მაგალითად, `--fee-payer authority`.

## პარამეტრების შეცვლა გარემოს ცვლადებით {#environment-overrides}

SDK და CLI ამ ცვლადებს კითხულობს. დაყენებულ ცვლადს ფაილთან შედარებით უპირატესობა აქვს:

| ცვლადი | ველი |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect-ის რიგის პარამეტრები {#connect-queue-settings}

`iroha` CLI ლოკალური რიგის მდგომარეობისთვის არასავალდებულო `[connect]` სექციასაც კითხულობს:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI ამ დირექტორიას [Iroha Connect](/ka/cookbook/wallet-connect.md)-ის რიგის დიაგნოსტიკის დასათვალიერებლად და ექსპორტისთვის იყენებს. ნაგულისხმევია `~/.iroha/connect`. სექცია CLI-ს ეკუთვნის: პროგრამამ, რომელიც იმავე ფაილს Rust SDK-ით ტვირთავს, ის ჯერ უნდა წაშალოს.

## კონფიგურაციების გენერირება {#generating-configurations}

დროებითი ლოკალური ქსელებისთვის უმჯობესია Kagami, რადგან ის ერთმანეთის შესაბამის Iroha 3 კონფიგურაციებს, გენეზისს, სკრიპტებსა და README-ს წერს:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

კვანძები გაუშვით ბრძანებით `bash ./localnet/start.sh`, შემდეგ კი CLI-სთან გენერირებული `./localnet/client.toml` გამოიყენეთ:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

ცალკეული მანქანებისგან შემდგარი ქსელისთვის `kagami network create` ოპერატორის ანგარიშისთვის `client.toml`-ს წერს. იხილეთ [გასაღებები ქსელის განთავსებისთვის](/ka/guide/configure/keys-for-network-deployment.md).
