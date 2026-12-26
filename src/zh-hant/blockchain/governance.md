---
translation_locale: zh-hant
translation_source: /blockchain/governance.md
translation_source_hash: 551988642c78fe80b3a3043b161244e9d4433d05db5258d7a66195a315e93996
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 治理與執行階段升級 {#governance-and-runtime-upgrades}

治理是 Iroha 網路變更自身規則的方式，包括其參數、已部署的合約、驗證節點，以及執行交易的執行階段定義。每項變更都是由帳本檢查並記錄的一般已簽署交易。本頁說明每種變更可由誰進行，以及如何送出、追蹤與準備變更。

Iroha 有兩種模式。適用哪一種，取決於已簽署創世區塊中的共識模式：

| 網路 | 決定者 | 主要工具 |
| --- | --- | --- |
| 提名權益證明（NPoS），例如 SORA Nexus | SORA 議會：隨機抽選的公民小組 | 具型別的提案與議會審議程序 |
| 許可制，例如自行架設的網路 | 創世區塊所信任的帳戶 | 權限權杖、角色與多重簽章帳戶 |

議會需要只有 NPoS 共識才會產生的隨機信標。在許可制網路上，嘗試建立議會審議程序時會遭到拒絕。如果您執行自己的許可制網路，請從[治理許可制網路](#governing-a-permissioned-network)開始。

::: warning 發行狀態

本頁所述的議會流程已經實作，並可在測試網路上演練。其秘密投票尚不具備在正式主網上做出具約束力決定的資格，而且在此發行版本中，沒有任何受支援的議會投票可以核准合約部署。

:::

## SORA 議會 {#sora-parliament}

SORA 議會以抽籤方式做出決定：帳本不選舉代表，而是針對每項決定隨機抽選公民小組。數個機構會依固定順序審查提案。接著由陪審團秘密投票。如果獲得核准，帳本就會套用與提案完全相同的變更。無須任何人另外簽署施行交易。

### 公民 {#citizens}

公民是已繳存治理資產作為保證金的帳戶。只有公民才能被抽選進入議會機構，而且大多數提案都需要由已繳存保證金的公民提出。

- `RegisterCitizen { owner, amount }` 會將擁有者的資金繳存為保證金。擁有者必須簽署，且金額必須達到 `gov.citizenship_bond_amount`。之後的呼叫可以增加保證金，但不能減少。
- `UnregisterCitizen` 會退還保證金並終止公民身分。只要仍有進行中的審議程序或投票需要該公民，帳本就會拒絕。

較高的保證金不會提高抽中的機率，也不會增加投票權重。登錄冊最多容納 65,536 名公民。

### 提案 {#proposals}

每項提案都屬於下列其中一種類型。類型決定哪些機構必須審查提案。

| 提案 | 變更內容 | 可提出者 |
| --- | --- | --- |
| 合約部署 | 部署一個確切的合約構件 | 持有該合約位址之 `CanProposeContractDeployment` 的帳戶 |
| 合約生命週期 | 啟用、停用或移轉受治理的合約 | 合約擁有者；若合約由議會擁有或議會持有委派的控制權，則為已繳存保證金的公民 |
| 合約緊急凍結 | 將合約停止 1 至 3,600 個區塊 | 已繳存保證金的公民 |
| 執行階段升級 | 排定或取消[執行階段變更集](#live-runtime-upgrades) | `CanProposeRuntimeChangeSet` 的持有者 |
| SCCP 路由 | 變更跨鏈路由 | 已繳存保證金的公民，或 `CanProposeSccpRouteGovernance` 的持有者 |
| 驗證費政策 | 設定網路的支付費用表 | 已繳存保證金的公民 |
| 驗證費撥付 | 設定所收取的費用如何轉為驗證節點獎勵 | 已繳存保證金的公民 |
| SoraFS 提供者 | 變更儲存提供者的授權 | 已繳存保證金的公民 |
| 全域資料觸發器 | 授予全網路資料觸發器的權限 | 已繳存保證金的公民 |

緊急凍結還需要事後檢討：以一項後續的合約生命週期動作結束凍結。

帳本還為 Musubi 套件登錄庫變更定義了提案類型。在此發行版本中，沒有任何指令可提出此類提案。

### 機構 {#bodies}

JSON 標籤是 CLI 與 Torii 使用的名稱。

| 機構 | JSON 標籤 | 職責 | 預設規模 |
| --- | --- | --- | --- |
| 規則委員會 | `rules-committee` | 依照規則手冊檢查提案 | 50 |
| 議程理事會 | `agenda-council` | 為已准入的提案排程 | 150 |
| 議題小組 | `interest-panel` | 審查主題內容 | 12 |
| 審查小組 | `review-panel` | 審查跨主題的影響 | 150 |
| 協調理事會 | `coordination-council` | 核對並整合審查記錄 | 150 |
| 貨幣政策委員會 | `mpc-committee` | 審查貨幣方面的影響 | 50 |
| 金融市場管理局 | `fma-committee` | 審查市場與跨鏈方面的影響 | 50 |
| 監督委員會 | `oversight-committee` | 監看期限並向上呈報 | 50 |
| 政策陪審團 | `policy-jury` | 對提案投票 | 500 |
| 確認陪審團 | `confirmation-jury` | 在第一次結果差距微小時再次投票 | 1,000 |

這些規模是目標值，而不是最低值。符合資格的公民較少時，機構的規模也會較小。陪審團至少需要三名符合資格的公民，秘密投票才能隱藏個別的投票。

並非每項提案都會經過所有機構：

| 提案類型 | 依序經過的機構 |
| --- | --- |
| 合約部署、生命週期或緊急凍結 | 規則、議程、議題、審查、監督、政策陪審團 |
| 執行階段升級、Musubi、SoraFS 提供者或全域資料觸發器 | 規則、議程、議題、審查、協調、監督、政策陪審團 |
| SCCP 路由 | 規則、議程、議題、審查、協調、FMA、監督、政策陪審團 |
| 驗證費政策或撥付 | 規則、議程、議題、審查、協調、MPC、FMA、監督、政策陪審團 |

### 提案如何成為正式規則 {#how-a-proposal-becomes-law}

<FlowScene name="governance">

1. 提案人送出具型別的提案。
2. 一次隨機信標脈衝同時抽選出所有機構的成員。
3. 各審查機構依固定順序審查提案。
4. 政策陪審團進行秘密投票。
5. 帳本認證結果，並在固定的延遲之後套用變更。

</FlowScene>

治理審議程序是提案依序經過各機構的一次完整過程。它會經歷下列階段：

1. **提案**：提案人送出具型別的提案。帳本從內容衍生其識別碼，因此內容相同的提案一律具有相同的識別碼。
2. **建立審議程序**：持有 `CanManageParliament` 的帳戶送出 `CreateParliamentGovernanceAttemptV1`。帳本會衍生風險等級、機構清單，以及提案預期變更的狀態。
3. **凍結候選名單**：帳本記錄每位符合資格的公民，並鎖定未來的某一次隨機信標脈衝。延遲至少為 `gov.parliament_sortition_pulse_delay_blocks`（預設為 4），因此在名單凍結時沒有人知道抽籤結果。
4. **抽籤**：該脈衝提交後，會以一次抽籤同時為所有必要的機構選出成員與候補成員。
5. **邀請**：每位抽中的公民須在 `gov.parliament_invitation_phase_blocks`（預設為 3,600）內接受或婉拒。候補成員會遞補空缺的席位。如果無法組成名冊，管理者可以要求重新抽籤。
6. **審議**：每個審查機構都會依序經過說明、佐證、提問、回應、審議與反思等階段。當持有其原始席位三分之二的成員對同一結果背書時，該機構即予以核准。
7. **投票**：政策陪審團進行[秘密投票](#private-jury-ballots)。如果結果過於接近，則會交由從其他公民中抽選的確認陪審團處理。
8. **認證**：帳本依據已記錄的決定建立治理憑證。
9. **施行**：在認證之後恰好經過 `gov.min_enactment_delay` 個區塊時（預設為 20），帳本會在執行該區塊的交易之前套用變更。

最終狀態為下列其中之一：

| 狀態 | 意義 |
| --- | --- |
| `Enacted` | 變更已套用 |
| `Rejected` | 某個機構或陪審團未核准提案 |
| `Superseded` | 另一項變更已取代提案所預期的狀態 |
| `ExecutionFailed` | 變更無法套用，且未留下任何部分效果 |

審議程序遭否決並不會刪除其提案。新的審議程序會使用下一個次數編號，最多可重試 16 次。

### 決策規則 {#decision-rules}

- **審查機構**需要 `ceil(2 × seats / 3)` 份相符的背書。缺席不會降低此數目。
- **陪審團**需要至少三分之二原始席位的選票。棄權票計入該法定人數。當贊成票多於反對票時，提案即通過。
- **差距微小的結果**會交由確認陪審團處理。當贊成票與反對票的差距小於兩者總和的 5% 時，即視為差距微小。
- **緊急提案**需要政策陪審團全部席位三分之二的贊成票，而不只是所投選票的多數。

例如，9 個席位的政策陪審團需要 6 張選票。若有 4 票贊成、2 票反對與 1 票棄權，提案即通過。若有 3 票贊成、3 票反對與 1 票棄權，則不通過。

### 陪審團秘密投票 {#private-jury-ballots}

陪審員以限時的匿名投票協定進行投票：

1. 就任的陪審員註冊投票金鑰。
2. 帳本凍結仍可參與的陪審員集合。
3. 每位陪審員送出一張加上遮罩的票，並附上證明，以證明該票恰好編碼了一個選項。遮罩會隱藏該選項。
4. 在凍結的區塊高度，驗證節點釋出門檻簽章。它只會揭開贊成、反對與棄權的總數。

投票會隱藏每位陪審員的投票內容。它不會隱藏有誰參與，而且確切的總數是公開的。它也無法阻止陪審員向他人證明自己的投票，因此無法防範買票或脅迫。如果所需的信標脈衝未在釋出高度到達，或完成投票的陪審員過少，則該次投票會在沒有結果的情況下結束，並可以重試。

### 追蹤審議程序並採取行動 {#follow-and-act-on-an-attempt}

使用 CLI 讀取審議程序或提案：

```bash
iroha app gov parliament get-attempt --governance-attempt-id <attempt-id>
iroha app gov proposal get --id <proposal-id>
```

抽中的公民以自己的帳戶回應：

```bash
# Accept or decline an invitation.
iroha app gov parliament respond-invitation \
  --governance-attempt-id <attempt-id> \
  --election-attempt-id <election-id> \
  --body policy-jury \
  --decision accept

# Endorse a reviewing body's result.
iroha app gov parliament endorse \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --result-root <result-root>

# Record that you cannot take part.
iroha app gov parliament record-absence \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --election-attempt-id <election-id>
```

持有 `CanManageParliament` 的帳戶使用 `draft-attempt` 與 `draft-transition` 建構管理指令。許多轉換並不需要權限，例如封存已接受的名冊，或回報已過的期限。任何人都可以送出這些轉換，因為結果是由帳本自行衍生的。

Torii 提供相同的資料：

| 路由 | 用途 |
| --- | --- |
| `GET /v1/gov/capabilities` | 已設定的機構規模、支援的提案類型與投票設定 |
| `GET /v1/gov/proposals/{id}` | 單一提案 |
| `GET /v1/gov/parliament/attempts/{id}` | 單一審議程序及其已提交的狀態 |
| `POST /v1/gov/citizens/draft` | 未簽署的公民身分指令 |
| `POST /v1/gov/parliament/attempts/draft` | 未簽署的審議程序建立指令 |
| `POST /v1/gov/parliament/transitions/draft` | 未簽署的轉換指令 |

這些路由需要經過簽署的帳戶請求。草稿路由會回傳供您簽署的指令。它們不會送出任何內容。

治理也會發出[資料事件](/zh-hant/blockchain/events.md)，包括 `ProposalSubmitted`、`ParliamentAttemptCreated`、`ParliamentLifecycleTransitionApplied`、`ProposalEnacted`、`ProposalRejected`、`CitizenRegistered` 與 `CitizenRevoked`。

### 受保護的命名空間 {#protected-namespaces}

自訂參數 `gov_protected_namespaces` 列出只有議會才能部署的合約位址。每個項目為下列其中之一：

- `*`，保護所有位址
- 一個確切的合約位址
- `dataspace:<id>`，使用資料空間的十進位識別碼
- 資料空間別名，例如 `universal`

```bash
iroha app gov protected get
iroha app gov protected set --namespaces <entry>
iroha app gov protected clear
```

::: danger 先檢查已部署的合約

保護某個位址也會停止對該位址上已部署合約的直接呼叫，除非有已施行的提案指明其目前的程式碼。在此發行版本中，沒有任何受支援的投票可以核准部署，因此在您變更清單之前，任何人都無法部署到受保護的位址。

:::

### 治理設定 {#governance-settings}

議會設定位於節點設定的 `[gov]` 區段，屬於共識設定的一部分，因此所有驗證節點都必須使用相同的值。預設值包括：

| 設定 | 預設值 | 意義 |
| --- | --- | --- |
| `citizenship_bond_amount` | `150` | 公民保證金下限 |
| `min_enactment_delay` | `20` | 認證與施行之間的區塊數 |
| `parliament_alternate_size` | `21` | 為每個機構抽選的候補成員數 |
| `parliament_sortition_pulse_delay_blocks` | `4` | 抽籤前的最短等待 |
| `parliament_invitation_phase_blocks` | `3600` | 回覆邀請的時間 |
| `parliament_public_finding_phase_blocks` | `3600` | 為審查機構的結果背書的時間 |

Taira 測試網覆寫了其中許多值。例如，它使用 1,000,000 的公民保證金、9 人的政策陪審團，以及 7 人的確認陪審團。

## 受治理的參數 {#governed-parameters}

鏈上參數控制區塊限制、交易限制、執行限制、費用、質押，以及議會本身。持有 `CanSetParameters` 的帳戶以 `SetParameter` 指令變更參數。

```bash
# Read every on-chain parameter.
iroha ledger parameter list all

# Set one parameter from JSON on standard input.
iroha ledger parameter set < parameter.json
```

有兩項規則保護網路：

- **共識參數會延後生效**：在高度 `h` 送出的大多數值自高度 `h + 2` 起適用，讓驗證節點在使用之前先就其達成共識。區塊節奏與紀元長度在創世時即已固定。
- **部分參數是保留的**：只有已施行的議會提案才能變更驗證費政策。即使來自持有 `CanSetParameters` 的帳戶，`SetParameter` 也會拒絕變更它。

創世區塊所設定的參數，請參閱[創世區塊參考](/zh-hant/reference/genesis.md)。

## 執行階段不停機升級 {#live-runtime-upgrades}

執行階段是用於執行交易的一組定義：指令、查詢、權限、合約系統呼叫與儲存配置。創世區塊會提交第一次選用的定義。不停機升級會在約定的區塊高度變更該選用內容，無須停止鏈，也無須啟動新的鏈。

新定義隨節點發行版本提供，但會保持休眠。由變更集將其啟用。這讓兩個步驟得以分開：維運人員可以在合適的時間安裝軟體，而網路則決定其行為何時改變。

### 變更集的各階段 {#stages-of-a-change-set}

<FlowScene name="runtimeUpgrade">

1. 議會核准變更集，帳本將其排定於某個高度。
2. 維運人員安裝包含新定義的節點發行版本。這些定義保持休眠。
3. 每個驗證節點簽署，以表明其發行版本支援該變更。
4. 帳本在某個區塊開始時啟用變更。如果支援期限結束時仍缺少任何驗證節點，該變更就會失效。

</FlowScene>

1. **草擬**：節點依據自身發行版本新增的內容與網路目前選用的內容，草擬變更集。
2. **提案**：持有 `CanProposeRuntimeChangeSet` 的帳戶將其提交議會。
3. **排程**：議會施行該提案時，帳本會將變更集記錄為 `Scheduled`，並指定未來的高度。網路必須已有提交至鏈上的 `runtime_upgrade_policy_v1` 參數，由該參數設定通知期。預設通知期至少為 3,600 個區塊與 14 天；若變更會停用某項內容，則為 30 天。
4. **鑑證**：每個驗證節點安裝支援該變更的發行版本，並簽署一份鑑證。
5. **啟用或失效**：自排定的高度起，只要委員會中的每個驗證節點都已完成鑑證，帳本就會在區塊開始時啟用變更集。如果在支援期限內（預設為 10,800 個區塊）未能達成，變更集就會失效，且不會有任何變更。

變更集的最終狀態為 `Activated`、`Lapsed` 或 `Cancelled`。在變更集仍處於已排定狀態時，議會可以將其取消。

如果節點的發行版本不支援某項已啟用的定義，該節點會停止，而不會錯誤地執行區塊。安裝支援該定義的發行版本並重新啟動節點，即可繼續。

### 維運人員命令 {#operator-commands}

這些命令以維運人員金鑰讀取節點狀態。請將金鑰選項放在 `ops` 之前：

```bash
# Show the current selection, the committee, and every change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade list

# Check whether this node's release supports the current and next selection.
iroha --operator-private-key-file <absolute-path> ops runtime release

# Sign this validator's support for a scheduled change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade attest \
  --id <change-set-id>
```

若要準備提案，請先草擬變更集，然後送出：

```bash
iroha --operator-private-key-file <absolute-path> ops runtime upgrade draft \
  --addition <module> \
  --effective-height <height> \
  --qualification <evidence-digest-hex>

iroha ops runtime upgrade propose --file change-set.json
```

`iroha ops runtime upgrade cancel --id <change-set-id>` 會提議撤回已排定的變更集。如果網路已有提交至鏈上的來源證明政策，請使用 `iroha ops runtime upgrade endorse` 向受信任的發行版本簽署者收集簽章，並以 `--endorsement` 將每份簽章傳給 `propose`。

### 緊急圍堵 {#emergency-containment}

如果某項執行階段定義具有危險性，緊急小組可以加以限制，無須等待完整的升級。該小組是一份提交至鏈上的成員清單，其門檻至少為三分之二。每位成員都簽署同一份圍堵請求，當有足夠的近期簽章時，帳本就會接受該請求。

圍堵有其限制。它不能以治理或參數指令為對象，而且除非由變更集使其成為永久性限制，否則每項限制都會在其有效期限結束時到期。使用 `iroha ops runtime contain list` 查看已記錄的圍堵。

## 治理許可制網路 {#governing-a-permissioned-network}

許可制網路沒有信標，因此無法運作議會。它也無法排定上述由議會核准的變更集。相對地，創世區塊會將管理權限授予您選擇的帳戶。

| 工作 | 權限 | 指令或命令 |
| --- | --- | --- |
| 變更鏈上參數 | `CanSetParameters` | `SetParameter`、`iroha ledger parameter set` |
| 新增或移除對等節點 | `CanManagePeers` | `RegisterPeerWithPop`、`Unregister<Peer>`、`iroha ledger peer` |
| 管理驗證節點金鑰 | `CanManageConsensusKeys` | 共識金鑰指令 |
| 管理角色 | `CanManageRoles` | `Register<Role>`、`Grant`、`Revoke` |
| 更換執行器 | `CanUpgradeExecutor` | `Upgrade`、`iroha ops executor upgrade` |

良好的初始設計包含三個部分：

1. **建立具有多個簽署者的治理帳戶**：[多重簽章帳戶](/zh-hant/cookbook/multisig.md)必須獲得達到門檻的核准，任何變更才會生效。這樣就沒有任何人能獨自變更網路。
2. **在創世區塊中將管理權限授予該帳戶**：請勿將這些權限授予應用程式帳戶或維運人員帳戶。
3. **就鏈外流程達成一致**：決定由誰提案、由誰審查，以及參與者有多長時間可以提出異議。將決定的參考編號記錄在交易中繼資料中。

例如，由五家銀行組成的聯盟可以建立一個多重簽章帳戶，每家銀行各有一個簽署者，門檻為四。若要接納第六個驗證節點，由一家銀行提議註冊對等節點，並由其他三家銀行核准。

若要改用執行相同執行階段選用內容的新節點發行版本，請逐一為每個驗證節點更換二進位檔。在此之前，請以新的發行版本，對已停止節點的儲存副本執行 `iroha3d --check-replay`。它會確認該發行版本能重現您現有的鏈。

[執行器](/zh-hant/blockchain/permissions.md)決定允許哪些指令。以 `Upgrade` 更換執行器會改變整個網路的授權，因此請以與創世金鑰同等嚴格的方式保護 `CanUpgradeExecutor`。

## 獨立公投 {#standalone-referenda}

Torii 與 CLI 也支援議會之外的公投，例如 `iroha app gov vote` 與 `iroha app gov referendum get`。投票者將治理資產鎖定一定數量的區塊，鎖定時間越長，權重越高。獨立公投僅具諮詢性質：其結果不能核准具型別的提案，也不能產生治理憑證。內建執行器不允許發起公投的指令，因此這些命令只有在網路自有的執行器允許該指令時才有用。

## 相關主題 {#related-topics}

- [驗證節點與質押](/zh-hant/blockchain/staking.md)
- [共識](/zh-hant/blockchain/consensus.md)
- [權限](/zh-hant/blockchain/permissions.md)
- [權限權杖](/zh-hant/reference/permissions.md)
- [治理 API 規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/governance_api.md)
- [執行階段升級規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/runtime_upgrades.md)
