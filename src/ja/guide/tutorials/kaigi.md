---
translation_locale: ja
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# アプリケーションに Kaigi 通話を追加する {#add-kaigi-calls-to-an-application}

Kaigi は、誰が主催し、誰が参加しているか、サービスがどれだけ続いたか、いつ終了したかという通話の情報を Iroha に記録します。会議に参加できる人の管理、メンバーであることの証明、利用状況の報告に使用できます。台帳が音声や映像を運ぶことはありません。

通話には 2 つのプライバシーモードがあり、いずれか一方が適用されます。`Transparent` の通話では、各操作に必要なのは署名だけです。`ZkRosterV1` モードでは、ライフサイクルの各操作と利用時間の各記録に証明も必要です。ウォレットの署名はトランザクションを認証し、証明は、このメンバーとこの通話に対応するシークレットを署名者が知っていることを示します。

トランザクションの署名者、元の参加者アカウント、名簿のコミットメント、操作の時刻、継続時間、請求対象のガスは、台帳上で見える状態のままです。これらの証明は、トランザクションの送信を匿名にしたり、メンバーであることや請求額を隠したり、特定の音声ストリームや映像ストリームが実際に存在したことを証明したりするものではありません。

## 通話の仕組み {#how-a-call-works}

<FlowScene name="kaigiCall">

1. ホストが台帳に通話を作成します。
2. ホストが参加者を招待します。
3. 参加者が参加します。
4. ホストが通話の継続時間を報告します。
5. 参加者が退出します。
6. ホストが通話を終了します。

</FlowScene>

| ステップ | 署名する人 | 命令 | 結果 |
| --- | --- | --- | --- |
| 作成 | ホスト | `CreateKaigi` | 通話が最長 24 時間存在する |
| 招待 | ホスト | 参加者を指定した `JoinKaigi` | 1 回分の参加許可 |
| 参加 | 参加者 | `JoinKaigi` | 参加者がメンバーになる |
| 利用時間の報告 | ホスト | `RecordKaigiUsage` | 継続時間とガスが合計に加算される |
| 退出 | 参加者 | `LeaveKaigi` | 参加者がメンバーでなくなる |
| 除外 | ホスト | 参加者を指定した `LeaveKaigi` | メンバーまたは招待が削除される |
| 終了 | ホスト | `EndKaigi` | 通話が閉じられる |

既定の `Authenticated` ルームでは、招待が必要です。`Public` ルームには誰でも参加できますが、除外されたアカウントは、ホストが招待するまで参加を禁止されます。24 時間が経過すると、登録済みのアカウントであれば誰でも通話を終了できます。

ホストは、通話のドメインを所有しているか、そのドメインに対する `CanModifyDomainMetadata` を持っている必要があります。

## CLI でプライベート通話を試す {#try-a-private-call-with-the-cli}

