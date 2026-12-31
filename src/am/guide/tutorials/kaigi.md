---
translation_locale: am
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# የKaigi ጥሪዎችን ወደ መተግበሪያ ማከል {#add-kaigi-calls-to-an-application}

Kaigi ጥሪውን ማን እንደሚያስተናግደው፣ እነማን እንደሚሳተፉበት፣ አገልግሎቱ ምን ያህል ጊዜ እንደቆየና ጥሪው መቼ እንዳበቃ በIroha ላይ ይመዘግባል። በስብሰባ ላይ ማን መሳተፍ እንደሚችል ለመቆጣጠር፣ አባልነትን ለማረጋገጥና አጠቃቀምን ሪፖርት ለማድረግ ይጠቀሙበት። በመዝገቡ በኩል ድምፅም ሆነ ቪዲዮ ፈጽሞ አይተላለፍም።

እያንዳንዱ ጥሪ ከሁለት የግላዊነት ሁነታዎች አንዱን ይጠቀማል። በ`Transparent` ጥሪ ውስጥ ለእያንዳንዱ ድርጊት ፊርማ በቂ ነው። በ`ZkRosterV1` ሁነታ ደግሞ በጥሪው የሕይወት ዑደት ውስጥ ለሚከናወን እያንዳንዱ ድርጊትና ለእያንዳንዱ የአጠቃቀም መዝገብ ተጨማሪ ማስረጃ ያስፈልጋል። የኪስ ቦርሳው ፊርማ የግብይቱን ትክክለኛነት ያረጋግጣል። ማስረጃው ደግሞ ፈራሚው ለዚህ አባልና ለዚህ ጥሪ የተለየውን ሚስጥር እንደሚያውቅ ያሳያል።

የግብይት ፈራሚዎች፣ የተሳታፊዎች የመጀመሪያ መለያዎች፣ የአባላት ዝርዝር የምስጠራ ማሰሪያ እሴቶች፣ ድርጊቶች የተፈጸሙበት ጊዜ፣ የቆይታ ጊዜና ክፍያ የተጠየቀበት ጋዝ በመዝገቡ ላይ መታየታቸውን ይቀጥላሉ። እነዚህ ማስረጃዎች ግብይት የሚያስገባውን አካል ማንነት አይሰውሩም፣ አባልነትንም ሆነ የክፍያ መጠንን አይደብቁም፣ አንድ የተወሰነ የድምፅ ወይም የቪዲዮ ዥረት መኖሩንም አይመሰክሩም።

## ጥሪ እንዴት ይከናወናል? {#how-a-call-works}

<FlowScene name="kaigiCall">

1. አስተናጋጁ ጥሪውን በመዝገቡ ላይ ይፈጥራል።
2. አስተናጋጁ አንድ ተሳታፊ ይጋብዛል።
3. ተሳታፊው ወደ ጥሪው ይገባል።
4. አስተናጋጁ ጥሪው ምን ያህል ጊዜ እንደቆየ ሪፖርት ያደርጋል።
5. ተሳታፊው ከጥሪው ይወጣል።
6. አስተናጋጁ ጥሪውን ያበቃል።

</FlowScene>

| ደረጃ | ፈራሚ | ትእዛዝ | ውጤት |
| --- | --- | --- | --- |
| መፍጠር | አስተናጋጅ | `CreateKaigi` | ጥሪው ቢበዛ ለ24 ሰዓታት ይቆያል |
| መጋበዝ | አስተናጋጅ | ተሳታፊውን የሚጠቅስ `JoinKaigi` | አንድ የመግቢያ ፈቃድ |
| መግባት | ተሳታፊ | `JoinKaigi` | ተሳታፊው አባል ይሆናል |
| አጠቃቀምን ሪፖርት ማድረግ | አስተናጋጅ | `RecordKaigiUsage` | የቆይታ ጊዜውና ጋዙ ወደየድምራቸው ይጨመራሉ |
| መውጣት | ተሳታፊ | `LeaveKaigi` | የተሳታፊው አባልነት ያበቃል |
| ማስወገድ | አስተናጋጅ | ተሳታፊውን የሚጠቅስ `LeaveKaigi` | አባሉ ወይም ግብዣው ይወገዳል |
| ማብቃት | አስተናጋጅ | `EndKaigi` | ጥሪው ይዘጋል |

