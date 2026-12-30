---
translation_locale: ja
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Kotodama における決定性とランダム性 {#determinism-and-randomness-in-kotodama}

すべてのバリデータは、トランザクションとコミット済みの状態から同じ結果を計算しなければなりません。コントラクトは、ローカルの時計、オペレーティングシステムの乱数生成器、ネットワークの応答、ハードウェア固有の結果をコンセンサスの入力として使うことはできません。

`context::block_height()` は構築中のブロックの高さを返します。`context::transaction_time_ms()` は署名済みトランザクションの作成時刻を返します。この時刻は、ノードの受け付け許容範囲内で署名者が選択します。トリガーによる呼び出しでは、代わりにブロックヘッダーの作成時刻を受け取ります。署名者に影響されてはならない期限にはブロック高さを使用してください。どちらの値も予測可能であり、秘密のランダム性は提供しません。

## 正確なエポックシード {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` は、その正確な非負のエポックについてコミット済みのシードを読み取ります。存在するシードは正確に 32 バイトです。コンパイラは範囲外のエポックリテラルを拒否します。実行時のエポックが `0..=18446744073709551615` の範囲外の場合はトラップし、コミット済みのシードがないエポックは `Option::none` を返します。最新のシードへの暗黙のフォールバックはありません。`koto test` では、`vrf_epoch_seed(epoch, seed)` フィクスチャアクションが一つの正確なエポックにシードを設定します。フィクスチャのシードがないエポックは `Option::none` として読み取られます。

公開されたシードは公開情報です。それをハッシュしても、別の決定論的な公開値が得られるだけです。将来のシードを使うプロトコルでは、そのシードが判明する前に参加者と入力をコミットし、公開が遅れた場合の扱いを定義しなければなりません。

## 公開の前にコミットする {#commit-before-reveal}

コミットメントは、その `nonce` が開示されるまで選択を隠します。予測できない `nonce` をクライアント側で生成し、コミットメントの段階では非公開に保ち、`choice` をその `player` と `contract` に結び付ける型付きレコードをハッシュします。

`codec::encode` は、正確な公開値スキーマのハッシュとエンコードされた値のアトムを含む、正規の Norito `EntrypointReturnRecordV1` を返します。スキーマハッシュには、公称型の識別情報、フィールドの順序、入れ子になった値の型が含まれます。これにより、曖昧な文字列連結を避けられ、アカウント識別子にも正規のバイト表現が与えられます。

この例では、一つの固定ラウンドを開きます。プレイヤーごとに一つのコミットメントを受け付け、公開が始まる前にコミットメントの受け付けを締め切り、原像全体を検証し、公開に成功したコミットメントを削除します。公開された選択をイベントとして出力しますが、賞品を割り当てたり、任意の公開を偏りのないランダム性に変えたりはしません。

```kotodama file=commit_reveal.ko
seiyaku CommitReveal {
    error enum CommitmentError {
        InvalidWindow = 1,
        CommitClosed = 2,
        RevealClosed = 3,
        InvalidDigest = 4,
        Duplicate = 5,
        Missing = 6,
        InvalidNonce = 7,
        Mismatch = 8,
    }

    struct Commitment {
        string domain,
        bytes contract,
        AccountId player,
        int choice,
        bytes nonce,
    }

    event Revealed {
        AccountId player,
        int choice,
    }

    state int commit_deadline;
    state int reveal_deadline;
    state StateMap<AccountId, bytes> Commitments;

    hajimari(int commit_until, int reveal_until) {
        require(context::block_height() < commit_until, CommitmentError::InvalidWindow);
        require(commit_until < reveal_until, CommitmentError::InvalidWindow);
        commit_deadline = commit_until;
        reveal_deadline = reveal_until;
    }

    fn commitment_digest(bytes contract, AccountId player, int choice, bytes nonce) -> bytes {
        require(bytes::len(value: nonce) >= 32, CommitmentError::InvalidNonce);
        require(bytes::len(value: nonce) <= 256, CommitmentError::InvalidNonce);
        return crypto::blake2b256(
            value: codec::encode(
                value: Commitment {
                    domain: "KotodamaCommitRevealV1",
                    contract: contract,
                    player: player,
                    choice: choice,
                    nonce: nonce,
                },
            ),
        );
    }

    view fn address() authorize(anyone) -> bytes {
        return context::seiyaku_address();
    }

    view fn digest_for(
        bytes contract,
        AccountId player,
        int choice,
        bytes nonce,
    ) authorize(anyone) -> bytes {
        return commitment_digest(contract: contract, player: player, choice: choice, nonce: nonce);
    }

    kotoage fn commit(bytes digest) authorize(anyone) {
        require(context::block_height() <= commit_deadline, CommitmentError::CommitClosed);
        require(bytes::len(value: digest) == 32, CommitmentError::InvalidDigest);
        let player = context::authority();
        require(!Commitments.contains(key: player), CommitmentError::Duplicate);
        Commitments[player] = digest;
    }

    kotoage fn reveal(int choice, bytes nonce) authorize(anyone) {
        require(context::block_height() > commit_deadline, CommitmentError::RevealClosed);
        require(context::block_height() <= reveal_deadline, CommitmentError::RevealClosed);
        let player = context::authority();
        let expected = Commitments.get(key: player).expect(CommitmentError::Missing);
        let actual = commitment_digest(
            contract: context::seiyaku_address(),
            player: player,
            choice: choice,
            nonce: nonce,
        );
        require(actual == expected, CommitmentError::Mismatch);
        let _ = Commitments.remove(key: player);
        emit Revealed {
            player: player,
            choice: choice,
        };
    }
}
```

コミットメントを準備するには、対応するアーティファクトを使って `digest_for` をローカルで実行します。`contract` バイト引数には、デプロイ予定のアドレスを渡します。これは正規の 60 バイトの `irohac1…` テキストを UTF-8 でエンコードしたものであり、Norito のラッパーやコントラクトのコードハッシュではありません。`address` ビューはこの公開バイト列を返し、秘密の入力は受け取りません。純粋な `digest_for` ビューはローカルの呼び出しコンテキストを読み取らないため、オフラインの VM で、対象のインスタンスが検証するダイジェストを正確に準備できます。インスタンスのアドレスやプレイヤーが異なれば、生成されるコミットメントも異なります。**公開段階より前に、`nonce` をリモートのビューエンドポイントに送信しないでください。** 最終的な公開トランザクションに含まれる `nonce` は、設計上公開されます。値を自分でエンコードするクライアントは、そのアーティファクトの `Commitment` スキーマと正規の Norito 値レコード形式をそのまま使用しなければなりません。

テストでは決定論的なフィクスチャのバイト列だけを使用します。本番用の `nonce` 値は、クライアントの暗号論的に安全な乱数生成器で生成してください。

```kotodama file=commit_reveal.test.ko test
module CommitRevealTests {
    koto_test { target: "commit_reveal.ko" }

    fixture players {
        actor("alice");
        actor("bob");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "players")]
    fn commitment_binds_the_player_and_closes_after_reveal() {
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 10,
                reveal_until: 20,
            },
        );
        let nonce = b"0123456789abcdef0123456789abcdef";
        let player = test::actor_account(actor: "alice");
        let target = test::invoke_kotoage(kotoage: "address", arguments: {});
        let digest = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: target,
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        let other_a = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: b"irohac1qyqqqqqqqqqqqq8y2pcrtkxvkrn5nt74kjjkjcst6kc56qcqa2dqp",
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        let other_b = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: b"irohac1qyqqqqqqqqqqqqpze5aq5vfxha4qlvu4q80e0ff4yesw50c37z96q",
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        test::assert(other_a != other_b);
        test::invoke_kotoage_as(actor: "alice", kotoage: "commit", arguments: { digest: digest });
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: digest },
            expected: CommitmentError::Duplicate,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::RevealClosed,
        );
        test::invoke_kotoage_as(actor: "bob", kotoage: "commit", arguments: { digest: digest });
        test::set_block_height(height: 11);
        test::expect_reject_as(
            actor: "bob",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::Mismatch,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 8,
                nonce: nonce,
            },
            expected: CommitmentError::Mismatch,
        );
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::Missing,
        );
    }

    #[test(fixture = "players")]
    fn deadlines_and_nonce_bounds_are_enforced() {
        test::expect_reject_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 0,
                reveal_until: 20,
            },
            expected: CommitmentError::InvalidWindow,
        );
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 10,
                reveal_until: 20,
            },
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: b"short" },
            expected: CommitmentError::InvalidDigest,
        );
        let player = test::actor_account(actor: "alice");
        let target = test::invoke_kotoage(kotoage: "address", arguments: {});
        test::expect_reject_as(
            actor: "alice",
            kotoage: "digest_for",
            arguments: {
                contract: target,
                player: player,
                choice: 7,
                nonce: b"short",
            },
            expected: CommitmentError::InvalidNonce,
        );
        test::set_block_height(height: 21);
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: b"0123456789abcdef0123456789abcdef" },
            expected: CommitmentError::CommitClosed,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: b"0123456789abcdef0123456789abcdef",
            },
            expected: CommitmentError::RevealClosed,
        );
    }
}
```

参加者は、他の選択を見た後で自分の公開を控えることができます。公開を組み合わせるアプリケーションには、明示的な期限、公開がない場合のルール、そしてプロトコルが必要とする経済的なペナルティが必要です。コミット・リビールだけでは、このインセンティブの問題は解決しません。

言語とテストの基本的な構文については、[Kotodama ツアー](./kotodama.md)を参照してください。同じコントラクトとテストは、固定されたコミットの [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) と [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko) として管理されています。
