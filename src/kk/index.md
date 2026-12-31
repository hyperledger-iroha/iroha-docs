---
translation_locale: kk
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "Құжаттама"
  tagline: "Тізілімнің қалай жұмыс істейтінін біліңіз, өз желіңізді іске қосыңыз және SORA Nexus негізінде қолданбалар жасаңыз"
  image:
    src: /icon.svg
    alt: "Hyperledger Iroha 3 логотипі"
  actions:
    - theme: brand
      text: "Бастау"
      link: /kk/get-started/
    - theme: alt
      text: "Қалай жұмыс істейтінін көру"
      link: /kk/blockchain/iroha-explained

journey:
  title: "Қолтаңбадан түпкілікті күйге дейін"
  details: "Тізілімдегі әрбір өзгеріс бірдей жолдан өтеді. Бір транзакцияның желідегі жолын бақылаңыз немесе жақынырақ қарау үшін қадамды таңдаңыз."
  steps:
    - title: "Клиент транзакцияға қол қойып, оны түйіннің желілік шлюзіне — Torii-ге жібереді."
    - title: "Torii қолтаңбаны, желіні және шектеулерді тексеріп, транзакцияны кезекке қояды."
    - title: "Sumeragi көшбасшысы кезектегі транзакцияларды алып, валидаторлар комитетіне келесі блокты ұсынады."
    - title: "Валидаторлар блокты орындап, дауыс береді және оны бекітеді. Жаһандық күй өзгереді, ал Kura блокты сақтайды."
    - title: "Оқиғалар бекітілген нәтижені хабарлайды, ал клиент өз транзакциясының түпкілікті екенін біледі."

capabilities:
  title: "Iroha мүмкіндіктері"
  details: "Платформаның барлық саласы және оларды түсіндіретін беттер."
  groups:
    - crest: sumeragi
      title: "Консенсус және масштабтау"
      items:
        - title: "Sumeragi консенсусы"
          link: /kk/blockchain/consensus
        - title: "Жолақтар және деректер кеңістіктері"
          link: /kk/blockchain/lanes-and-dataspaces
        - title: "Валидаторлар және стейкинг"
          link: /kk/blockchain/staking
        - title: "Жаһандық күй және блоктарды сақтау"
          link: /kk/blockchain/world
    - crest: asset
      title: "Активтер мен жазбалар"
      items:
        - title: "Активтер"
          link: /kk/blockchain/assets
        - title: "NFT-лер"
          link: /kk/blockchain/nfts
        - title: "Нақты әлем активтері"
          link: /kk/blockchain/rwas
        - title: "Қаржы құралдары"
          link: /kk/blockchain/financial-instruments
    - crest: account
      title: "Аккаунттар мен қолжетімділік"
      items:
        - title: "Аккаунттар мен бүркеншік аттар"
          link: /kk/blockchain/accounts
        - title: "Домендер"
          link: /kk/blockchain/domains
        - title: "Рұқсаттар мен рөлдер"
          link: /kk/blockchain/permissions
        - title: "Көп қолтаңбалы аккаунттар"
          link: /kk/cookbook/multisig
    - crest: ivm
      title: "Келісімшарттар және автоматтандыру"
      items:
        - title: "Смарт-келісімшарттар"
          link: /kk/blockchain/smart-contracts
        - title: "Триггерлер"
          link: /kk/blockchain/triggers
        - title: "Оқиғалар"
          link: /kk/blockchain/events
        - title: "Musubi пакеттері"
          link: /kk/guide/tutorials/musubi
    - crest: bank
      title: "Төлемдер және есеп айырысу"
      items:
        - title: "Төлемдер"
          link: /kk/blockchain/payments
        - title: "Кіріктірілген эскроу"
          link: /kk/blockchain/escrow
        - title: "Деректер кеңістіктері арасындағы есеп айырысу"
          link: /kk/get-started/atomic-private-settlement
        - title: "Демеуші төлейтін комиссиялар"
          link: /kk/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "Құпиялық және дәлелдемелер"
      items:
        - title: "Анонимді транзакциялар"
          link: /kk/blockchain/anonymous-transactions
        - title: "Құпия идентификаторлар"
          link: /kk/blockchain/ram-lfe
        - title: "FastPQ орындау дәлелдемелері"
          link: /kk/blockchain/fastpq
    - crest: parliament
      title: "Басқару және пайдалану"
      items:
        - title: "Парламент және желіні тоқтатпай жаңарту"
          link: /kk/blockchain/governance
        - title: "Желіні құру және іске қосу"
          link: /kk/guide/configure/peer-management
        - title: "Конфигурация"
          link: /kk/guide/configure/overview
        - title: "Метрикалар"
          link: /kk/guide/advanced/metrics
    - crest: bridge
      title: "SORA Nexus қызметтері"
      items:
        - title: "Бұлт, сақтау және стриминг"
          link: /kk/blockchain/sora-nexus-services
        - title: "Басқа блокчейндерге көпірлер"
          link: /kk/blockchain/interoperability
        - title: "Kaigi қоңыраулары"
          link: /kk/guide/tutorials/kaigi
        - title: "Әмияндарды қосу"
          link: /kk/cookbook/wallet-connect
    - crest: norito
      title: "Әзірлеуші құралдары"
      items:
        - title: "Алты платформаға арналған SDK-лар"
          link: /kk/guide/tutorials/
        - title: "Torii API"
          link: /kk/reference/torii-endpoints
        - title: "Norito деректер пішімі"
          link: /kk/reference/norito
        - title: "Пәрмен жолы клиенті"
          link: /kk/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "Iroha 3 / SORA Nexus негізінде қолданба жасау"
  details: "Taira сынақ желісінен бастаңыз, транзакцияларды өңдеудің қазіргі барысымен танысыңыз және қолданбалар жасау үшін нақты мысалдарды пайдаланыңыз."
  primaryAction:
    text: "Taira желісінен бастау"
    link: /kk/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "Мысалдарды шолу"
    link: /kk/cookbook/
  recipes:
    title: "Танымал мысалдар"
    items:
      - title: "Транзакцияны жіберу және тексеру"
        link: /kk/cookbook/submit-and-verify-transactions
      - title: "Өзара алмастырылатын активтерді аудару"
        link: /kk/cookbook/fungible-assets
      - title: "Тізілім күйін сұрау"
        link: /kk/cookbook/query-ledger-state
      - title: "Оқиғалар ағынын алу"
        link: /kk/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "Жұмысты бастау"
    details: "Ағымдағы жұмыс кеңістігін құрастырып, жергілікті желіні іске қосыңыз және Iroha 3 CLI-ді пайдалана бастаңыз"
    link: /kk/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "Нұсқаулық"
    details: "SDK-ларды, үздік тәжірибелерді, конфигурация мен қауіпсіздік материалдарын және оператордың жұмыс процестерін табыңыз"
    link: /kk/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "Архитектура"
    details: "Torii, Sumeragi, Norito, IVM және SORA Nexus деректер кеңістіктерінің моделімен танысыңыз"
    link: /kk/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "Анықтама"
    details: "Бинарлық файлдар, генезис, Torii және үйлесімділік туралы өзекті анықтамалық беттерді қараңыз"
    link: /kk/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>-тың бір бөлігі болып табылады. Толығырақ мәліметті мына жерде біліңіз: <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
