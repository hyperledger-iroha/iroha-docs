---
translation_locale: az
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+claude-opus-5-5
---

# Taira-ya qoşulma {#connect-to-taira}

## Nəticə {#outcome}

Taira-nın əlçatan olduğunu yoxlayın, lokal müştəri konfiqurasiyasından kanonik I105 hesab ID-sini törədin, imzalayan hesabı test XOR-u ilə maliyyələşdirin və komissiyası təxmin edilmiş bir test tranzaksiyası göndərin. Bu nümunə heç vaxt Minamoto-ya yazma əməliyyatı göndərmir.

## İlkin şərtlər {#prerequisites}

- `curl`, `jq`, həmçinin [Iroha 3-ün quraşdırılması](/az/get-started/install-iroha.md) səhifəsindəki `iroha` və `kagami` icra faylları.
- Taira zənciri, şəbəkə ID-si, son nöqtəsi, hesab profili və test şəbəkəsi üçün ayrıca açarla yaradılmış `taira.client.toml`. [Taira müştəri konfiqurasiyasının yaradılması](/az/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) bölməsinə əməl edin, faylı və onun açarını versiya nəzarətindən kənarda saxlayın.

## Addımlar {#steps}

### 1. İşləkliyi hazırlıqdan ayırın {#_1-separate-liveness-from-readiness}

`/livez` və `/readyz` sadə mətn yoxlamalarıdır, `/status` isə JSON qaytarır. İşləyən qovşaq hələ konsensusda iştirak edə bilmədikdə `/readyz` üçün əsaslı olaraq `503` qaytara bilər.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez`-dən yalnız prosesin cavab verib-vermədiyini müəyyən etmək üçün istifadə edin. Trafikin qəbulu üçün `/readyz`-dən istifadə edin. Onun `503` cavabı bloklayıcı təfərrüatları olmayan `service_unavailable` xəta zərfidir, buna görə onu nasazlıq hesab etməzdən əvvəl aşağıdakı diaqnostikanı işə salın.

### 2. Açıq diaqnostikanı işə salın {#_2-run-the-public-diagnostics}

Bu yoxlama yalnız oxuyur və imzalayanın konfiqurasiyasını yükləmir:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Diaqnostika əmri ciddi DNS, TLS, zəncir və ya son nöqtə nasazlığı bildirirsə, yazma əməliyyatına keçməyin. İctimai növbənin dolması müvəqqətidir; gözləyin və məhdud təkrar cəhd siyasəti ilə yenidən cəhd edin.

### 3. Taira hesab ID-sini gizli məlumatı çap etmədən törədin {#_3-derive-the-taira-account-id-without-printing-a-secret}

Konfiqurasiyadan yalnız açıq açarı oxuyun, sonra onu Taira I105 profili ilə kodlaşdırın. Hesab ID-sində domen olmur.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

Çıxış domensiz kanonik I105 ünvanıdır. `wallet@payments.universal` kimi adlar ləqəbdir və ciddi hesab sahələrində istifadə edilməzdən əvvəl hesab ID-sinə çevrilməlidir.

### 4. Test XOR-u üçün müraciət edin {#_4-claim-testnet-xor}

Taira komissiyaları XOR (`xor#universal`) ilə tutur. Faucet siyasətini oxuyun, imzalı müraciət hazırlayın və göndərin. Hesabınız mövcud deyilsə, faucet xidməti onu yaradır və müraciətin komissiyalarını ödəyir.

Testnet maliyyələşdirmə xidmətinin siyasəti cari ödəniş aktivi tərifini göstərir. Başqa şəbəkədən və ya köhnə icradan ID kopyalamaq əvəzinə onun Base58 ID-sini saxlayın. Siyasət imzasız aşkarlama məlumatıdır, buna görə avtomatlaşdırma hər cavaba etibar etmək əvəzinə gözlədiyi emitenti, aktiv tərifini və məbləği sabitləməlidir.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` faucet xidmətinin iş sübutu tapşırığını həll edir və imzalı müraciəti yeni qovluqda saxlayır. `submit` onu göndərir və nəticəni gözləyir. Sonra balansı oxuyun:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create`, ardınca isə `musubi wallet fund` eyni işi Musubi-nin idarə etdiyi açarla iki əmrdə görür.

