---
translation_locale: ba
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## Һөҙөмтә {#outcome}

Taira-ла NFT торошон ҡарап сығығыҙ, шунан үҙегеҙ булдырған локаль селтәрҙә уникаль NFT теркәгеҙ, уны яңыртығыҙ, күсерегеҙ һәм уҡыу һорауын ебәрегеҙ. Был ғәмәлдәрҙә NFT өсөн тулы `name$domain.dataspace` рәүешендәге ID һәм хужаларҙың каноник I105 ID ҡиммәттәре ҡулланыла.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- `curl`, `jq` һәм `iroha`, `kagami`, `musubi` башҡарылма файлдарының ағымдағы версиялары.
- Taira-ла уҡыу хоҡуғы ғына.
- Яҙыу өсөн — [Iroha-ны эшләтеп ебәреү](/ba/get-started/launch-iroha.md) бүлеге буйынса булдырылған локаль селтәр, уның `./localnet/client.toml` файлы һәм `http://127.0.0.1:8080` адресында эшләгән Torii.

## Аҙымдар {#steps}

### 1. Taira-лағы асыҡ коллекцияны ҡарау {#_1-inspect-the-public-taira-collection}

Буш бит — уҡыуҙың уңышлы һөҙөмтәһе. Ул һоралған биттә һеҙгә күренгән NFT булмауын аңлата.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT — уникаль яҙмалар, улар һан менән күрһәтелгән баланс түгел. Һәр яҙманың ID-һы, бер хужаһы һәм JSON ҡиммәттәренән торған бәләкәй һүҙлеге бар. Коллекцияла был һүҙлек `metadata` тип, ә NFT яҙмаһында һәм `iroha` CLI интерфейсында `content` тип атала.

### 2. Хужаларҙың локаль ID ҡиммәттәрен әҙерләү {#_2-prepare-local-owner-ids}

NFT доменға ҡарай, һәм домен хужаһы унда NFT теркәй ала. Локаль клиент аккаунты өсөн домен алығыҙ:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Клиенттың йәшерен асҡысын күрһәтмәйенсә, аккаунт ID-һын иҫәпләп сығарығыҙ, шунан NFT ҡабул итәсәк икенсе аккаунт булдырығыҙ:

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

Был селтәрҙә башҡа практик миҫалды үтәгән булһағыҙ, `musubi`, `kagami` һәм `account register` командаларын төшөрөп ҡалдырығыҙ, үҙгәреүселәргә генә ҡиммәт бирегеҙ.

`$` айырғысы NFT-ның текст рәүешендәге яҙмаһына инә. Домен менән мәғлүмәт киңлеген күрһәткән `docs.universal` ялғауын тулыһынса һаҡлағыҙ.

### 3. NFT-ны башланғыс эстәлеге менән теркәү {#_3-register-the-nft-with-initial-content}

