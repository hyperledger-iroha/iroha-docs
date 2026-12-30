---
translation_locale: ru
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "Документация"
  tagline: "Узнайте, как работает реестр, запустите собственную сеть и создавайте решения на SORA Nexus"
  image:
    src: /icon.svg
    alt: "Логотип Hyperledger Iroha 3"
  actions:
    - theme: brand
      text: "Начать"
      link: /ru/get-started/
    - theme: alt
      text: "Как это работает"
      link: /ru/blockchain/iroha-explained

journey:
  title: "От подписи до окончательного состояния"
  details: "Любое изменение реестра проходит один и тот же путь. Проследите за транзакцией в сети или выберите шаг, чтобы рассмотреть его подробнее."
  steps:
    - title: "Клиент подписывает транзакцию и отправляет её в Torii — сетевой шлюз узла."
    - title: "Torii проверяет подпись, сеть и лимиты, а затем ставит транзакцию в очередь."
    - title: "Лидер Sumeragi берёт транзакции из очереди и предлагает следующий блок комитету валидаторов."
    - title: "Валидаторы исполняют блок, голосуют и фиксируют его. Мировое состояние меняется, а Kura сохраняет блок."
    - title: "События сообщают о зафиксированном результате, и клиент узнаёт, что его транзакция окончательна."

capabilities:
  title: "Возможности Iroha"
  details: "Все области платформы и страницы, на которых о них рассказано."
  groups:
    - crest: sumeragi
      title: "Консенсус и масштабирование"
      items:
        - title: "Консенсус Sumeragi"
          link: /ru/blockchain/consensus
        - title: "Полосы и пространства данных"
          link: /ru/blockchain/lanes-and-dataspaces
        - title: "Валидаторы и стейкинг"
          link: /ru/blockchain/staking
        - title: "Мировое состояние и хранение блоков"
          link: /ru/blockchain/world
    - crest: asset
      title: "Активы и записи"
      items:
        - title: "Активы"
          link: /ru/blockchain/assets
        - title: "NFT"
          link: /ru/blockchain/nfts
        - title: "Активы реального мира"
          link: /ru/blockchain/rwas
        - title: "Финансовые инструменты"
          link: /ru/blockchain/financial-instruments
    - crest: account
      title: "Аккаунты и доступ"
      items:
        - title: "Аккаунты и псевдонимы"
          link: /ru/blockchain/accounts
        - title: "Домены"
          link: /ru/blockchain/domains
        - title: "Разрешения и роли"
          link: /ru/blockchain/permissions
        - title: "Аккаунты с мультиподписью"
          link: /ru/cookbook/multisig
    - crest: ivm
      title: "Контракты и автоматизация"
      items:
        - title: "Смарт-контракты"
          link: /ru/blockchain/smart-contracts
        - title: "Триггеры"
          link: /ru/blockchain/triggers
        - title: "События"
          link: /ru/blockchain/events
        - title: "Пакеты Musubi"
          link: /ru/guide/tutorials/musubi
    - crest: bank
      title: "Платежи и расчёты"
      items:
        - title: "Платежи"
          link: /ru/blockchain/payments
        - title: "Встроенный эскроу"
          link: /ru/blockchain/escrow
        - title: "Расчёты между пространствами данных"
          link: /ru/get-started/atomic-private-settlement
        - title: "Комиссии за счёт спонсора"
          link: /ru/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "Приватность и доказательства"
      items:
        - title: "Анонимные транзакции"
          link: /ru/blockchain/anonymous-transactions
        - title: "Приватные идентификаторы"
          link: /ru/blockchain/ram-lfe
        - title: "Доказательства исполнения FastPQ"
          link: /ru/blockchain/fastpq
    - crest: parliament
      title: "Управление и эксплуатация"
      items:
        - title: "Парламент и обновления без остановки сети"
          link: /ru/blockchain/governance
        - title: "Создание и запуск сети"
          link: /ru/guide/configure/peer-management
        - title: "Конфигурация"
          link: /ru/guide/configure/overview
        - title: "Метрики"
          link: /ru/guide/advanced/metrics
    - crest: bridge
      title: "Сервисы SORA Nexus"
      items:
        - title: "Облако, хранение и стриминг"
          link: /ru/blockchain/sora-nexus-services
        - title: "Мосты в другие сети"
          link: /ru/blockchain/interoperability
        - title: "Звонки Kaigi"
          link: /ru/guide/tutorials/kaigi
        - title: "Подключение кошельков"
          link: /ru/cookbook/wallet-connect
    - crest: norito
      title: "Инструменты разработчика"
      items:
        - title: "SDK для шести платформ"
          link: /ru/guide/tutorials/
        - title: "API Torii"
          link: /ru/reference/torii-endpoints
        - title: "Формат данных Norito"
          link: /ru/reference/norito
        - title: "Клиент командной строки"
          link: /ru/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "Разработка на Iroha 3 / SORA Nexus"
  details: "Начните с тестовой сети Taira, изучите текущий порядок обработки транзакций и создавайте приложения с помощью практических рецептов."
  primaryAction:
    text: "Начать с Taira"
    link: /ru/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "Перейти к рецептам"
    link: /ru/cookbook/
  recipes:
    title: "Популярные рецепты"
    items:
      - title: "Отправка и проверка транзакции"
        link: /ru/cookbook/submit-and-verify-transactions
      - title: "Перевод взаимозаменяемых активов"
        link: /ru/cookbook/fungible-assets
      - title: "Запрос состояния реестра"
        link: /ru/cookbook/query-ledger-state
      - title: "Получение потока событий"
        link: /ru/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "Начало работы"
    details: "Соберите текущее рабочее пространство, запустите локальную сеть и начните работать с CLI Iroha 3"
    link: /ru/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "Руководство"
    details: "SDK, рекомендации, конфигурация, безопасность и рабочие процессы операторов"
    link: /ru/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "Архитектура"
    details: "Разберитесь в Torii, Sumeragi, Norito, IVM и модели пространств данных SORA Nexus"
    link: /ru/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "Справочник"
    details: "Актуальные справочные страницы о бинарных файлах, генезисе, Torii и совместимости"
    link: /ru/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha является частью <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. Узнайте больше на <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