## Yoxlama {#verify}

Loq təlimatı göndərin, JSON qəbzini saxlayın və Applied yekunluğunu gözləyin. Açıq şəkildə göstərilən `--fee-payer authority` seçimi imzaladığınız məlumatın bir hissəsidir və CLI imzalamazdan əvvəl dəqiq komissiya təxmini alır. `--no-wait` yazılmadıqda göndərmə təsdiqi gözləyir; statusun ayrıca oxunması konveyerin yekun vəziyyətini sübut edir.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

Sonuncu əmr yalnız tranzaksiya `Applied` yekun vəziyyətinə çatdıqdan sonra uğurla bitir. Heşi test dəlilləri ilə birlikdə saxlayın; şəxsi açarı və ya tam müştəri konfiqurasiyasını heç vaxt onunla birlikdə saxlamayın.

## Problemlərin həlli {#troubleshooting}

- `/livez`, `/health` və `/readyz` yalnız JSON istənildikdə `406` qaytarır, çünki onlar `text/plain` ilə cavab verir. Yuxarıda göstərilən `Accept` başlıqlarını göndərin.
- `/livez` və `/status` işlədiyi halda `/readyz` yoxlaması `503` qaytara bilər. Qovşağı gözləyin; açarları yenidən yaratmaq onun hazırlığını dəyişmir.
- `submit` zamanı testnet maliyyələşdirmə xidmətinin `502` cavabı və ya vaxtın bitməsi iddianın nəticəsini naməlum qoyur: yeni iddia hazırlamaq əvəzinə eyni konfiqurasiya və jurnal ilə `taira account faucet resume` işə salın. Köhnəlmiş iş sübutu ankeri `prepare` mərhələsini uğursuz edir; yeni jurnal qovluğunda yenidən hazırlayın.
- Şəbəkə ID-si xətası Taira-nın sıfırlandığını və ya konfiqurasiyanın başqa şəbəkəyə aid olduğunu bildirir. `network_id` dəyərini operatorun dərc etdiyi dəyərlə müqayisə edin.
- I105 prefiksi xətası açıq açarın yanlış profillə kodlaşdırıldığını bildirir. `iroha tools address convert --profile taira` əmrini yenidən icra edin.
- Ödəniş qiyməti təxmininin rəddi adətən səlahiyyətli hesabın maliyyələşdirilmədiyini və ya konfiqurasiyadakı `network_id` dəyərinin Taira-ya aid olmadığını bildirir. Çatışmayan `--fee-payer` və ya `--metadata` içində `gas_asset_id` kimi ödəniş açarı təxmindən əvvəl lokal xəta verir.
- Bu test uğurla keçdikdən sonra da qeydiyyat, emissiya və ya ad məkanının idarə edilməsi rədd edilə bilər. Həmin əməliyyatlar ayrıca icra mühiti icazələri tələb edir; Taira-da giriş verilməyibsə, onları yaradılmış lokal şəbəkədə məşq edin.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- Sabitlənmiş reviziyada [Taira CLI diaqnostikası və canary mənbə kodu](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) və [maliyyələşdirmə xidməti əmrləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs)
- [Bərkidilmiş kommitdə komissiyanın açıq seçilməsi və CLI ilə göndərmənin mənbə kodu](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Taira hesabı və faucet bələdçisi](/az/get-started/sora-nexus-dataspaces.md)
- [Müştəri konfiqurasiyası](/az/guide/configure/client-configuration.md)
- [Tranzaksiyalar](/az/blockchain/transactions.md)
