---
translation_locale: ka
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# სმარტ-კონტრაქტის აგება და განთავსება {#build-and-deploy-a-smart-contract}

## შედეგი {#outcome}

დაწერეთ მცირე Kotodama კონტრაქტი, გამოცადეთ თქვენს კომპიუტერზე, განათავსეთ ლოკალურ ქსელში და გამოიძახეთ. კონტრაქტი მისალმებებს რეესტრის მდგომარეობაში ითვლის.

## წინაპირობები {#prerequisites}

- Iroha-ს საწყისი კოდის სამუშაო ასლი კომიტზე `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, ერთი და იმავე აწყობიდან მიღებული `kagami`, `iroha3d` და `iroha`, რომლებიც თქვენს `PATH`-შია. იხილეთ [Iroha-ს ინსტალაცია](/ka/get-started/install-iroha.md).
- კომპილატორი `koto`, იმავე გვერდიდან.
- `jq`.

დაფინანსებული ანგარიში არ გჭირდებათ. განთავსებისას `kagami` ქმნის ლოკალურ ქსელს დეველოპერის დაფინანსებული ანგარიშით.

სამუშაო ამ ინსტრუმენტებს შორისაა განაწილებული:

| ინსტრუმენტი | დანიშნულება |
| --- | --- |
| `koto` | Kotodama-ს ცალკეული ფაილების შემოწმება, ტესტირება, დაფორმატება და კომპილაცია |
| `kagami contract` | კონტრაქტების განთავსება და გამოძახება ლოკალურ ქსელში |
| `musubi` | კონტრაქტის მართვა პაკეტის სახით და მისი განთავსება Taira-ზე ან სხვა ქსელში |
| `iroha contract` | ბაიტკოდის ლოკალური გამართვა და კონტრაქტების წაკითხვა ნებისმიერ ქსელში |

## ნაბიჯები {#steps}

### 1. კონტრაქტის დაწერა {#_1-write-the-contract}

თქვენს Git რეპოზიტორიაში შექმენით დირექტორია და ეს ფაილი `contracts/hello.ko`-ს სახელით შეინახეთ. ეს არის [მაგალითი `hello`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) Iroha-ს რეპოზიტორიიდან:

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| საკვანძო სიტყვა | მნიშვნელობა |
| --- | --- |
| `seiyaku` | კონტრაქტი |
| `state` | მნიშვნელობა, რომელსაც რეესტრი გამოძახებებს შორის ინახავს |
| `hajimari` | ფუნქცია, რომელიც საწყის მდგომარეობას აყენებს; ერთხელ სრულდება |
| `kotoage fn` | საჯარო ფუნქცია, რომელსაც ტრანზაქცია იძახებს; მდგომარეობის შეცვლა შეუძლია |
| `view fn` | საჯარო ფუნქცია, რომელიც მდგომარეობას მხოლოდ კითხულობს; ტრანზაქცია არ სჭირდება |
| `authorize(anyone)` | ვის შეუძლია ფუნქციის გამოძახება; ეს ყოველ საჯარო ფუნქციაში უნდა იყოს მითითებული |

Kotodama კომპილირდება Iroha-ს ვირტუალური მანქანის (IVM) ბაიტკოდად. ის არ არის WASM-ის ან EVM-ის საწყისი ენა.

### 2. ტესტირება {#_2-test-it}

ტესტები ცალკე მოდულშია, რომელიც კონტრაქტს ასახელებს. ეს ფაილი `tests/hello.test.ko`-ს სახელით შეინახეთ:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

შეამოწმეთ კონტრაქტი და შემდეგ ტესტი გაუშვით. ტესტი კომპილირებულ კონტრაქტს ლოკალურ IVM-ში, ქსელის გარეშე ასრულებს:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. ბაიტკოდის კომპილაცია და შემოწმება {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` კომპილაციას თქვენ ნაცვლად ასრულებს. ფაილი თავად ააწყვეთ, როცა გსურთ ზუსტი არტეფაქტის გადახედვა ან ერთი შესვლის წერტილის გამმართველში გაშვება:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

ფაილი `.to` ბაიტკოდია. მანიფესტი ჩამოთვლის შესვლის წერტილებს, მათ არგუმენტებსა და იმას, ვის შეუძლია მათი გამოძახება. თუ მოგვიანებით გსურთ დარწმუნდეთ, რომ ორივე ფაილი კვლავ შეესაბამება საწყის კოდს, გაიმეორეთ ბრძანება `--verify`-ით; ის არაფერს წერს.

### 4. ლოკალურ ქსელში განთავსება {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` საწყის კოდს აკომპილირებს, ბაიტკოდს ატვირთავს, მანიფესტს არეგისტრირებს და კონტრაქტის ეგზემპლარს ქმნის. ის ყოველ ტრანზაქციას თქვენს კომპიუტერზე აწერს ხელს და ელოდება, სანამ Applied გახდება. კონტრაქტი იღებს ფსევდონიმს `Hello::universal`: მის სახელს მონაცემთა სივრცეში `universal`.

თუ განთავსება შუა გზაში გაჩერდა, `kagami contract saved` მის ჟურნალს აჩვენებს. იმავე ხელმოწერილი ტრანზაქციებით გასაგრძელებლად გაუშვით `kagami contract deploy --resume <JOURNAL>`.

### 5. ინიციალიზაცია და გამოძახება {#_5-initialize-and-call-it}

