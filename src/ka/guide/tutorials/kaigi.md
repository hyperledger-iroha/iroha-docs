---
translation_locale: ka
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# აპლიკაციაში Kaigi ზარების დამატება {#add-kaigi-calls-to-an-application}

Kaigi ზარს Iroha-ში იწერს: ვინ არის მისი ორგანიზატორი, ვინ მონაწილეობს, რამდენ ხანს გაგრძელდა მომსახურება და როდის დასრულდა. გამოიყენეთ ის იმის გასაკონტროლებლად, ვინ შეიძლება შეუერთდეს შეხვედრას, წევრობის დასამტკიცებლად და გამოყენების აღსარიცხად. რეესტრი აუდიოს ან ვიდეოს არასოდეს გადასცემს.

ზარს კონფიდენციალურობის ორი რეჟიმიდან ერთ-ერთი აქვს. `Transparent` ზარში თითოეული მოქმედებისთვის ხელმოწერა საკმარისია. `ZkRosterV1` რეჟიმი დამატებით მტკიცებულებასაც მოითხოვს სასიცოცხლო ციკლის ყოველი მოქმედებისა და გამოყენების ყოველი ჩანაწერისთვის. საფულის ხელმოწერა ტრანზაქციის ავთენტიკურობას ადასტურებს, მტკიცებულება კი აჩვენებს, რომ ხელმომწერმა ამ წევრისა და ამ ზარის კუთვნილი საიდუმლო იცის.

ტრანზაქციების ხელმომწერები, მონაწილეების თავდაპირველი ანგარიშები, შემადგენლობის კომიტმენტები, მოქმედებების დრო, ხანგრძლივობა და დარიცხული გაზი რეესტრში ხილული რჩება. ეს მტკიცებულებები ტრანზაქციის გაგზავნას ანონიმურს არ ხდის, წევრობას ან გადასახდელ თანხებს არ მალავს და არ ადასტურებს, რომ კონკრეტული აუდიო- ან ვიდეონაკადი მართლა არსებობდა.

## როგორ მუშაობს ზარი {#how-a-call-works}

<FlowScene name="kaigiCall">

1. ორგანიზატორი ზარს რეესტრში ქმნის.
2. ორგანიზატორი მონაწილეს იწვევს.
3. მონაწილე უერთდება.
4. ორგანიზატორი ატყობინებს, რამდენ ხანს გაგრძელდა ზარი.
5. მონაწილე ტოვებს ზარს.
6. ორგანიზატორი ზარს ამთავრებს.

</FlowScene>

| ნაბიჯი | ვინ აწერს ხელს | ინსტრუქცია | შედეგი |
| --- | --- | --- | --- |
| შექმნა | ორგანიზატორი | `CreateKaigi` | ზარი მაქსიმუმ 24 საათი არსებობს |
| მოწვევა | ორგანიზატორი | `JoinKaigi`, რომელიც მონაწილეს ასახელებს | შეერთების ერთი უფლება |
| შეერთება | მონაწილე | `JoinKaigi` | მონაწილე წევრია |
| გამოყენების აღრიცხვა | ორგანიზატორი | `RecordKaigiUsage` | ჯამებს ხანგრძლივობა და გაზი ემატება |
| გასვლა | მონაწილე | `LeaveKaigi` | მონაწილე წევრი აღარ არის |
| ამოღება | ორგანიზატორი | `LeaveKaigi`, რომელიც მონაწილეს ასახელებს | წევრი ან მოწვევა ამოიღება |
| დასრულება | ორგანიზატორი | `EndKaigi` | ზარი დახურულია |

`Authenticated` ოთახს, რომელიც ნაგულისხმევია, მოწვევა სჭირდება. `Public` ოთახს ნებისმიერი შეუერთდება, ამოღებული ანგარიში კი აკრძალული რჩება, სანამ მას ორგანიზატორი არ მოიწვევს. 24 საათის შემდეგ ზარის დასრულება ნებისმიერ რეგისტრირებულ ანგარიშს შეუძლია.

ორგანიზატორი ზარის დომენს უნდა ფლობდეს ან მასზე `CanModifyDomainMetadata` უნდა ჰქონდეს.

## კონფიდენციალური ზარის მოსინჯვა CLI-ით {#try-a-private-call-with-the-cli}