ነባሪ ወደሆነው የ`Authenticated` ስብሰባ ክፍል ለመግባት ግብዣው ያስፈልጋል። ወደ `Public` ስብሰባ ክፍል ማንኛውም ሰው መግባት ይችላል። የተወገደ መለያ ግን አስተናጋጁ እስኪጋብዘው ድረስ እንዳይገባ ይታገዳል። ከ24 ሰዓታት በኋላ ማንኛውም የተመዘገበ መለያ ጥሪውን ማብቃት ይችላል።

አስተናጋጁ የጥሪው ጎራ ባለቤት መሆን አለበት። አለበለዚያ ለዚያ ጎራ የ`CanModifyDomainMetadata` ፈቃድ ሊኖረው የግድ ነው።

## በCLI የግል ጥሪ ይሞክሩ {#try-a-private-call-with-the-cli}

በተፈጠረ [የአካባቢ አውታረ መረብ](/am/guide/tutorials/index.md#prepare-a-local-network) ላይ የግል ጥሪዎች ያለ ተጨማሪ ዝግጅት ይሠራሉ። የደንበኛው መለያም በ`universal.universal` ውስጥ ጥሪዎችን ማስተናገድ ይችላል። መጀመሪያ የተሳታፊውን የደንበኛ ውቅር ይፍጠሩና ለመለያው ትንሽ XOR ይላኩ። በግል ጥሪ ውስጥ እያንዳንዱ እርምጃ ሚስጥሩን ሳይገልጽ የሚያረጋግጥ ማስረጃ ይይዛል። በአካባቢ አውታረ መረብ ላይ ለአንድ እርምጃ ወደ 20 XOR ስለሚከፈል ለአንድ ጥሪ 100 XOR ይበቃል፦

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

አስተናጋጁ ጥሪውን ይፈጥራል፣ ተሳታፊውንም ይጋብዛል፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

ተሳታፊው የራሱን የደንበኛ ውቅርና የሚስጥር ፋይል ተጠቅሞ ወደ ጥሪው ይገባል፣ ከጥሪውም ይወጣል፦

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

አስተናጋጁ አጠቃቀሙን ሪፖርት አድርጎ ጥሪውን ያበቃል። ሪፖርት የሚደረገው ጊዜ ጥሪው ከቆየበት ጊዜ ሊበልጥ አይችልም፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI ለመጀመሪያ ጊዜ ሲጠቀሙበት የሚስጥር ፋይሉን ይፈጥራል። ከጥሪው ለመውጣትም ሆነ ጥሪውን ለማብቃት ያው ሚስጥር ስለሚያስፈልግዎ ፋይሉን ያስቀምጡት። `app kaigi show` የጥሪውን ዝርዝር፣ `app kaigi standing` ደግሞ የራስዎን የአባልነት ሁኔታ ያትማል።

በIroha ኮድ ማከማቻ ውስጥ ያለው `scripts/kaigi_demo.sh` ሙሉ የግል ጥሪ በጊዜያዊ አውታረ መረብ ላይ ያካሂዳል።

## ውህደቱን ማዘጋጀት {#prepare-the-integration}

በዚህ ገጽ ቀሪ ክፍል የJavaScript SDKን እንጠቀማለን። በPython፣ Swift፣ Kotlin፣ Java፣ C# እና Rust ውስጥ ተመሳሳይ የማስረጃና የትእዛዝ ተግባራት አሉ። በRust ውስጥ ከ`iroha::kaigi` ሞጁል ይጀምሩ። በሌሎቹ ውስጥ ከ`KaigiPrivateCallsV1`፣ `KaigiBlindingV1` እና `KaigiSessionCallsV1` ይጀምሩ።

ኖዱ ከተገነባበት የምንጭ ኮድ ክለሳ የተገኙትን የJavaScript SDK እና ለሥርዓቱ በቀጥታ የሚገነባውን ተቀጥላ ይጠቀሙ። መጀመሪያ [ጥቅሉን ይገንቡ](/am/guide/tutorials/javascript.md)። ለሥርዓቱ በቀጥታ የሚገነባውን ተቀጥላም አብረው ይገንቡ።

`buildKaigiAuthorizationProofV1` እና `buildKaigiUsageProofV1` በመድረኩ ላይ በቀጥታ ከሚሠራ ኮድ ጋር የሚያገናኘውን የNode መገናኛ ይፈልጋሉ። የአሳሹ ኮድ ማስረጃ የማመንጨትና የመፈረም ኃላፊነት ያለበትን በአካባቢው የሚሠራ የታመነ የመተግበሪያ ክፍል መጥራት አለበት። የአሳሹ መግቢያ ነጥብ እነዚህን ማስረጃዎች አያመነጭም።

የግል ጥሪዎችን የሚቀበል አውታረ መረብ ሁለት የማረጋገጫ ቁልፎች አሉት። አንዱ በጥሪው የሕይወት ዑደት ውስጥ ለሚከናወኑ ድርጊቶች፣ ሌላው ደግሞ ለአጠቃቀም ያገለግላል። በሰንሰለቱ ላይ ያለው `zk_validity_policy_v1` ግቤት ቁልፎቹን በ`proofs.kaigi_authorization_vk` እና በ`proofs.kaigi_usage_vk` ይጠቅሳል። ሁለቱንም ቁልፎች በጀነሲስ ብሎክ ውስጥ ይጫኑ። የኖድ ውቅር አካል አይደሉም።

## ሥልጣን ያለውን ወቅታዊ ሁኔታ ማንበብ {#read-the-authoritative-context}

ማስረጃ የሚጸናው ጥሪው ማስረጃው ሲፈጠር በነበረበት ሁኔታ ላይ እስካለ ድረስ ብቻ ነው። ማስረጃውን ከመፍጠርዎ ልክ በፊት ያንን ሁኔታ ከTorii ያንብቡ፦

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` በ`<domain>:<call-name>` ቅርጽ የሚጻፍ ጽሑፍ ነው። ለምሳሌ `universal.universal:standup`። ጥያቄው የተፈረመ ሲሆን ምላሹ የሚመለከተው ጥያቄውን የፈረመውን መለያ ብቻ ነው። ጥሪው የማይታወቅ ከሆነ ዘዴው `null` ይመልሳል።

| መስክ | ጥቅም |
| --- | --- |
| `admission_granted` | ይህ መለያ ወደ ጥሪው እንዲገባ መፈቀዱን ወይም መከልከሉን ያሳያል |
| `original_account_id` | የማስረጃው `subjectId` |
| `sequence` | የማስረጃው `participationSequence` |
| `active_commitment_hex` | ለመውጣት ወይም ጥሪውን ለማብቃት የሚያስፈልግዎ የተከማቸው የምስጠራ ማሰሪያ እሴትዎ |
| `roster_root_hex` | አስተናጋጁ ጥሪውን ለማብቃትና አጠቃቀምን ለማሳወቅ የሚጠቀምባቸው ማስረጃዎች `preRosterRoot` |

`host_account_id` የሚካተተው ለአስተናጋጁና ለአባላት ብቻ ነው። ለመጀመሪያ ጊዜ ወደ ጥሪው የሚገባ ሰው የአስተናጋጁን መለያ ID ከግብዣው ያገኛል።

እያንዳንዱ ድርጊት ከተለያየ የጥሪው ሁኔታ ክፍል ጋር ይታሰራል፦

| ድርጊት | የታሰረበት ሁኔታ | ማስረጃው ከወቅታዊው ሁኔታ ጋር የማይጣጣመው |
| --- | --- | --- |
| `hostCreate` | የቅደም ተከተል ቁጥር ዜሮና የባዶ አባላት ዝርዝር ሥር `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | ሌላ ጥሪ ስሙን ሲወስድ |
| `join` | የተሳታፊው ቅደም ተከተል ቁጥር፣ የተከማቸ የምስጠራ ማሰሪያ እሴት ሳይኖር | የራስዎ የአባልነት ሁኔታ ሲለወጥ |
| `leave` | የተሳታፊው ቅደም ተከተል ቁጥርና የተከማቸው የምስጠራ ማሰሪያ እሴቱ | የራስዎ የአባልነት ሁኔታ ሲለወጥ |
| `hostEnd` | የቅደም ተከተል ቁጥር ዜሮ፣ የተከማቸው የአስተናጋጁ የምስጠራ ማሰሪያ እሴትና የአባላት ዝርዝሩ ሥር | የአባላት ዝርዝሩ ሥር ሲለወጥ |

የተሳታፊ ቅደም ተከተል ቁጥር ከአንድ ይጀምራል። ተሳታፊው ሲወጣ የዚያ ቁጥር አገልግሎት ያበቃል፣ ዳግም ሲገባም የሚቀጥለውን ቁጥር ይጠቀማል። የመለያው ቁልፍ ሲተካ ማስረጃው የሚመለከተው የመጀመሪያው መለያና የቅደም ተከተል ቁጥሩ እንዳሉ ይጠበቃሉ። በአሁኑ ጊዜ በሥራ ላይ ያለው ተተኪ መለያ ግብይቱን ይፈርማል፣ የመጀመሪያውን የመለያ ID ደግሞ በ`originalAccountId` ያስተላልፋል።

## ጥሪን ለመቀላቀል ማስረጃ ማመንጨትና ማያያዝ {#generate-and-attach-a-join-proof}

የሚከተለው ተግባር ወደ ጥሪው የመግቢያ ትእዛዝ ይገነባል። የኪስ ቦርሳው ንብርብር ግብይቱን ከአገልግሎት ክፍያው ጋር ፈርሞ ያስገባል፣ ከዚያም ግብይቱ የመጨረሻ ውሳኔ እስኪያገኝ ይጠብቃል።

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` የአባሉ ሚስጥር ነው። `generateKaigiBlindingV1()` አንድ ሚስጥር ይፈጥራል። ከጥሪው ለመውጣት ያው ሚስጥር ስለሚያስፈልግ ጥበቃ በሚደረግለት የኪስ ቦርሳው ማከማቻ ውስጥ ያስቀምጡት። ማስረጃውን የሚፈጥረው ተግባር የሚቀበለውን ድርድር ስለሚያጸዳ በምሳሌው የሚተላለፈው ቅጂ ነው።

የሚመለሱት የምስጠራ ማሰሪያ እሴት፣ ዳግም አጠቃቀምን የሚያግድ እሴትና ፈቃድ መደበኛ የPasta ስኬላር ባይቶች ናቸው። የምስጠራ ማሰሪያ እሴት መጠቅለያዎች `commitment`ን ብቻ ይይዛሉ። ዳግም አጠቃቀምን የሚያግድ እሴት መጠቅለያዎች `digest`ን ብቻ ይይዛሉ። JSON እያንዳንዱን ስኬላር በትክክል 32 ባይት በያዘ ድርድር ይወክላል። ሁሉንም ቢቶች እንዳሉ ይጠብቁ፣ መደበኛ ያልሆኑ እሴቶችንም ውድቅ ያድርጉ። የስኬላር ውጤቶችን በመዝገቡ `Hash` ዓይነት በኩል አይቀይሩ፣ ማናቸውንም ባይቶች በፊልዱ ሞዱለስ አካፍለው ቀሪውን አይውሰዱ፣ ከእነዚህ መጠቅለያዎች ጋርም ማንነትን የሚጠቁሙ ፍንጮችን አያያይዙ።

## የሕይወት ዑደቱን ማጠናቀቅ {#complete-the-lifecycle}

ለግል ጥሪ ከሚያገለግሉት `CreateKaigi`፣ `JoinKaigi`፣ `LeaveKaigi` እና `EndKaigi` ትእዛዞች እያንዳንዱ አራቱንም ክፍሎች በሙሉ ይፈልጋል። እነሱም የምስጠራ ማሰሪያ እሴት፣ ዳግም አጠቃቀምን የሚያግድ እሴት፣ የአባላት ዝርዝር ሥርና ማስረጃ ናቸው። በ`buildKaigiAuthorizationProofV1` ውስጥ ለትእዛዙ የሚዛመደውን ድርጊት ይጠቀሙና የተመለሱትን ውጤቶች ከዚያ ትእዛዝ መገንቢያ ጋር ያያይዙ፦

- ጥሪ ለመፍጠር `privacyMode: { mode: "ZkRosterV1" }` ጥቅም ላይ ይውላል።
- ከጥሪው ለመውጣት በተጨማሪ `activeCommitment` ያስፈልጋል። ይህም የ`active_commitment_hex` ባይቶችን ይይዛል።
- አስተናጋጁ ጥሪውን ለማብቃት በተጨማሪ `hostCommitment` እና `preRosterRoot` ያስፈልጉታል። የመጀመሪያው የአስተናጋጁን `active_commitment_hex` ባይቶች ይይዛል። የማብቂያ ትእዛዙን ያለማስረጃው መፈረም በቂ አይደለም።

አስተናጋጁ የሚልከው ግብዣም ሆነ የሚሰጠው የማስወገጃ ትእዛዝ ማስረጃ አይይዝም።

ማስረጃ ከፈጠሩ በኋላ ጥሪው ከተለወጠ አውታረ መረቡ ግብይቱን ውድቅ ያደርጋል፣ የአገልግሎት ክፍያውን ግን ያስከፍላል። የአስተናጋጁ ማስረጃ ከወቅታዊው ሁኔታ ጋር ካልተጣጣመ `kaigiStaleStateV1(error)` እሴት ይመልሳል። የጥሪውን አውድ እንደገና ያንብቡና አዲስ ማስረጃ ይፍጠሩ። ያስገቡትን ግብይት ውጤት በተመለከተ እርግጠኛ ካልሆኑ ሌላ እርምጃ ያስፈልግ እንደሆነ ከመወሰንዎ በፊት የመጀመሪያው ግብይት ያገኘውን የመጨረሻ ውሳኔና ከዚያ የተገኘውን ሁኔታ መልሰው ያግኙ።

`torii.streamKaigiCallEvents(callId)` የ`roster_updated`፣ `ended`፣ `relay_manifest_updated` እና `usage_updated` ክስተቶችን ያሳውቃል። ስለ ጥሪው የሚታይዎትን መረጃ ለማደስ ይጠቀሙበት።

## የአስተናጋጁን ማሰሪያ እሴት በመግለጥ አጠቃቀምን መመዝገብ {#record-usage-with-the-host-opening}

የግል ጥሪ አጠቃቀምን ለማሳወቅ ከአጠቃቀም ስሌት ወረዳው የሚገኝ የተለየ ማስረጃ ያስፈልጋል። ይህ ማስረጃ የአስተናጋጁን እሴት ለመግለጥ የተከማቸውን ያንኑ ውሂብ ከመረቡ፣ ከጥሪው፣ ከመጀመሪያው አስተናጋጅ፣ ከወቅታዊው ሥር፣ መዝገቡ ከሚቆጣጠረው የክፍል ተራ ቁጥር፣ ከዜሮ ከሚበልጠው የቆይታ ጊዜ፣ ክፍያ ከተጠየቀበት ጋዝና ከአጠቃቀሙ የምስጠራ ማሰሪያ እሴት ጋር ያስተሳስራል። የተከማቸውን የአስተናጋጁ የምስጠራ ማሰሪያ እሴትና የሚቀጥለውን ክፍል ተራ ቁጥር ከተረጋገጠው ሁኔታ ያንብቡ። ለይፋዊው የቆይታ ጊዜና ለጋዝ ክፍያው ትክክለኛዎቹን የ`bigint` እሴቶች ይጠቀሙ፦

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

አስተናጋጁ እሴቱን ለመግለጥ ከመጀመሪያው በጥበቃ ሥር ያስቀመጠውን ውሂብ በ`context.blinding` በኩል ያቀርባል። ተግባሩ በተጠራ ቁጥር ውሂቡን መለወጥ የሚቻልበትን ያንኑ የማህደረ ትውስታ እይታ ተጠቅሞ ይዘቱን ያጸዳል። ለሥርዓቱ በቀጥታ የተገነባው ማስረጃ አመንጪ ከ`context.hostCommitment` ጋር የማይዛመድ እሴት መግለጫ ውሂብ ውድቅ ያደርጋል፣ ማስረጃውንም ከመመለሱ በፊት በሙሉ ያረጋግጣል። አስተናጋጁ በአሁኑ ጊዜ ለመፈረም የሚጠቀምበትን ማንነትና እነዚያኑ ይፋዊ መለኪያዎች ተጠቅመው ያስገቡ። ወቅታዊው ሥር፣ የጥሪው ክፍል፣ የማስረጃ አረጋጋጩ ፖሊሲና የክፍያ ደንቦች ግቤቱ እንዲመዘገብ የሚፈቅዱ መሆናቸው የሚወሰነው በመዝገቡ የቅበላ ሂደት ነው።

ሪፖርት የተደረገው አጠቃቀም የአስተናጋጁ ስታቲስቲካዊ መረጃ ነው። በዚህ ሪፖርት ምክንያት ምንም ገንዘብ አይተላለፍም።

## ዓይነታቸው የተወሰነ ጥሪዎች፦ የሚዲያ ቁልፎችና ክፍያ {#typed-calls-media-keys-and-payment}

አንድ አውታረ መረብ በአስተዳደር ውሳኔ የ`iroha.kaigi.sessions.v1` ተጨማሪ ባህሪን በሥራ ላይ ሊያውል ይችላል። ይህ ባህሪ በነባሪ አይነቃም። ከነቃ በኋላ የሚፈጠሩ ጥሪዎች ዓይነታቸው የተወሰነ ነው። ዓይነቱ ለተወሰነ ጥሪ `getKaigiCall` የሚመልሰው `instance_hex` ነው። እንዲህ ያለ ጥሪ የሚከተሉትን ይጨምራል፦

| ባህሪ | ተግባር |
| --- | --- |
| የሚዲያ ቁልፍ | እያንዳንዱ አባል ለተመሰጠረ ሚዲያ የሚያገለግል የተለየ ቁልፍ ሃሽ ይመዘግባል |
| ታሪፍ | አስተናጋጁ በደቂቃ የሚከፈል አንድ ዋጋ ይወስናል። ዋጋው ሊለወጥ አይችልም |
| ተቀማጭ | አባሉ አስቀድሞ ይከፍላል። ሊያጣ የሚችለው ቢበዛ ይህንኑ መጠን ነው |
| የክፍያ ማስረጃ ሰነድ | አባሉ ለስንት ሚሊሰከንዶች አገልግሎት እንዳገኘ በፊርማው ያረጋግጣል |
| የይገባኛል ጥያቄ | አስተናጋጁ ክፍያ የሚያገኘው አባሉ ላረጋገጠው ጊዜ ሲሆን ይህም አባሉ በጥሪው ላይ ካሳለፈው ጊዜ አይበልጥም |
| ተመላሽ ክፍያ | ከተቀማጩ የተረፈው ለአባሉ ይመለሳል |
| ማስወገድ | የተዘጋ ጥሪ ለሰባት ቀናት ሊነበብ ይችላል። ከዚያ በኋላ ማንም ሊያስወግደው ይችላል |

አባሉ Torii የሚያሳየውን ታሪፍና የጥሪውን ተናጠል መታወቂያ እንዳሉ ተጠቅሞ ተቀማጭ ይከፍታል። ከዚያም ለዚያ ተቀማጭ የክፍያ ማስረጃ ሰነዶችን ይፈርማል፦

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

ተቀማጩን ከማስገባትዎ በፊት ታሪፉን ለተጠቃሚው ያሳዩ። አስተናጋጁ ዋጋ እስኪወስን ድረስ `call.tariff` አይኖርም። `cumulativeMs` ተቀማጩ ከተከፈተ ወዲህ የተገኘው አገልግሎት ጠቅላላ ጊዜ ስለሆነ እያንዳንዱ አዲስ የክፍያ ማስረጃ ሰነድ የቀደመውን ይተካል። የክፍያ ማስረጃ ሰነዱን ለአስተናጋጁ ይላኩ። አስተናጋጁም `buildClaimKaigiUsageInstruction` ተጠቅሞ ያስገባዋል።

## ድምፅና ቪዲዮ ማስተላለፍ {#carry-audio-and-video}

የድምፅና የቪዲዮ ኮዴኩን የሚያቀርበው መተግበሪያዎ ነው። የተመሰጠረ የሚዲያ ግንኙነት አቅርቦት በሚጠቀሙበት SDK ይለያያል፦

- የRust SDK ይህን ግንኙነት ያቀርባል። `iroha::kaigi::live::KaigiLive` ዓይነቱ በተወሰነ ጥሪ ላይ ያሉትን አባላት ይከታተላል፣ ቁልፎችን ይፈጥራል፣ በአዲስ ይተካል፣ እያንዳንዱንም ፍሬም ይመሰጥራል። የ`kaigi-soranet` ባህሪ ሲነቃ ሚዲያው ተቀብሎ በሚያስተላልፍ የSoraNet ኖድ በኩል ከ`iroha_kaigi_route` ክሬት ወደሚገኝ ማዕከል ይደርሳል። ማዕከሉ የሚዲያ ቁልፍ ፈጽሞ አይይዝም።
- ሌሎቹ SDK ይህን ግንኙነት አያቀርቡም። የመዝገቡን ትእዛዞችና ማስረጃዎች ይፈጥራሉ። የሚዲያና የምልክት ልውውጥ ግንኙነቱን የሚያቀርበው መተግበሪያዎ ነው።

ለቁልፍ ልውውጡ X25519 ጥቅም ላይ ይውላል። ይህ ዘዴ ወደፊት በኳንተም ኮምፒውተር ሊሰነዘር የሚችልን ጥቃት አይከላከልም።

መልእክት ተቀብለው የሚያስተላልፉ ኖዶች መዝገብ (`RegisterKaigiRelay`፣ `SetKaigiRelayManifest` እና `ReportKaigiRelayHealth`) የእነዚህን ኖዶች ኦፕሬተሮችና ከሦስት እስከ ስምንት እንዲህ ያሉ ኖዶችን የሚያቋርጡ መስመሮችን ይመዘግባል። SDK ሚዲያን በእንዲህ ያለ መስመር አይልክም።

## ገደቦችና ለማሰማራት ብቁነትን ማረጋገጥ {#limits-and-deployment-qualification}

ዓይነታቸው የተወሰነ ጥሪዎችን የሚያስችለው ተጨማሪ ባህሪ በሌለው አውታረ መረብ ላይ ጥሪ የሚከተሉት ገደቦች አሉት፦

| ሀብት | ከፍተኛው ገደብ |
| --- | --- |
| በአንድ ጊዜ በጥሪው ላይ ያሉ ተሳታፊዎች | `4096` |
| በግል ጥሪ ተመዝግበው የሚቆዩ የተሳታፊ ማንነቶች | `4096` |
| ለድርጊቶች ዳግም አጠቃቀምን የሚያግዱ እሴቶች | `8194` |
| የአጠቃቀም የምስጠራ ማሰሪያ እሴቶች | `4096` |
| ኮድ የተደረገ የመዝገብ ግቤት | `1 MiB` |
| የቆይታ ጊዜ | 24 ሰዓታት |

ኮድ የተደረገው መዝገብም በውቅሩ የተወሰነውን የሜታዳታ ገደብ ማለፍ የለበትም። አባል ሲገባ በጥሪው ላይ ያለ እያንዳንዱ አባል ሲወጣና አስተናጋጁ ጥሪውን ሲያበቃ የሚያስፈልጉ ቦታና ዳግም አጠቃቀምን የሚያግዱ እሴቶች አስቀድመው ይያዛሉ። ለተጨማሪ ድርጊቶች ቦታ ለመልቀቅ ሲባል የተቀመጠው ታሪክ አይሰረዝም። የዚህን ዓይነት ጥሪ ስም ዳግም መጠቀም ፈጽሞ አይቻልም።

ዓይነቱ የተወሰነ ጥሪም በአንድ ጊዜ 4,096 አባላትን ይፈቅዳል፣ ቢበዛም ለ24 ሰዓታት ይቆያል። ዳግም አጠቃቀምን የሚያግዱ እሴቶችን ዝርዝር አያስቀምጥም። እስከ 65,536 የአባልነት ግቤቶችን ያቆያል።

እያንዳንዱ የስሌት ወረዳ አንድ ብቻ የይፋዊ ግብዓት ዓምድ አለው፦

| የስሌት ወረዳ | የውሂብ መዋቅር መግለጫ | የጎራ መጠን | ረድፎች |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

ኖዶች እያንዳንዱን ይፋዊ ረድፍ ከታመነው የአውድ መረጃ ጋር ያነጻጽራሉ፣ በአስተዳደር ውሳኔ የጸደቀውን የማስረጃ አረጋጋጭ ፖሊሲም ያስከብራሉ።

የግል Kaigi ጥሪዎች ለተጨባጭ ሥራ ብቁ መሆናቸው ገና አልተረጋገጠም። ማስረጃዎቹ ገና ገለልተኛ የምስጠራ ኦዲት ያስፈልጋቸዋል። ሙሉውንም የጥሪ የሕይወት ዑደት አራት አረጋጋጮች ባሉበት ሥርዓት ላይ በማሰማራት ማስኬድ ያስፈልጋል።
