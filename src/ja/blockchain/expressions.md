---
translation_locale: ja
translation_source: /blockchain/expressions.md
translation_source_hash: 4d8b08b24d706210d724dfdf68b033f0cf1943a749eb7e1d8c760b7503c6a442
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 式、条件、論理 {#expressions-conditionals-logic}

[Iroha 特殊命令](./instructions.md)に含まれるのは、式ではなく正確な値です。`Transfer` は、移転元、移転先、金額を 1 つずつ指定し、成功するか失敗するかのどちらかになります。計算、条件、または台帳の状態に基づく判断が必要な場合は、このページのツールのいずれかを選んでください。

| やりたいこと | 使用するもの |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 複数の手順を、すべて適用されるか、まったく適用されないかのどちらかになるように実行する | 複数の命令を含む 1 つのトランザクション、または `Batch` |
| オンチェーンで値を計算する、または分岐する | Kotodama で記述した[スマートコントラクト](./smart-contracts.md) |
| 何かが起きたときに反応する | [イベントフィルター](./filters.md)を指定した[トリガー](./triggers.md) |
| 条件が満たされるまで資産を保持する | [ネイティブ資産エスクロー](./escrow.md) |
| 特定のアカウントにだけ操作を許可する | [権限とロール](./permissions.md) |
| 台帳の外にあるデータで判断する | アプリケーションで計算し、正確な値を指定した命令を送信する |

## コントラクトを使わない条件 {#conditions-without-a-contract}

命令は、自身の前提条件を確認します。存在しない資産定義への `Mint` は失敗し、残高を超える `Transfer` も失敗します。命令が 1 つ失敗するとトランザクション全体が拒否されるため、互いに依存する命令は同じトランザクションに入れてください。

[クエリ](./queries.md)で状態を読み取り、それが変わらないと仮定しないでください。自分のトランザクションが実行される前に、別のトランザクションが状態を変更する可能性があります。実行時に、命令またはコントラクトに条件を確認させてください。

## コントラクト内の条件 {#conditions-in-a-contract}

Kotodama には、算術演算子、比較演算子、論理演算子、`if`、ループがあります。次のコントラクトは、コーヒー 1 杯につき 10 ポイントを返し、負の数を数えることを拒否します。

```kotodama
seiyaku CoffeeClub {
    fn points(int coffees) -> int {
        if coffees < 0 {
            return 0;
        }
        return coffees * 10;
    }

    view fn quote(int coffees) authorize(anyone) -> int {
        return points(coffees: coffees);
    }
}
```

`quote` は読み取り専用のエントリーポイントです。誰でも呼び出すことができ、何も変更しません。すべてのバリデーターが同じ入力で同じバイトコードを実行するため、全員が同じ結果に到達します。コントラクトのコンパイル、デプロイ、呼び出しの方法については、[スマートコントラクト](./smart-contracts.md)を参照してください。
