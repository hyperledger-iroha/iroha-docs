---
translation_locale: zh-hant
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# 部署問題疑難排解 {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

[節點沒有產生區塊](./overview.md#no-blocks) · [維運手冊](/zh-hant/guide/best-practices/operations.md#runbooks)

## 從產生的構件著手 {#start-with-generated-artifacts}

對於本機部署與測試部署，請優先使用 Kagami 產生的構件，而不要使用手寫的對等節點檔案：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

產生的目錄包含對等節點設定、創世資料、啟動指令碼，以及適用於 Iroha 3 建置系列的 README。如果驗證節點位於不同的機器上，請使用 `kagami node init` 與 `kagami network create`。請參閱[網路部署金鑰](/zh-hant/guide/configure/keys-for-network-deployment.md)。

## 對等節點無法啟動 {#peer-does-not-start}

先讓常駐程式檢查設定。它會回報第一個問題，且不會啟動節點：

```bash
iroha3d --config ./config.toml --check-config
```

驗證解析後的設定與可用的創世資料，然後在不繫結網路通訊端的情況下結束。當設定與創世區塊皆有效時，常駐程式會印出 `Ready`；當設定有效但本機沒有創世區塊時，則印出 `Pending`。與實際啟動時相同，如果缺少 SoraNet 傳輸身分或串流身分，會先建立該身分。

然後檢查下列項目：

- `iroha3d --config <path>` 指向該對等節點自己的 TOML 檔案。
- 對等節點設定中的 `public_key` 與 `<data_dir>/secrets/validator.key` 中的私鑰屬於同一對。
- 只有執行 `iroha3d` 的使用者可以讀取 `<data_dir>/secrets/` 中的檔案。
- `genesis.public_key` 與用於簽署創世交易的金鑰相符，且 `genesis.expected_hash_file` 指明與其一起建立的雜湊檔。
- 驗證節點的對等節點身分使用 BLS-Normal 或 ML-DSA-65 金鑰，且 `trusted_peers_pop` 包含每個驗證節點的持有證明項目。觀察者沒有項目。
- 設定不包含未知的鍵。
- Torii 與 P2P 的連接埠尚未由其他處理程序繫結。
- Kura 儲存目錄屬於同一條鏈，且不是從不同的網路設定檔複製而來。

當常駐程式讀取多個 TOML 層時，請使用設定追蹤：

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## 新網路未產生區塊 {#new-network-creates-no-blocks}

`blocks` 是帳本高度，`peers` 是已連線的對等節點數，`queue_size` 是等待中的交易數。驗證節點不會建立空區塊，因此閒置網路的高度維持不變是正常現象。

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

如果對等節點已連線，但區塊高度停留在 1，請在日誌中尋找 `this validator key has no safety record for this chain`。新網路首次啟動時，每個驗證節點都必須以 `--sumeragi-assert-fresh-key` 啟動一次：

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Kagami 產生的啟動指令碼與 Compose 檔案會為您傳入此旗標。

切勿對已遺失資料的驗證節點使用此旗標。在執行中的對等節點重新記錄其金鑰之前，這類驗證節點不會簽署任何內容。在由 `kagami localnet generate` 產生的檔案包中，請建立空檔案 `nodes/peerN/state/sumeragi-reanchor`，以便用這種方式啟動驗證節點一次。

**驗證**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` 只用來判斷處理程序是否有回應。流量准入應使用 `/readyz`。它會回應 `Ready`，或回應 `503` 並附上未說明原因的 `service_unavailable` 錯誤。如果收到 `503`，請查看 `/status` 與節點日誌。

[復原驗證節點](/zh-hant/guide/best-practices/operations.md#validator-recovery)

## Docker 與 Compose {#docker-and-compose}

從目前的 Kagami 本機網路輸出產生 Compose，使命令列引數與設定檔和簽出的程式碼相符：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

請參閱 [啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md#docker-kit)，使用同一版本的執行檔，在 Docker 中建置並啟動四個驗證節點。

在套件目錄中執行 `python3 poc.py logs`，即可查看驗證節點的日誌。

如果 Compose 部署啟動後停滯，請檢查常駐程式日誌中是否有下列情況：

- `chain` 不相符
- 某個對等節點使用不同的創世交易或資訊清單
- 所公告的 P2P 位址只能在容器網路內使用
- 重新產生創世區塊後，仍沿用舊的對等節點狀態

產生的 Compose 檔案會從本機網路檔案包掛載每個對等節點的 `nodes/peerN` 目錄。測試全新的創世區塊時，請停止整個堆疊、刪除整個檔案包，並重新產生檔案包與 Compose 檔案。對等節點無法將舊的區塊儲存與新的創世區塊搭配使用。

## Kubernetes {#kubernetes}

[在 Kubernetes 上執行 Iroha](/zh-hant/guide/advanced/kubernetes.md) 提供完整的資訊清單與操作步驟。請將每個驗證節點視為具狀態的基礎設施：

- 為每個對等節點提供穩定的身分金鑰與穩定的持久磁碟區。切勿以同一把驗證節點金鑰執行兩個 pod
- 公開其他對等節點可以從叢集內部解析的 P2P 位址
- 將設定檔、創世區塊檔案與金鑰檔案複製到磁碟區。如果節點檔案或私鑰是符號連結，`iroha3d` 會拒絕使用，而 Kubernetes 掛載的檔案正是符號連結
- 審慎推出所有創世區塊或拓撲變更，而不要透過自動的 config-map 重新整理進行

如果 pod 反覆重新啟動，請將該 pod 中產生的設定與預期的 [`peer.template.toml`](/zh-hant/reference/peer-config/index.md#template) 比較，並檢查對等節點是否正在重放舊的 Kura 資料。

## SORA Nexus 設定模式 {#sora-profile}

啟用 SoraFS、自訂通道或多通道路由的私有或本機 Iroha 3 部署，必須在啟用 Sora 設定檔的情況下啟動標準常駐程式。若未使用 `--sora`，常駐程式會拒絕以這類設定啟動：

```bash
iroha3d --config ./config.toml --sora
```

請在同一網路的所有驗證節點上一致使用相同的設定檔。請勿將 `--sora` 與包含 `profile` 鍵的節點檔案搭配使用。該鍵已選取完整的內建設定檔。

公開的 Taira 驗證節點使用專用的啟動程式，它會強制執行 Taira 的確切鏈、名冊、停用的內嵌 SoraFS 儲存，以及執行階段簽署者設定檔。啟動之前，請驗證所產生的 Taira 設定：

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

不要以通用的 `iroha3d` 啟動公開的 Taira 驗證節點；強制執行的設定檔請參閱 [`iroha3d` CLI 參考](/zh-hant/reference/iroha3d-cli.md)。