CLI башланғыс JSON объектын стандарт инеү ағымынан уҡый. Ағымдағы вәкәләтле аккаунт хужа булып китә.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Эстәлек һүҙлеген яңыртыу {#_4-update-the-content-map}

Метамәғлүмәттәрҙең ҡиммәттәре JSON форматында бирелә. Асҡысҡа ҡиммәт биргәндә ошо бер яҙма ғына өҫтәлә йәки алмаштырыла, NFT яҙмаһы тотош алмаштырылмай.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Хужалыҡ хоҡуғын тапшырыу {#_5-transfer-ownership}

Ике аккаунттың да каноник I105 ID ҡиммәттәрен күрһәтегеҙ. Псевдонимды `--from` йәки `--to` ҡиммәте итеп ҡулланыр алдынан уға ярашлы адресты табырға кәрәк.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Рөхсәт сиктәре

Шул уҡ командалар Taira-ла `taira.client.toml` файлы һәм аккаунтығыҙ унда ҡуртымға алған домен менән дә эшләй. Доменға йәки NFT-ға эйә булмаған аккаунтҡа тейешле ғәмәл өсөн аныҡ рөхсәт кәрәк. Ул — `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` йәки `CanModifyNftMetadata`.

:::

### 6. Контрактта NFT ҡулланыу {#_6-use-nfts-in-a-contract}

Контракт үҙе идара иткән процестар өсөн Kotodama NFT менән эшләүсе, типтары билдәләнгән хост функцияларын саҡырыу мөмкинлеген бирә. Был миҫалда NFT теркәлә, күсерелә, эстәлеге яңыртыла һәм үҙе юйыла:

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

Алдан бирелгән ике аккаунттың ID ҡиммәттәре һынау өсөн тәғәйенләнгән. Улар CLI буйынса аҙымлап бирелгән миҫалдағы `CURRENT_OWNER` һәм `NEW_OWNER` түгел. Ҡушымта контрактында аккаунттарҙы аргумент итеп алығыҙ, шунан [Смарт-контракттар](./smart-contracts.md) бүлеге буйынса уны компиляциялағыҙ, һынағыҙ, йәйелдерегеҙ һәм саҡырығыҙ. Контракт реестрҙа үҙ аккаунты исеменән эш итә, шуға күрә был аккаунтҡа домен һәм NFT менән идара итеү вәкәләте кәрәк.

## Тикшереү {#verify}

NFT-ны туранан-тура уҡығыҙ һәм хужаһының үҙгәреүен, ә эстәлегенең уға беркетелгән килеш ҡалыуын тикшерегеҙ:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Аккаунтҡа ҡараған бөтә NFT яҙмаларын табыу өсөн коллекцияны фильтрлағыҙ:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Проблемаларҙы хәл итеү {#troubleshooting}

- NFT ID-һын һәр ваҡыт тулы `name$domain.dataspace` рәүешендә яҙығыҙ. Команда интерпретаторы `$` билдәһен үҙгәреүсенең ҡиммәтенә алмаштырмаһын өсөн яҙманы бер ҡатлы тырнаҡтар эсенә алығыҙ.
- Бер үк NFT ID-һын ҡабаттан теркәү кире ҡағыла. Яңы локаль селтәр ҡулланығыҙ йәки айырым яҙма өсөн үҙгәрмәйәсәк яңы ID һайлағыҙ.
- Метамәғлүмәттәр стандарт инеү ағымына дөрөҫ JSON форматында бирелергә тейеш. Команда интерпретаторында JSON ҡағиҙәләре буйынса тырнаҡ эсенә алынмаған символдар теҙмәһе метамәғлүмәт ҡиммәте булып иҫәпләнмәй.
- Хәҙерге хужанан башҡа иҫәп ҡул ҡуйған күсереү өсөн NFT доменына хужа булыу йәки теүәл `CanTransferNft` рөхсәте кәрәк; `--from` ҡиммәтен үҙгәртеү ҡул ҡуйыусыны үҙгәртмәй.
- Күсереү `owned_by`-ны ғына үҙгәртә. Метамәғлүмәттәрҙе яңыртыу һәм теркәүҙән сығарыу хоҡуғы домен хужаһында йәки был NFT өсөн `CanModifyNftMetadata` йә `CanUnregisterNft` рөхсәте булған иҫәптә ҡала; яңы хужа уны артабан күсерә ала.
- Taira буш NFT коллекцияһын ҡайтара ала. `items: []` яуабын NFT инструкцияларын ҡулланып булмауына иҫбатлау тип ҡабул итмәгеҙ.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммитта NFT өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Беркетелгән коммитта Kotodama аша NFT өсөн хост функцияларын саҡырыу һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Беркетелгән коммитта Kotodama телендә NFT йәшәү циклын теүәл ҡабатлау өсөн һынау мәғлүмәттәре](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Kotodama документацияһы миҫалдарының ҡуйылған commit-тағы һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/ba/blockchain/nfts.md)
- [Метамәғлүмәттәр](/ba/blockchain/metadata.md)
- [Инструкциялар](/ba/blockchain/instructions.md)
- [Рөхсәт токендары](/ba/reference/permissions.md)
