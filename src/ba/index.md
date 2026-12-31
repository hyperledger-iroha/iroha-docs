---
translation_locale: ba
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "Документация"
  tagline: "Реестрҙың нисек эшләүен өйрәнегеҙ, үҙ селтәрегеҙҙе эшләтеп ебәрегеҙ һәм SORA Nexus нигеҙендә ҡушымталар төҙөгөҙ"
  image:
    src: /icon.svg
    alt: "Hyperledger Iroha 3 логотибы"
  actions:
    - theme: brand
      text: "Башлау"
      link: /ba/get-started/
    - theme: alt
      text: "Нисек эшләүен ҡарау"
      link: /ba/blockchain/iroha-explained

journey:
  title: "Ҡултамғанан һуңғы торошҡа тиклем"
  details: "Реестрҙағы һәр үҙгәреш бер үк юлды үтә. Бер транзакцияның селтәр аша үтеүен күҙәтегеҙ йәки яҡыныраҡ ҡарау өсөн берәй аҙымды һайлағыҙ."
  steps:
    - title: "Клиент транзакцияға ҡул ҡуя һәм уны төйөндөң селтәр шлюзына — Torii-ға ебәрә."
    - title: "Torii ҡултамғаны, селтәрҙе һәм сикләүҙәрҙе тикшерә, шунан транзакцияны сиратҡа ҡуя."
    - title: "Sumeragi лидеры сираттағы транзакцияларҙы ала һәм валидаторҙар комитетына киләһе блокты тәҡдим итә."
    - title: "Валидаторҙар блокты башҡара, тауыш бирә һәм уны раҫлай. Глобаль торош үҙгәрә, ә Kura блокты һаҡлай."
    - title: "Ваҡиғалар раҫланған һөҙөмтә тураһында хәбәр итә, һәм клиент үҙ транзакцияһының тамамланғанын белә."

