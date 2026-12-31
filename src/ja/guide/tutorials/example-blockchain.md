---
translation_locale: ja
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# ネットワークの例：会員制クラブ {#example-network-a-members-club}

このチュートリアルでは、小さいながらも完全なアプリケーションを、ローカルネットワーク上に 1 つ作成します。クラブには、会費を支払うメンバー、2 人で管理する金庫、そして、誰がメンバーになれるかについての独自のルールがあります。

Iroha の次の機能を組み合わせて使います：

| クラブに必要なこと | Iroha の機能 |
| --- | --- |
| 誰かがクラブを立ち上げる | [管理者アカウント](#_1-start-the-network) |
| 誰も 1 人では資金を使えない | [マルチシグの金庫](#_3-create-the-treasury) |
| 催促しなくても、メンバーが毎月支払う | [時間トリガー付きのコントラクト](#_4-collect-the-dues) |
| 互いを信頼しなくても、メンバー同士で取引できる | [アトミックな交換](#_5-exchange-two-assets) |
| クラブに独自のアクセスルールがある | [コントラクト権限](#_6-add-your-own-access-rule) |

この動画では、手順 1 から 5 までを 2 分半で紹介します。音声はなく、文字は英語です。

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

`iroha`、`iroha3d`、`kagami`、`musubi` のバイナリと、`jq` が必要です。[Iroha のインストール](/ja/get-started/install-iroha.md)をご覧ください。すべてのコマンドは、1 つのターミナルで、1 つの新しいディレクトリの中で実行してください。

## 1. ネットワークを起動する {#_1-start-the-network}

Kagami は、4 つのバリデーターと、すでに資金のあるアカウントを 1 つ作成します。このアカウントが、クラブの管理者です：

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

コンピューターが遅く、時間がかかる場合は、`kagami localnet up --timeout 600` を使ってください。

::: tip 鍵の保管場所

台帳に秘密鍵が含まれることは決してありません。それぞれの鍵は、所有者のファイルまたはデバイスの中にとどまり、ネットワークから見えるのは署名だけです。鍵、パスワード、個人的な文書を[メタデータ](/ja/blockchain/metadata.md)に入れないでください。すべてのノードがそれを保存し、履歴から削除することはできません。[暗号鍵の保管](/ja/guide/security/storing-cryptographic-keys.md)をご覧ください。

:::

## 2. 参加者を作成する {#_2-create-the-people}

1 人ごとにクライアントファイルを作成します。移転によって、手数料用の資金が各自に渡され、アカウントも登録されます：

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice と Bob はメンバーです。Carol と Dan は、金庫の保管を担当します。

## 3. 金庫を作成する {#_3-create-the-treasury}

金庫は[マルチシグアカウント](/ja/cookbook/multisig.md)です。秘密鍵はありません。2 人の保管担当者がどちらも同意した場合にだけ、資金を金庫から出せます：

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

ロールは、作業を分担するもう 1 つの方法です。ロールの保有者は、誰でも**単独で**操作できます。日常の作業にはロールを使い、複数の人が必要な操作にはマルチシグアカウントを使ってください。

## 4. 会費を集める {#_4-collect-the-dues}

このコントラクトは、メンバーの一覧を保持します。動作を観察できるように、時間トリガーが `collect` を 1 分ごとに呼び出します。実際のクラブでは、30 日ごとにするでしょう：

<<< @/public/examples/contracts/dues.ko{kotodama}

タイマーはブロックの中でしか実行されず、アイドル状態のネットワークはブロックを生成しません。`native_progress_attempts` を設定すると、会費を徴収する時刻になったときに、バリデーターがブロックを生成します。[アイドル状態のネットワークでのスケジュール](/ja/blockchain/triggers.md#schedules-on-an-idle-network)をご覧ください。

Iroha 3 では、アカウントはドメインを持たないため、「あるドメインのすべてのアカウント」というものはありません。その代わりに、コントラクトが独自の一覧を保持します。この方法は、より安全でもあります。本人の署名がなければ、メンバーになることはないからです。

コントラクトを `dues.ko` として保存します。[Musubi](/ja/guide/tutorials/musubi.md) が、コントラクトをビルドし、デプロイし、呼び出しを送信します。コントラクトの名前はドメインに属するため、管理者は先にドメインをリースします。次の 2 つの関数は、後の入力を減らすためのものです：

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

呼び出しのたびに、まずガス上限全体に対する手数料（ここでは約 75 XOR）が確保されます。その後、実際に使用したガスの分だけが支払われます。これは 1 XOR 未満です。

コントラクトをデプロイし、初期状態を設定します：

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` は、付属のサンプル用のテストも作成します。`musubi test` を実行する前に、そのテストを置き換えてください。

コントラクトは、自身のアカウントとして動作します。必要な権利は 2 つあり、それぞれ、対象の所有者が付与します：

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

ここでは、全員が 1 つのターミナルを共有しています。実際のクラブでは、各メンバーがパッケージのコピーをそれぞれ持ち、クライアントファイルは自分のものだけを持ちます。

1 分以上待ってから、結果を読み取ります：

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` は、メンバーが 2 人であることと、徴収の回数を示します。この回数には、最初のメンバーが参加する前の徴収も含まれます。メンバーが 2 人の場合、金庫の残高は毎回 10 XOR 増えます。支払いをやめたいメンバーは、`leave` を呼び出し、権限を取り消します。

::: warning 上限のない権限

`CanTransferAsset` には、最大額がありません。メンバーはコントラクトのコードを信頼しますが、コントラクトの所有者はそのコードを置き換えることができます。このようなコントラクトの所有権はマルチシグアカウントに渡し、ソースコードを公開してください。

:::

## 5. 2 つの資産を交換する {#_5-exchange-two-assets}

Alice と Bob は、両方の資産を預かる第三者なしで取引したいと考えています。このコントラクトでは、`accept` が 2 つの移転を 1 つのトランザクションで行います。どちらか一方が失敗すると、どちらも行われません：

<<< @/public/examples/contracts/exchange.ko{kotodama}

まず、管理者が 2 つ目の資産であるクラブのポイントを作成し、そのうち 10 ポイントを Alice に渡します：

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

コントラクトを `exchange.ko` として保存し、デプロイします。`hajimari` 関数がないため、すぐに使えます。Alice は 3 ポイントを 6 XOR で売ります。それぞれの側は、自分が渡す資産だけを移転することを、コントラクトに許可します：

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

これで、Bob は 3 ポイント、Alice は 7 ポイントを持っています：

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

この保護を確かめるには、Alice が持っている数より多いポイントを売りに出してみてください。ネットワークは Bob の `accept` を拒否します。Bob の 6 XOR は手元に残り、支払うのは手数料だけです。機関同士の取引には、[決済命令](/ja/blockchain/payments.md#settle-trades)を使ってください。コントラクトは必要ありません。

## 6. 独自のアクセスルールを追加する {#_6-add-your-own-access-rule}

クラブは、メンバーだけが入場できるという独自のルールを必要としています。そのためにネットワークを変更する必要はありません。独自の権限を持つコントラクトがあれば十分です：

<<< @/public/examples/contracts/club.ko{kotodama}

コントラクトが `Member` を付与する仕組みは、[コントラクトにアクセスを管理させる](/ja/blockchain/executor.md#let-a-contract-manage-access)で説明しています。一方、ネットワークの**すべての**トランザクションに適用するルールには、新しいエグゼキューターが必要です。コマンド、リスク、レビューについては、[エグゼキューターを置き換える](/ja/blockchain/executor.md#replace-the-executor)をご覧ください。

## メタデータか鍵か {#metadata-or-keys}

クラブは、3 種類のデータを 3 つの場所に保存します：

| データ | 場所 | 理由 |
| --- | --- | --- |
| 秘密鍵 | 各自のデバイスまたはファイル | 鍵を持つ人がアカウントを管理するため |
| メンバーの一覧、成立前のオファー | コントラクトの状態 | すべての変更を、コントラクトのルールで保護する必要があるため |
| 表示名、クラブの規則へのリンク | アカウントまたはドメインの[メタデータ](/ja/blockchain/metadata.md) | オブジェクトを説明するものであり、読み取りアクセス権を持つ人なら誰でも見られるため |

## ネットワークを停止する {#stop-the-network}

```bash
kagami localnet down
```

台帳はディスクに残ります。`kagami localnet up` は停止したところから続行し、`kagami localnet reset local` はこの台帳を廃止します。

## 関連ページ {#related-pages}

- [重み付きマルチシグ](/ja/cookbook/multisig.md)
- [スマートコントラクトをビルドしてデプロイする](/ja/cookbook/smart-contracts.md)
- [トリガー](/ja/blockchain/triggers.md)
- [権限とロール](/ja/cookbook/permissions-and-roles.md)
