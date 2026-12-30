---
translation_locale: hy
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "Փաստաթղթեր"
  tagline: "Իմացեք, թե ինչպես է աշխատում մատյանը, գործարկեք ձեր սեփական ցանցը և ստեղծեք հավելվածներ SORA Nexus-ի վրա"
  image:
    src: /icon.svg
    alt: "Hyperledger Iroha 3-ի տարբերանշանը"
  actions:
    - theme: brand
      text: "Սկսել"
      link: /hy/get-started/
    - theme: alt
      text: "Տեսնել, թե ինչպես է այն աշխատում"
      link: /hy/blockchain/iroha-explained

journey:
  title: "Ստորագրությունից մինչև վերջնական վիճակ"
  details: "Մատյանի յուրաքանչյուր փոփոխություն անցնում է նույն ճանապարհով։ Հետևեք մեկ գործարքի ընթացքին ցանցում կամ ընտրեք որևէ քայլ՝ այն ավելի մոտիկից դիտարկելու համար։"
  steps:
    - title: "Կլիենտը ստորագրում է գործարքը և ուղարկում այն Torii-ին՝ հանգույցի ցանցային դարպասին։"
    - title: "Torii-ն ստուգում է ստորագրությունը, ցանցը և սահմանաչափերը, ապա գործարքը դնում հերթի մեջ։"
    - title: "Sumeragi-ի առաջնորդը վերցնում է հերթում սպասող գործարքները և վալիդատորների կոմիտեին առաջարկում հաջորդ բլոկը։"
    - title: "Վալիդատորները կատարում են բլոկը, քվեարկում և ամրագրում այն։ Գլոբալ վիճակը փոխվում է, և Kura-ն պահպանում է բլոկը։"
    - title: "Իրադարձությունները հաղորդում են ամրագրված արդյունքը, և կլիենտն իմանում է, որ իր գործարքը վերջնական է։"

