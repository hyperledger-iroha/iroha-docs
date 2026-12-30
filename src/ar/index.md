---
translation_locale: ar
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "التوثيق"
  tagline: "تعرّف على آلية عمل دفتر الأستاذ، وشغّل شبكتك الخاصة، وابنِ على SORA Nexus"
  image:
    src: /icon.svg
    alt: "شعار Hyperledger Iroha 3"
  actions:
    - theme: brand
      text: "ابدأ الآن"
      link: /ar/get-started/
    - theme: alt
      text: "تعرّف على آلية العمل"
      link: /ar/blockchain/iroha-explained

journey:
  title: "من التوقيع إلى الحالة النهائية"
  details: "يمر كل تغيير في دفتر الأستاذ بالمراحل نفسها. تتبّع معاملة واحدة عبر الشبكة، أو اختر خطوة لتفحصها عن قرب."
  steps:
    - title: "يوقّع العميل المعاملة ويرسلها إلى Torii، بوابة الشبكة لدى النظير."
    - title: "يتحقق Torii من التوقيع والشبكة والحدود، ثم يضع المعاملة في قائمة الانتظار."
    - title: "يأخذ قائد Sumeragi المعاملات من قائمة الانتظار ويقترح الكتلة التالية على لجنة المدققين."
    - title: "ينفّذ المدققون الكتلة ويصوّتون عليها ثم يعتمدونها. تتغير حالة العالم ويخزّن Kura الكتلة."
    - title: "تُعلن الأحداث النتيجة المعتمدة، فيعلم العميل أن معاملته أصبحت نهائية."

capabilities:
  title: "ما الذي يقدمه Iroha"
  details: "جميع مجالات المنصة، مع الصفحة التي تشرح كلًّا منها."
  groups:
    - crest: sumeragi
      title: "الإجماع وقابلية التوسع"
      items:
        - title: "إجماع Sumeragi"
          link: /ar/blockchain/consensus
        - title: "المسارات ومساحات البيانات"
          link: /ar/blockchain/lanes-and-dataspaces
        - title: "المدققون ورهن الحصص"
          link: /ar/blockchain/staking
        - title: "حالة العالم وتخزين الكتل"
          link: /ar/blockchain/world
    - crest: asset
      title: "الأصول والسجلات"
      items:
        - title: "الأصول"
          link: /ar/blockchain/assets
        - title: "رموز NFT"
          link: /ar/blockchain/nfts
        - title: "أصول العالم الحقيقي"
          link: /ar/blockchain/rwas
        - title: "الأدوات المالية"
          link: /ar/blockchain/financial-instruments
    - crest: account
      title: "الحسابات والوصول"
      items:
        - title: "الحسابات والأسماء المستعارة"
          link: /ar/blockchain/accounts
        - title: "النطاقات"
          link: /ar/blockchain/domains
        - title: "الأذونات والأدوار"
          link: /ar/blockchain/permissions
        - title: "الحسابات متعددة التوقيعات"
          link: /ar/cookbook/multisig
    - crest: ivm
      title: "العقود والأتمتة"
      items:
        - title: "العقود الذكية"
          link: /ar/blockchain/smart-contracts
        - title: "المحفزات"
          link: /ar/blockchain/triggers
        - title: "الأحداث"
          link: /ar/blockchain/events
        - title: "حزم Musubi"
          link: /ar/guide/tutorials/musubi
    - crest: bank
      title: "المدفوعات والتسوية"
      items:
        - title: "المدفوعات"
          link: /ar/blockchain/payments
        - title: "الضمان المدمج"
          link: /ar/blockchain/escrow
        - title: "التسوية بين مساحات البيانات"
          link: /ar/get-started/atomic-private-settlement
        - title: "رعاية الرسوم"
          link: /ar/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "الخصوصية والإثباتات"
      items:
        - title: "المعاملات مجهولة الهوية"
          link: /ar/blockchain/anonymous-transactions
        - title: "المعرّفات الخاصة"
          link: /ar/blockchain/ram-lfe
        - title: "إثباتات التنفيذ في FastPQ"
          link: /ar/blockchain/fastpq
    - crest: parliament
      title: "الحوكمة والتشغيل"
      items:
        - title: "البرلمان والترقيات أثناء التشغيل"
          link: /ar/blockchain/governance
        - title: "إنشاء شبكة وتشغيلها"
          link: /ar/guide/configure/peer-management
        - title: "الإعدادات"
          link: /ar/guide/configure/overview
        - title: "المقاييس"
          link: /ar/guide/advanced/metrics
    - crest: bridge
      title: "خدمات SORA Nexus"
      items:
        - title: "السحابة والتخزين والبث"
          link: /ar/blockchain/sora-nexus-services
        - title: "الجسور إلى السلاسل الأخرى"
          link: /ar/blockchain/interoperability
        - title: "مكالمات Kaigi"
          link: /ar/guide/tutorials/kaigi
        - title: "ربط المحافظ"
          link: /ar/cookbook/wallet-connect
    - crest: norito
      title: "أدوات المطورين"
      items:
        - title: "حزم SDK لست منصات"
          link: /ar/guide/tutorials/
        - title: "واجهة Torii API"
          link: /ar/reference/torii-endpoints
        - title: "تنسيق البيانات Norito"
          link: /ar/reference/norito
        - title: "عميل سطر الأوامر"
          link: /ar/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "ابنِ على Iroha 3 / SORA Nexus"
  details: "ابدأ على شبكة الاختبار Taira، وتعرّف على التدفق الحالي للمعاملات، واستخدم وصفات مركّزة لبناء التطبيقات."
  primaryAction:
    text: "ابدأ على Taira"
    link: /ar/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "تصفّح الوصفات"
    link: /ar/cookbook/
  recipes:
    title: "وصفات شائعة"
    items:
      - title: "إرسال معاملة والتحقق منها"
        link: /ar/cookbook/submit-and-verify-transactions
      - title: "نقل الأصول القابلة للاستبدال"
        link: /ar/cookbook/fungible-assets
      - title: "الاستعلام عن حالة دفتر الأستاذ"
        link: /ar/cookbook/query-ledger-state
      - title: "بث الأحداث"
        link: /ar/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "البدء"
    details: "ابنِ مساحة العمل الحالية، وشغّل شبكة محلية، وابدأ باستخدام Iroha 3 CLI"
    link: /ar/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "الدليل"
    details: "اعثر على حزم SDK وأفضل الممارسات والإعدادات والأمان وإجراءات عمل المشغّلين"
    link: /ar/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "البنية"
    details: "تعرّف على Torii وSumeragi وNorito وIVM ونموذج مساحات البيانات في SORA Nexus"
    link: /ar/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "المرجع"
    details: "راجع الصفحات المرجعية الحالية للملفات التنفيذية وكتلة التكوين وTorii والتوافق"
    link: /ar/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha هو جزء من <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. تعرف على المزيد في <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
