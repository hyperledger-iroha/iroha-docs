---
translation_locale: hy
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Խելացի պայմանագրի կառուցում և տեղակայում {#build-and-deploy-a-smart-contract}

## Արդյունք {#outcome}

Գրեք Kotodama-ի փոքր պայմանագիր, փորձարկեք այն ձեր համակարգչում, տեղակայեք տեղային ցանցում և կանչեք։ Պայմանագիրը մատյանի վիճակում հաշվում է ողջույնները։

## Նախապայմաններ {#prerequisites}

- Iroha-ի սկզբնական կոդի տեղային պատճեն `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` քոմիթով, ինչպես նաև նույն կառուցումից ստացված `kagami`, `iroha3d` և `iroha`՝ ձեր `PATH`-ում։ Տե՛ս [Iroha-ի տեղադրում](/hy/get-started/install-iroha.md)։
- `koto` կոմպիլյատորը՝ նույն էջից։
- `jq`.

Միջոցներ ունեցող հաշիվ պետք չէ։ Տեղակայման ժամանակ `kagami`-ն ստեղծում է տեղային ցանց՝ մշակողի համալրված հաշվով։

Աշխատանքը բաշխված է այս գործիքների միջև՝

| Գործիք | Ինչի համար է |
| --- | --- |
| `koto` | Kotodama-ի առանձին ֆայլերի ստուգում, փորձարկում, ձևաչափում և կոմպիլացում |
| `kagami contract` | պայմանագրերի տեղակայում և կանչում տեղային ցանցում |
| `musubi` | պայմանագրի կառավարում որպես փաթեթ և դրա տեղակայում Taira-ում կամ այլ ցանցում |
| `iroha contract` | բայթկոդի տեղային վրիպազերծում և պայմանագրերի ընթերցում ցանկացած ցանցում |

## Քայլեր {#steps}

### 1. Պայմանագրի գրում {#_1-write-the-contract}

Ձեր Git պահոցում ստեղծեք գրացուցակ և այս ֆայլը պահպանեք որպես `contracts/hello.ko`։ Սա Iroha-ի պահոցի [`hello` օրինակն](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) է՝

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

| Հիմնաբառ | Նշանակություն |
| --- | --- |
| `seiyaku` | պայմանագիր |
| `state` | արժեք, որը մատյանը պահում է կանչերի միջև |
| `hajimari` | սկզբնական վիճակը սահմանող ֆունկցիա. կատարվում է մեկ անգամ |
| `kotoage fn` | հանրային ֆունկցիա, որը կանչում է գործարքը. կարող է փոխել վիճակը |
| `view fn` | հանրային ֆունկցիա, որը միայն կարդում է վիճակը. գործարք չի պահանջում |
| `authorize(anyone)` | ով կարող է կանչել ֆունկցիան. յուրաքանչյուր հանրային ֆունկցիա պետք է սա նշի |

Kotodama-ն կոմպիլացվում է Iroha վիրտուալ մեքենայի (IVM) բայթկոդի։ Այն WASM-ի կամ EVM-ի սկզբնական կոդի լեզու չէ։

### 2. Փորձարկում {#_2-test-it}

Թեստերը գտնվում են առանձին մոդուլում, որը նշում է պայմանագիրը։ Այս ֆայլը պահպանեք որպես `tests/hello.test.ko`՝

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

Ստուգեք պայմանագիրը, ապա գործարկեք թեստը։ Թեստը կոմպիլացված պայմանագիրը գործարկում է տեղային IVM-ում՝ առանց ցանցի՝

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Բայթկոդի կոմպիլացում և զննում {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy`-ը կոմպիլացումը կատարում է ձեր փոխարեն։ Ֆայլն ինքներդ կառուցեք, երբ ցանկանում եք զննել ճշգրիտ արդյունքը կամ մեկ մուտքի կետ գործարկել վրիպազերծիչում՝

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` ֆայլը բայթկոդն է։ Մանիֆեստում թվարկված են մուտքի կետերը, դրանց արգումենտները և նրանք, ովքեր կարող են կանչել դրանք։ Հետագայում համոզվելու համար, որ երկու ֆայլերը դեռ համապատասխանում են սկզբնական կոդին, հրամանը կրկնեք `--verify`-ով. այն ոչինչ չի գրում։

### 4. Տեղակայում տեղային ցանցում {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy`-ը կոմպիլացնում է սկզբնական կոդը, վերբեռնում բայթկոդը, գրանցում մանիֆեստը և ստեղծում պայմանագրի օրինակը։ Այն յուրաքանչյուր գործարք ստորագրում է ձեր համակարգչում և սպասում, մինչև այն դառնա Applied։ Պայմանագիրը ստանում է `Hello::universal` այլանունը՝ իր անունը `universal` տվյալների տարածքում։

Եթե տեղակայումը կանգ է առնում կես ճանապարհին, `kagami contract saved`-ը ցուցակագրում է դրա գրանցամատյանը։ Նույն ստորագրված գործարքներով շարունակելու համար գործարկեք `kagami contract deploy --resume <JOURNAL>`։

### 5. Սկզբնարժեքավորում և կանչ {#_5-initialize-and-call-it}

Տեղակայումը չի գործարկում `hajimari`-ն։ Քանի դեռ դա չեք արել, պայմանագիրը մերժում է մյուս բոլոր կանչերը՝

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Յուրաքանչյուր կանչ գործարք է, որի համար վճարվում է միջնորդավճար։ `--max-fee`-ն սահմանում է առավելագույնը, որը համաձայն եք վճարել. լռելյայն արժեքը ցանցի միջնորդավճարի ակտիվի 1000 միավորն է։ `--readback`-ը գործարկում է view ֆունկցիա, երբ կանչն արդեն Applied է, և տպում դրա արդյունքը։

Արգումենտները փոխանցեք որպես մեկ JSON օբյեկտ։ `int` արժեքները գրեք որպես տասնորդական տողեր, օրինակ՝ `--args '{"step":"2"}'`։

### 6. Տեղակայում Taira-ում {#_6-deploy-to-taira}

`kagami`-ն կառավարում է ձեր սեփական ցանցերը։ Taira-ի համար պայմանագիրը տեղադրեք Musubi փաթեթում, որն այն կապում է դրամապանակի և ձեզ պատկանող դոմենում պայմանագրի այլանվան հետ՝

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

Տեղակայել կարող է միջոցներ ունեցող սովորական հաշիվը. օպերատորի տրամադրած թույլտվություն պետք չէ։ Դոմենի համար գանձվում է տարեկան վարձավճար, ուստի ծանոթացեք գնահատմանը։ Կանչերի, view ֆունկցիաների և թարմացումների մասին տե՛ս [Musubi փաթեթներ](/hy/guide/tutorials/musubi.md)։

## Ստուգում {#verify}

Կարդացեք հաշվիչն առանց գործարքի՝

```bash
kagami contract view Hello::universal --entrypoint count
```

Մեկ ողջույնից հետո արդյունքը `"1"` է։ Այնուհետև նույն պայմանագիրը կարդացեք `iroha` CLI-ով, որն աշխատում է ցանկացած ցանցի և կլիենտի ցանկացած կազմաձևման հետ՝

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

Այլանունը պետք է լուծվի `build/deployment.json`-ում նշված հասցեին։ Ցանցը կանգնեցրեք `kagami localnet down`-ով. այն պահպանում է մատյանը։

## Խնդիրների լուծում {#troubleshooting}

- `koto`-ն կոմպիլյատորի յուրաքանչյուր սխալի հետ նշում է կոդ։ `koto explain <CODE>`-ը ցույց է տալիս, թե ինչ է այն նշանակում և ինչպես ուղղել այն։
- Մինչև սկզբնարժեքավորումը կանչի մերժումը նշանակում է, որ `hajimari`-ն չի գործարկվել։ Տեղակայման ելքում տպվում է ճշգրիտ հրամանը։
- Թույլտվություն չունեցող կանչողը մերժվում է, երբ մուտքի կետը թույլտվություն է պահանջում, օրինակ՝ `authorize(Increment)`։ Պայմանագրի սեփականատերն այն տրամադրում է `CanUseContractPermission`-ով. տե՛ս [Խելացի պայմանագրեր](/hy/blockchain/smart-contracts.md)։
- Ակտիվներ տեղափոխող կամ մատյանի այլ օբյեկտներ փոփոխող պայմանագիրը գործում է իր սեփական հաշվի անունից։ Անհրաժեշտ թույլտվություններն ու մնացորդները տրամադրեք այդ հաշվին, ոչ թե կանչողին։
- `kagami`-ն և `iroha3d`-ն պետք է լինեն նույն կառուցումից։ Եթե վերակառուցումից հետո `localnet up`-ը մերժում է պահված մատյանը, գործարկեք `kagami localnet reset local`։
- `deployment authority lacks CanManageAccountAlias` սխալը կամ կատարողի `authority is not permitted to manage contract alias` սխալը նշանակում է, որ հաշիվը չի կարող կապել այդ կեղծանունը։ Օգտագործեք ձեզ պատկանող դոմենի կեղծանուն, կամ այդ շրջանակի սեփականատիրոջից ստացեք կեղծանվան ճշգրիտ թույլտվությունը կամ դրա դոմենի կամ տվյալների տարածքի թույլտվությունը; տեղական ցանցում այն շնորհեք ծագման բլոկում։
- Մանիֆեստի կամ ABI-ի անհամապատասխանությունը նշանակում է, որ բայթկոդը, մանիֆեստը և հանգույցի կատարման միջավայրը չեն նկարագրում նույն արտեֆակտը։ Վերակառուցեք ամրագրված commit-ից, ապա կառուցումը կրկին գործարկեք `--verify`-ով։
- Ցանցը կարող է պաշտպանել անվանատարածքը։ Այնտեղ պայմանագրերը տեղակայվում են կառավարման հաստատված առաջարկով, իսկ ուղղակի տեղակայումը մերժվում է։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Պայմանագրերի օրինակները ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Kotodama գործիքաշարի հրամանը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Kagami-ի ուղեցույցը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Պայմանագրի տեղակայման մասնագիրը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Պայմանագրերի ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Խելացի պայմանագրեր](/hy/blockchain/smart-contracts.md)
- [CLI-ի տեղեկատու](/hy/get-started/operate-iroha-via-cli.md)
