---
translation_locale: ka
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "დოკუმენტაცია"
  tagline: "გაიგეთ, როგორ მუშაობს რეესტრი, გაუშვით საკუთარი ქსელი და შექმენით აპლიკაციები SORA Nexus-ზე"
  image:
    src: /icon.svg
    alt: "Hyperledger Iroha 3-ის ლოგო"
  actions:
    - theme: brand
      text: "დაწყება"
      link: /ka/get-started/
    - theme: alt
      text: "ნახეთ, როგორ მუშაობს"
      link: /ka/blockchain/iroha-explained

journey:
  title: "ხელმოწერიდან საბოლოო მდგომარეობამდე"
  details: "რეესტრის ყოველი ცვლილება ერთსა და იმავე გზას გადის. მიჰყევით ერთ ტრანზაქციას ქსელში ან აირჩიეთ ნაბიჯი, რომ ახლოდან დაათვალიეროთ."
  steps:
    - title: "კლიენტი ხელს აწერს ტრანზაქციას და უგზავნის მას Torii-ს — კვანძის ქსელურ კარიბჭეს."
    - title: "Torii ამოწმებს ხელმოწერას, ქსელსა და ლიმიტებს, შემდეგ კი ტრანზაქციას რიგში აყენებს."
    - title: "Sumeragi-ს ლიდერი რიგიდან იღებს ტრანზაქციებს და ვალიდატორების კომიტეტს მომდევნო ბლოკს სთავაზობს."
    - title: "ვალიდატორები ასრულებენ ბლოკს, აძლევენ ხმას და აფიქსირებენ მას. გლობალური მდგომარეობა იცვლება, Kura კი ბლოკს ინახავს."
    - title: "მოვლენები კლიენტს ატყობინებს დაფიქსირებულ შედეგს და ისიც იგებს, რომ მისი ტრანზაქცია საბოლოოა."

