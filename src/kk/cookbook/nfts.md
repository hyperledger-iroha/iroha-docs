---
translation_locale: kk
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## Нәтиже {#outcome}

Taira желісіндегі NFT күйін қарап шығыңыз, содан кейін жасалған жергілікті желіде бірегей NFT нысанын тіркеңіз, жаңартыңыз, аударыңыз және сұраңыз. Бұл процесте толық `name$domain.dataspace` түріндегі NFT ID-і және иелердің канондық I105 ID мәндері пайдаланылады.

## Алғышарттар {#prerequisites}

- `curl`, `jq` және ағымдағы `iroha`, `kagami` және `musubi` екілік файлдары.
- Taira желісіне тек оқу үшін қол жеткізу.
- Жазу үшін [Iroha желісін іске қосу](/kk/get-started/launch-iroha.md) бетінен алынған, `./localnet/client.toml` файлы және `http://127.0.0.1:8080` мекенжайындағы Torii қызметі бар жасалған жергілікті желі.

## Қадамдар {#steps}

### 1. Жалпыға ашық Taira жинағын қарап шығу {#_1-inspect-the-public-taira-collection}

Бос бет — сәтті оқу: ол сұралған бетте көрінетін NFT жоқ екенін білдіреді.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT — сандық баланстар емес, бірегей жазбалар. Олардың ID-і, бір иесі және JSON мәндерінің ықшам сөздігі болады. Жинақ бұл сөздікті `metadata` деп, ал NFT жазбасы мен `iroha` CLI оны `content` деп атайды.

### 2. Жергілікті ие ID-лерін дайындау {#_2-prepare-local-owner-ids}

NFT доменге тиесілі, ал домен иесі онда NFT тіркей алады. Жергілікті клиент аккаунты үшін домен алыңыз:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Клиенттің аккаунт ID-ін оның жеке кілтін ашпай алып, содан кейін NFT қабылдайтын екінші аккаунтты жасаңыз:

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

Осы желіде басқа мысалды орындап қойған болсаңыз, `musubi`, `kagami` және `account register` пәрмендерін өткізіп жіберіп, тек айнымалыларды орнатыңыз.

`$` айырғышы NFT мәтіндік пішімінің бөлігі. Домен мен деректер кеңістігін білдіретін `docs.universal` жұрнағын толық сақтаңыз.

### 3. NFT-ді бастапқы мазмұнымен тіркеу {#_3-register-the-nft-with-initial-content}

CLI бастапқы JSON нысанын стандартты кірістен оқиды. Ағымдағы уәкілетті аккаунт иеге айналады.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Мазмұн картасын жаңарту {#_4-update-the-content-map}

Метадеректер мәндері — JSON. Кілтті орнату тек сол бір жазбаны қосады немесе алмастырады; ол бүкіл NFT жазбасын алмастырмайды.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Иелік құқығын аудару {#_5-transfer-ownership}

Екі аккаунттың да канондық I105 ID мәндерін беріңіз. Бүркеншік атты `--from` немесе `--to` ретінде пайдаланбас бұрын анықтау керек.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Рұқсат шекарасы

Дәл сол пәрмендер Taira желісінде `taira.client.toml` файлымен және аккаунтыңыз сонда жалға алған доменмен жұмыс істейді. Доменге немесе NFT нысанына ие емес аккаунтқа нақты рұқсат қажет: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` немесе `CanModifyNftMetadata`.

:::

### 6. NFT нысандарын келісімшартта пайдалану {#_6-use-nfts-in-a-contract}

Келісімшарт иелік ететін процестер үшін Kotodama типтелген NFT хост шақыруларын ұсынады. Бұл мысал NFT тіркейді, оны аударады, мазмұнын жаңартады және алып тастайды:

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

Екі тұрақты аккаунт ID мәні — сынақ мәндері. Олар CLI қадамдарындағы `CURRENT_OWNER` және `NEW_OWNER` емес. Қолданба келісімшартында аккаунттарды аргумент ретінде алыңыз, содан кейін оны [Смарт-келісімшарттар](./smart-contracts.md) беті бойынша компиляциялап, сынап, орналастырып, шақырыңыз. Келісімшарт тізілімде өз аккаунты ретінде әрекет етеді, сондықтан сол аккаунтқа домен мен NFT бойынша өкілеттік қажет.

## Тексеру {#verify}

NFT нысанын тікелей оқып, оның иесі өзгергенін, ал мазмұны өзімен бірге қалғанын тексеріңіз:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Аккаунт иелік ететін әрбір NFT нысанын табу үшін жинақты сүзіңіз:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Ақауларды жою {#troubleshooting}

- NFT ID-ін әрқашан толық `name$domain.dataspace` түрінде жазыңыз. Қабықшада `$` таңбасы ашылмауы үшін оны бірлік тырнақшаға алыңыз.
- Дәл сол NFT ID-ін қайта тіркеу қабылданбайды. Жаңа жергілікті желіні пайдаланыңыз немесе басқа жазба үшін жаңа тұрақты ID таңдаңыз.
- Метадеректер кірісі стандартты кірістегі жарамды JSON болуы тиіс. JSON тырнақшаларынсыз қабықша жолы метадеректер мәні болып саналмайды.
- Ағымдағы иеден басқа есептік жазба қол қойған аударымға NFT доменіне иелік ету немесе нақты `CanTransferNft` рұқсатын беру қажет; `--from` мәнін өзгерту қол қоюшыны өзгертпейді.
- Аудару тек `owned_by` өрісін өзгертеді. Метадеректерді жаңарту мен тіркеуден шығару домен иесінде немесе сол NFT үшін `CanModifyNftMetadata` не `CanUnregisterNft` рұқсаты бар есептік жазбада қалады; жаңа ие оны әрі қарай аудара алады.
- Taira бос NFT жинағын қайтаруы мүмкін. `items: []` мәнін NFT нұсқаулары қолжетімсіз екенінің дәлелі деп қарамаңыз.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі NFT интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Бекітілген коммиттегі Kotodama NFT хост шақыруларының тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Бекітілген коммиттегі Kotodama NFT өмірлік циклінің нақты сынақ деректері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Бекітілген бастапқы код нұсқасындағы Kotodama құжаттама мысалдарының тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/kk/blockchain/nfts.md)
- [Метадеректер](/kk/blockchain/metadata.md)
- [Нұсқаулар](/kk/blockchain/instructions.md)
- [Рұқсат токендері](/kk/reference/permissions.md)