capabilities:
  title: "Iroha-ի հնարավորությունները"
  details: "Հարթակի բոլոր ոլորտները՝ դրանք բացատրող էջերով։"
  groups:
    - crest: sumeragi
      title: "Կոնսենսուս և մասշտաբավորում"
      items:
        - title: "Sumeragi կոնսենսուս"
          link: /hy/blockchain/consensus
        - title: "Գոտիներ և տվյալների տարածքներ"
          link: /hy/blockchain/lanes-and-dataspaces
        - title: "Վալիդատորներ և սթեյքինգ"
          link: /hy/blockchain/staking
        - title: "Գլոբալ վիճակ և բլոկների պահպանում"
          link: /hy/blockchain/world
    - crest: asset
      title: "Ակտիվներ և գրառումներ"
      items:
        - title: "Ակտիվներ"
          link: /hy/blockchain/assets
        - title: "NFT-ներ"
          link: /hy/blockchain/nfts
        - title: "Իրական աշխարհի ակտիվներ"
          link: /hy/blockchain/rwas
        - title: "Ֆինանսական գործիքներ"
          link: /hy/blockchain/financial-instruments
    - crest: account
      title: "Հաշիվներ և հասանելիություն"
      items:
        - title: "Հաշիվներ և այլանուններ"
          link: /hy/blockchain/accounts
        - title: "Դոմեններ"
          link: /hy/blockchain/domains
        - title: "Թույլտվություններ և դերեր"
          link: /hy/blockchain/permissions
        - title: "Բազմաստորագրային հաշիվներ"
          link: /hy/cookbook/multisig
    - crest: ivm
      title: "Պայմանագրեր և ավտոմատացում"
      items:
        - title: "Խելացի պայմանագրեր"
          link: /hy/blockchain/smart-contracts
        - title: "Տրիգերներ"
          link: /hy/blockchain/triggers
        - title: "Իրադարձություններ"
          link: /hy/blockchain/events
        - title: "Musubi փաթեթներ"
          link: /hy/guide/tutorials/musubi
    - crest: bank
      title: "Վճարումներ և վերջնահաշվարկ"
      items:
        - title: "Վճարումներ"
          link: /hy/blockchain/payments
        - title: "Ներկառուցված էսքրոու"
          link: /hy/blockchain/escrow
        - title: "Վերջնահաշվարկ տվյալների տարածքների միջև"
          link: /hy/get-started/atomic-private-settlement
        - title: "Հովանավորվող միջնորդավճարներ"
          link: /hy/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "Գաղտնիություն և ապացույցներ"
      items:
        - title: "Անանուն գործարքներ"
          link: /hy/blockchain/anonymous-transactions
        - title: "Գաղտնի նույնացուցիչներ"
          link: /hy/blockchain/ram-lfe
        - title: "FastPQ կատարման ապացույցներ"
          link: /hy/blockchain/fastpq
    - crest: parliament
      title: "Կառավարում և շահագործում"
      items:
        - title: "Խորհրդարան և թարմացումներ առանց կանգառի"
          link: /hy/blockchain/governance
        - title: "Ցանցի ստեղծում և գործարկում"
          link: /hy/guide/configure/peer-management
        - title: "Կազմաձևում"
          link: /hy/guide/configure/overview
        - title: "Մետրիկաներ"
          link: /hy/guide/advanced/metrics
    - crest: bridge
      title: "SORA Nexus ծառայություններ"
      items:
        - title: "Ամպ, պահոց և հոսքային հեռարձակում"
          link: /hy/blockchain/sora-nexus-services
        - title: "Կամուրջներ դեպի այլ բլոկչեյններ"
          link: /hy/blockchain/interoperability
        - title: "Kaigi զանգեր"
          link: /hy/guide/tutorials/kaigi
        - title: "Դրամապանակների միացում"
          link: /hy/cookbook/wallet-connect
    - crest: norito
      title: "Մշակողի գործիքներ"
      items:
        - title: "SDK-ներ վեց հարթակի համար"
          link: /hy/guide/tutorials/
        - title: "Torii API"
          link: /hy/reference/torii-endpoints
        - title: "Norito տվյալների ձևաչափ"
          link: /hy/reference/norito
        - title: "Հրամանի տողի կլիենտ"
          link: /hy/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "Ստեղծեք հավելվածներ Iroha 3 / SORA Nexus-ի վրա"
  details: "Սկսեք Taira փորձարկման ցանցից, ծանոթացեք գործարքների մշակման ներկայիս ընթացքին և օգտագործեք նպատակային օրինակներ՝ հավելվածներ ստեղծելու համար։"
  primaryAction:
    text: "Սկսել Taira-ից"
    link: /hy/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "Դիտել օրինակները"
    link: /hy/cookbook/
  recipes:
    title: "Հանրաճանաչ օրինակներ"
    items:
      - title: "Գործարքի ուղարկում և ստուգում"
        link: /hy/cookbook/submit-and-verify-transactions
      - title: "Փոխարինելի ակտիվների փոխանցում"
        link: /hy/cookbook/fungible-assets
      - title: "Մատյանի վիճակի հարցում"
        link: /hy/cookbook/query-ledger-state
      - title: "Իրադարձությունների հոսքի ստացում"
        link: /hy/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "Սկիզբ"
    details: "Կառուցեք ընթացիկ աշխատանքային տարածքը, գործարկեք տեղային ցանց և սկսեք օգտագործել Iroha 3 CLI-ն"
    link: /hy/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "Ուղեցույց"
    details: "Գտեք SDK-ներ, լավագույն գործելակերպեր, ինչպես նաև նյութեր կազմաձևման, անվտանգության և օպերատորների աշխատանքի մասին"
    link: /hy/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "Ճարտարապետություն"
    details: "Ծանոթացեք Torii-ին, Sumeragi-ին, Norito-ին, IVM-ին և SORA Nexus-ի տվյալների տարածքների մոդելին"
    link: /hy/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "Տեղեկատու"
    details: "Դիտեք ընթացիկ տեղեկատու էջերը երկուական ֆայլերի, գենեզիսի, Torii-ի և համատեղելիության մասին"
    link: /hy/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha մաս է կազմում <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. Ավելի շատ տեղեկություններ ստանալու համար կարող եք այցելել <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
