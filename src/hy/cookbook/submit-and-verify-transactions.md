---
translation_locale: hy
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# Գործարքների ուղարկում և ստուգում {#submit-and-verify-transactions}

## Արդյունք {#outcome}

Նախնական ստուգում կատարեք Taira-ի գործարքի համար, ընդունեք միջնորդավճարի ճշգրիտ գնահատումը, ստորագրեք և ուղարկեք գործարքը, սպասեք Applied վերջնականությանը և ամրագրված գործարքը ստուգեք հեշով։

<FlowScene name="feeQuote">

1. Կլիենտը չստորագրված գործարքն ուղարկում է Torii-ին և խնդրում միջնորդավճարի գնահատում։
2. Torii-ն վերադարձնում է ճշգրիտ միջնորդավճարը։
3. Կլիենտը գնահատումն ավելացնում է գործարքին և ստորագրում այն։
4. Կլիենտը ստորագրված գործարքն ուղարկում է մեկ անգամ։
5. Վալիդատորներն այն ամրագրում են բլոկում։
6. Կլիենտը հարցնում է կարգավիճակը, մինչև ստանա `Applied`։

</FlowScene>

## Նախապայմաններ {#prerequisites}

- Միջոցներ ունեցող հաշվի `taira.client.toml` և `TAIRA_ACCOUNT_ID`, որոնք ստացվել են [Միացում Taira-ին](./connect-to-taira.md) էջի քայլերով։
- Ընթացիկ `iroha` CLI և `jq`։
- Taira-ի ժամանակավոր ստորագրող։ Դրա բանալին և գրելու այս հրամանները մի օգտագործեք Minamoto-ում։

## Քայլեր {#steps}

### 1. Վերջնակետի, լիազորող հաշվի և միջնորդավճարի մնացորդի նախնական ստուգում {#_1-preflight-the-endpoint-authority-and-fee-balance}

Նախ կարդացեք հերթի ընթացիկ պատկերը, ապա հաստատեք, որ լիազորող հաշվի՝ միջնորդավճարի համար նախատեսված մնացորդը տեսանելի է։

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

Կանգ առեք, եթե հաշիվը կամ միջնորդավճարի մնացորդը բացակայում է։ Վավեր հրահանգը չի կարող անցնել միջնորդավճարի ստուգումը, երբ դրա լիազորող հաշիվը չի կարող վճարել։

### 2. Միջնորդավճարի հաշվարկում, ստորագրում և մեկ անգամ ուղարկում {#_2-quote-sign-and-submit-once}

CLI-ն ճշգրիտ չստորագրված բովանդակությունն ուղարկում է միջնորդավճարի գնահատման համար, վճարման ընդունված մտադրությունը կապում գործարքին, ստորագրում և ուղարկում։ JSON ռեժիմը միասին վերադարձնում է գործարքի հեշը, ստորագրված գործարքը և ընդունված գնահատումը։

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

Այս օրինակում մի օգտագործեք `--no-wait`։ Հրամանը սպասում է հաստատմանը, նախքան հաջող անդորրագիրը գրելը։

### 3. Սպասում մշակման շղթայի վերջնական վիճակին {#_3-wait-for-terminal-pipeline-state}

Հաջողության մասին եզրակացություն մի արեք HTTP ընդունումից կամ հերթում ընդունվելուց. օգտագործեք կարգավիճակի տիպավորված օժանդակ հրամանը։ `--wait`-ով հրամանը հարցում է անում ամբողջ ցանցին և հաջողվում է միայն այն դեպքում, երբ գործարքն Applied է։

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected`-ը և `Expired`-ը վերջնական ձախողումներ են, ոչ թե կրկնափորձով շտկվող հաջող վիճակներ։ Գործարքը փոխելուց կամ վերակառուցելուց առաջ գրանցեք դրանց պատճառը։

### 4. Պահպանված գործարքի ընթերցում {#_4-read-the-stored-transaction}

Մշակման շղթայի կարգավիճակը ցույց է տալիս, թե արդյոք մշակումն ավարտվել է։ Գործարքի հարցումը հաստատում է, որ ընդունված գործարքը պահվում է նույն հեշով։

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

Էքսփլորերը նույն գործարքի երկրորդ, միայն ընթերցման ներկայացումն է։ Այն հեշը գրում է մեծատառերով և ստուգիչ գումարով՝ `hash:<HEX>#<CHECKSUM>`։

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Ձեր սեփական հրահանգներն ուղարկելու համար դրանց JSON զանգվածը փոխանցեք `tx stdin`-ին։ CLI-ի գրելու ցանկացած հրաման `--emit-instructions` ավելացնելու դեպքում տպում է իր հրահանգները՝ ուղարկելու փոխարեն, իսկ `--stdin-instructions`-ը մուտքից փոխանցված հրահանգները տեղադրում է հրամանի սեփական հրահանգներից առաջ։ Այս օրինակը երկու հրահանգ է ուղարկում մեկ ատոմար գործարքում՝

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

