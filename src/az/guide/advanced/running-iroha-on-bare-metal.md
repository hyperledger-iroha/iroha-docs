---
translation_locale: az
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha-nın birbaşa serverdə işə salınması {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Qovşaqları Docker Compose vasitəsilə deyil, birbaşa serverlərdə işlətmək istədikdə bu iş axınından istifadə edin. Kagami bir-birinə uyğun genezisi, qovşaq konfiqurasiyalarını, müştəri konfiqurasiyasını, işə salma və dayandırma skriptlərini yazır.

## 1. İcra fayllarının yığılması {#_1-build-the-binaries}

Iroha mənbə kodunun iş sahəsindən:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Nəticədə bunlar yaranır:

- `target/release/iroha3d`: qovşaq proqramı
- `target/release/iroha`: CLI
- açarların, genezisin, lokal şəbəkənin və şəbəkənin yaradılması üçün `target/release/kagami`

## 2. Lokal şəbəkənin yaradılması {#_2-generate-a-local-network}

Dörd qovşaqlı lokal Iroha 3 şəbəkəsi yaradın:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Çıxış qovluğu yeni və ya boş olmalıdır. Sonra orada yaradılmış `genesis.json` və `genesis.signed.nrt`, hər qovşaq üçün bir `peerN.toml` faylı, `client.toml`, köməkçi skriptlər və məhz həmin dəst üçün dəqiq əmrləri olan yaradılmış `README.md` yerləşir. Hər qovşağın açarları və vəziyyəti `nodes/peerN/` qovluğundadır.

`0` nömrəli qovşaq Torii üçün 8080, P2P üçün 1337 portundan istifadə edir. Hər növbəti qovşaq növbəti portu götürür. Onları dəyişmək üçün `--base-api-port` və `--base-p2p-port` seçimlərindən istifadə edin.

::: tip

`kagami localnet up` dörd validatorlu şəbəkə yaradır və işə salır, onu sizin üçün Kagami idarə edir. İşə salmalar arasında reyestr saxlanılır. Şəbəkəni idarə etmək üçün `kagami localnet status`, `logs` və `down`, onu istifadədən çıxarmaq üçün isə `kagami localnet reset <NAME>` əmrindən istifadə edin.

:::

## 3. Qovşaqların işə salınması {#_3-start-peers}

Yaradılmış birdəfəlik lokal şəbəkə üçün yaradılmış skriptdən istifadə edin:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

Skriptin işə saldığı `iroha3d` icra faylını seçmək üçün `IROHAD_BIN` dəyişənini təyin edin. Hər qovşaq loqunu `peerN.log` faylına yazır.

Hər qovşağı systemd kimi proses menecerinə bağlamaq lazımdırsa, onların hər birini `iroha3d --config <file>` ilə işə salın. Hər qovşağın konfiqurasiya faylını, şəxsi açarlarını, yaddaş qovluğunu və portlarını ayrı saxlayın.

## 4. Şəbəkənin istismarı {#_4-operate-the-network}

Yaradılmış müştəri konfiqurasiyasından istifadə edin:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

Yaradılmış lokal şəbəkəni bununla dayandırın:

```bash
bash ./localnet/stop.sh
```

## 5. Qovşaqların ayrı serverlərdə işə salınması {#_5-run-peers-on-separate-hosts}

Lokal şəbəkə bütün açarları bir maşında saxlayır, ona görə də ondan yalnız inkişaf üçün istifadə edin. Ayrı serverlər üçün hər birində `kagami node init`, bir dəfə isə `kagami network create` əmrini icra edin. Heç bir şəxsi açar öz serverini tərk etmir. [İlk validatorların yaradılması](/az/guide/configure/peer-management.md#create-the-first-validators) bölməsinə əməl edin.

Yeni şəbəkənin ilk işə salınması əlavə bir seçim tələb edir:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Bu seçimi systemd vahidinə yazmayın. Sonrakı hər işə salınmada yalnız bundan istifadə olunur:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. Real istismar üçün qeydlər {#_6-production-notes}

- Real istismar üçün yeni şəxsi açarlar yaradın və onları repozitoriyadan kənarda saxlayın.
- Qovşaqların validatorlar və onların sahiblik sübutları barədə eyni məlumata malik olması üçün hər qovşağa eyni `network.toml` faylını və imzalanmış genezis faylını verin.
- Fayl dəyişdikdə hər işə salmadan əvvəl `iroha3d --config <file> --check-config` əmrini icra edin.
- Konsensusun təhlükəsizlik qeydlərini (vəziyyət qovluğundakı `kura-sumeragi-records`) ehtiyat nüsxələrə daxil etməyin. Bərpa edilmiş köhnə qeyd validatorun iki dəfə səs verməsinə yol aça bilər.
- Dinləyici ünvanlarını yalnız qovşağa digər maşınlardan çıxış olmamalı olduqda serverin lokal interfeyslərinə bağlayın.
- Torii-nin kənara açılması, əsas autentifikasiya, TLS və sorğu tezliyinin məhdudlaşdırılması üçün əks proksidən və ya şəbəkə ekranından istifadə edin.
- Genezisi və ya validatorların siyahısını tək bir qovşaqda redaktə etməyin. Şəbəkə mövcud olduğu müddətdə onlar dəyişmir.

Konteynerdə lokal inkişaf üçün [Iroha 3-ün işə salınması](../../get-started/launch-iroha.md) səhifəsindəki Docker Compose iş axınından istifadə edin.
