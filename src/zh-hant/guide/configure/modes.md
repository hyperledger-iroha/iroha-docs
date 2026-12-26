---
translation_locale: zh-hant
translation_source: /guide/configure/modes.md
translation_source_hash: 2bb65481ee6ad963026f24e24e51df0a7f68323b29b3ee4286827066dff1752f
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 公有與私有區塊鏈 {#public-and-private-blockchains}

Iroha 可以採用多種設定方式執行。身為自己網路的管理員，您可以決定由哪個執行器與權限政策來判斷是否接受交易。

常見的設定檔是*私有*許可制網路，以及較為開放的*公有*網路。兩者都透過創世狀態與執行器政策設定，而不是透過不同的節點二進位檔。

以下概述這兩種使用情境的主要差異。

## 權限 {#permissions}

在*公有*區塊鏈中，大多數帳戶都具有相同的一組權限。在*私有*區塊鏈中，每個帳戶只會取得明確授予的權限。

::: info

如需詳細資訊，請參閱[權限專章](/zh-hant/blockchain/permissions.md)。

:::

## 對等節點 {#peers}

*公開*區塊鏈通常以 `npos` 模式執行，由選舉從已質押的候選者中選出驗證節點。*私有*區塊鏈通常以 `permissioned` 模式執行，其中創世區塊所列的驗證節點保持固定。

::: info

如需詳細資訊，請參閱[對等節點管理](peer-management.md)。

:::

## 註冊帳戶 {#registering-accounts}

視您決定如何設定[創世區塊（`genesis.json`）](genesis.md)而定，註冊帳戶的流程可能有兩種方式。為了了解原因，讓我們先談談權限。

所選的執行器定義適用哪些權限檢查。您可以在創世區塊中授予預設的[權限權杖](/zh-hant/blockchain/permissions.md)，以形成由管理員管理的私有網路，或較為開放的網路。這些權限生效之後，註冊帳戶的流程就會有所不同。

公有與私有的註冊政策通常有所不同：

- *公開*註冊政策接受任何符合資格的使用者[^1]所提出的帳戶註冊。預設執行器即採用這種方式：任何能夠支付交易費用的已註冊帳戶，都可以註冊其他帳戶。

- *私有*註冊政策可以授權單一帳戶或單一智慧合約送出註冊。自訂政策可以將註冊限制在某個時間範圍內，也可以要求送出者花費一種代幣，而該代幣的供應量是固定的，因為沒有任何授權主體具有鑄造更多代幣的權限。

`Register<Account>` 指令一律來自已經存在的帳戶。若要限制誰可以送出該指令，請安裝自訂執行器。

::: info

公有模式與私有模式是執行器政策與創世政策的選擇。兩者都使用相同的節點二進位檔。在執行開放網路之前，請先審查所選的執行器與創世權限。

:::

如需 `Register<Account>` 指令的詳細資訊，請參閱[指令](/zh-hant/blockchain/instructions.md#un-register)一節。

[^1]: `Register<Account>` 會為規範且不含網域的 `AccountId` 建立帳本狀態；網域路由與別名則另行管理。
