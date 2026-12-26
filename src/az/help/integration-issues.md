---
translation_locale: az
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# İnteqrasiya problemlərinin həlli {#troubleshooting-integration-issues}

Bu bölmə Iroha 3 inteqrasiyasındakı problemlərin həlli üzrə məsləhətlər verir. Qarşılaşdığınız problem burada təsvir edilməyibsə, bizimlə [Telegram](https://t.me/hyperledgeriroha) vasitəsilə əlaqə saxlayın.

## Müştəri qoşula bilmir {#client-cannot-connect}

Müştəri konfiqurasiyasının qovşağın Torii ünvanını göstərdiyini yoxlayın:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI yoxlamaları üçün eyni faylı açıq şəkildə ötürün:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

Qovşaq Docker və ya Kubernetes-də işləyirsə, müştəri prosesindən əlçatan olan server və ya xidmət ünvanından istifadə edin. Konteynerin daxilindəki `127.0.0.1` konteyneri işlədən kompüter deyil.

Açıq Taira sınaqları üçün imzasız son nöqtə yoxlamasından başlayın:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Bu əmrlər `502`, TLS, DNS və ya vaxt aşımı xətaları ilə uğursuz olursa, hesab açarlarını və ya tranzaksiya məzmunlarını sazlamazdan əvvəl şəbəkə bağlantısını düzəldin və ya hamıya açıq test şəbəkəsinin son nöqtəsini gözləyin.

## Tranzaksiyalar rədd edilir {#transactions-are-rejected}

Tranzaksiya xətalarının çoxuna kimlik və ya avtorizasiya uyğunsuzluğu səbəb olur:

- müştəri başqa şəbəkənin `chain` və ya `network_id` dəyərindən istifadə edir, məsələn, siz yeni lokal şəbəkə yaratdıqdan sonra
- hesab genezisdə və ya əvvəlki tranzaksiya ilə qeydiyyatdan keçməyib
- hesabda icraçının tələb etdiyi icazə tokeni və ya rol yoxdur
- hesab tranzaksiya komissiyasını ödəyə bilmir
- domen ID-sində `domain.dataspace` formasındakı məlumat məkanı hissəsi yoxdur

Sınaq tranzaksiyası göndərin. Tranzaksiya göndərən hər CLI əmrinə `--fee-payer` lazımdır. Xətaların daha asan oxunması üçün sazlama zamanı `--output-format text` istifadə edin:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## Sorğular boş nəticə qaytarır {#queries-return-empty-results}

Boş sorğu nəticələri həmişə sorğunun uğursuz olduğunu bildirmir. Yoxlayın:

- obyekti yaratmalı olan tranzaksiya təsdiqlənib
- sorğulanan domen, aktiv tərifi və ya hesab ID-si kanonikdir
- səhifələmə və ya filtrlər gözlənilən sətri kənarda qoymur
- müştəri başqa lokal şəbəkəyə deyil, nəzərdə tutulan şəbəkəyə qoşulub

Domen yoxlamalarını ən geniş sorğudan başlayın:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## Hadisə və ya blok axınları vaxtından əvvəl dayanır {#event-or-block-streams-stop-early}

Blok və hadisə axını nümunələri Torii-nin axın son nöqtələrindən asılıdır. Qovşağın hələ də işlədiyini yoxlayın, sonra vaxt limiti ilə sınaqdan keçirin:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` hadisələr hələ gəlsə belə, həmin müddətdən sonra bütün abunəni bitirir. `ledger blocks` üçün `CanReadAllLedgerData` icazəsi olan hesab lazımdır. Yaradılmış lokal şəbəkə müştərisində bu icazə var.

HTTP inteqrasiyaları üçün son nöqtə yollarınızı cari [Torii son nöqtələri üzrə istinad](/az/reference/torii-endpoints.md) səhifəsi ilə müqayisə edin.
