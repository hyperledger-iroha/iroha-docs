---
translation_locale: zh-hant
translation_source: /blockchain/fastpq.md
translation_source_hash: ae59df8ce2d7991d136985a0a2b653d72ddbf87c1e60bb8cd6a91ef09f7bee33
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# FASTPQ {#fastpq}

FASTPQ 會產生精簡的證明，用以證明資產餘額的變更與公開陳述所說的完全一致。持有該陳述的人無須再次執行交易，即可檢查證明。此證明只使用雜湊函式與有限體算術，因此不需要可信設定。

FASTPQ 是對共識的補充，而不是取代。交易透過 ISI 或 IVM 執行，並透過 Sumeragi 達成最終性。在本機驗證過的構件，並不能確立來源的授權、最終性或花費權限。

::: warning 尚不具備正式環境資格

證明器與驗證器均已實作，但尚未通過獨立的密碼學審查。請勿依賴 FASTPQ 證明來保護真實價值。

:::

構件有兩種：

| 構件 | 證明內容 | 產生者 |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| 一般 | 單一帳本項目中依序發生的移轉、鑄造、銷毀與資產淘汰 | 節點，在區塊最終確認後於背景產生 |
| AXT | 單一原子跨交易（AXT）的移轉，並與其確切情境繫結 | 應用程式 |

## 開發者 API {#developer-api}

使用 `fastpq_prover::offline_compact` 處理規範的一般數量構件或 AXT 數量構件。節點的一般通道使用相同的遮罩產生者與有界驗證器。呼叫者選擇陳述與資源限制；實作則選擇固定的電路、抄本（transcript）、遮罩與證明幾何結構。

此範例會證明並檢查一個 AXT 構件：

```rust
use fastpq_prover::offline_compact::{
    ExpectedAxtContext, ExpectedStatement, ProvingLimits, VerificationLimits,
    prove_quantity_axt_artifact, verify_quantity_axt_artifact,
};
use iroha_allocation::{AllocationBudget, AllocationReservation};
use iroha_data_model::fastpq::FastpqPublicTransferStatementV1;

fn prove_and_check(
    authenticated_statement: &FastpqPublicTransferStatementV1,
    context: ExpectedAxtContext<'_>,
    budget: &AllocationBudget,
    reservation: &mut AllocationReservation,
) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
    let expected = ExpectedStatement::from_statement(authenticated_statement)?;
    let limits = VerificationLimits::default();
    let bytes = prove_quantity_axt_artifact(
        authenticated_statement, expected, context,
        ProvingLimits::default(), limits, budget, reservation,
    )?;
    verify_quantity_axt_artifact(&bytes, expected, context, limits)?;
    Ok(bytes)
}
```

產生者在回傳之前會自行驗證。獨立的驗證器會從自己已驗證真實性的陳述衍生 `ExpectedStatement::from_statement`，絕不會從受檢查的構件衍生。AXT 情境同樣來自呼叫者自己已驗證真實性的資料。`budget` 與 `reservation` 限制證明器可用於餘額樹的記憶體。

對於一般構件，請使用 `prove_quantity_ordinary_artifact` 與 `verify_quantity_ordinary_artifact`。它們採用 `ExpectedExecutionEffects`，而非 `ExpectedStatement`：其內容為帳本項目的來源記錄（呼叫者已透過最終性驗證其真實性），以及其效果的預期摘要。

## 陳述與授權 {#statement-and-authority}

驗證會繫結完整的有序陳述、公開輸入與構件身分。陳述包含資料空間、時槽、所涉及餘額的樹根、權限情境、交易承諾與排序承諾。這些樹根涵蓋所涉及的餘額樹，而非完整的世界狀態。

一般構件涵蓋移轉、鑄造、銷毀，以及供應量為零之資產的淘汰。AXT 構件只涵蓋移轉。兩者都不證明權限變更或中繼資料更新。不透明的中繼資料承載項目並不是移轉證明。僅有 AXT 一致性並不足以授權遠端花費；周邊的應用程式必須強制執行經驗證的來源最終性、確切的意圖、重放防護，以及持久的花費處理。

## 隱私與驗證 {#privacy-and-verification}

產生者會使用新的密碼學熵，對私密的軌跡欄、商式分塊與合成多項式加上遮罩。驗證器會檢查已驗證真實性的開啟值、完整的繫結關係與 FRI，而不會重建私密的見證資料。此建構仍需要針對健全性、隱藏性與量子隨機預言機模型進行獨立審查。公開陳述的值仍然是公開的。

每個固定的子證明使用 Goldilocks 算術、四次擴展體挑戰、六通道承諾、`65,536` 個軌跡列、`8,388,608` 個求值列與 `77` 個互不相同的查詢。已承諾的軌跡有 `301` 個私有欄；另有 `41` 個公開欄會重新建構。應用程式不會選擇這些參數。

## 資源與硬體 {#resources-and-hardware}

產生證明是耗費資源的同步工作。請在工作執行緒上執行，並以有界佇列或重試政策處理 `ProvingError::Busy`。此實作在每個處理程序中只允許一個產生者，並依序建置檔案包的各個區段。

預設限制包括每個子證明 `524,288` 位元組、每個區段 `2 GiB` 的計費工作酬載，以及 `2^42` 個結構工作單位。完整構件、解碼與來源準備另有其他上限。請使用 `quantity_artifact_resources` 進行不涉及見證資料的規劃；實際的產生者會獨立檢查其確切的計畫。酬載計費量並不是處理程序記憶體的測量值。

`ProvingLimits.digest_execution` 預設為 CPU。明確選擇裝置時，會在處理私密工作之前檢查可用性，若不可用則直接失敗，不會悄悄改用備援方式。Metal 路徑會加速大量葉節點與較低層的 Merkle 父節點；它不會將整個證明移到 GPU 上。裝置核心程式必須保持與 CPU 相同的結果。僅有可用的硬體並不代表已通過資格驗證。

## 驗證與資格評估 {#qualification}

原始碼儲存庫記錄了一份完整的子證明，該證明已在 CPU 上以及使用 Metal 逐位元組重現，並通過獨立的驗證器。應用程式的最大規模、多個子證明的資源行為、最終的網路整合與獨立的密碼學審查，仍屬於另外的資格認證工作。

請參閱實作的 [API 與協定規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_deep_protocol_contract.md)，以及[與原始碼繫結的驗證記錄](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_production_readiness.md)。本機測試通過並不代表已達到發布準備狀態。
