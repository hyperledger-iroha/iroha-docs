---
translation_locale: ba
translation_source: /blockchain/permissions.md
translation_source_hash: 0ab80cd1c579fd9ccf0e29fc1ad5ef2d1647b509cb148f8c7e01e206a65a420d
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Разрешениелар {#permissions}

Хисапҡа блокчейн буйынса төрлө эштәр өсөн рөхсәт билдәләре кәрәк, мәҫәлән, активтарҙы йәшереү йәки яндырыу өсөн.

Йәмәғәт һәм шәхси blockchain-дар ҡулланыусыларға бирелгән рөхсәттәр буйынса айырыла. Йәмәғәт blockchain-да күпселек account-тарҙың permissions йыйылмаһы бер үк. Шәхси blockchain-да тейешле permission асыҡтан-асыҡ бирелмәһә, күпселек account-тар үҙҙәренә бирелгән authority сиктәренән тыш бер нәмә лә эшләй алмай тип иҫәпләнә.

Берәй эште башҡарыуға рөхсәт булыуы аккаунтта тейешле `Permission` барлығын аңлата. Рөхсәттәр туранан-тура йәки рөхсәттәр йыйылмаһын берләштергән [`Role`](#permission-groups-roles) аша бирелә ала. Рөхсәттәр `Grant` instruction менән бирелә. Рөхсәттәрҙең һәм roles-тың ваҡыты бөтмәй; уларҙы `Revoke` instruction менән алып ташлағыҙ.

## Рөхсәт биреү билдәләре {#permission-tokens}

Разрешение токендары - актив башҡарыусы билдәләгән типтағы объекттар. Ҡайһы бер токендар глобаль, мәҫәлән `CanManagePeers`, ә башҡалары иҫәп-хисап ҡаҙнаһы объектына, мәҫәлән, иҫәбкә, активҡа, активтың билдәләмәһенә, доменға, NFT роленә йәки ҡуҙғытыусыға арналған.

Бында төрлө рөхсәт билдәләре өсөн ҡулланылған параметрҙарҙың бер нисә миҫалы:

- Билдәле бер иҫәптең метамәғлүмәттәрен үҙгәртергә рөхсәт биргән токен `account` яланын йөрөтә:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- Билдәле бер актив билдәләмәһенең активтарын күсерергә рөхсәт биргән токен `asset_definition` яланын йөрөтә:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- `CanManagePeers` кеүек глобаль символда ер юҡ:

  ```json
  {}
  ```

### Алдан конфигурацияланған рөхсәт билдәләре {#pre-configured-permission-tokens}

[Reference](/ba/reference/permissions) бүлегендә алдан конфигурацияланған рөхсәт билдәләре исемлеген табырға мөмкин.

## Ирекле төркөмдәр (ойоштороу) {#permission-groups-roles}

Рөхсәт йыйылмаһы роль тип атала. Рөхсәт билдәләренә оҡшаш рәүештә, ролдәр `Grant` инструкцияһы ярҙамында бирелә һәм `Revoke` инструкцияһы ярҙамында кире ҡағыла ала.

Хисапҡа рол биреүҙән алда, роль тәүҙә теркәлергә тейеш.

Бер нисә аккаунт бер үк рөхсәт йыйылмаһын алһа, ролдәр файҙалы. Рольде бер тапҡыр теркәгеҙ, уға рөхсәт бирегеҙ, һуңынан айырым иҫәп-хисап өсөн ролде бирегеҙ йәки кире ҡағығыҙ.

### Яңы ролде теркәгеҙ {#register-a-new-role}

Әйҙәгеҙ, яңы ролде теркәп барайыҡ. Әгәр уға рөхсәт ителһә, ул Mouse иҫәбендәге [ метамәғлүмәткә ](/ba/blockchain/metadata.md) икенсе аккаунтҡа инеү мөмкинлегенә эйә буласаҡ:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
let register_role = Register::role(role);
```

### Роль бирегеҙ {#grant-a-role}

Роль теркәлгәндән һуң, Mouse уны Alice-ға бирә ала:

```rust
let grant_role = Grant::account_role(role_id, alice_id);
let grant_role_tx = TransactionBuilder::new(chain_id, mouse_id)
    .with_instructions([grant_role])
    .sign(mouse_private_key);
```

## Рөхсәтте раҫлаусылар {#permission-validators}

Рөхсәт бар, шуға күрә бары тик тейешле рөхсәт билдәһе булған аккаунттар ғына һаҡланған эште башҡара ала. Дефолт башҡарыусы инструкциялар, һорауҙар һәм экспрессиялар үтәлеү ваҡытында рөхсәтте тикшерә.

Проверкалаусының алдан билдәләнгән өҫкө йөҙө иҫәп-хисап зонаһы буйынса төркөмләнә:

- пирҙар менән идара итеү
- домендар һәм иҫәптәр
- активтар, NFTs, һәм гарантиялар
- триггерҙар
- роле һәм рөхсәттәре
- үтәүсе/эшләү ваҡыты, иҫбатлауҙар, күперҙәр һәм SORA/Nexus модулдәр

Тулы билдәләр исемлеге сығанаҡ менән тәьмин ителгән [Permission Tokens шиғырында](/ba/reference/permissions.md).

### Эшләү ваҡытын раҫлаусы аппараттар {#runtime-validators}

Рөхсәтте тикшереүҙе актив башҡарыусы үтәй. Башланғыс башҡарыусы индерелгән рөхсәт раҫлаусыларҙы һәм токен билдәләрен бирә, ә селтәр ҡулланылған башҡарыусыны яңыртып, сәйәсәтте үҙгәртә ала.

Валидаторҙар раҫлау вердикты бирә. Белешмә биреүсе операция рөхсәт итә ала, уны сәбәп менән кире ҡаға ала, йәки әгәр операция был валидаторҙың сиктәрендә булмаһа, уны ситтә ҡалдыра ала. һайланған судья күрһәтмәләрҙең, һорауҙарҙың һәм белдереүҙәрҙең дауам итеүен хәл итер өсөн ошо ҡарарҙарҙы берләштерә.

Актив билдәләмәһенең хужаһы эш хаҡын иҫәпләү бүлегенә бер генә алыусы өсөн актив сығарырға рөхсәт итә ала. Икенсе алыусы өсөн актив сығарыу һорауының кире ҡағылыуын тикшерегеҙ. Ролдәр аша киңерәк хоҡуҡтар бирелмәгәненә инанығыҙ. Хатта хужаның үҙенә лә ризалыҡ алырға кәрәк булһа, башҡарыусының сәйәсәте актив сығарыуҙың бөтә ысулдарын да үҙ эсенә алырға тейеш.

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## Яҡшы һорауҙар {#supported-queries}

Разрешение билдәләрен һәм ролдәрен һорарға мөмкин.

Рольдәр өсөн һорауҙар:

- [`FindRoles`](/ba/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/ba/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/ba/reference/queries.md#accounts-and-permissions)

Рөхсәт билдәләре өсөн һорауҙар:

- [`FindPermissionsByAccountId`](/ba/reference/queries.md#accounts-and-permissions)
