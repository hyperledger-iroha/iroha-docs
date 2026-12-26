---
translation_locale: ja
translation_source: /blockchain/fastpq.md
translation_source_hash: ae59df8ce2d7991d136985a0a2b653d72ddbf87c1e60bb8cd6a91ef09f7bee33
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# FASTPQ {#fastpq}

FASTPQ は、資産残高が公開ステートメントの記述どおりに変化したことを示す、コンパクトな証明を生成します。ステートメントを持っている人は、トランザクションを再実行せずに証明を検証できます。証明にはハッシュ関数と有限体の演算だけを使用するため、トラステッドセットアップは不要です。

FASTPQ はコンセンサスを補うものであり、置き換えるものではありません。トランザクションは ISI または IVM を通じて実行され、Sumeragi を通じて確定します。ローカルで検証済みのアーティファクトが、ソースの正当性、ファイナリティ、または支出の許可を証明することはありません。

::: warning 本番環境での使用は認定されていません

証明器と検証器は実装されていますが、独立した暗号レビューには合格していません。実際の価値を保護するために FASTPQ の証明に依存しないでください。

:::

アーティファクトには次の 2 種類があります。

| アーティファクト | 証明する内容 | 生成者 |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| 通常 | 1 つの台帳エントリに含まれる移転、ミント、バーン、資産の廃止（順序どおり） | ノード。ブロックの確定後にバックグラウンドで生成する |
| AXT | 1 つのアトミックなクロストランザクション（AXT）に含まれる移転。その正確なコンテキストに結び付けられる | アプリケーション |

## 開発者向け API {#developer-api}

通常または AXT の正規の数量アーティファクトには、`fastpq_prover::offline_compact` を使用します。ノードの通常レーンも、同じマスク付きの生成器と、制限付きの検証器を使用します。呼び出し元はステートメントとリソースの制限を選択し、固定された回路、トランスクリプト、マスク、証明の形状は実装が選択します。

次の例では、AXT アーティファクトを証明して検証します。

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

生成側は、結果を返す前に自己検証を行います。独立した検証側は、検証対象のアーティファクトからではなく、必ず自身の認証済みステートメントから `ExpectedStatement::from_statement` を導出します。AXT のコンテキストも、呼び出し元自身の認証済みデータから取得します。`budget` と `reservation` は、証明器が残高ツリーに使用できるメモリを制限します。

通常のアーティファクトには、`prove_quantity_ordinary_artifact` と `verify_quantity_ordinary_artifact` を使用します。これらは、`ExpectedStatement` の代わりに `ExpectedExecutionEffects` を受け取ります。その内容は、呼び出し元がファイナリティによって認証した台帳エントリのソースレコードと、そのエントリの効果について想定されるダイジェストです。

## ステートメントと認可 {#statement-and-authority}

検証では、順序付けられた完全なステートメント、公開入力、アーティファクトの識別情報が結び付けられます。ステートメントには、データスペース、スロット、変更された残高のルート値、権限のコンテキスト、トランザクションのコミットメント、順序付けのコミットメントが含まれます。ルート値が対象とするのは、変更された残高のツリーであり、ワールドステート全体ではありません。

通常のアーティファクトは、移転、ミント、バーン、および供給量が 0 の資産の廃止を対象とします。AXT アーティファクトが対象とするのは移転だけです。どちらも、権限の変更やメタデータの更新は証明しません。不透明なメタデータの入れ物は、移転の証明ではありません。AXT の整合性だけでは、リモートの支出は認可されません。周囲のアプリケーションが、認証済みのソースのファイナリティ、正確なインテント、リプレイ防止、支出の永続的な処理を強制する必要があります。

## プライバシーと検証 {#privacy-and-verification}

生成器は、新しい暗号学的エントロピーを使って、非公開のトレース列、商のチャンク、コンポジションをマスクします。検証器は、非公開のウィットネスを再構築することなく、認証済みの開示値、結び付けられた完全な関係式、FRI を検査します。この構成には、健全性、秘匿性、量子ランダムオラクルに関する独立したレビューがまだ必要です。ステートメントの公開値は公開されたままです。

固定された各子証明は、Goldilocks 演算、4 次拡大のチャレンジ、6 レーンのコミットメント、`65,536` 行のトレース、`8,388,608` 行の評価、`77` 個の相異なるクエリを使用します。コミットされたトレースには `301` 個の非公開の列があり、`41` 個の公開の列は再構築されます。アプリケーションがこれらのパラメーターを選択することはありません。

## リソースとハードウェア {#resources-and-hardware}

証明の生成は、負荷の高い同期処理です。ワーカーで実行し、上限のあるキューまたは再試行ポリシーで `ProvingError::Busy` を処理してください。この実装は、プロセスごとに 1 つの生成器だけを受け入れ、バンドルのセグメントを順番に構築します。

既定の制限には、子証明 1 つあたり `524,288` バイト、セグメント 1 つあたり、計上される作業用ペイロードとして `2 GiB`、構造的な作業単位として `2^42` が含まれます。完全なアーティファクト、デコード、ソースの準備には、別途上限があります。ウィットネスを使わずに計画するには `quantity_artifact_resources` を使用してください。実際の生成器は、自身の正確なプランを独立に検査します。計上されるペイロードは、プロセスのメモリを測定した値ではありません。

`ProvingLimits.digest_execution` の既定値は CPU です。デバイスを明示的に選択すると、非公開の処理を始める前に可用性が確認され、利用できない場合は、暗黙的にフォールバックせずに失敗します。Metal の経路が高速化するのは、大量のリーフと下位のマークル親ノードの処理であり、証明全体を GPU に移すわけではありません。デバイスのカーネルは、CPU と同じ結果を維持しなければなりません。ハードウェアが利用できることだけでは、認定されたことにはなりません。

## 認定 {#qualification}

ソースリポジトリには、CPU と Metal の両方でバイト単位まで同一に再現され、独立した検証器にも合格した、完全な子証明が記録されています。アプリケーションの最大形状、複数の子証明を使う場合のリソース動作、最終的なネットワーク統合、独立した暗号レビューは、別個の認定作業として残っています。

実装の [API とプロトコルの仕様](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_deep_protocol_contract.md)と、[ソースに紐づけられた検証記録](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_production_readiness.md)を参照してください。ローカルのテストに合格しても、リリースの準備が整っていることの証明にはなりません。
