---
translation_locale: az
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Problemlərin həlli {#troubleshooting}

Eyni şəbəkənin URL ünvanını və müştəri konfiqurasiyasını istifadə edin. `<…>` arasındakı dəyərləri dəyişin.

[Ödənişim gəldi?](/az/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3-ün işə salınması](/az/get-started/launch-iroha.md) · [İstismar reqlamentləri](/az/guide/best-practices/operations.md#runbooks) · [Dəstək alınması](./index.md#community)

<DiagnosticGuide />

## Tranzaksiyam ilişib qalıb {#transaction-stuck}

Heş qaytarıldıqdan sonra göndərmənin vaxtı aşılarsa, başqa tranzaksiya qurmazdan əvvəl həmin heşi sorğulayın. Yoxlamadan yenidən göndərmə komissiyası təxmin edilmiş və imzalanmış yeni məzmun yaradır.

::: details Sürətli yoxlamalar · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

Sonuncu əmr yalnız tranzaksiya `Applied` yekun vəziyyətinə çatdıqdan sonra uğurla bitir. Heşi test dəlilləri ilə birlikdə saxlayın; şəxsi açarı və ya tam müştəri konfiqurasiyasını heç vaxt onunla birlikdə saxlamayın.

:::

HTTP `202` və ya növbədə olma statusu yalnız qəbulu sübut edir. Tipləşdirilmiş statusu Applied, Rejected, Expired və ya məhdud vaxt aşımına qədər soruşmağa davam edin.

[Tranzaksiyaların göndərilməsi və yoxlanması](/az/cookbook/submit-and-verify-transactions.md#verify)

## Tranzaksiyalar rədd edilir {#transaction-rejected}

`Rejected` icranın uğursuz olduğunu bildirir. Təlimatı, icazələri, komissiyanın ödəniş üsulunu və ya təlimatın asılı olduğu vəziyyəti dəyişməzdən əvvəl rədd səbəbini oxuyun.

::: details Sürətli yoxlamalar · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Komissiya təxmini imzalamadan əvvəl rədd edilə bilər. `--fee-payer authority` seçimini, səlahiyyətli hesabın XOR balansını və şəbəkə ID-sini yoxlayın.

:::

**Yoxlama**

Göstərilən səbəbi aradan qaldırın. Yeni cəhdə icazə verilərsə, yeni heşlə `Applied` statusunu yoxlayın.

[Tranzaksiyalar rədd edilir](./integration-issues.md#transactions-are-rejected)

## Balansım dəyişməyib {#balance-unchanged}

Şəbəkəni, alıcını və aktivi yoxlayın. `Applied` statusundan sonra balansı gözlənilən məbləğlə müqayisə edin. Bu nümunə XOR balansını oxuyur.

::: details Sürətli yoxlamalar · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Applied statusundan dərhal sonra eksplorerin `404` cavabı müraciət etdiyiniz qovşağın bir blok geridə olduğunu bildirə bilər. Oxunuşu təkrarlayın; tranzaksiyanı yenidən göndərməyin.

[Sorğular boş nəticə qaytarır](./integration-issues.md#queries-return-empty-results)

## SDK qoşula bilmir {#sdk-connection}

Yoxlamaları tətbiqin işlədiyi hostda aparın. URL ünvanını düzəldin, `Ready` cavabını gözləyin və SDK ilə yenidən oxuyun.

::: details Sürətli yoxlamalar · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` yoxlamasından yalnız prosesin cavab verib-vermədiyini müəyyən etmək üçün istifadə edin. Trafikin qəbulu üçün `/readyz` yoxlamasından istifadə edin. O, `Ready` və ya səbəbi göstərməyən `service_unavailable` xətası ilə `503` cavabını verir. `503` alsanız, `/status` cavabını və qovşağın loqunu oxuyun.

:::

Qovşaq Docker və ya Kubernetes-də işləyirsə, müştəri prosesindən əlçatan olan server və ya xidmət ünvanından istifadə edin. Konteynerin daxilindəki `127.0.0.1` konteyneri işlədən kompüter deyil.

[Müştəri qoşula bilmir](./integration-issues.md#client-cannot-connect)

## Taira faucet xidmətindən vəsait almaq mümkün olmadı {#faucet-failed}

Faucet xidmətinin `account_faucet_disabled` kodlu `503` cavabı bu yerləşdirmədə faucet xidmətinin olmadığını bildirir. `502` və ya vaxt aşımı olduqda xidmətin bərpasını gözləyin. `submit` yarımçıq qalıbsa, başqa müraciət hazırlamazdan əvvəl mövcud müraciəti `taira account faucet resume --journal ./taira-faucet-journal` əmri ilə davam etdirin.

::: details Sürətli yoxlamalar · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

Qaydalarda emitent, aktiv və məbləğ göstərilir. `prepare` və `submit` əmrlərini icra etdikdən sonra tələb etdiyiniz məbləğin balansda əks olunduğunu yoxlayın.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Test XOR-u üçün müraciət edin](/az/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Hadisə və ya blok axınları vaxtından əvvəl dayanır {#event-stream}

`stream_error` hadisəsi serverin gecikmə və ya axını bitirən başqa vəziyyət aşkar etdiyini göstərir. Torii həmin hadisəni bir dəfə göndərir və axını bağlayır.

::: details Sürətli yoxlamalar · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Hadisə axını istəyin, xəta cavabları üçün isə ehtiyat variant kimi JSON göstərin. curl buferləməsini söndürün. Əmr 15 saniyədən sonra bitir; sakit dövrdə yalnız bağlantını saxlayan şərh sətirlərinin gəlməsi normaldır.

:::

`Last-Event-ID` göndərməyin. Torii-nin SSE son nöqtəsi təkrar oxunan jurnal deyil, bütün abunəçilərə yayılan canlı axındır və keçmiş hadisələri istəyən sorğuları rədd edir.

Yeni axın açın və boşluğu doldurmaq üçün reyestrin cari vəziyyətini sorğulayın. Növbəti hadisəni həmin obyektin birbaşa oxunuşunun nəticəsi ilə müqayisə edin.

[Hadisələrin axınla oxunması](/az/cookbook/stream-events.md#verify)

## Qovşağım blok yaratmır {#no-blocks}

`blocks` reyestrin hündürlüyüdür, `peers` qoşulmuş qovşaqların, `queue_size` isə gözləyən tranzaksiyaların sayını göstərir. Validatorlar boş blok yaratmır, ona görə də boş dayanan şəbəkədə hündürlüyün dəyişməməsi normaldır.

::: details Sürətli yoxlamalar · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Növbədə iş varsa və hündürlük hər yerdə dayanıbsa, kvorumu yoxlayın və əlaqəni bərpa edin. Blokların təsdiqi bərpa olunmazsa, növbətçi komandaya xəbər verin.

[Dayanmış konsensus](/az/guide/best-practices/operations.md#stalled-consensus) · [Növbənin dolması](/az/guide/best-practices/operations.md#queue-saturation) · [Yeni şəbəkə blok yaratmır](./deployment-issues.md#new-network-creates-no-blocks)

## Açarları yoxlayın {#check-the-keys}

`iroha3d --config <file> --check-config` əmri `public_key` dəyərinə uyğun gəlməyən şəxsi açarı bildirir.

::: details Sürətli yoxlamalar · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Yekun konfiqurasiyanı və mövcud genezis materialını yoxlayır, sonra şəbəkə soketlərinə bağlanmadan işini bitirir. Konfiqurasiya və genezis etibarlı olduqda qovşaq proqramı `Ready`, konfiqurasiya etibarlı olduqda, lakin genezis bloku lokal olaraq mövcud olmadıqda isə `Pending` yazır. Həqiqi işəsalmada olduğu kimi, çatışmayan SoraNet nəqliyyat və ya axın yayımı kimliyi əvvəlcə yaradılır.

:::

- [`public_key`](/az/reference/peer-config/params.md#param-public-key) və qovşağın `secrets/validator.key` faylındakı açar
- [`trusted_peers`](/az/reference/peer-config/params.md#param-trusted-peers)
- validatorların hər biri üçün sahiblik sübutu ehtiva etməli olan [`trusted_peers_pop`](/az/reference/peer-config/params.md#param-trusted-peers-pop)

[Konfiqurasiya problemlərinin həlli](./configuration-issues.md)