გენერირებულ [ლოკალურ ქსელში](/ka/guide/tutorials/index.md#prepare-a-local-network) კონფიდენციალური ზარები დამატებითი დაყენების გარეშე მუშაობს და მის კლიენტის ანგარიშს ზარების ორგანიზება `universal.universal`-ში შეუძლია. ჯერ მონაწილის კლიენტის კონფიგურაცია შექმენით და მას ცოტა XOR გაუგზავნეთ. კონფიდენციალური ნაბიჯი ნულოვანი გამჟღავნების მტკიცებულებას შეიცავს და ლოკალურ ქსელში დაახლოებით 20 XOR ღირს, ამიტომ ერთი ზარისთვის 100 XOR საკმარისია:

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

ორგანიზატორი ზარს ქმნის და მონაწილეს იწვევს:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

მონაწილე ზარს უერთდება და ტოვებს საკუთარი კლიენტის კონფიგურაციითა და საიდუმლო ფაილით:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

ორგანიზატორი გამოყენებას აღრიცხავს და ზარს ამთავრებს. მითითებული დრო ზარის ხანგრძლივობაზე მეტი ვერ იქნება:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI საიდუმლო ფაილს პირველი გამოყენებისას ქმნის. შეინახეთ ის: ზარის დასატოვებლად ან დასასრულებლად იგივე საიდუმლო გჭირდებათ. `app kaigi show` ზარს ბეჭდავს, `app kaigi standing` კი — თქვენს წევრობას.

Iroha რეპოზიტორიაში `scripts/kaigi_demo.sh` დროებით ქსელში სრულ კონფიდენციალურ ზარს ასრულებს.

## ინტეგრაციის მომზადება {#prepare-the-integration}

ამ გვერდის დანარჩენი ნაწილი JavaScript SDK-ს იყენებს. Python-ს, Swift-ს, Kotlin-ს, Java-ს, C#-სა და Rust-ს მტკიცებულებისა და ინსტრუქციის იგივე ფუნქციები აქვს. Rust-ში დაიწყეთ მოდულით `iroha::kaigi`. დანარჩენებში დაიწყეთ `KaigiPrivateCallsV1`-ით, `KaigiBlindingV1`-ითა და `KaigiSessionCallsV1`-ით.

JavaScript SDK და ნატიური დანამატი იმავე საწყისი რევიზიიდან გამოიყენეთ, რომლიდანაც კვანძი. ჯერ [ააწყვეთ პაკეტი](/ka/guide/tutorials/javascript.md) მის ნატიურ დანამატთან ერთად.

`buildKaigiAuthorizationProofV1`-ს და `buildKaigiUsageProofV1`-ს Node-ის ნატიური მოდული სჭირდება. ბრაუზერის კოდმა უნდა გამოიძახოს აპლიკაციის სანდო ლოკალური კომპონენტი, რომელიც მტკიცებულებების გენერირებასა და ხელმოწერას ასრულებს. ბრაუზერის მოდული ამ მტკიცებულებებს არ ქმნის.

ქსელს, რომელიც კონფიდენციალურ ზარებს იღებს, ვერიფიკაციის ორი გასაღები აქვს: ერთი სასიცოცხლო ციკლის მოქმედებებისთვის და მეორე გამოყენებისთვის. ჯაჭვზე შენახული პარამეტრი `zk_validity_policy_v1` მათ `proofs.kaigi_authorization_vk`-სა და `proofs.kaigi_usage_vk`-ში ასახელებს. ორივე გასაღები გენეზისის ბლოკში დააყენეთ. ისინი კვანძის კონფიგურაცია არ არის.

## სანდო კონტექსტის წაკითხვა {#read-the-authoritative-context}

მტკიცებულება მხოლოდ ზარის ზუსტი მდგომარეობისთვის არის ვალიდური. ეს მდგომარეობა Torii-დან მტკიცებულების შექმნამდე უშუალოდ წაიკითხეთ:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` ტექსტური ფორმაა `<domain>:<call-name>`, მაგალითად, `universal.universal:standup`. მოთხოვნა ხელმოწერილია და პასუხი მხოლოდ იმ ანგარიშს ეხება, რომელიც მას ხელს აწერს. უცნობი ზარისთვის მეთოდი `null`-ს აბრუნებს.

| ველი | გამოყენება |
| --- | --- |
| `admission_granted` | აძლევს თუ არა ზარი ამ ანგარიშს შეერთების უფლებას |
| `original_account_id` | მტკიცებულების `subjectId` |
| `sequence` | მტკიცებულების `participationSequence` |
| `active_commitment_hex` | თქვენი შენახული კომიტმენტი, რომელიც გასასვლელად ან დასასრულებლად გჭირდებათ |
| `roster_root_hex` | ორგანიზატორის დასრულებისა და გამოყენების მტკიცებულებების `preRosterRoot` |

`host_account_id` მხოლოდ ორგანიზატორისთვის და წევრებისთვის არის მოცემული. ის, ვინც პირველად უერთდება, ორგანიზატორის ანგარიშის ID-ს მოწვევიდან იღებს.

თითოეული მოქმედება მდგომარეობის განსხვავებულ ნაწილს უკავშირდება:

| მოქმედება | დაკავშირებული მდგომარეობა | როდის მოძველდება მტკიცებულება |
| --- | --- | --- |
| `hostCreate` | მიმდევრობა ნული და ცარიელი შემადგენლობის ფესვი `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | სახელს სხვა ზარი იკავებს |
| `join` | მონაწილის მიმდევრობა, შენახული კომიტმენტის გარეშე | თქვენი წევრობა იცვლება |
| `leave` | მონაწილის მიმდევრობა და შენახული კომიტმენტი | თქვენი წევრობა იცვლება |
| `hostEnd` | მიმდევრობა ნული, ორგანიზატორის შენახული კომიტმენტი და შემადგენლობის ფესვი | შემადგენლობის ფესვი იცვლება |

მონაწილე მიმდევრობა ერთით იწყებს. გასვლა ამ მიმდევრობას ხარჯავს, ხელახლა შეერთება კი მომდევნო მიმდევრობას იყენებს. ანგარიშის გასაღების შეცვლა საწყის სუბიექტსა და მიმდევრობას ინარჩუნებს. ტრანზაქციას მოქმედი მემკვიდრე ანგარიში აწერს ხელს და თავის პირველ ანგარიშის ID-ს `originalAccountId`-ად გადასცემს.

## შეერთების მტკიცებულების გენერირება და მიმაგრება {#generate-and-attach-a-join-proof}

შემდეგი ფუნქცია შეერთების ინსტრუქციას აგებს. საფულის შრე ტრანზაქციას მისი საკომისიოს გადახდასთან ერთად აწერს ხელს, აგზავნის და ფინალურობას ელოდება.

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

`blinding` წევრის საიდუმლოა. მას `generateKaigiBlindingV1()` ქმნის. შეინახეთ ის საფულის დაცულ საცავში, რადგან ზარის დასატოვებლად იგივე საიდუმლო გჭირდებათ. მტკიცებულების ფუნქცია მიღებულ მასივს ასუფთავებს, ამიტომ მაგალითი ასლს გადასცემს.

დაბრუნებული კომიტმენტი, ნულიფიკატორი და ავტორიზაცია Pasta-ს სკალარების კანონიკური ბაიტებია. კომიტმენტის გარსი მხოლოდ `commitment`-ს შეიცავს, ნულიფიკატორისა კი — მხოლოდ `digest`-ს. JSON თითოეულ სკალარს ზუსტად 32-ბაიტიანი მასივით წარმოადგენს. შეინარჩუნეთ ყველა ბიტი და უარყავით არაკანონიკური მნიშვნელობები. სკალარული შედეგები რეესტრის `Hash` ტიპით არ გარდაქმნათ, ნებისმიერი ბაიტები ველის მოდულით არ დაიყვანოთ და ამ გარსებს იდენტობაზე მიმანიშნებელი მონაცემები არ დაურთოთ.

## სასიცოცხლო ციკლის დასრულება {#complete-the-lifecycle}

კონფიდენციალურ `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` და `EndKaigi` ინსტრუქციებს ოთხივე ელემენტი სჭირდება: კომიტმენტი, ნულიფიკატორი, შემადგენლობის ფესვი და მტკიცებულება. გამოიყენეთ შესაბამისი მოქმედება `buildKaigiAuthorizationProofV1`-ში და დაბრუნებული არტეფაქტები შესაბამის ინსტრუქციის ამგებს დაურთეთ:

- შექმნა იყენებს `privacyMode: { mode: "ZkRosterV1" }`-ს.
- გასვლას ასევე სჭირდება `activeCommitment`, `active_commitment_hex`-ის ბაიტები.
- ორგანიზატორის მიერ დასრულებას ასევე სჭირდება `hostCommitment`, ანუ ორგანიზატორის `active_commitment_hex`-ის ბაიტები, და `preRosterRoot`. დასრულების ინსტრუქციის ხელმოწერა მტკიცებულების გარეშე საკმარისი არ არის.

მოწვევასა და ორგანიზატორის მიერ ამოღებას მტკიცებულება არ ახლავს.

თუ ზარი თქვენი მტკიცებულების შექმნის შემდეგ შეიცვალა, ქსელი ტრანზაქციას უარყოფს და საკომისიოს მაინც იღებს. `kaigiStaleStateV1(error)` ორგანიზატორის მოძველებული მტკიცებულებისთვის მნიშვნელობას აბრუნებს: ხელახლა წაიკითხეთ კონტექსტი და ახალი მტკიცებულება შექმენით. თუ გაგზავნის შედეგი გაურკვეველია, სანამ გადაწყვეტთ, საჭიროა თუ არა სხვა მოქმედება, დაადგინეთ საწყისი ტრანზაქციის ფინალურობა და შედეგად მიღებული მდგომარეობა.

`torii.streamKaigiCallEvents(callId)` ატყობინებს მოვლენებს `roster_updated`, `ended`, `relay_manifest_updated` და `usage_updated`. გამოიყენეთ ის ზარის თქვენი ხედის გასანახლებლად.

## მოხმარების აღრიცხვა ორგანიზატორის კომიტმენტის გახსნით {#record-usage-with-the-host-opening}

გამოყენების კონფიდენციალურ აღრიცხვას ცალკე მტკიცებულება სჭირდება, რომელსაც გამოყენების წრედი ქმნის. ის ორგანიზატორის იმავე შენახულ გახსნას აკავშირებს ქსელთან, ზართან, თავდაპირველ ორგანიზატორთან, მიმდინარე ფესვთან, სეგმენტის ინდექსთან, რომელსაც რეესტრი მართავს, დადებით ხანგრძლივობასთან, დარიცხულ გაზსა და გამოყენების კომიტმენტთან. ორგანიზატორის შენახული კომიტმენტი და მომდევნო სეგმენტის ინდექსი ავთენტიფიცირებული მდგომარეობიდან წაიკითხეთ. საჯარო ხანგრძლივობისა და გაზის საფასურისთვის ზუსტი `bigint` მნიშვნელობები გამოიყენეთ:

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

ორგანიზატორი თავდაპირველ დაცულ გახსნას `context.blinding`-ით გადასცემს; ფუნქცია ყოველი გამოძახებისას ამ ცვლად მასივს იყენებს და ასუფთავებს. ნატიური გენერატორი უარყოფს გახსნას, რომელიც `context.hostCommitment`-ს არ ემთხვევა, და სრულ მტკიცებულებას დაბრუნებამდე ამოწმებს. გაგზავნეთ ის ორგანიზატორის ხელმოწერის მოქმედი იდენტობითა და იმავე საჯარო მაჩვენებლებით. რეესტრი დაშვებისას განსაზღვრავს, უშვებს თუ არა ჩანაწერს მიმდინარე ფესვი, სეგმენტი, ვერიფიკატორის პოლიტიკა და თანხის ჩამოჭრის წესები.

აღრიცხული გამოყენება ორგანიზატორის სტატისტიკაა. ფულს ის არ ამოძრავებს.

## ტიპიზებული ზარები: მედიის გასაღებები და გადახდა {#typed-calls-media-keys-and-payment}

ქსელს შეუძლია მმართველობის გადაწყვეტილებით `iroha.kaigi.sessions.v1` დამატება მიიღოს. ნაგულისხმევად ის აქტიური არ არის. ამის შემდეგ შექმნილი ზარები ტიპიზებული ზარებია. ტიპიზებული ზარისთვის `getKaigiCall` აბრუნებს `instance_hex`-ს. ტიპიზებული ზარი ამატებს:

| შესაძლებლობა | რას აკეთებს |
| --- | --- |
| მედიის გასაღები | თითოეული წევრი დაშიფრული მედიისთვის ცალკე გასაღების ჰეშს არეგისტრირებს |
| ტარიფი | ორგანიზატორი წუთის ერთ ფასს ადგენს, რომელიც ვერ შეიცვლება |
| დეპოზიტი | წევრი წინასწარ იხდის; ეს არის უდიდესი თანხა, რომლის დაკარგვაც წევრს შეუძლია |
| ვაუჩერი | წევრი ხელს აწერს, რამდენი მილიწამის მომსახურება მიიღო |
| თანხის მოთხოვნა | ორგანიზატორი იღებს გადახდას დადასტურებული დროისთვის, მაქსიმუმ ზარში გატარებული დროის ოდენობით |
| თანხის დაბრუნება | დეპოზიტის ნაშთი წევრს უბრუნდება |
| წაშლა | დახურული ზარის წაკითხვა შვიდი დღის განმავლობაში შეიძლება, შემდეგ კი მისი წაშლა ნებისმიერს შეუძლია |

წევრი დეპოზიტს ზუსტად იმ ტარიფითა და ეგზემპლარით ხსნის, რომელსაც Torii აჩვენებს, და შემდეგ მისთვის ვაუჩერებს აწერს ხელს:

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

დეპოზიტის გაგზავნამდე ადამიანს ტარიფი აჩვენეთ. `call.tariff` არ არსებობს, სანამ ორგანიზატორი ფასს არ დაადგენს. `cumulativeMs` დეპოზიტის შემდეგ მომსახურების ჯამური დროა, ამიტომ ყოველი ახალი ვაუჩერი წინას ცვლის. ვაუჩერი ორგანიზატორს გაუგზავნეთ; ორგანიზატორი მას `buildClaimKaigiUsageInstruction`-ით აგზავნის.

## აუდიოსა და ვიდეოს გადაცემა {#carry-audio-and-video}

აუდიოსა და ვიდეოს კოდეკს თქვენი აპლიკაცია უზრუნველყოფს. დაშიფრული მედიის კავშირი SDK-ზეა დამოკიდებული:

- Rust SDK-ს ის აქვს. `iroha::kaigi::live::KaigiLive` ტიპიზებული ზარის წევრებს ადევნებს თვალს, ქმნის და ცვლის გასაღებებს და ყოველ კადრს შიფრავს. `kaigi-soranet` ფუნქციით მედია SoraNet რელეს გავლით ჰაბში გადადის, რომელიც `iroha_kaigi_route` კრეიტიდანაა. ჰაბს მედიის გასაღები არასოდეს აქვს.
- სხვა SDK-ს ის არ აქვს. ისინი რეესტრის ინსტრუქციებსა და მტკიცებულებებს ქმნის, მედიასა და სიგნალიზაციის კავშირს კი თქვენი აპლიკაცია უზრუნველყოფს.

გასაღებების გაცვლა X25519-ს იყენებს, რომელიც მომავალი კვანტური კომპიუტერისგან ვერ იცავს.

რელეების რეგისტრი (`RegisterKaigiRelay`, `SetKaigiRelayManifest` და `ReportKaigiRelayHealth`) აღრიცხავს რელეების ოპერატორებსა და სამიდან რვამდე რელესგან შემდგარ მარშრუტებს. SDK მედიას ასეთი მარშრუტით არ აგზავნის.

## ლიმიტები და განთავსების მზადყოფნა {#limits-and-deployment-qualification}

ქსელში, სადაც ტიპიზებული ზარების დამატება არ არის, ზარს ეს ლიმიტები აქვს:

| რესურსი | მაქსიმუმი |
| --- | --- |
| ერთდროული მონაწილეები | `4096` |
| შენახული კონფიდენციალური მონაწილეები | `4096` |
| მოქმედებების ნულიფიკატორები | `8194` |
| გამოყენების კომიტმენტები | `4096` |
| კოდირებული ჩანაწერი | `1 MiB` |
| ხანგრძლივობა | 24 საათი |

კოდირებული ჩანაწერი მეტამონაცემების კონფიგურირებულ ლიმიტშიც უნდა ჩაეტიოს. დაშვებისას ყოველი მოქმედი წევრის გასვლისა და ორგანიზატორის მიერ ზარის დასრულებისთვის ადგილი და ნულიფიკატორები წინასწარ რეზერვირდება. შენახული ისტორია მეტი მოქმედების დასაშვებად არ იშლება. ასეთი ზარის სახელის ხელახლა გამოყენება არასოდეს შეიძლება.

ტიპიზებული ზარი ერთდროულად 4,096 წევრს უშვებს და მაქსიმუმ 24 საათი გრძელდება. ის ნულიფიკატორების სიას არ ინახავს და წევრობის 65,536-მდე ჩანაწერს იტოვებს.

ყოველ წრედს საჯარო შემავალი მონაცემების ზუსტად ერთი სვეტი აქვს:

| წრედი | სქემა | განსაზღვრის არის ზომა | სტრიქონები |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

კვანძები ყოველ საჯარო სტრიქონს ავტორიტეტულ კონტექსტს ადარებს და მმართველობის დადგენილ ვერიფიკატორის პოლიტიკას იყენებს.

კონფიდენციალური Kaigi ზარები არ არის მზად საწარმოო გარემოსთვის. მტკიცებულებებს კვლავ სჭირდება დამოუკიდებელი კრიპტოგრაფიული აუდიტი, სრულ სასიცოცხლო ციკლს კი — სატესტო განთავსება ოთხი ვალიდატორით.