განთავსება `hajimari`-ს არ უშვებს. სანამ მას არ გაუშვებთ, კონტრაქტი ყველა სხვა გამოძახებას უარყოფს:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

ყოველი გამოძახება ტრანზაქციაა, რომელიც საკომისიოს იხდის. `--max-fee` განსაზღვრავს მაქსიმუმს, რომლის გადახდასაც თანხმდებით; ნაგულისხმევია ქსელის საკომისიოს აქტივის 1000 ერთეული. `--readback` წაკითხვის ფუნქციას მას შემდეგ უშვებს, რაც გამოძახება Applied ხდება, და შედეგს ბეჭდავს.

არგუმენტები ერთი JSON ობიექტის სახით გადაეცით. `int` მნიშვნელობები ათობით სტრიქონებად ჩაწერეთ, მაგალითად `--args '{"step":"2"}'`.

### 6. Taira-ზე განთავსება {#_6-deploy-to-taira}

`kagami` თქვენს საკუთარ ქსელებს მართავს. Taira-სთვის კონტრაქტი Musubi პაკეტში მოათავსეთ, რომელიც მას საფულესა და თქვენი კუთვნილი დომენის კონტრაქტის ფსევდონიმს მიაბამს:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

განთავსება ჩვეულებრივ დაფინანსებულ ანგარიშსაც შეუძლია; ოპერატორის მინიჭებული უფლება არ არის საჭირო. დომენს წლიური იჯარის საფასური აქვს, ამიტომ შეფასება წაიკითხეთ. გამოძახებები, წაკითხვის ფუნქციები და განახლებები აღწერილია გვერდზე [Musubi პაკეტები](/ka/guide/tutorials/musubi.md).

## შემოწმება {#verify}

წაიკითხეთ მთვლელი ტრანზაქციის გარეშე:

```bash
kagami contract view Hello::universal --entrypoint count
```

ერთი მისალმების შემდეგ შედეგია `"1"`. შემდეგ იგივე კონტრაქტი `iroha` CLI-ით წაიკითხეთ, რომელიც ნებისმიერ ქსელთან და კლიენტის ნებისმიერ კონფიგურაციასთან მუშაობს:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

ფსევდონიმი უნდა შეესაბამებოდეს მისამართს, რომელიც `build/deployment.json`-შია. ქსელი `kagami localnet down`-ით გააჩერეთ; ის რეესტრს ინახავს.

## პრობლემების აღმოფხვრა {#troubleshooting}

- კომპილატორის ყოველ შეცდომასთან ერთად `koto` კოდს აჩვენებს. `koto explain <CODE>` ხსნის, რას ნიშნავს ის და როგორ გამოსწორდეს.
- თუ გამოძახება ინიციალიზაციამდე უარყოფილია, ეს ნიშნავს, რომ `hajimari` ჯერ არ შესრულებულა. ზუსტ ბრძანებას განთავსების გამოტანილი ტექსტი აჩვენებს.
- თუ შესვლის წერტილი უფლებას აცხადებს, მაგალითად `authorize(Increment)`, ამ უფლების არმქონე გამომძახებელი უარს მიიღებს. კონტრაქტის მფლობელი მას `CanUseContractPermission`-ით ანიჭებს; იხილეთ [სმარტ-კონტრაქტები](/ka/blockchain/smart-contracts.md).
- კონტრაქტი, რომელიც აქტივებს გადარიცხავს ან რეესტრის სხვა ობიექტებს ცვლის, საკუთარი ანგარიშით მოქმედებს. საჭირო უფლებები და ბალანსები ამ ანგარიშს მიეცით და არა გამომძახებელს.
- `kagami` და `iroha3d` ერთი და იმავე აწყობიდან უნდა იყოს. თუ თავიდან აწყობის შემდეგ `localnet up` შენახულ რეესტრს უარყოფს, გაუშვით `kagami localnet reset local`.
- `deployment authority lacks CanManageAccountAlias`, ან აღმასრულებლის `authority is not permitted to manage contract alias`, ნიშნავს, რომ ანგარიშს არ შეუძლია ამ ალიასის მიბმა. გამოიყენეთ ალიასი თქვენს საკუთრებაში არსებულ დომენში, ან ამ არეალის მფლობელისგან მიიღეთ ზუსტი ალიასის ნებართვა ან მისი დომენის ან მონაცემთა სივრცის ნებართვა; ლოკალურ ქსელში ის გენეზისში მიანიჭეთ.
- მანიფესტის ან ABI-ის შეუსაბამობა ნიშნავს, რომ ბაიტკოდი, მანიფესტი და კვანძის შესრულების გარემო ერთსა და იმავე არტეფაქტს არ აღწერს. ხელახლა ააგეთ ჩანიშნულ კომიტზე, შემდეგ კი აგება ხელახლა გაუშვით `--verify`-ით.
- ქსელს სახელთა სივრცის დაცვა შეუძლია. იქ კონტრაქტები მმართველობის დამტკიცებული წინადადებით თავსდება, პირდაპირი განთავსება კი უარყოფილია.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [კონტრაქტების მაგალითები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Kotodama-ს ინსტრუმენტების ბრძანება დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Kagami-ს სახელმძღვანელო დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [კონტრაქტის განთავსების სპეციფიკაცია დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [კონტრაქტების ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [სმარტ-კონტრაქტები](/ka/blockchain/smart-contracts.md)
- [CLI-ს ცნობარი](/ka/get-started/operate-iroha-via-cli.md)
