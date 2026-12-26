---
translation_locale: am
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# መተግበሪያ ይገንቡ {#build-an-application}

ስድስት ትናንሽ አፕሊኬሽኖችን በNode.js 24 ያሂዱ።እያንዳንዱ በአካባቢያዊ ምሳሌ መረጃ ይጀምራል እና ውጤቱን ያረጋግጣል። ከዚያ የተገናኙትን የተግባር መመሪያዎች ይከተሉ የምሳሌውን መረጃ በመዝገብ ላይ በሚከናወኑ ተግባራት ለመተካት። እያንዳንዱን የመጻፍ ልምምድ በአዲስ የአካባቢ አውታረ መረብ ላይ ይጀምሩ።

[የአካባቢ አውታረ መረብ ይጀምሩ](/am/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">ምሳሌዎችን አውርድ</a>

## ታማኝነት ነጥቦች {#loyalty-points}

በማውረጃው ማውጫ ውስጥ የመጀመሪያውን ምሳሌ ያሂዱ። 100 ነጥቦችን ያውጡ፣ 25 ነጥቦችን ለደንበኛ እንደ ሽልማት ይስጡ፣ ከዚያም ደንበኛው 10 ነጥቦችን እንዲጠቀም ያድርጉ። ለአውጪው 75 ነጥቦች፣ ለደንበኛው ደግሞ 15 ነጥቦች ይቀራሉ። በአጠቃላይ 90 ነጥቦች ይቀራሉ።

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[የነጥብ ንብረትን ይመዝገቡ እና ያንሱ](/am/cookbook/fungible-assets.md)

የተለየ የደንበኛ መለያ ይጠቀሙ። ከሽልማቱ በኋላ ደንበኛው ለቤዛው ፍቃድ ይስጥ። ከተቃጠለ በኋላ ሁለቱንም ቀሪ ሂሳቦች እና አጠቃላይ አቅርቦቶችን ያወዳድሩ. የማውጣት ፈቃድ በሌለው ሁለተኛ መለያ ማን ነጥቦችን እንደሚያወጣ ያረጋግጡ።

[ወሰን ያላቸው ፈቃዶችን ይስጡ](/am/cookbook/permissions-and-roles.md)

## ዲጂታል ትኬቶች {#digital-tickets}

አንድ ቁጥር ያለው ቲኬት አውጡና ለእንግዳው ያስተላልፉ። በሩ ላይ፣ የአሁኑን ባለቤት ያረጋግጡ እና አንዴ መግባቱን ይመዝግቡ። ሁለተኛው ቅኝት ውድቀት አለበት.

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[ትኬት ይመዝገቡ እና ያስተላልፉ](/am/cookbook/nfts.md)

የመግቢያ ውሳኔውን በአንድ የአቶሚክ አሠራር ውስጥ ያቆዩት። ተከታታይ ቅኝቶችን በአንድ በር ላይ ያድርጉ ወይም ደንቡን ለብዙ በሮች በውል ያስፈጽሙ። በሩን ከመክፈትዎ በፊት የተቀዳውን መግቢያ ይጠብቁ.

[ኮንትራት ይገንቡ እና ይሞክሩት።](/am/cookbook/smart-contracts.md)

## የገበያ ቦታ {#marketplace}

ለትዕዛዝ 12 ቶከኖች ያስይዙ። ከተረከቡ በኋላ ለሻጩ ይልቀቃቸው ወይም ሲሰረዙ ለገዢው ይመልሱዋቸው። ሁለቱንም ቅርንጫፎች ይሞክሩ እና ኤስክሮው ሁለት ጊዜ መክፈል እንደማይችል ያረጋግጡ።

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[ስክሪን ይክፈቱ እና ይፈትሹ](/am/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

የትዕዛዝ ማመሳከሪያውን በኤስክሮው ለዪ ያከማቹ። ከተለቀቀ በኋላ የመጨረሻውን ሁኔታ እና የሻጭ ቀሪ ሂሳብ ያረጋግጡ. ከተከፈለ በኋላ ገንዘብ ተመላሽ ማድረግ ከዋናው ደረሰኝ ጋር የተያያዘ የተለየ ክፍያ ነው።

[ተመላሽ ገንዘብ ይስጡ](/am/blockchain/payments.md)

## የግምጃ ቤት ማጽደቆች {#treasury-approvals}

1፣ 1 እና 2 ክብደት ያላቸው ሶስት ፈራሚዎችን ይፍጠሩ።በድምሩ 3 ያስፈልጋል።የመጀመሪያዎቹ ሁለቱ ክፍያ ብቻውን መፍቀድ አይችሉም። ፊርማ መድገም ምንም ክብደት አይጨምርም።

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[ፖሊሲ ይመዝገቡ እና ፕሮፖዛል ያጽድቁ](/am/cookbook/multisig.md)

የግምጃ ቤቱን ገንዘብ ይስጡ፣ የምሳሌውን ሜታዳታ መመሪያን በማስተላለፍ ይተኩት እና ከመጽደቁ በፊት ትክክለኛውን መመሪያ ይከልሱ። ገደቡ ከደረሰ በኋላ የተቀባዩን ቀሪ ሂሳብ ያረጋግጡ።

## የኪስ ቦርሳ መውጣት {#wallet-checkout}

የኪስ ቦርሳውን ከቼክ መውጫ ክፍለ ጊዜ ጋር ያጣምሩ። መጠኑን እና መድረሻውን አሳይ. አለመቀበል ትዕዛዙን ያለክፍያ መተው አለበት። በማጽደቅ፣ የግብይቱን ሃሽ በትእዛዙ ያከማቹ።

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[አሳሽ እና ቦርሳ ያገናኙ](/am/cookbook/wallet-connect.md)

መጀመሪያ ላለመቀበል ይሞክሩ። ከዚያም አንድ የተፈቀደ ክፍያ ያስገቡ እና ትዕዛዙን ከመፈጸሙ በፊት ደረሰኙን ከተጠየቀው መጠን እና መድረሻ ጋር ያወዳድሩ።

## የክፍያ መቆጣጠሪያ {#payment-monitor}

ሁለት ክፍያዎችን ይመልከቱ። ከመጀመሪያው በኋላ ግንኙነቱን ያቋርጡ፣ የተባዛውን እንደገና ያጫውቱ እና ሁለተኛውን ከተከማቹ መዝገቦች መልሰው ያግኙ። እያንዳንዱን የተሳካ ክፍያ አንድ ጊዜ ይቁጠሩ።

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[ለቀጥታ ክስተቶች ይመዝገቡ](/am/cookbook/stream-events.md)

ከማቅረቡ በፊት ዥረቱን ይክፈቱ። የመጨረሻውን የተቀነባበረ ብሎክ እና የግብይት ሃሽ ቀጥል። እንደገና ከተገናኘ በኋላ፣ የጎደለውን ብሎክ ሁሉ አስታርቅ እና የተባዙ ሀሾችን ችላ ይበሉ። ትእዛዝ ከመስጠትዎ በፊት ውጤቱን ያረጋግጡ።

[የተከማቸ ግብይትን ያረጋግጡ](/am/cookbook/submit-and-verify-transactions.md)
