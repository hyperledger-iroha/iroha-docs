---
translation_locale: uz
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "Hujjatlar"
  tagline: "Reyestr qanday ishlashini bilib oling, o‘z tarmog‘ingizni ishga tushiring va SORA Nexus uchun ilovalar yarating"
  image:
    src: /icon.svg
    alt: "Hyperledger Iroha 3 logotipi"
  actions:
    - theme: brand
      text: "Boshlash"
      link: /uz/get-started/
    - theme: alt
      text: "Qanday ishlashini ko‘rish"
      link: /uz/blockchain/iroha-explained

journey:
  title: "Imzodan yakuniy holatgacha"
  details: "Reyestrdagi har bir o‘zgarish bir xil yo‘lni bosib o‘tadi. Bitta tranzaksiyaning tarmoqdagi yo‘lini kuzating yoki batafsil ko‘rish uchun qadamni tanlang."
  steps:
    - title: "Mijoz tranzaksiyani imzolaydi va uni tugunning tarmoq shlyuzi bo‘lgan Torii xizmatiga yuboradi."
    - title: "Torii imzo, tarmoq va cheklovlarni tekshiradi, so‘ng tranzaksiyani navbatga qo‘yadi."
    - title: "Sumeragi yetakchisi navbatdagi tranzaksiyalarni olib, validatorlar qo‘mitasiga keyingi blokni taklif qiladi."
    - title: "Validatorlar blokni bajaradi, ovoz beradi va uni yakunlaydi. Global holat o‘zgaradi, Kura esa blokni saqlaydi."
    - title: "Hodisalar yakunlangan natijani xabar qiladi va mijoz o‘z tranzaksiyasi uzil-kesil yakunlanganini biladi."

capabilities:
  title: "Iroha imkoniyatlari"
  details: "Platformaning har bir yo‘nalishi va uni tushuntiruvchi sahifa."
  groups:
    - crest: sumeragi
      title: "Konsensus va miqyoslash"
      items:
        - title: "Sumeragi konsensusi"
          link: /uz/blockchain/consensus
        - title: "Yo‘laklar va ma’lumotlar makonlari"
          link: /uz/blockchain/lanes-and-dataspaces
        - title: "Validatorlar va steyking"
          link: /uz/blockchain/staking
        - title: "Global holat va bloklarni saqlash"
          link: /uz/blockchain/world
    - crest: asset
      title: "Aktivlar va yozuvlar"
      items:
        - title: "Aktivlar"
          link: /uz/blockchain/assets
        - title: "NFT-lar"
          link: /uz/blockchain/nfts
        - title: "Real dunyo aktivlari"
          link: /uz/blockchain/rwas
        - title: "Moliyaviy instrumentlar"
          link: /uz/blockchain/financial-instruments
    - crest: account
      title: "Hisoblar va kirish huquqi"
      items:
        - title: "Hisoblar va taxalluslar"
          link: /uz/blockchain/accounts
        - title: "Domenlar"
          link: /uz/blockchain/domains
        - title: "Ruxsatlar va rollar"
          link: /uz/blockchain/permissions
        - title: "Ko‘p imzoli hisoblar"
          link: /uz/cookbook/multisig
    - crest: ivm
      title: "Shartnomalar va avtomatlashtirish"
      items:
        - title: "Aqlli shartnomalar"
          link: /uz/blockchain/smart-contracts
        - title: "Triggerlar"
          link: /uz/blockchain/triggers
        - title: "Hodisalar"
          link: /uz/blockchain/events
        - title: "Musubi paketlari"
          link: /uz/guide/tutorials/musubi
    - crest: bank
      title: "To‘lovlar va hisob-kitob"
      items:
        - title: "To‘lovlar"
          link: /uz/blockchain/payments
        - title: "O‘rnatilgan eskrou"
          link: /uz/blockchain/escrow
        - title: "Ma’lumotlar makonlari o‘rtasida hisob-kitob"
          link: /uz/get-started/atomic-private-settlement
        - title: "Homiy to‘laydigan komissiyalar"
          link: /uz/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "Maxfiylik va isbotlar"
      items:
        - title: "Anonim tranzaksiyalar"
          link: /uz/blockchain/anonymous-transactions
        - title: "Maxfiy identifikatorlar"
          link: /uz/blockchain/ram-lfe
        - title: "FastPQ ijro isbotlari"
          link: /uz/blockchain/fastpq
    - crest: parliament
      title: "Boshqaruv va ekspluatatsiya"
      items:
        - title: "Parlament va to‘xtovsiz yangilash"
          link: /uz/blockchain/governance
        - title: "Tarmoq yaratish va ishga tushirish"
          link: /uz/guide/configure/peer-management
        - title: "Konfiguratsiya"
          link: /uz/guide/configure/overview
        - title: "Metrikalar"
          link: /uz/guide/advanced/metrics
    - crest: bridge
      title: "SORA Nexus xizmatlari"
      items:
        - title: "Bulut, saqlash va striming"
          link: /uz/blockchain/sora-nexus-services
        - title: "Boshqa zanjirlarga ko‘priklar"
          link: /uz/blockchain/interoperability
        - title: "Kaigi qo‘ng‘iroqlari"
          link: /uz/guide/tutorials/kaigi
        - title: "Hamyonlarni ulash"
          link: /uz/cookbook/wallet-connect
    - crest: norito
      title: "Dasturchi vositalari"
      items:
        - title: "Olti platforma uchun SDK-lar"
          link: /uz/guide/tutorials/
        - title: "Torii API"
          link: /uz/reference/torii-endpoints
        - title: "Norito ma’lumotlar formati"
          link: /uz/reference/norito
        - title: "Buyruqlar qatori mijozi"
          link: /uz/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "Iroha 3 / SORA Nexus asosida ishlab chiqish"
  details: "Taira sinov tarmog‘idan boshlang, tranzaksiyaning joriy jarayonini o‘rganing va aniq maqsadli amaliy misollar yordamida ilovalar yarating."
  primaryAction:
    text: "Taira tarmog‘ida boshlash"
    link: /uz/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "Amaliy misollarni ko‘rish"
    link: /uz/cookbook/
  recipes:
    title: "Ommabop misollar"
    items:
      - title: "Tranzaksiyani yuborish va tekshirish"
        link: /uz/cookbook/submit-and-verify-transactions
      - title: "O‘zaro almashtiriladigan aktivlarni o‘tkazish"
        link: /uz/cookbook/fungible-assets
      - title: "Reyestr holatini so‘rash"
        link: /uz/cookbook/query-ledger-state
      - title: "Hodisalar oqimini olish"
        link: /uz/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "Boshlash"
    details: "Joriy ish maydonini yig‘ing, mahalliy tarmoqni ishga tushiring va Iroha 3 CLI vositasidan foydalanishni boshlang"
    link: /uz/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "Qo‘llanma"
    details: "SDK-lar, ilg‘or amaliyotlar, konfiguratsiya, xavfsizlik va operator ish jarayonlarini toping"
    link: /uz/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "Arxitektura"
    details: "Torii, Sumeragi, Norito, IVM va SORA Nexus ma’lumotlar makoni modelini tushunib oling"
    link: /uz/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "Ma’lumotnoma"
    details: "Bajariladigan fayllar, genezis, Torii va moslik bo‘yicha joriy ma’lumotnoma sahifalariga qarang"
    link: /uz/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a> tarkibiga kiradi. Batafsil ma’lumot: <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