生成された[ローカルネットワーク](/ja/guide/tutorials/index.md#prepare-a-local-network)では、追加の設定なしでプライベート通話を利用でき、そのクライアントアカウントは `universal.universal` で通話を主催できます。まず参加者のクライアント設定を作成し、XOR をいくらか送ってください。プライベートな操作にはゼロ知識証明が含まれ、ローカルネットワークでは 1 回につき約 20 XOR かかるため、100 XOR あれば 1 回の通話に十分です：

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

ホストが通話を作成し、参加者を招待します：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

参加者は、自分のクライアント設定とシークレットファイルを使って参加し、退出します：

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

ホストは利用時間を報告し、通話を終了します。報告する時間は、通話が実際に続いた時間を超えられません：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI は、初回使用時にシークレットファイルを作成します。退出や通話の終了にも同じシークレットが必要なので、保管しておいてください。`app kaigi show` は通話の情報を表示し、`app kaigi standing` は自分のメンバーシップを表示します。

Iroha リポジトリの `scripts/kaigi_demo.sh` は、一時的なネットワーク上でプライベート通話を最初から最後まで実行します。

## 統合を準備する {#prepare-the-integration}

以降の説明では JavaScript SDK を使用します。Python、Swift、Kotlin、Java、C#、Rust にも同じ証明関数と命令関数があります。Rust では、モジュール `iroha::kaigi` から始めてください。その他の言語では、`KaigiPrivateCallsV1`、`KaigiBlindingV1`、`KaigiSessionCallsV1` から始めてください。

JavaScript SDK とネイティブアドオンは、ノードと同じソースリビジョンのものを使用してください。まず、ネイティブアドオンとともに[パッケージをビルド](/ja/guide/tutorials/javascript.md)します。

`buildKaigiAuthorizationProofV1` と `buildKaigiUsageProofV1` には、ネイティブの Node バインディングが必要です。ブラウザーのコードは、証明の生成と署名を担当する、信頼できるローカルのアプリケーションコンポーネントを呼び出す必要があります。ブラウザーのエントリーポイントは、これらの証明を生成しません。

プライベート通話を受け付けるネットワークには、ライフサイクル操作用と利用時間用の 2 つの検証鍵があります。オンチェーンパラメーター `zk_validity_policy_v1` が、これらを `proofs.kaigi_authorization_vk` と `proofs.kaigi_usage_vk` で指定します。両方の鍵をジェネシスブロックに組み込んでください。これらはノードの設定ではありません。

## 正式なコンテキストを読み取る {#read-the-authoritative-context}

証明は、通話の状態が完全に一致する場合にのみ有効です。証明を作成する直前に、Torii からその状態を読み取ってください：

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` は `<domain>:<call-name>` というテキスト形式で、たとえば `universal.universal:standup` です。リクエストには署名が必要で、応答に含まれるのは署名したアカウントに関する情報だけです。不明な通話の場合、このメソッドは `null` を返します。

| フィールド | 用途 |
| --- | --- |
| `admission_granted` | 通話がこのアカウントの参加を許可しているかどうか |
| `original_account_id` | 証明の `subjectId` |
| `sequence` | 証明の `participationSequence` |
| `active_commitment_hex` | 保存されている自分のコミットメント。退出または終了に必要 |
| `roster_root_hex` | ホストの終了証明と利用時間証明の `preRosterRoot` |

`host_account_id` は、ホストとメンバーに対してのみ含まれます。初めて参加する人は、ホストのアカウント ID を招待から取得します。

操作ごとに、状態の異なる部分が証明に結び付けられます：

| 操作 | 結び付けられる状態 | 証明が古くなる条件 |
| --- | --- | --- |
| `hostCreate` | シーケンス 0 と、空の名簿のルート値 `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | 別の通話がその名前を取得した |
| `join` | 参加者のシーケンス（保存済みのコミットメントなし） | 自分の参加状況が変わった |
| `leave` | 参加者のシーケンスと保存済みのコミットメント | 自分の参加状況が変わった |
| `hostEnd` | シーケンス 0、ホストの保存済みコミットメント、名簿のルート値 | 名簿のルート値が変わった |

参加者のシーケンスは 1 から始まります。退出するとそのシーケンスは使用済みになり、再参加では次のシーケンスを使います。アカウントの鍵を変更しても、元のサブジェクトとシーケンスは維持されます。現在有効な後継アカウントがトランザクションに署名し、最初のアカウント ID を `originalAccountId` として渡します。

## 参加証明を生成して添付する {#generate-and-attach-a-join-proof}

次の関数は、参加の命令を構築します。ウォレット層は、手数料の支払い方法を含めてトランザクションに署名し、送信して、ファイナリティを待ちます。

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` はメンバーのシークレットです。`generateKaigiBlindingV1()` で作成します。通話から退出するときにも同じシークレットが必要なので、ウォレットの保護されたストレージに保存してください。証明関数は受け取った配列を消去するため、この例ではコピーを渡しています。

返されるコミットメント、ヌリファイア、認可は、正規の Pasta スカラーのバイト列です。コミットメントのラッパーには `commitment` だけが、ヌリファイアのラッパーには `digest` だけが含まれます。JSON では、各スカラーを正確に 32 バイトの配列として表します。すべてのビットを保持し、正規でない値は拒否してください。スカラーの出力を台帳の `Hash` 型を通して変換したり、任意のバイト列を体の位数で剰余に縮約したり、これらのラッパーに身元の手がかりを付加したりしないでください。

## ライフサイクルを完了する {#complete-the-lifecycle}

プライベートな `CreateKaigi`、`JoinKaigi`、`LeaveKaigi`、`EndKaigi` の各命令には、コミットメント、ヌリファイア、名簿のルート値、証明の 4 点がすべて必要です。`buildKaigiAuthorizationProofV1` で対応する操作を指定し、返されたアーティファクトを対応する命令ビルダーに渡してください：

- 作成では `privacyMode: { mode: "ZkRosterV1" }` を使用します。
- 退出では、`active_commitment_hex` のバイト列である `activeCommitment` も必要です。
- ホストによる終了では、ホストの `active_commitment_hex` のバイト列である `hostCommitment` と、`preRosterRoot` も必要です。証明のない終了命令に署名するだけでは不十分です。

招待と、ホストによる除外には、証明は含まれません。

証明を作成した後に通話が変化した場合、ネットワークはトランザクションを拒否しますが、手数料は請求されます。ホストの証明が古くなっている場合、`kaigiStaleStateV1(error)` は値を返します。その場合は、コンテキストを読み取り直して新しい証明を生成してください。送信の成否が不明な場合は、別の操作が必要かどうかを判断する前に、元のトランザクションのファイナリティと結果の状態を確認してください。

`torii.streamKaigiCallEvents(callId)` は、`roster_updated`、`ended`、`relay_manifest_updated`、`usage_updated` を報告します。通話の表示を更新するために使用してください。

## ホストの開示値で利用時間を記録する {#record-usage-with-the-host-opening}

プライベートな利用時間の記録には、利用時間の回路による別の証明が必要です。この証明は、保存されているものと同じホストの開示値を、ネットワーク、通話、元のホスト、現在のルート値、台帳が管理するセグメントインデックス、正の継続時間、請求対象のガス、利用時間のコミットメントに結び付けます。保存されているホストのコミットメントと次のセグメントインデックスは、認証済みの状態から読み取ってください。公開される継続時間とガスの請求量には、正確な `bigint` 値を使用します：

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

ホストは、保護された元の開示値を `context.blinding` で渡します。関数は、呼び出しのたびにこの変更可能なビューを消費し、消去します。ネイティブの生成器は、`context.hostCommitment` と一致しない開示値を拒否し、完全な証明を検証してから返します。ホストの有効な署名 ID と、同じ公開メトリクスを使って送信してください。現在のルート値、セグメント、検証器のポリシー、請求ルールによって記録が許可されるかどうかは、台帳の受け入れ検査が判断します。

報告された利用時間は、ホストによる統計情報です。これによって資金が動くことはありません。

## 型付き通話：メディア鍵と支払い {#typed-calls-media-keys-and-payment}

ネットワークは、ガバナンスの決定によって追加機能 `iroha.kaigi.sessions.v1` を採用できます。既定では有効ではありません。採用後に作成された通話は、型付き通話になります。型付き通話の場合、`getKaigiCall` は `instance_hex` を返します。型付き通話では、次の機能が追加されます：

| 機能 | 内容 |
| --- | --- |
| メディア鍵 | 各メンバーが、暗号化メディア用の別の鍵のハッシュを登録する |
| 料金 | ホストが 1 分あたりの価格を 1 つ設定する。価格は変更できない |
| 入金 | メンバーが前払いする。これがメンバーの失う可能性のある最大額になる |
| バウチャー | 提供を受けたサービスの時間（ミリ秒）にメンバーが署名する |
| 請求 | 確認済みの時間について、通話に参加していた時間を上限として、ホストに支払われる |
| 返金 | 入金の残額がメンバーに戻る |
| 削除 | 閉じられた通話は 7 日間読み取ることができ、その後は誰でも削除できる |

メンバーは、Torii が報告する料金とインスタンスをそのまま使って入金を開始し、その入金に対するバウチャーに署名します：

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

入金を送信する前に、料金を利用者に表示してください。ホストが価格を設定するまで、`call.tariff` は存在しません。`cumulativeMs` は入金以降のサービス時間の合計なので、新しいバウチャーは前のバウチャーを置き換えます。バウチャーはホストに送信してください。ホストは `buildClaimKaigiUsageInstruction` を使って提出します。

## 音声と映像を伝送する {#carry-audio-and-video}

音声と映像のコーデックは、アプリケーション側で用意します。暗号化されたメディア接続への対応は、SDK によって異なります：

- Rust SDK は対応しています。`iroha::kaigi::live::KaigiLive` は、型付き通話のメンバーを追跡し、鍵の作成と交換を行い、各フレームを暗号化します。`kaigi-soranet` フィーチャーを有効にすると、メディアは SoraNet リレーを経由して、`iroha_kaigi_route` クレートのハブに届きます。ハブがメディア鍵を保持することはありません。
- その他の SDK は対応していません。台帳の命令と証明を作成するだけで、メディア接続とシグナリング接続はアプリケーション側で用意します。

鍵交換には X25519 を使用します。これは将来の量子コンピューターに対する保護にはなりません。

リレーレジストリ（`RegisterKaigiRelay`、`SetKaigiRelayManifest`、`ReportKaigiRelayHealth`）は、リレーの運用者と、3 個から 8 個のリレーで構成される経路を記録します。SDK がこのような経路でメディアを送信することはありません。

## 制限とデプロイの認定 {#limits-and-deployment-qualification}

型付き通話の追加機能がないネットワークでは、通話に次の制限があります：

| リソース | 最大値 |
| --- | --- |
| 同時参加者 | `4096` |
| 保持される非公開の対象者 | `4096` |
| 操作のヌリファイア | `8194` |
| 利用時間のコミットメント | `4096` |
| エンコード済みレコード | `1 MiB` |
| 存続時間 | 24 時間 |

エンコードされた記録は、設定されたメタデータの上限にも収まる必要があります。参加を受け入れる際には、参加中の全メンバーの退出とホストによる終了に備えて、容量とヌリファイアが確保されます。保持されている履歴を削除して、さらに操作を受け入れることはありません。このような通話の名前は、二度と使用できません。

型付き通話でも、同時に参加できるメンバーは 4,096 人まで、継続時間は最長 24 時間です。ヌリファイアの一覧は保持せず、最大 65,536 件のメンバーシップ記録を保持します。

各回路の公開入力の列は、必ず 1 つだけです：

| 回路 | スキーマ | 定義域のサイズ | 行 |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

ノードは、公開されるすべての行を信頼できるコンテキストと比較し、ガバナンス管理下の検証器ポリシーを適用します。

プライベートな Kaigi 通話は、本番環境での使用が認定されていません。証明については独立した暗号監査がまだ必要であり、ライフサイクル全体については、4 つのバリデーターによるデプロイ環境での実行がまだ必要です。
