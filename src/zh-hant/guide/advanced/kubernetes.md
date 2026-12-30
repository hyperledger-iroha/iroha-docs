---
translation_locale: zh-hant
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 在 Kubernetes 上執行 Iroha {#run-iroha-on-kubernetes}

本指南在 Kubernetes 上執行一個由四個驗證節點組成的網路。每個驗證節點都有自己的 StatefulSet、磁碟區、金鑰，以及在網路中的名稱。

您需要：

- 一個叢集，其中有可提供持久磁碟區的 StorageClass
- 您自己機器上的 `kubectl`，以及 `kagami` 與 `iroha` 二進位檔
- 一個映像檔，其中的 `iroha3d` 與 `kagami` 來自同一次建置。請以摘要參照該映像檔，這樣即使標籤改為指向其他映像檔，驗證節點也不會改變

如果您只想試用 Iroha，請使用[本機網路](/zh-hant/get-started/launch-iroha.md)。它不需要叢集。

## Kubernetes 上有何不同 {#what-is-different-on-kubernetes}

驗證節點不是無狀態服務。下列規則說明了下文的資訊清單為何這樣撰寫：

| 規則 | 原因 |
| --- | --- |
| 每個驗證節點使用一個只有一個複本的 StatefulSet | 每個驗證節點都有自己的金鑰。在第一個 pod 消失之前，StatefulSet 絕不會啟動第二個 pod |
| 絕不要將驗證節點擴展到一個以上的複本 | 使用同一把金鑰的兩個 pod 可能會簽署兩張互相衝突的票 |
| 絕不要強制刪除位於無回應叢集節點上的 pod | 舊的 pod 可能仍以同一把金鑰執行 |
| 啟動之前將檔案複製到磁碟區 | Kubernetes 以符號連結的形式掛載 Secrets 與 ConfigMaps。`iroha3d` 會拒絕使用本身是符號連結的節點檔案或私鑰 |
| 不要設定 `fsGroup` | 它會讓某個群組可以寫入該磁碟區。`iroha3d` 會拒絕使用位於這類目錄中的私鑰 |
| 公布尚未就緒之 pod 的位址 | 即使部分驗證節點正在啟動或追趕鏈進度，驗證節點也必須能夠找到彼此 |

增加複本不會讓網路變快。若要變更驗證節點的數量，您需要建立新網路；在 NPoS 網路中，則需要進行選舉。請參閱[對等節點管理](/zh-hant/guide/configure/peer-management.md)。

## 1. 建立金鑰與創世區塊 {#_1-create-the-keys-and-genesis}

請在您自己的機器上執行下列命令。驗證節點的公開位址是其 Service 將使用的 DNS 名稱。Torii 必須接受來自其他 pod 的連線，因此它會在所有網路介面上接聽：

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

每個命令都會印出一行 `validator:`，其中只包含公開值。請使用這四行建立網路：

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

將網路檔案放到每個節點自己的檔案旁邊，然後檢查結果。此檢查要求您的機器上有來自同一次建置的 `iroha3d`：

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

在正式環境中，每個組織自行執行 `kagami node init`，並且只傳送其 `validator:` 行。如此一來，組織的金鑰絕不會離開自己的叢集。

## 2. 將檔案載入叢集 {#_2-load-the-files-into-the-cluster}

為每個驗證節點建立一個 Secret，並為其公開檔案建立一個 ConfigMap。函式 `load_files` 也會取代現有的 ConfigMap，因此您可以在變更之後再次呼叫它：

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

Secret 的保密程度不會高於您的叢集。請啟用靜態加密，並限制誰可以在該命名空間中讀取 Secret 與執行命令。若需要更強的保護，請讓機密資訊管理服務提供相同的檔案。

目錄 `nodes` 與 `network` 包含私鑰，`network/client.toml` 與 `network/secrets` 中也有私鑰。請勿將它們提交到版本控制系統，並且只將上述檔案載入叢集。

:::

## 3. 加入啟動指令碼 {#_3-add-the-start-scripts}

`prepare.sh` 在節點之前執行。它會將檔案複製到磁碟區，並設定 `iroha3d` 要求的擁有者與權限模式。`start.sh` 會啟動節點。

將此檔案儲存為 `scripts.yaml`：

<<< @/public/examples/kubernetes/scripts.yaml

這些指令碼會謹慎處理首次啟動。新的驗證節點必須聲明其金鑰從未簽署過任何內容。遺失磁碟區的驗證節點絕不能這樣聲明，因為其金鑰先前可能簽署過投票。指令碼無法分辨這兩種情況，因此磁碟區為空的 pod 會一直等待，直到您做出決定。

## 4. 加入驗證節點 {#_4-add-the-validators}

將此檔案儲存為 `validator.yaml`。它是單一驗證節點的範本：

<<< @/public/examples/kubernetes/validator.yaml

`prepare` 以 root 身分執行，因為只有 root 才能將檔案的擁有權交給執行節點的使用者。節點本身以使用者 1001 的身分執行，沒有額外特權。強制執行 `restricted` Pod Security 層級的命名空間會拒絕此 init 容器。請使用 `baseline` 層級。

套用指令碼與全部四個驗證節點：

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. 首次啟動網路 {#_5-start-the-network-for-the-first-time}

現在，所有 pod 都在 `prepare` 容器中等待：

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

這是新的網路，因此還沒有任何金鑰簽署過內容。請為每個驗證節點建立首次啟動標記檔案：

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

啟動指令碼只會使用該標記檔案一次，然後將其刪除。請等待所有驗證節點就緒：

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. 檢查網路 {#_6-check-the-network}

將一個驗證節點的 Torii 連接埠轉送到您的機器：

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

在另一個終端機中讀取其狀態：

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

請重複執行該命令，直到 `peers` 為 `3`：此時該驗證節點已連線到其他三個驗證節點。建立連線可能需要幾秒鐘。接著，使用 `kagami network create` 建立的用戶端送出第一筆交易：

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## 探測 {#probes}

| 探測 | 路徑 | 意義 |
| --- | --- | --- |
| 啟動探測、存活探測 | `/livez` | 處理程序有回應。這無法說明共識的狀況 |
| 就緒探測 | `/readyz` | 節點自身的共識處理程序正在執行。否則會回傳 `503`，節點的日誌會顯示原因 |

請勿將 `/readyz` 用作存活探測。正在啟動或正在追趕鏈進度的節點會有一段時間尚未就緒。如果這樣使用，Kubernetes 就會在它完成之前將其重新啟動。

`Ready` 並不表示網路持續推進。如果四個驗證節點中有兩個停機，另外兩個仍會回傳 `Ready`，但不會套用任何交易。也請留意 `/status` 中的 `blocks`。

## 為應用程式提供存取 {#give-applications-access}

請勿將公開流量傳送到驗證節點。請為公開流量執行一個或多個觀察者：

1. 使用 `kagami node init` 建立觀察者的檔案，並依上述方式複製網路檔案。
2. 在其 `config.toml` 的 `[sumeragi]` 表格中設定 `role = "observer"`，並讓驗證節點接受它。[新增觀察者](/zh-hant/guide/configure/peer-management.md#add-an-observer)說明了這兩個步驟。
3. 建立與驗證節點相同的物件。觀察者從不投票，因此請建立標記檔案 `sumeragi-reanchor`，而不是 `sumeragi-first-boot`。
4. 讓啟用 TLS 的 Ingress 或負載平衡器指向觀察者的 8080 連接埠。

僅允許節點之間使用 1337 連接埠。[NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) 可以強制執行此限制。

## 位於不同叢集中的驗證節點 {#validators-in-different-clusters}

以 `.svc.cluster.local` 結尾的名稱只在單一叢集內有效。如果驗證節點位於不同的叢集，請為每個驗證節點的 1337 連接埠提供穩定的公開名稱或位址，例如使用類型為 `LoadBalancer` 的 Service。請在建立網路之前，於 `--public-address` 中使用該名稱。

## 變更執行中的網路 {#change-a-running-network}

請一次只處理一個驗證節點。由四個驗證節點組成的網路在一個驗證節點停機時仍可使用，但兩個停機時則無法使用。當有人清空叢集節點時，`scripts.yaml` 中的 PodDisruptionBudget 也會為您提供保護。

**變更設定。** 編輯檔案、檢查檔案、取代 ConfigMap，然後重新啟動 pod：

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**升級 `iroha3d`。** 首先檢查新的建置版本能否重現鏈。請依照[升級前檢查您的檔案](/zh-hant/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade)操作。接著在一個 StatefulSet 上設定新的映像檔，等到 pod 就緒且其區塊高度與其他驗證節點一致，再繼續處理下一個。

**請勿變更**執行中網路的創世區塊檔案或金鑰。使用其他創世區塊的驗證節點屬於另一個網路。

## 磁碟區遺失或還原時 {#when-a-volume-is-lost-or-restored}

磁碟區為空時，pod 會再次在 `prepare` 中等待。此時請勿建立標記檔案 `sumeragi-first-boot`：該金鑰已經簽署過投票。

- **磁碟區已遺失。** 請建立重新錨定標記檔案。節點會下載鏈，並且在執行中的驗證節點重新記錄其金鑰之前，不會簽署任何內容：

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **您還原了磁碟區的快照。** 快照可能包含舊的安全記錄。請在還原後的首次啟動之前，建立儲存區已還原標記檔案：

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  只有在缺少這些記錄時，pod 才會等待決定。還原之前，請將 StatefulSet 縮減為零，並針對這次啟動在 `validator.yaml` 中將 `WAIT_FOR_DECISION` 設為 `always`。

四個驗證節點中，一次最多修復一個。請參閱[復原驗證節點](/zh-hant/guide/best-practices/operations.md#validator-recovery)。

## 疑難排解 {#troubleshooting}

| 現象 | 檢查內容 |
| --- | --- |
| pod 停留在 `Init:0/1` | 閱讀 `prepare` 日誌。pod 正在等待您對首次啟動做出決定 |
| 日誌顯示某個目錄可由其他使用者寫入 | 從 pod 中移除 `fsGroup` |
| 日誌顯示某個檔案是符號連結 | 節點直接讀取了掛載的 Secret 或 ConfigMap。請比照 `prepare.sh` 的做法，先複製檔案 |
| 某個 pod 正在執行，但一直未就緒 | 閱讀其日誌。日誌會顯示原因 |
| `peers` 一直低於 `3` | 檢查每個 Service 的 DNS 名稱能否解析、pod 之間的 1337 連接埠是否開放，以及所有驗證節點上的 `genesis.expected_hash` 是否相同 |
| 某個驗證節點已就緒但不投票 | 它沒有首次啟動標記檔案，或遺失了資料。請參閱[復原驗證節點](/zh-hant/guide/best-practices/operations.md#validator-recovery) |

## 相關頁面 {#related-pages}

- [對等節點管理](/zh-hant/guide/configure/peer-management.md)
- [在裸機上執行](/zh-hant/guide/advanced/running-iroha-on-bare-metal.md)
- [效能與指標](/zh-hant/guide/advanced/metrics.md)
- [`iroha3d` CLI](/zh-hant/reference/iroha3d-cli.md)
