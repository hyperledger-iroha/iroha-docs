---
translation_locale: zh-hant
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 在應用程式中加入 Kaigi 通話 {#add-kaigi-calls-to-an-application}

Kaigi 會在 Iroha 上記錄一場通話：由誰主持、有誰參與、服務持續多久，以及何時結束。您可以用它控制誰能加入會議、證明成員資格，以及回報用量。帳本絕不會承載音訊或視訊。

通話有兩種隱私模式，每場通話採用其中一種。在 `Transparent` 通話中，每個動作只需要簽章即可。`ZkRosterV1` 模式還要求每個生命週期動作與每筆用量記錄都附上證明。錢包簽章用來認證交易，而證明則顯示簽署者知道屬於此成員與此通話的秘密值。

交易簽署者、原始參與者帳戶、名冊承諾、動作時間、持續時間與計費的 gas，在帳本上仍然可見。這些證明不會讓交易送出變成匿名，不會隱藏成員資格或計費金額，也不會鑑證特定的音訊或視訊串流確實發生過。

## 通話的運作方式 {#how-a-call-works}

<FlowScene name="kaigiCall">

1. 主持人在帳本上建立通話。
2. 主持人邀請參與者。
3. 參與者加入。
4. 主持人回報通話已持續的時間。
5. 參與者離開。
6. 主持人結束通話。

</FlowScene>

| 步驟 | 簽署者 | 指令 | 結果 |
| --- | --- | --- | --- |
| 建立 | 主持人 | `CreateKaigi` | 通話最多存在 24 小時 |
| 邀請 | 主持人 | 指名參與者的 `JoinKaigi` | 一次加入許可 |
| 加入 | 參與者 | `JoinKaigi` | 參與者成為成員 |
| 回報用量 | 主持人 | `RecordKaigiUsage` | 將持續時間與 gas 加入總計 |
| 離開 | 參與者 | `LeaveKaigi` | 參與者不再是成員 |
| 移除 | 主持人 | 指名參與者的 `LeaveKaigi` | 移除該成員或邀請 |
| 結束 | 主持人 | `EndKaigi` | 通話關閉 |

預設的 `Authenticated` 會議室需要邀請。在 `Public` 會議室中，任何人都可以加入；遭移除的帳戶會一直被禁止加入，直到主持人邀請它為止。24 小時之後，任何已註冊的帳戶都可以結束通話。

主持人必須擁有該通話的網域，或持有該網域的 `CanModifyDomainMetadata`。

## 使用 CLI 試用私密通話 {#try-a-private-call-with-the-cli}

在產生的[本機網路](/zh-hant/guide/tutorials/index.md#prepare-a-local-network)上，私密通話無須進一步設定即可使用，而且其用戶端帳戶可以在 `universal.universal` 中主持通話。先建立參與者的用戶端設定，並傳送一些 XOR 給該帳戶。私密步驟會附帶零知識證明，在本機網路上的費用約為 20 XOR，因此 100 XOR 足夠進行一場通話：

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

主持人建立通話並邀請參與者：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

參與者使用自己的用戶端設定與秘密檔案加入及離開：

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

主持人回報用量並結束通話。回報的時間不能超過通話已持續的時間：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI 會在首次使用時建立秘密檔案。請妥善保留：離開或結束通話時需要相同的秘密值。`app kaigi show` 會印出通話資訊，而 `app kaigi standing` 會印出您自己的成員資格。

Iroha 儲存庫中的 `scripts/kaigi_demo.sh` 會在臨時網路上執行一場完整的私密通話。

## 準備整合 {#prepare-the-integration}

本頁其餘部分使用 JavaScript SDK。Python、Swift、Kotlin、Java、C# 與 Rust 都有相同的證明與指令函式。在 Rust 中，從 `iroha::kaigi` 模組開始。在其他語言中，從 `KaigiPrivateCallsV1`、`KaigiBlindingV1` 與 `KaigiSessionCallsV1` 開始。

JavaScript SDK 與原生附加元件必須來自與節點相同的原始碼修訂版。先[建置套件](/zh-hant/guide/tutorials/javascript.md)及其原生附加元件。

`buildKaigiAuthorizationProofV1` 與 `buildKaigiUsageProofV1` 需要原生 Node 繫結。瀏覽器程式碼必須呼叫負責產生證明與簽署的受信任本機應用程式元件。瀏覽器進入點不會產生這些證明。

接受私密通話的網路有兩把驗證金鑰：一把用於生命週期動作，另一把用於用量。鏈上參數 `zk_validity_policy_v1` 會在 `proofs.kaigi_authorization_vk` 與 `proofs.kaigi_usage_vk` 中指定這兩把金鑰。兩把金鑰都應安裝在創世區塊中。它們不屬於節點設定。

## 讀取權威情境 {#read-the-authoritative-context}

證明只對通話當下的確切狀態有效。請在即將建立證明之前，從 Torii 讀取該狀態：

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` 是文字形式 `<domain>:<call-name>`，例如 `universal.universal:standup`。該請求經過簽署，而回應只涵蓋簽署請求的帳戶。若通話不存在，此方法會回傳 `null`。

| 欄位 | 用途 |
| --- | --- |
| `admission_granted` | 通話是否允許此帳戶加入 |
| `original_account_id` | 證明的 `subjectId` |
| `sequence` | 證明的 `participationSequence` |
| `active_commitment_hex` | 您已儲存的承諾，離開或結束時需要 |
| `roster_root_hex` | 主持人的結束證明與用量證明所用的 `preRosterRoot` |

`host_account_id` 只會提供給主持人與成員。首次加入的人應從邀請中取得主持人的帳戶 ID。

每個動作會繫結狀態的不同部分：

| 動作 | 繫結的狀態 | 證明失效的時機 |
| --- | --- | --- |
| `hostCreate` | 序號零與空的名冊根 `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | 另一場通話使用了該名稱 |
| `join` | 參與者的序號，且沒有已儲存的承諾 | 您自己的成員資格變更 |
| `leave` | 參與者的序號與已儲存的承諾 | 您自己的成員資格變更 |
| `hostEnd` | 序號零、主持人已儲存的承諾，以及名冊根 | 名冊根變更 |

參與者從序號一開始。離開會耗用該序號，重新加入則使用下一個序號。帳戶更換金鑰時，會保留原始主體與序號。目前有效的後繼帳戶簽署交易，並將其最初的帳戶 ID 作為 `originalAccountId` 傳入。

## 產生並附上加入證明 {#generate-and-attach-a-join-proof}

下列函式會建構加入指令。錢包層會為交易附上費用支付資訊並簽署，然後送出交易並等待最終性。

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

`blinding` 是成員的秘密值。`generateKaigiBlindingV1()` 會建立一個。將其存放在錢包受保護的儲存空間中，因為離開通話時需要相同的秘密值。證明函式會清除它所收到的陣列，因此範例傳入的是副本。

回傳的承諾、作廢符與授權都是規範的 Pasta 純量位元組。承諾封裝器只包含 `commitment`；作廢符封裝器只包含 `digest`。JSON 將每個純量表示為恰好 32 位元組的陣列。請保留所有位元，並拒絕非規範的值。不要透過帳本的 `Hash` 型別轉換純量輸出、不要將任意位元組對有限體的模數取餘數，也不要在這些封裝器中附加身分提示。

## 完成生命週期 {#complete-the-lifecycle}

私密模式下的 `CreateKaigi`、`JoinKaigi`、`LeaveKaigi` 與 `EndKaigi` 指令，都需要完整的四項資料：承諾、作廢符、名冊根與證明。在 `buildKaigiAuthorizationProofV1` 中使用對應的動作，並將回傳的產出附加到相應的指令建構器：

- 建立時使用 `privacyMode: { mode: "ZkRosterV1" }`。
- 離開時還需要 `activeCommitment`，即 `active_commitment_hex` 的位元組。
- 主持人結束通話時，還需要 `hostCommitment`（主持人的 `active_commitment_hex` 的位元組）與 `preRosterRoot`。只簽署結束指令而沒有附上其證明是不夠的。

邀請以及由主持人執行的移除不附帶證明。

如果通話在您產生證明之後發生變更，網路會拒絕該交易，但仍會收取費用。若主持人的證明已過時，`kaigiStaleStateV1(error)` 會回傳一個值：請重新讀取情境並產生新的證明。如果無法確定送出的結果，應先查明原始交易的最終性及其產生的狀態，再決定是否需要其他動作。

`torii.streamKaigiCallEvents(callId)` 會回報 `roster_updated`、`ended`、`relay_manifest_updated` 與 `usage_updated`。使用它來更新您所顯示的通話狀態。

## 使用主持人的開啟值記錄用量 {#record-usage-with-the-host-opening}

私密用量需要由用量電路產生的另一份證明。它將同一個已儲存的主持人承諾開啟值，繫結至網路、通話、原始主持人、目前的根、由帳本管理的區段索引、正數的持續時間、計費的 gas 與用量承諾。請從已驗證真實性的狀態讀取已儲存的主持人承諾與下一個區段索引。公開的持續時間與 gas 費用應使用精確的 `bigint` 值：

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

主持人透過 `context.blinding` 提供原始且受保護的開啟值；此函式每次呼叫時都會取用並清除該可變檢視。原生產生器會拒絕與 `context.hostCommitment` 不符的開啟值，並在回傳之前驗證完整的證明。請以主持人目前有效的簽署身分與相同的公開指標送出。帳本准入會判定目前的根、區段、驗證器政策與計費規則是否允許該記錄。

回報的用量只是主持人提供的統計資料，不會移轉任何款項。

## 具型別通話：媒體金鑰與付款 {#typed-calls-media-keys-and-payment}

網路可以透過治理決定採用 `iroha.kaigi.sessions.v1` 擴充。它預設不啟用。採用之後所建立的通話都是具型別通話。對於具型別通話，`getKaigiCall` 會回傳 `instance_hex`。具型別通話新增了：

| 功能 | 作用 |
| --- | --- |
| 媒體金鑰 | 每位成員為加密媒體註冊一把獨立金鑰的雜湊 |
| 費率 | 主持人設定單一的每分鐘價格，之後無法變更 |
| 存款 | 成員預先付款；這是該成員可能損失的上限 |
| 憑單 | 成員簽署已收到多少毫秒的服務 |
| 請款 | 主持人依已確認的時間收取款項，以在通話中的時間為上限 |
| 退款 | 存款的剩餘部分退還給成員 |
| 移除 | 已關閉的通話在七天內仍可讀取，之後任何人都可以將其移除 |

成員必須使用與 Torii 所回報完全相同的費率與執行個體來開立存款，然後為該存款簽署憑單：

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

送出存款之前，應先向使用者顯示費率。在主持人設定價格之前，`call.tariff` 不存在。`cumulativeMs` 是自存款以來的總服務時間，因此每張新憑單都會取代前一張。將憑單傳送給主持人；主持人使用 `buildClaimKaigiUsageInstruction` 送出憑單。

## 傳輸音訊與視訊 {#carry-audio-and-video}

您的應用程式須提供音訊與視訊編解碼器。加密媒體連線則取決於 SDK：

- Rust SDK 具備此功能。`iroha::kaigi::live::KaigiLive` 會追蹤具型別通話的成員、建立與更換金鑰，並加密每個影格。啟用 `kaigi-soranet` 功能時，媒體會經由 SoraNet 中繼傳送至 `iroha_kaigi_route` crate 所提供的集線端。集線端絕不會持有媒體金鑰。
- 其他 SDK 沒有此功能。它們會建立帳本指令與證明，而媒體與訊號連線則由您的應用程式提供。

金鑰交換使用 X25519，無法防範未來的量子電腦。

中繼登錄庫（`RegisterKaigiRelay`、`SetKaigiRelayManifest` 與 `ReportKaigiRelayHealth`）會記錄中繼維運人員，以及由三到八個中繼組成的路由。SDK 不會透過這種路由傳送媒體。

## 限制與部署資格 {#limits-and-deployment-qualification}

在沒有具型別通話擴充的網路上，通話有下列限制：

| 資源 | 上限 |
| --- | --- |
| 同時參與的參與者 | `4096` |
| 保留的私密主體 | `4096` |
| 動作作廢符 | `8194` |
| 用量承諾 | `4096` |
| 編碼後的記錄 | `1 MiB` |
| 存續時間 | 24 小時 |

編碼後的記錄也必須符合所設定的中繼資料限制。准入時會為每位在場成員的離開動作與主持人的結束動作，預留空間與作廢符。保留的歷史記錄不會為了容納更多動作而遭到清除。這類通話的名稱永遠無法再次使用。

具型別通話同時最多允許 4,096 位成員，且最多持續 24 小時。它不會保存作廢符清單，並保留最多 65,536 筆成員資格記錄。

每個電路恰好有一個公開輸入欄：

| 電路 | 結構描述 | 求值域大小 | 列數 |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

節點會將每個公開列與具權威性的情境比較，並強制執行受治理的驗證器政策。

私密的 Kaigi 通話尚不具備正式環境資格。其證明仍需要獨立的密碼學稽核，而完整的生命週期也需要以四個驗證節點進行部署測試。