Վիճակը փոխող հրահանգի դեպքում վերջում հարցումով կարդացեք փոփոխված օբյեկտը։ [Մետատվյալներ](./metadata.md), [Փոխարինելի ակտիվներ](./fungible-assets.md) և [NFT-ներ](./nfts.md) օրինակները ներառում են գործողությունից հետո վիճակի այդ ընթերցումները։

## Ստուգում {#verify}

Ստուգեք, որ երեք գրառումներն էլ համընկնում են նույն հեշի վրա, և որ բլոկների դիտարկիչը հաղորդում է `Committed`, այլ ոչ թե `Rejected`:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

Ուղարկման անդորրագիրն ու վերջնական կարգավիճակը պահեք որպես թեստի վկայություն։ Դրանք պարունակում են գործարքի հանրային տվյալներ, ոչ թե ստորագրման բանալին։

## Խնդիրների լուծում {#troubleshooting}

- HTTP `202`-ը կամ հերթում գտնվելու կարգավիճակն ապացուցում է միայն ընդունումը։ Շարունակեք պարբերաբար հարցնել տիպավորված կարգավիճակը, մինչև այն դառնա Applied, Rejected կամ Expired, կամ մինչև սպառվի սահմանափակ սպասման ժամանակը։
- Եթե ուղարկման ժամանակը սպառվում է հեշը վերադարձնելուց հետո, նոր գործարք կառուցելուց առաջ հարցում արեք այդ հեշով։ Կուրորեն կրկին ուղարկելն ստեղծում է գնահատված և ստորագրված նոր բովանդակություն։
- Վճարումը, որը չպետք է կրկնակի ուղարկվի, ստորագրեք `tx prepare --journal <DIR> < instructions.json`-ով, ապա ուղարկեք `tx submit --journal <DIR>`-ով։ Ընդհատումից հետո `tx resume`-ը հետևում է նույն ստորագրված գործարքին և երբեք նորը չի ուղարկում։
- Միջնորդավճարի գնահատումը կարող է մերժվել մինչև ստորագրումը։ Ստուգեք `--fee-payer authority`-ն, լիազորող հաշվի XOR մնացորդը և ցանցի ID-ն։
- `Rejected`-ը սովորաբար մատնանշում է հրահանգի վավերացման, թույլտվությունների, միջնորդավճարների կամ հնացած վիճակի խնդիր։ Այն ձախողված կատարման ամրագրված վկայություն է և չպետք է դիտարկվի որպես փոխադրման մակարդակի կրկնափորձի առիթ։
- Applied-ից անմիջապես հետո էքսփլորերի `404`-ը կարող է նշանակել, որ հանգույցը, որին դիմել եք, մեկ բլոկով հետ է մնացել։ Կրկնեք ընթերցումը. գործարքը նորից մի ուղարկեք։
- Եթե արտոնյալ հրահանգն աշխատում է գեներացված տեղային ցանցում, բայց Taira-ն մերժում է այն, ստացեք Taira-ի ճշգրիտ թույլտվությունը կամ կառավարմամբ հատկացվող անվանատարածքը։ Տեղային արդյունքը հանրային ցանցում լիազորություն չի տալիս։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Գործարքների ուղարկման և միջնորդավճարի գնահատման իրականացումը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Գործարքների հաստատման իրականացումը և թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [Գործարքներ](/hy/blockchain/transactions.md)
- [CLI-ի ուղեցույց](/hy/get-started/operate-iroha-via-cli.md)
- [Torii-ի վերջնակետեր](/hy/reference/torii-endpoints.md)