capabilities:
  title: "Iroha-ს შესაძლებლობები"
  details: "პლატფორმის ყველა მიმართულება და გვერდი, რომელიც მას ხსნის."
  groups:
    - crest: sumeragi
      title: "კონსენსუსი და მასშტაბირება"
      items:
        - title: "Sumeragi კონსენსუსი"
          link: /ka/blockchain/consensus
        - title: "ზოლები და მონაცემთა სივრცეები"
          link: /ka/blockchain/lanes-and-dataspaces
        - title: "ვალიდატორები და სტეიკინგი"
          link: /ka/blockchain/staking
        - title: "გლობალური მდგომარეობა და ბლოკების შენახვა"
          link: /ka/blockchain/world
    - crest: asset
      title: "აქტივები და ჩანაწერები"
      items:
        - title: "აქტივები"
          link: /ka/blockchain/assets
        - title: "NFT-ები"
          link: /ka/blockchain/nfts
        - title: "რეალური სამყაროს აქტივები"
          link: /ka/blockchain/rwas
        - title: "ფინანსური ინსტრუმენტები"
          link: /ka/blockchain/financial-instruments
    - crest: account
      title: "ანგარიშები და წვდომა"
      items:
        - title: "ანგარიშები და ფსევდონიმები"
          link: /ka/blockchain/accounts
        - title: "დომენები"
          link: /ka/blockchain/domains
        - title: "უფლებები და როლები"
          link: /ka/blockchain/permissions
        - title: "მრავალხელმოწერიანი ანგარიშები"
          link: /ka/cookbook/multisig
    - crest: ivm
      title: "კონტრაქტები და ავტომატიზაცია"
      items:
        - title: "სმარტ-კონტრაქტები"
          link: /ka/blockchain/smart-contracts
        - title: "ტრიგერები"
          link: /ka/blockchain/triggers
        - title: "მოვლენები"
          link: /ka/blockchain/events
        - title: "Musubi პაკეტები"
          link: /ka/guide/tutorials/musubi
    - crest: bank
      title: "გადახდები და ანგარიშსწორება"
      items:
        - title: "გადახდები"
          link: /ka/blockchain/payments
        - title: "ჩაშენებული ესქროუ"
          link: /ka/blockchain/escrow
        - title: "ანგარიშსწორება მონაცემთა სივრცეებს შორის"
          link: /ka/get-started/atomic-private-settlement
        - title: "სპონსორის მიერ დაფარული საკომისიოები"
          link: /ka/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "კონფიდენციალურობა და მტკიცებულებები"
      items:
        - title: "ანონიმური ტრანზაქციები"
          link: /ka/blockchain/anonymous-transactions
        - title: "კონფიდენციალური იდენტიფიკატორები"
          link: /ka/blockchain/ram-lfe
        - title: "FastPQ შესრულების მტკიცებულებები"
          link: /ka/blockchain/fastpq
    - crest: parliament
      title: "მმართველობა და ექსპლუატაცია"
      items:
        - title: "პარლამენტი და განახლება ქსელის გაუჩერებლად"
          link: /ka/blockchain/governance
        - title: "ქსელის შექმნა და გაშვება"
          link: /ka/guide/configure/peer-management
        - title: "კონფიგურაცია"
          link: /ka/guide/configure/overview
        - title: "მეტრიკები"
          link: /ka/guide/advanced/metrics
    - crest: bridge
      title: "SORA Nexus-ის სერვისები"
      items:
        - title: "ღრუბელი, საცავი და სტრიმინგი"
          link: /ka/blockchain/sora-nexus-services
        - title: "ხიდები სხვა ბლოკჩეინებთან"
          link: /ka/blockchain/interoperability
        - title: "Kaigi ზარები"
          link: /ka/guide/tutorials/kaigi
        - title: "საფულეების დაკავშირება"
          link: /ka/cookbook/wallet-connect
    - crest: norito
      title: "დეველოპერის ინსტრუმენტები"
      items:
        - title: "SDK-ები ექვსი პლატფორმისთვის"
          link: /ka/guide/tutorials/
        - title: "Torii API"
          link: /ka/reference/torii-endpoints
        - title: "Norito მონაცემთა ფორმატი"
          link: /ka/reference/norito
        - title: "ბრძანების სტრიქონის კლიენტი"
          link: /ka/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "აპლიკაციების შექმნა Iroha 3 / SORA Nexus-ზე"
  details: "დაიწყეთ Taira სატესტო ქსელში, გაეცანით ტრანზაქციების დამუშავების მოქმედ სქემას და აპლიკაციების შესაქმნელად გამოიყენეთ კონკრეტული მაგალითები."
  primaryAction:
    text: "დაიწყეთ Taira-ზე"
    link: /ka/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "მაგალითების ნახვა"
    link: /ka/cookbook/
  recipes:
    title: "პოპულარული მაგალითები"
    items:
      - title: "ტრანზაქციის გაგზავნა და შემოწმება"
        link: /ka/cookbook/submit-and-verify-transactions
      - title: "ურთიერთჩანაცვლებადი აქტივების გადატანა"
        link: /ka/cookbook/fungible-assets
      - title: "რეესტრის მდგომარეობის მოთხოვნა"
        link: /ka/cookbook/query-ledger-state
      - title: "მოვლენების ნაკადის მიღება"
        link: /ka/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "დაწყება"
    details: "ააწყვეთ მიმდინარე სამუშაო სივრცე, გაუშვით ლოკალური ქსელი და დაიწყეთ Iroha 3 CLI-ის გამოყენება"
    link: /ka/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "სახელმძღვანელო"
    details: "იპოვეთ SDK-ები, საუკეთესო პრაქტიკები, კონფიგურაციისა და უსაფრთხოების მასალები და ოპერატორის სამუშაო პროცესები"
    link: /ka/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "არქიტექტურა"
    details: "გაიგეთ, როგორ მუშაობს Torii, Sumeragi, Norito, IVM და SORA Nexus-ის მონაცემთა სივრცეების მოდელი"
    link: /ka/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "ცნობარი"
    details: "იხილეთ ცნობარის მოქმედი გვერდები ბინარული ფაილების, გენეზისის, Torii-სა და თავსებადობის შესახებ"
    link: /ka/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha შედის <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. გაიგეთ მეტი <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
