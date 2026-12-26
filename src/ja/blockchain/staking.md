---
translation_locale: ja
translation_source: /blockchain/staking.md
translation_source_hash: 1af15a2641407c2bcb69633027fa7d7aa688fa6563a3f32e61393dbd319822a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# バリデーターとステーキング {#validators-and-staking}

バリデーターは、ブロックを提案し、確認し、確定させるピアです。ノミネート型プルーフオブステーク（NPoS）のネットワークでは、アカウントは XOR をロックすることで、バリデーターを運用する資格を得ます。他のアカウントは、自分の XOR を委任してバリデーターを支援できます。このページでは、参加方法、選出と報酬の仕組み、出金方法、バリデーターがルールに違反した場合の処理を説明します。

このページの対象は、SORA Nexus のように、署名済みジェネシスで NPoS コンセンサスを選択しているネットワークです。許可型ネットワークでは、管理者がバリデーターを選び、ステーキングは行われません。[許可型ネットワークのガバナンス](/ja/blockchain/governance.md#governing-a-permissioned-network)と[ピアの管理](/ja/guide/configure/peer-management.md)を参照してください。

::: warning リリース状況

登録、ステーキング、選出、資金の裏付けがある報酬、ペナルティは実装済みです。エポック間でのバリデーターの入れ替えは、本番ネットワークでの使用がまだ認定されていません。

:::

## 用語 {#terms}

| 用語 | 意味 |
| --- | --- |
| バリデーターアカウント | バリデーターの登録と、その自己ステークを所有するアカウント |
| ピアの識別情報 | そのバリデーターとして投票するノードのコンセンサス鍵 |
| 自己ステーク | バリデーターアカウントが自身にボンドする XOR |
| ノミネーション | 別のアカウントがバリデーターに委任する XOR |
| エポック | 選出と選出の間の一定のブロック数。既定では 3,600 |
| 委員会 | 1 つのエポックの間、投票を行うバリデーター |
| エスクロー | ボンドされた XOR を保持する台帳アカウント |
| レーン | 実行レーン。レーン `0` は、メインの委員会を選出するグローバルレーン |

すべてのステークは、ジェネシスがネットワーク用に固定した XOR 資産を使います。数量は小数点以下 9 桁まで指定できます。

## 選出の仕組み {#how-elections-work}

<EpochTimeline>

1. エポック `E` の間は、現在の委員会が投票します。
2. エポック `E` の最後のブロックで、候補が固定され、次の委員会が選ばれます。
3. エポック `E + 1` の間に、選ばれたバリデーターが鍵を準備します。
4. 全員の準備が整っていれば、エポック `E + 2` の開始時から投票します。整っていなければ、現在の委員会が継続します。

</EpochTimeline>

新しいバリデーターが投票前に鍵を準備できるように、選出には 2 エポックかかります。エポック `E` の終わりに行う選出は、次のように進みます：

1. **候補を固定する**：エポック `E` の最後のブロックで、台帳は、そのブロックより前の状態から登録済みのバリデーターを読み取ります。
2. **絞り込む**：候補がプールに残るのは、登録が対象エポック全体をカバーし、鍵と所有証明が有効で、自己ステークが `min_self_bond` に達している場合です。
3. **順位を付ける**：台帳は、ネットワーク、エポック、ランダムシード、ピアの識別情報のハッシュから、残った各候補の順位を決めます。シードは、ネットワークのしきい値ランダムビーコンから得られます。
4. **選ぶ**：順位の高い候補から、最大 `max_validators` までが次の委員会を構成します。委員会の規模は常に `3f + 1`、つまり 4、7、10 と続き、最大で 31 です。
5. **準備する**：エポック `E + 1` の間に、選ばれたバリデーターは共有のビーコン鍵を作成し、それを保持していることを証明します。
6. **有効化または継続する**：エポック `E + 1` の終わりに、現在の委員会が結果を認証します。選ばれたバリデーター全員の準備が整っていれば、エポック `E + 2` では新しい委員会が投票します。1 つでも欠けていれば、現在の委員会が継続します。

ステークによって、バリデーターは候補になる資格を得ます。ただし、票が増えたり、選ばれる確率が上がったりすることはありません。資格のある候補が選ばれる確率はすべて同じで、委員会の各メンバーが持つ票は 1 票です。

たとえば、12 の候補に資格があり、`max_validators` が 31 だとします。台帳は 10 を選びます。12 の候補で満たせる最大の `3f + 1` の規模が 10 だからです。

準備完了の証明を提出できなかったバリデーターは、ステータスが `AwaitingReadiness` になります。所有者が `iroha app staking rebind` で登録を更新するまで、新しい選出の対象になりません。

## バリデーターになる {#become-a-validator}

必要なものは、同期済みのノード、そのコンセンサス秘密鍵、そして、自己ステークと手数料に十分な XOR を保有するバリデーターアカウントです。

### 1. プランを準備する {#_1-prepare-a-plan}

ステーキングの支払いには、必ず資金プランが必要です。これは、対象のアカウント、数量、有効期限の高さを厳密に固定する小さなファイルです。トランザクションと一緒に署名するため、これらの条件が 1 つでも変わっていれば、台帳は支払いを拒否します。リクエストをファイルに書き込んでください：

```json
{
  "lane_id": 0,
  "valid_for_blocks": 600,
  "operation": {
    "kind": "Registration",
    "value": {
      "validator": "<validator-account-id>",
      "peer_id": "<peer-id>",
      "amount": "25000",
      "candidate": true
    }
  }
}
```

次に、ノードにプランを要求します：

```bash
iroha --config validator.toml app staking prepare --request intent.json
```

応答には、参照したブロック、残高、プランが含まれます。内容を確認し、`plan.value` オブジェクトを `candidate-plan.json` として保存してください。このコマンドは台帳を読み取るだけです。

`valid_for_blocks` は最大で 1 エポックです。その他の操作の種類は、`Bond`、`FinalizeUnbond`、`ClaimRewards` です。

### 2. 登録する {#_2-register}

```bash
iroha --config validator.toml --fee-payer authority \
  app staking register-candidate \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --peer-id "$PEER_ID" \
  --initial-stake 25000 \
  --network-id "$NETWORK_ID" \
  --activation-height "$ACTIVATION_HEIGHT" \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --peer-private-key-file /run/iroha/peer.key \
  --monetary-plan candidate-plan.json
```

有効化の高さは、プランの値と一致する必要があります。鍵ファイルは、自分だけが読み取れるファイル（モード `0600`）への絶対パスで指定する必要があります。このコマンドはピアの鍵で登録に署名するため、同意なしに他人がピアを登録することはできません。

`--delegation-limit-xor` と `--operator-commission-bps` で、委任の条件を設定します。上限は、すべてのノミネーションの合計に適用されます。コミッションは、ステークした人に支払う前に受け取る報酬の取り分で、1 パーセントの 100 分の 1 を単位とするため、`500` は 5% です。これらの条件は、登録の間は変わりません。ノミネーションを受け付けない場合は、両方のオプションを省略してください。

### 3. 委員会に備える {#_3-prepare-for-the-committee}

登録は `PendingActivation` で始まり、有効化の高さで `Active` になります。選出で選ばれたら、次のエポックの間に、ノードが鍵セレモニーに参加する必要があります。進行状況は次のコマンドで確認します：

```bash
iroha app nexus public-lane validators --lane 0 --summary
iroha app nexus public-lane committee-status --target-epoch <epoch>
```

クレデンシャルと準備完了の証明は、`iroha app nexus public-lane committee-submit --file operation.json` で送信します。高さ `H` で始まる委員会の場合は、クレデンシャルを `H - 3` までに、準備完了の証明を `H - 2` までにブロックに取り込ませてください。

### バリデーターのステータス {#validator-statuses}

| ステータス | 意味 |
| --- | --- |
| `PendingActivation` | 登録済みで、有効化の高さを待っている |
| `Active` | 選出の対象になる |
| `AwaitingReadiness` | 準備完了の証明を提出できず、更新が必要 |
| `Exiting` | 離脱中で、解放時刻を待っている |
| `Exited` | 解放時刻が過ぎ、委員会の任務も残っていない |
| `Slashed` | ペナルティを受け、新しい選出から除外されている |

## バリデーターに委任する {#delegate-to-a-validator}

まず、バリデーターの条件を読み取ります：

```bash
iroha app nexus public-lane validators --lane 0
```

`Bond` プランを準備し、バリデーターが登録したものと同じ条件でノミネーションに署名します：

```bash
iroha --config staker.toml --fee-payer authority app staking bond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --monetary-plan bond-plan.json
```

条件に署名することで、同意したことが証明されます。条件が異なる場合、ノミネーションによってバリデーターの上限を超える場合、または結果のステークが `min_nomination_bond` を下回る場合、台帳はノミネーションを拒否します。

ノミネート先のバリデーターがペナルティを受けると、自分のステークも価値を失うことがあります。委任する前に、[ペナルティ](#penalties)を読んでください。

## 報酬 {#rewards}

バリデーターの収入は、ユーザーが支払う手数料から得られます。プロトコルが報酬のために新しい XOR を作ることはありません。

1. ガバナンスで定められた検証手数料ポリシーに基づき、ネットワークは、そのポリシーの支払い資産による支払いに料金を課します。
2. ガバナンス管理下のコントラクトが、集めた手数料を XOR に交換します。
3. 台帳は、受け取った XOR を保護された報酬プールに入れ、各バリデーターが暦月ごとに担当したブロック数に応じて分配します。
4. バリデーターごとに、まずコミッションが支払われます。残りは、ボンドされたステークの割合に応じて、バリデーターとそのノミネーターの間で分配されます。

たとえば、あるバリデーターが 1 か月に 100 XOR を得たとします。このバリデーターは、ボンドされたステークの 20% を保有し、2 人のノミネーターが 30% と 50% を保有しています：

| コミッション | バリデーター | 1 人目のノミネーター | 2 人目のノミネーター |
| --- | --- | --- | --- |
| 0% | 20 XOR | 30 XOR | 50 XOR |
| 10% | 28 XOR | 27 XOR | 45 XOR |

報酬は、その時点で保有していたステークに対して自動的に累積します。出金中のステークは、出金を予約したブロックから報酬を得なくなります。

ネットワークが報酬を支払うのは、ガバナンスが検証手数料ポリシーと支払いの設定を発効させた後だけです。[SORA 議会](/ja/blockchain/governance.md#sora-parliament)を参照してください。

### 報酬を請求する {#claim-rewards}

残高は、Torii の `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account-id>` で確認します。金額がポリシーの支払いしきい値に達すると、`claimable` フィールドが true になります。それより少ない金額は、本人のために確保されたまま積み上がります。

`ClaimRewards` プランを準備してから、請求します：

```bash
iroha --config staker.toml --fee-payer authority app staking claim-rewards \
  --lane-id 0 \
  --claim-plan claim-plan.json
```

請求に署名できるのは受取人だけです。請求に期限はありません。

## ステークを出金する {#withdraw-stake}

出金には 2 つのトランザクションが必要で、その間に待機期間があります：

```bash
# Start the withdrawal.
iroha --config staker.toml --fee-payer authority app staking schedule-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --request-id "$WITHDRAWAL_HASH" \
  --release-at-ms "$RELEASE_AT_MS"

# After the waiting period, prepare a FinalizeUnbond plan and collect it.
iroha --config staker.toml --fee-payer authority app staking finalize-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --request-id "$WITHDRAWAL_HASH" \
  --monetary-plan withdrawal-plan.json
```

一意のリクエストハッシュを選び、保管しておいてください。2 番目のコマンドで必要になります。解放時刻は、最初のトランザクションから少なくとも `unbonding_delay_ms` 後でなければなりません。台帳が支払うのは、次の両方の条件が満たされた場合だけです：

- 解放時刻が過ぎている
- そのステークが裏付けたブロックについて、もうペナルティの対象にならない

2 番目の条件は、最初の条件より時間がかかることがあります。既定のパラメーターでは、そのステークが裏付けた最後のブロックの後に、10,800 ブロックが加わります。期間が満了した出金に期限はありません。

一部を出金する場合は、少なくとも `min_nomination_bond` のノミネーションを残す必要があります。残せない場合は、全額を出金してください。

## バリデーターセットから離脱する {#leave-the-validator-set}

```bash
iroha --config validator.toml --fee-payer authority app staking exit \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --release-at-ms "$RELEASE_AT_MS"
```

離脱すると、バリデーターは以後の選出から除外されます。ただし、すでに予定されている任務がなくなるわけではありません。現在の委員会が後任に引き継ぐまで、ノードを稼働させ続けてください。それまでは、バリデーターは引き続き投票し、ペナルティを受ける可能性もあります。後任の委員会の準備が整っていなければ、現在の委員会がそのまま継続します。

その後、上記の手順で自己ステークを出金します。自己ステークの最後の分を出金した場合も、離脱が始まります。台帳がピアの識別情報を解放するのは、その登録に対するすべてのステークが支払われた後です。後で復帰するには、新しいピアの識別情報で登録してください。

## ペナルティ {#penalties}

署名済みの証拠によって、コンセンサスルールに違反したことが証明されると、バリデーターはペナルティを受けます。これをスラッシングと呼びます。

| 証拠 | バリデーターが署名したもの |
| --- | --- |
| 提案の二重署名 | 同じ高さとビューに対する 2 つの異なる提案 |
| 投票の二重署名 | 同じラウンドでの 2 つの異なる投票 |
| タイムアウトの二重署名 | 同じビューに対する 2 つの矛盾するタイムアウトメッセージ |
| 無効な提案 | 署名されたフィールドがプロトコルに違反する提案 |
| 矛盾する証明書 | 同じビューでの、異なるブロックに対する Commit 証明書 |

異なるビューの 2 つの Commit 証明書も安全性の破綻を証明しますが、誰が原因かは示しません。台帳は、ペナルティなしでそれらを記録します。オフラインであることは証拠にならず、スラッシングの対象にもなりません。

### 証拠からペナルティまで {#from-evidence-to-penalty}

1. ピアは、コンセンサスネットワークを通じて証拠を交換します。証拠を送信するためのトランザクションや API はありません。
2. バリデーターが証拠をブロックに含め、すべてのバリデーターが署名を確認します。台帳は、それをステータス `pending` で記録します。証拠は、違反から `evidence_horizon_blocks` 以内であれば受け入れられます。
3. `slashing_delay_blocks` が経過すると、台帳はブロックの開始時にペナルティを適用し、証拠を `applied` とします。これを取り消す手段はありません。

ペナルティは、違反があった高さでバリデーターを裏付けていたステークに `max_slash_bps` を適用した額です。ジェネシステンプレートの既定のポリシーは 10,000、つまり 100% です。まずバリデーターの自己ステークから支払われます。残りがあれば、ノミネーターがステークの割合に応じて分担します。違反後に追加されたステークは対象になりませんが、出金中のステークはスラッシングされることがあります。スラッシングされた資金は、ポリシーで定められた受取先アカウントに送られます。また、ペナルティを受けたバリデーターは、以後の選出から除外されます。

運用者は、記録された証拠を読み取れます：

```bash
iroha --operator-private-key-file <absolute-path> \
  ops sumeragi evidence list
```

このモデルには、手動のペナルティ用に `SlashPublicLaneValidator` も定義されています。組み込みのエグゼキューターは、これをジェネシスでのみ受け入れます。

## パラメーター {#parameters}

ステーキングは、2 つのオンチェーンパラメーターで制御します。どちらもジェネシスで設定されます。

`sumeragi_npos_parameters` は、選出と証拠を制御します：

| フィールド | 既定値 | 意味 |
| --- | --- | --- |
| `max_validators` | `31` | 委員会の最大規模。4 から 31 までの `3f + 1` の値 |
| `min_self_bond` | `1000` | 選出の対象になる最小の自己ステーク |
| `min_nomination_bond` | `1` | 最小のノミネーション |
| `epoch_length_blocks` | `3600` | 1 エポックのブロック数。ジェネシス以降は固定 |
| `evidence_horizon_blocks` | `7200` | 証拠を受け入れる期間。ジェネシス以降は固定 |
| `slashing_delay_blocks` | `3600` | ペナルティまでの待機期間。ジェネシス以降は固定 |

`public_lane_staking_v1` は、資金を制御します。以下の値は、ジェネシスツールが書き込む既定値です：

| フィールド | 既定値 | 意味 |
| --- | --- | --- |
| `min_validator_stake` | `1` | 最小の初期ステーク。`min_self_bond` も適用される |
| `unbonding_delay_ms` | `0` | 出金が支払われるまでの最短時間 |
| `max_slash_bps` | `10000` | ペナルティ。1 パーセントの 100 分の 1 が単位 |
| `max_stake_shares_per_validator` | `256` | バリデーターあたりのステーク参加者数 |
| `max_pending_unbonds_per_share` | `8` | ステーク参加者とバリデーターの組ごとの、未完了の出金の数 |

値はネットワークごとに選択します。たとえば、Taira のジェネシステンプレートは、`unbonding_delay_ms` を 1,814,400,000、つまり 21 日に設定しています。実際の値は `iroha ledger parameter list all` で読み取ってください。

各ノードの `[nexus.staking]` 設定で、レーンのバリデーターを決める方法を選択します。公開レーンは `public_validator_mode = "stake_elected"` を、制限付きレーンは `restricted_validator_mode = "admin_managed"` を使います。

## API と監視 {#apis-and-monitoring}

| ルート | 返される内容 |
| --- | --- |
| `GET /v1/nexus/public-lanes/{lane_id}/validators` | バリデーター、ピア、ステーク、ステータス |
| `GET /v1/nexus/public-lanes/{lane_id}/stake` | ステークの持ち分と保留中の出金 |
| `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending` | 1 つのアカウントの未請求の報酬 |
| `POST /v1/nexus/staking/prepare` | 1 件のステーキングの支払いに対する厳密なプラン |
| `GET /v1/sumeragi/evidence` | 記録された証拠（運用者向け） |

役に立つ Prometheus メトリクスには、`nexus_public_lane_validator_total`、`nexus_public_lane_validator_activation_total`、`nexus_public_lane_stake_bonded`、`nexus_public_lane_unbond_pending`、`nexus_public_lane_slash_total` があります。

ステーキングの命令は、[データモデルのソース](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_data_model/src/isi/staking.rs)に一覧があります。

## 関連トピック {#related-topics}

- [コンセンサス](/ja/blockchain/consensus.md)
- [ガバナンスとランタイムアップグレード](/ja/blockchain/governance.md)
- [パフォーマンスとメトリクス](/ja/guide/advanced/metrics.md)
- [公開レーンのステーキング仕様](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/nexus_public_lanes.md)
