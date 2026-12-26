---
translation_locale: az
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Taira-ya qoşulma {#connect-to-taira}

## Nəticə {#outcome}

Taira-nın əlçatan olduğunu yoxlayın, lokal müştəri konfiqurasiyasından kanonik I105 hesab ID-sini törədin, imzalayan hesabı test XOR-u ilə maliyyələşdirin və komissiyası təxmin edilmiş bir test tranzaksiyası göndərin. Bu nümunə heç vaxt Minamoto-ya yazma əməliyyatı göndərmir.

## İlkin şərtlər {#prerequisites}

- `curl`, `jq`, Python 3.11 və ya daha yeni versiya, həmçinin [Iroha 3-ün quraşdırılması](/az/get-started/install-iroha.md) səhifəsindəki `iroha` və `kagami` icra faylları.
- Taira zənciri, şəbəkə ID-si, son nöqtəsi, hesab profili və test şəbəkəsi üçün ayrıca açarla yaradılmış `taira.client.toml`. [Taira müştəri konfiqurasiyasının yaradılması](/az/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) bölməsinə əməl edin, faylı və onun açarını versiya nəzarətindən kənarda saxlayın.

## Addımlar {#steps}

### 1. İşləkliyi hazırlıqdan ayırın {#_1-separate-liveness-from-readiness}

`/livez` və `/readyz` sadə mətn yoxlamalarıdır, `/status` isə JSON qaytarır. İşləyən qovşaq hələ konsensusda iştirak edə bilmədikdə `/readyz` üçün əsaslı olaraq `503` qaytara bilər.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez` yoxlamasından yalnız prosesin cavab verib-vermədiyini müəyyən etmək üçün istifadə edin. Trafikin qəbulu üçün `/readyz` yoxlamasından istifadə edin. O, `Ready` və ya səbəbi göstərən bir cümlə ilə `503` cavabını verir.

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

- `/livez` və `/status` işlədiyi halda `/readyz` yoxlaması `503` qaytara bilər. Qovşağı gözləyin; açarları yenidən yaratmaq onun hazırlığını dəyişmir.
- Faucet xidmətinin `404` cavabı bu yerləşdirmədə faucet xidmətinin olmadığını bildirir. `502` və ya vaxt aşımı ictimai xidmətin nasazlığıdır; daha sonra yenidən cəhd edin. `submit` yarımçıq qalıbsa, başqa müraciət hazırlamazdan əvvəl `taira account faucet resume --journal ./taira-faucet-journal` əmrini icra edin.
- Şəbəkə ID-si xətası Taira-nın sıfırlandığını və ya konfiqurasiyanın başqa şəbəkəyə aid olduğunu bildirir. `network_id` dəyərini operatorun dərc etdiyi dəyərlə müqayisə edin.
- I105 prefiksi xətası açıq açarın yanlış profillə kodlaşdırıldığını bildirir. `iroha tools address convert --profile taira` əmrini yenidən icra edin.
- Komissiya təxmininin rədd edilməsi adətən səlahiyyətli hesabda XOR olmadığını və ya komissiyanı ödəyənin açıq şəkildə seçilmədiyini bildirir.
- Bu test uğurla keçdikdən sonra da qeydiyyat, emissiya və ya ad məkanının idarə edilməsi rədd edilə bilər. Həmin əməliyyatlar ayrıca icra mühiti icazələri tələb edir; Taira-da giriş verilməyibsə, onları yaradılmış lokal şəbəkədə məşq edin.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə Taira CLI diaqnostikasının və faucet xidmətinin mənbə kodu](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [Bərkidilmiş kommitdə komissiyanın açıq seçilməsi və CLI ilə göndərmənin mənbə kodu](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Taira hesabı və faucet bələdçisi](/az/get-started/sora-nexus-dataspaces.md)
- [Müştəri konfiqurasiyası](/az/guide/configure/client-configuration.md)
- [Tranzaksiyalar](/az/blockchain/transactions.md)
