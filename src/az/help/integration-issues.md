---
translation_locale: az
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# İnteqrasiya problemlərinin həlli {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

[Tranzaksiyam ilişib qalıb](./overview.md#transaction-stuck) · [Balansım dəyişməyib](./overview.md#balance-unchanged) · [Taira faucet xidmətindən vəsait almaq mümkün olmadı](./overview.md#faucet-failed)

## Müştəri qoşula bilmir {#client-cannot-connect}

Müştəri konfiqurasiyasının qovşağın Torii ünvanını göstərdiyini yoxlayın:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI yoxlamaları üçün eyni faylı açıq şəkildə ötürün:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Qovşaq Docker və ya Kubernetes-də işləyirsə, müştəri prosesindən əlçatan olan server və ya xidmət ünvanından istifadə edin. Konteynerin daxilindəki `127.0.0.1` konteyneri işlədən kompüter deyil.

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

Açıq Taira sınaqları üçün imzasız son nöqtə yoxlamasından başlayın:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Bu əmrlər `502`, TLS, DNS və ya vaxt aşımı xətaları ilə uğursuz olursa, hesab açarlarını və ya tranzaksiya məzmunlarını sazlamazdan əvvəl şəbəkə bağlantısını düzəldin və ya hamıya açıq test şəbəkəsinin son nöqtəsini gözləyin.

**Yoxlama**

Yoxlamaları tətbiqin işlədiyi hostda aparın. URL ünvanını düzəldin, `Ready` cavabını gözləyin və SDK ilə yenidən oxuyun.

## Tranzaksiyalar rədd edilir {#transactions-are-rejected}

Tranzaksiya xətalarının çoxuna kimlik və ya avtorizasiya uyğunsuzluğu səbəb olur:

- müştəri başqa şəbəkənin `chain` və ya `network_id` dəyərindən istifadə edir, məsələn, siz yeni lokal şəbəkə yaratdıqdan sonra
- hesab genezisdə və ya əvvəlki tranzaksiya ilə qeydiyyatdan keçməyib
- hesabda icraçının tələb etdiyi icazə tokeni və ya rol yoxdur
- hesab tranzaksiya komissiyasını ödəyə bilmir
- domen ID-sində `domain.dataspace` kimi məlumat məkanı ilə tam müəyyənləşdirmə çatışmır

[Tranzaksiyalar rədd edilir](./overview.md#transaction-rejected)

## Sorğular boş nəticə qaytarır {#queries-return-empty-results}

Boş sorğu nəticələri həmişə sorğunun uğursuz olduğunu bildirmir. Yoxlayın:

- obyekti yaratmalı olan tranzaksiya təsdiqlənib
- sorğulanan domen, aktiv tərifi və ya hesab ID-si kanonikdir
- səhifələmə və ya filtrlər gözlənilən sətri kənarda qoymur
- müştəri başqa lokal şəbəkəyə deyil, nəzərdə tutulan şəbəkəyə qoşulub

Domen yoxlamalarını ən geniş sorğudan başlayın:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[Balansım dəyişməyib](./overview.md#balance-unchanged)

## Hadisə və ya blok axınları vaxtından əvvəl dayanır {#event-or-block-streams-stop-early}

Blok və hadisə axını nümunələri Torii-nin axın son nöqtələrindən asılıdır. Qovşağın hələ də işlədiyini yoxlayın, sonra vaxt limiti ilə sınaqdan keçirin:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` hadisələr hələ gəlsə belə, həmin müddətdən sonra bütün abunəni bitirir. `ledger blocks` üçün `CanReadAllLedgerData` icazəsi olan hesab lazımdır. Yaradılmış lokal şəbəkə müştərisində bu icazə var.

[Hadisə və ya blok axınları vaxtından əvvəl dayanır](./overview.md#event-stream)

HTTP inteqrasiyaları üçün son nöqtə yollarınızı cari [Torii son nöqtələri üzrə istinad](/az/reference/torii-endpoints.md) səhifəsi ilə müqayisə edin.