capabilities:
  title: "Iroha мөмкинлектәре"
  details: "Платформаның бөтә өлкәләре һәм уларҙы аңлатҡан биттәр."
  groups:
    - crest: sumeragi
      title: "Консенсус һәм масштаблау"
      items:
        - title: "Sumeragi консенсусы"
          link: /ba/blockchain/consensus
        - title: "Һыҙаттар һәм мәғлүмәт киңлектәре"
          link: /ba/blockchain/lanes-and-dataspaces
        - title: "Валидаторҙар һәм стейкинг"
          link: /ba/blockchain/staking
        - title: "Глобаль торош һәм блоктарҙы һаҡлау"
          link: /ba/blockchain/world
    - crest: asset
      title: "Активтар һәм яҙмалар"
      items:
        - title: "Активтар"
          link: /ba/blockchain/assets
        - title: "NFT-лар"
          link: /ba/blockchain/nfts
        - title: "Реаль донъя активтары"
          link: /ba/blockchain/rwas
        - title: "Финанс инструменттары"
          link: /ba/blockchain/financial-instruments
    - crest: account
      title: "Аккаунттар һәм инеү хоҡуҡтары"
      items:
        - title: "Аккаунттар һәм псевдонимдар"
          link: /ba/blockchain/accounts
        - title: "Домендар"
          link: /ba/blockchain/domains
        - title: "Рөхсәттәр һәм ролдәр"
          link: /ba/blockchain/permissions
        - title: "Күп ҡултамғалы аккаунттар"
          link: /ba/cookbook/multisig
    - crest: ivm
      title: "Контракттар һәм автоматлаштырыу"
      items:
        - title: "Смарт-контракттар"
          link: /ba/blockchain/smart-contracts
        - title: "Триггерҙар"
          link: /ba/blockchain/triggers
        - title: "Ваҡиғалар"
          link: /ba/blockchain/events
        - title: "Musubi пакеттары"
          link: /ba/guide/tutorials/musubi
    - crest: bank
      title: "Түләүҙәр һәм иҫәпләшеү"
      items:
        - title: "Түләүҙәр"
          link: /ba/blockchain/payments
        - title: "Платформаға индерелгән эскроу"
          link: /ba/blockchain/escrow
        - title: "Мәғлүмәт киңлектәре араһында иҫәпләшеү"
          link: /ba/get-started/atomic-private-settlement
        - title: "Спонсор түләгән комиссиялар"
          link: /ba/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "Конфиденциаллек һәм иҫбатлауҙар"
      items:
        - title: "Аноним транзакциялар"
          link: /ba/blockchain/anonymous-transactions
        - title: "Конфиденциаль идентификаторҙар"
          link: /ba/blockchain/ram-lfe
        - title: "FastPQ башҡарыу иҫбатлауҙары"
          link: /ba/blockchain/fastpq
    - crest: parliament
      title: "Идара итеү һәм эксплуатациялау"
      items:
        - title: "Парламент һәм селтәрҙе туҡтатмай яңыртыу"
          link: /ba/blockchain/governance
        - title: "Селтәр булдырыу һәм эшләтеп ебәреү"
          link: /ba/guide/configure/peer-management
        - title: "Конфигурация"
          link: /ba/guide/configure/overview
        - title: "Метрикалар"
          link: /ba/guide/advanced/metrics
    - crest: bridge
      title: "SORA Nexus сервистары"
      items:
        - title: "Болот, һаҡлау һәм стриминг"
          link: /ba/blockchain/sora-nexus-services
        - title: "Башҡа блокчейндарға күперҙәр"
          link: /ba/blockchain/interoperability
        - title: "Kaigi шылтыратыуҙары"
          link: /ba/guide/tutorials/kaigi
        - title: "Янсыҡтарҙы тоташтырыу"
          link: /ba/cookbook/wallet-connect
    - crest: norito
      title: "Программистар өсөн ҡоралдар"
      items:
        - title: "Алты платформа өсөн SDK-лар"
          link: /ba/guide/tutorials/
        - title: "Torii API"
          link: /ba/reference/torii-endpoints
        - title: "Norito мәғлүмәт форматы"
          link: /ba/reference/norito
        - title: "Команда юлы клиенты"
          link: /ba/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "Iroha 3 / SORA Nexus нигеҙендә ҡушымталар төҙөү"
  details: "Taira һынау селтәренән башлағыҙ, транзакцияларҙы эшкәртеүҙең хәҙерге барышы менән танышығыҙ һәм ҡушымталар төҙөү өсөн аныҡ миҫалдарҙы ҡулланығыҙ."
  primaryAction:
    text: "Taira селтәренән башлау"
    link: /ba/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "Миҫалдарҙы ҡарау"
    link: /ba/cookbook/
  recipes:
    title: "Популяр миҫалдар"
    items:
      - title: "Транзакция ебәреү һәм тикшереү"
        link: /ba/cookbook/submit-and-verify-transactions
      - title: "Үҙ-ара алмаштырыла торған активтарҙы күсереү"
        link: /ba/cookbook/fungible-assets
      - title: "Реестр торошон һоратыу"
        link: /ba/cookbook/query-ledger-state
      - title: "Ваҡиғалар ағымын алыу"
        link: /ba/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "Эш башлау"
    details: "Ағымдағы эш киңлеген йыйығыҙ, локаль селтәрҙе эшләтеп ебәрегеҙ һәм Iroha 3 CLI-ҙы ҡуллана башлағыҙ"
    link: /ba/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "Ҡулланма"
    details: "SDK-ларҙы, иң яҡшы тәжрибәләрҙе, конфигурация һәм хәүефһеҙлек материалдарын, операторҙың эш процестарын табығыҙ"
    link: /ba/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "Архитектура"
    details: "Torii, Sumeragi, Norito, IVM һәм SORA Nexus мәғлүмәт киңлектәре моделе менән танышығыҙ"
    link: /ba/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "Белешмә"
    details: "Бинар файлдар, генезис, Torii һәм ярашлылыҡ буйынса ғәмәлдәге белешмә биттәрен ҡарағыҙ"
    link: /ba/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha өлөшө булып тора <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. Күберәк белер өсөн: <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
