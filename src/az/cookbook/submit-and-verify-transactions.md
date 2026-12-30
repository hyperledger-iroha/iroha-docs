---
translation_locale: az
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Tranzaksiyaların göndərilməsi və yoxlanması {#submit-and-verify-transactions}

## Nəticə {#outcome}

Taira tranzaksiyasını əvvəlcədən yoxlayın, dəqiq komissiya təxminini qəbul edin, onu imzalayıb göndərin, Applied yekunluğunu gözləyin və təsdiqlənmiş tranzaksiyanı heşinə görə yoxlayın.

<FlowScene name="feeQuote">

1. Müştəri imzalanmamış tranzaksiyanı Torii-yə göndərir və komissiya təxmini istəyir.
2. Torii dəqiq komissiyanı qaytarır.
3. Müştəri təxmini tranzaksiyaya əlavə edir və onu imzalayır.
4. Müştəri imzalanmış tranzaksiyanı bir dəfə göndərir.
5. Validatorlar onu blokda təsdiqləyir.
6. Müştəri `Applied` oxuyana qədər statusu soruşur.

</FlowScene>

## İlkin şərtlər {#prerequisites}

- [Taira-ya qoşulma](./connect-to-taira.md) nümunəsində yaradılan, vəsaiti olan `taira.client.toml` və `TAIRA_ACCOUNT_ID`.
- Cari `iroha` CLI və `jq`.
- Birdəfəlik Taira imzalayanı. Onun açarından və ya bu yazma əmrlərindən Minamoto-da təkrar istifadə etməyin.

## Addımlar {#steps}

### 1. Son nöqtəni, səlahiyyətli hesabı və komissiya balansını əvvəlcədən yoxlayın {#_1-preflight-the-endpoint-authority-and-fee-balance}

Əvvəlcə növbənin anlıq görüntüsünü oxuyun, sonra səlahiyyətli hesabın komissiya balansının göründüyünü sübut edin.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

Hesab və ya komissiya balansı yoxdursa, dayanın. Səlahiyyətli hesab ödəyə bilmədikdə düzgün təlimat belə komissiya üzrə qəbul mərhələsindən keçə bilməz.

### 2. Komissiyanı təxmin edin, imzalayın və bir dəfə göndərin {#_2-quote-sign-and-submit-once}

CLI komissiya təxmini üçün dəqiq imzalanmamış məzmunu göndərir, qəbul edilmiş ödəniş niyyətini tranzaksiyaya bağlayır, onu imzalayır və göndərir. JSON rejimi tranzaksiya heşini, imzalanmış tranzaksiyanı və qəbul edilmiş komissiya təxminini birlikdə qaytarır.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

Bu nümunədə `--no-wait` istifadə etməyin. Əmr uğurlu qəbzi yazmazdan əvvəl təsdiqi gözləyir.

### 3. Konveyerin son vəziyyətini gözləyin {#_3-wait-for-terminal-pipeline-state}

HTTP qəbulundan və ya növbəyə qəbuldan uğur nəticəsi çıxarmaq əvəzinə tipləşdirilmiş status köməkçisindən istifadə edin. `--wait` ilə əmr bütün şəbəkədən soruşur və yalnız tranzaksiya Applied olduqda uğurla bitir.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` və `Expired` təkrar cəhd edilə bilən uğurlu vəziyyətlər deyil, son uğursuzluqlardır. Tranzaksiyanı dəyişməzdən və ya yenidən qurmazdan əvvəl onların səbəbini qeyd edin.

### 4. Saxlanılan tranzaksiyanı oxuyun {#_4-read-the-stored-transaction}

Konveyer statusu emalın bitib-bitmədiyini bildirir. Tranzaksiya sorğusu isə qəbul edilmiş tranzaksiyanın eyni heş altında saxlanıldığını yoxlayır.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

Eksplorer eyni tranzaksiyanın yalnız oxunan ikinci görünüşüdür. O, heşi böyük hərflərlə və yoxlama cəmi ilə `hash:<HEX>#<CHECKSUM>` şəklində yazır.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Öz təlimatlarınızı göndərmək üçün onların JSON massivini `tx stdin` əmrinə ötürün. `--emit-instructions` əlavə etdikdə CLI-nin istənilən yazma əmri təlimatlarını göndərmək əvəzinə ekrana çıxarır, `--stdin-instructions` isə ötürülən təlimatları əmrin öz təlimatlarından əvvələ qoyur. Bu nümunə bir atomik tranzaksiyada iki təlimat göndərir:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

Vəziyyəti dəyişən təlimatda sonda dəyişdirilmiş obyekti sorğulayın. [Metaməlumat](./metadata.md), [Əvəzolunan aktivlər](./fungible-assets.md) və [NFT](./nfts.md) nümunələrində son vəziyyətin belə oxunuşları var.

## Yoxlama {#verify}

Hər üç qeydin eyni heş üzərində razılaşdığını və blok brauzerinin `Rejected` deyil, `Committed` göstərdiyini yoxlayın:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

Göndərmə qəbzini və yekun statusu test dəlili kimi saxlayın. Onlarda imzalama açarı deyil, açıq tranzaksiya materialı var.

## Problemlərin həlli {#troubleshooting}

- HTTP `202` və ya növbədə olma statusu yalnız qəbulu sübut edir. Tipləşdirilmiş statusu Applied, Rejected, Expired və ya məhdud vaxt aşımına qədər soruşmağa davam edin.
- Heş qaytarıldıqdan sonra göndərmənin vaxtı aşılarsa, başqa tranzaksiya qurmazdan əvvəl həmin heşi sorğulayın. Yoxlamadan yenidən göndərmə komissiyası təxmin edilmiş və imzalanmış yeni məzmun yaradır.
- İki dəfə göndərilməməli olan ödənişi `tx prepare --journal <DIR> < instructions.json` ilə imzalayın, sonra `tx submit --journal <DIR>` ilə göndərin. Kəsilmədən sonra `tx resume` eyni imzalanmış tranzaksiyanı izləyir və heç vaxt yenisini göndərmir.
- Komissiya təxmini imzalamadan əvvəl rədd edilə bilər. `--fee-payer authority` seçimini, səlahiyyətli hesabın XOR balansını və şəbəkə ID-sini yoxlayın.
- `Rejected` adətən təlimatın yoxlanması, icazələr, komissiyalar və ya köhnəlmiş vəziyyətlə bağlı problemi göstərir. O, uğursuz icranın təsdiqlənmiş dəlilidir və nəqliyyat səviyyəsində təkrar cəhd kimi yenidən təsnif edilməməlidir.
- Applied statusundan dərhal sonra eksplorerin `404` cavabı müraciət etdiyiniz qovşağın bir blok geridə olduğunu bildirə bilər. Oxunuşu təkrarlayın; tranzaksiyanı yenidən göndərməyin.
- İmtiyazlı təlimat yaradılmış lokal şəbəkədə işləyir, lakin Taira onu rədd edirsə, dəqiq Taira icazəsini və ya idarəetmə ilə təsdiqlənən ad məkanı təyinatını alın. Lokal nəticə ictimai şəbəkədə səlahiyyət vermir.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə tranzaksiyanın göndərilməsi və komissiya təxmininin reallaşdırması](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Bərkidilmiş kommitdə tranzaksiya təsdiqinin reallaşdırması və testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [Tranzaksiyalar](/az/blockchain/transactions.md)
- [CLI bələdçisi](/az/get-started/operate-iroha-via-cli.md)
- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
