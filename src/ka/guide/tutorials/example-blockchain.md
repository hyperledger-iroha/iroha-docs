---
translation_locale: ka
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# ქსელის მაგალითი: წევრთა კლუბი {#example-network-a-members-club}

ამ პრაქტიკულ გაკვეთილში ლოკალურ ქსელში ერთ პატარა, დასრულებულ აპლიკაციას ააწყობთ. კლუბს ჰყავს წევრები, რომლებიც საწევრო შენატანებს იხდიან, აქვს ხაზინა, რომელსაც ორი ადამიანი აკონტროლებს, და საკუთარი წესი იმის შესახებ, ვინ შეიძლება გახდეს წევრი.

Iroha-ს ამ ნაწილებს ერთად გამოიყენებთ:

| რა სჭირდება კლუბს | Iroha-ს ნაწილი |
| --- | --- |
| ვიღაც აწყობს კლუბს | [ადმინისტრატორის ანგარიში](#_1-start-the-network) |
| ფულს მარტო ვერავინ დახარჯავს | [მრავალხელმოწერიანი ხაზინა](#_3-create-the-treasury) |
| წევრები ყოველთვიურად შეხსენების გარეშე იხდიან | [კონტრაქტი დროის ტრიგერით](#_4-collect-the-dues) |
| წევრები ერთმანეთთან ისე ვაჭრობენ, რომ ნდობა საჭირო არ არის | [ატომური გაცვლა](#_5-exchange-two-assets) |
| კლუბს წვდომის საკუთარი წესი აქვს | [კონტრაქტის უფლება](#_6-add-your-own-access-rule) |

ეს ვიდეო 1-დან 5-მდე ნაბიჯებს ორწუთნახევარში აჩვენებს. მას ხმა არ აქვს, ტექსტი კი ინგლისურ ენაზეა:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

დაგჭირდებათ ბინარული ფაილები `iroha`, `iroha3d`, `kagami` და `musubi`, აგრეთვე `jq`. იხილეთ [Iroha-ს ინსტალაცია](/ka/get-started/install-iroha.md). ყველა ბრძანება ერთ ტერმინალში და ერთ ახალ დირექტორიაში გაუშვით.

## 1. ქსელის გაშვება {#_1-start-the-network}

Kagami ქმნის ოთხ ვალიდატორს და ანგარიშს, რომელზეც თანხა უკვე არის. ეს ანგარიში კლუბის ადმინისტრატორია:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

თუ ნელ კომპიუტერს მეტი დრო სჭირდება, გამოიყენეთ `kagami localnet up --timeout 600`.

::: tip სად არის გასაღებები

რეესტრი პირად გასაღებს არასდროს შეიცავს. თითოეული გასაღები მისი მფლობელის ფაილში ან მოწყობილობაში რჩება და ქსელი მხოლოდ ხელმოწერებს ხედავს. [მეტამონაცემებში](/ka/blockchain/metadata.md) არ ჩაწეროთ გასაღები, პაროლი ან პირადი დოკუმენტი: მათ ყოველი კვანძი ინახავს და ისტორიიდან ვეღარ წაშლით. იხილეთ [კრიპტოგრაფიული გასაღებების შენახვა](/ka/guide/security/storing-cryptographic-keys.md).

:::

## 2. მონაწილეების შექმნა {#_2-create-the-people}

თითოეული ადამიანისთვის შექმენით კლიენტის ფაილი. გადარიცხვა მათ საკომისიოებისთვის თანხას აძლევს და მათ ანგარიშებს არეგისტრირებს:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice და Bob წევრები არიან. Carol და Dan ხაზინაზე ზრუნავენ.

## 3. ხაზინის შექმნა {#_3-create-the-treasury}

ხაზინა [მრავალხელმოწერიანი ანგარიშია](/ka/cookbook/multisig.md). მას პირადი გასაღები არ აქვს. ფული ხაზინიდან მხოლოდ მაშინ გადის, როცა ორივე პასუხისმგებელი პირი თანახმაა:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

სამუშაოს განაწილების სხვა გზა როლია. ყველას, ვისაც როლი აქვს, **მარტო** მოქმედება შეუძლია. როლი ყოველდღიური ამოცანებისთვის გამოიყენეთ, მრავალხელმოწერიანი ანგარიში კი იმ მოქმედებებისთვის, რომლებსაც რამდენიმე ადამიანი სჭირდება.

## 4. საწევრო შენატანების შეგროვება {#_4-collect-the-dues}

ეს კონტრაქტი წევრების სიას ინახავს. დროის ტრიგერი `collect`-ს ყოველ წუთში იძახებს, რომ მის მუშაობას თვალი ადევნოთ. ნამდვილი კლუბი 30 დღეს გამოიყენებდა:

<<< @/public/examples/contracts/dues.ko{kotodama}

ტაიმერი მხოლოდ ბლოკში სრულდება, უმოქმედო ქსელი კი ბლოკებს არ ქმნის. `native_progress_attempts`-ის წყალობით ვალიდატორები ბლოკს ქმნიან, როცა შეგროვების დრო დგება. იხილეთ [განრიგი უმოქმედო ქსელში](/ka/blockchain/triggers.md#schedules-on-an-idle-network).

Iroha 3-ში ანგარიშს დომენი არ აქვს, ამიტომ „დომენის ყველა ანგარიში“ არ არსებობს. ამის ნაცვლად კონტრაქტი საკუთარ სიას ინახავს. ეს უფრო უსაფრთხოცაა: ადამიანი წევრი მხოლოდ საკუთარი ხელმოწერით ხდება.

კონტრაქტი შეინახეთ სახელით `dues.ko`. [Musubi](/ka/guide/tutorials/musubi.md) აწყობს მას, განათავსებს და მის გამოძახებებს აგზავნის. კონტრაქტის სახელი დომენს ეკუთვნის, ამიტომ ადმინისტრატორი ჯერ დომენს იღებს იჯარით. ეს ორი ფუნქცია შემდეგ აკრეფას შეგიმცირებთ:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

ყოველი გამოძახებისას ჯერ გაზის მთელი ლიმიტის საკომისიო რეზერვდება, აქ დაახლოებით 75 XOR. შემდეგ გადაიხდება მხოლოდ გამოყენებული გაზის საფასური, რაც 1 XOR-ზე ნაკლებია.

განათავსეთ კონტრაქტი და დააყენეთ მისი საწყისი მდგომარეობა:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` საკუთარი მაგალითისთვის ტესტსაც ქმნის. ჩაანაცვლეთ ეს ტესტი, სანამ `musubi test`-ს გაუშვებთ.

კონტრაქტი საკუთარი ანგარიშით მოქმედებს. მას ორი უფლება სჭირდება და თითოეულს ის ადამიანი აძლევს, ვისაც შესაბამისი ობიექტი ეკუთვნის:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

აქ ყველა ადამიანი ერთ ტერმინალს იყენებს. ნამდვილ კლუბში თითოეულ წევრს პაკეტის საკუთარი ასლი და მხოლოდ საკუთარი კლიენტის ფაილი აქვს.

დაელოდეთ ერთ წუთზე მეტხანს და წაიკითხეთ შედეგი:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` აჩვენებს ორ წევრს და შეგროვებების რაოდენობას, რომელშიც პირველი წევრის გაწევრიანებამდე ჩატარებულებიც შედის. ორი წევრის შემთხვევაში ხაზინა ყოველ ჯერზე 10 XOR-ით იზრდება. წევრი, რომელსაც შეწყვეტა სურს, იძახებს `leave`-ს და აუქმებს უფლებას.

::: warning უფლება ლიმიტის გარეშე

`CanTransferAsset`-ს მაქსიმალური თანხა არ აქვს. წევრები კონტრაქტის კოდს ენდობიან, მის მფლობელს კი ამ კოდის ჩანაცვლება შეუძლია. ასეთი კონტრაქტის მფლობელობა მრავალხელმოწერიან ანგარიშს გადაეცით და საწყისი კოდი გამოაქვეყნეთ.

:::

## 5. ორი აქტივის გაცვლა {#_5-exchange-two-assets}

Alice-სა და Bob-ს სურთ ივაჭრონ მესამე პირის გარეშე, რომელიც ორივე აქტივს შეინახავდა. ამ კონტრაქტში `accept` ორივე გადარიცხვას ერთ ტრანზაქციაში ასრულებს. თუ ერთ-ერთი ვერ შესრულდა, არც მეორე შესრულდება:

<<< @/public/examples/contracts/exchange.ko{kotodama}

ჯერ ადმინისტრატორი ქმნის მეორე აქტივს, კლუბის ქულებს, და მათგან 10-ს Alice-ს აძლევს:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

შეინახეთ კონტრაქტი სახელით `exchange.ko` და განათავსეთ. მას ფუნქცია `hajimari` არ აქვს, ამიტომ მისი გამოყენება მაშინვე შეგიძლიათ. Alice 3 ქულას 6 XOR-ად ყიდის. თითოეული მხარე კონტრაქტს მხოლოდ იმ აქტივის გადატანის უფლებას აძლევს, რომელსაც თავად გასცემს:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

ახლა Bob-ს 3 ქულა აქვს, Alice-ს კი 7:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

დაცვის სანახავად Alice-ის სახელით იმაზე მეტი ქულა შესთავაზეთ, ვიდრე მას აქვს. ქსელი Bob-ის `accept`-ს უარყოფს. მას თავისი 6 XOR რჩება და მხოლოდ საკომისიოს იხდის. დაწესებულებებს შორის გარიგებებისთვის გამოიყენეთ [ანგარიშსწორების ინსტრუქციები](/ka/blockchain/payments.md#settle-trades). მათ კონტრაქტი არ სჭირდება.

## 6. წვდომის საკუთარი წესის დამატება {#_6-add-your-own-access-rule}

კლუბს საკუთარი წესი სურს: შესვლა მხოლოდ წევრებს შეუძლიათ. ამისთვის ქსელის შეცვლა საჭირო არ არის. საკმარისია კონტრაქტი საკუთარი უფლებით:

<<< @/public/examples/contracts/club.ko{kotodama}

[წვდომის მართვა კონტრაქტით](/ka/blockchain/executor.md#let-a-contract-manage-access) განმარტავს, როგორ ანიჭებს კონტრაქტი `Member`-ს. წესს ქსელის **ყველა** ტრანზაქციისთვის კი ახალი შემსრულებელი სჭირდება. [შემსრულებლის ჩანაცვლება](/ka/blockchain/executor.md#replace-the-executor) აჩვენებს ბრძანებას, რისკებსა და ცვლილების განხილვას.

## მეტამონაცემები თუ გასაღებები {#metadata-or-keys}

კლუბი სამი სახის მონაცემებს სამ ადგილას ინახავს:

| მონაცემები | ადგილი | მიზეზი |
| --- | --- | --- |
| პირადი გასაღებები | თითოეული ადამიანის მოწყობილობა ან ფაილი | ვისაც გასაღები აქვს, ის აკონტროლებს ანგარიშს |
| წევრების სია, ღია შეთავაზებები | კონტრაქტის მდგომარეობა | ყოველ ცვლილებას კონტრაქტის წესები უნდა იცავდეს |
| საჩვენებელი სახელი, კლუბის წესების ბმული | ანგარიშის ან დომენის [მეტამონაცემები](/ka/blockchain/metadata.md) | აღწერს ობიექტს და მათი ნახვა ყველას შეუძლია, ვისაც წაკითხვის უფლება აქვს |

## ქსელის გაჩერება {#stop-the-network}

```bash
kagami localnet down
```

რეესტრი დისკზე რჩება. `kagami localnet up` იქიდან აგრძელებს, სადაც გაჩერდით, `kagami localnet reset local` კი ამ რეესტრს ხმარებიდან იღებს.

## დაკავშირებული გვერდები {#related-pages}

- [შეწონილი მრავალხელმოწერა](/ka/cookbook/multisig.md)
- [სმარტ-კონტრაქტის აგება და განთავსება](/ka/cookbook/smart-contracts.md)
- [ტრიგერები](/ka/blockchain/triggers.md)
- [უფლებები და როლები](/ka/cookbook/permissions-and-roles.md)
