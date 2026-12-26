---
translation_locale: az
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# Iroha 3-ün işə salınması {#launch-iroha-3}

Bu səhifə kompüterinizdə müvəqqəti, dörd validatorlu Iroha 3 şəbəkəsini işə salır. Sonda işlək reyestriniz, balansı doldurulmuş müştəri hesabınız və bu saytdakı bütün digər dərsliklərdə istifadə edilə bilən müştəri konfiqurasiyanız olacaq.

Sizə `PATH` dəyişənində [Iroha 3-ün quraşdırılması](/az/get-started/install-iroha.md) səhifəsindəki icra faylları lazımdır. Əmrləri Iroha işçi nüsxəsinin kök qovluğundan icra edin.

Şəbəkəni işə salmağın iki yolu var:

| Yol | Nə vaxt seçməli |
| --- | --- |
| [Yaradılmış dəst](#_1-generate-a-local-multi-peer-network) | sabit portlar, oxunaqlı konfiqurasiyalar və özünüzün idarə etdiyi skriptlər istəyirsiniz |
| [İdarə olunan şəbəkə](#managed-network) | şəbəkəni bir əmrlə qurmaq istəyirsiniz və fayllarının harada saxlandığı sizin üçün önəmli deyil |

Digər səhifələr yaradılmış dəstdən istifadə edir, çünki onun yolları və portları əvvəlcədən məlumdur.

## 1. Çoxqovşaqlı lokal şəbəkənin yaradılması {#_1-generate-a-local-multi-peer-network}

Dörd validatorun konfiqurasiyalarını və genezisi yaradın:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Qovşaqların sayı 4, 7, 10 və ya 31-ə qədər başqa bir `3f + 1` dəyəri olmalıdır. Çıxış qovluğu yeni və ya boş olmalıdır. Onun tərkibi belədir:

| Yol | Tərkibi |
| --- | --- |
| `client.toml` | balansı doldurulmuş müştəri hesabı; komissiyaları XOR (`xor#universal`) ilə ödəyir, hesabları qeydiyyatdan keçirə və müqavilələri yerləşdirə bilir |
| `peer0.toml` – `peer3.toml` | validatorların konfiqurasiyaları |
| `nodes/peerN/secrets/`, `nodes/peerN/state/` | validatorların hər birinin şəxsi açarları və saxlanılan reyestri |
| `genesis.json`, `genesis.signed.nrt` | genezis manifesti və imzalanmış genezis bloku |
| `genesis.expected_hash` | müştərilərdə və qovşaqlarda eyni olmalı olan şəbəkə ID-si |
| `runtime/operator-signer.key` | yalnız operatorlar üçün olan diaqnostikanın açarı |
| `start.sh`, `stop.sh` | validatorları işə salan və dayandıran skriptlər |

::: warning
Qovluqda şəxsi açarlar var. Onu versiya nəzarətinə əlavə etməyin və bu açarlardan başqa şəbəkədə istifadə etməyin.
:::

Konteynersiz lokal ilkin yoxlama üçün yaradılmış qovşaqları birbaşa işə salın:

```bash
bash ./localnet/start.sh
```

Skript Kagami ilə birlikdə yığılmış `iroha3d` faylından istifadə edir. Başqa icra faylından istifadə etmək üçün `IROHAD_BIN` dəyişənini təyin edin. Validatorların hər biri loqunu `./localnet/peerN.log` faylına yazır.

Standart yaradılmış dəst bunları təqdim edir:

- qovşaqların P2P portları: `1337`–`1340`
- Torii HTTP portları: `8080`–`8083`
- `./localnet/client.toml` yolunda hazır müştəri konfiqurasiyası

## 2. Şəbəkənin işlədiyinin yoxlanması {#_2-verify-that-the-network-is-up}

Birinci qovşağın status son nöqtəsini yoxlayın:

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` reyestrin hündürlüyüdür, `peers` qoşulmuş qovşaqların, `queue_size` isə gözləyən tranzaksiyaların sayını göstərir. Validatorlar boş blok yaratmır, ona görə də boş dayanan şəbəkədə hündürlüyün dəyişməməsi normaldır.

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Tranzaksiya göndərməzdən əvvəl `Ready` cavabını gözləyin. [Problemlərin həlli →](/az/help/overview.md)

Yalnız reyestrin hündürlüyünü oxumaq üçün bundan istifadə edin:

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

CLI-ni dərhal dəstdəki müştəri konfiqurasiyasına yönəldə bilərsiniz:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Yeni şəbəkədə artıq `universal.universal` domeni var. Validatorların yeni blok üzrə razılığa gəldiyini yoxlamaq üçün tranzaksiya göndərin:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Əmr tranzaksiya tətbiq edilənə qədər gözləyir, sonra onun qəbzini çap edir.

::: tip
CLI təlimatı boyunca şəbəkə işləsin. Bitirəndə onu dayandırın.

[Iroha 3-ün CLI ilə idarə edilməsi](/az/get-started/operate-iroha-via-cli.md)
:::

## Iroha-nı işə salmağın digər yolları {#other-options}

### İdarə olunan şəbəkə {#managed-network}

`kagami localnet up` açarları və genezisi yaradır, dörd validatorun hamısını işə salır və onların hər biri test tranzaksiyasını təsdiqlədikdən sonra başa çatır:

```bash
kagami localnet up
kagami localnet status
```

Çıxışda şəbəkənin `account` və `client config` dəyərləri var. Həmin yolu `iroha` müştərisinə ötürün:

```bash
iroha --config '<client config path>' ledger domain list
```

`kagami context show` eyni yolu sonradan yenidən çap edir. Fayllar layihənizdən kənarda, özəl qovluqda saxlanılır; hər Git repozitoriyası və ya Musubi iş sahəsi üçün bir ayrıca yaddaş var. `down` validatorları dayandırır və reyestri saxlayır, ona görə də növbəti `up` dayandığınız yerdən davam edir. `kagami localnet reset local` həmin reyestri istifadədən çıxarır, `kagami localnet logs --peer 0 --follow` isə bir validatorun loqunu çap edir.

Lokal yaddaşa və paket reyestrinə də ehtiyacı olan şəbəkə yaradarkən `--with-storage` əlavə edin, məsələn, `kagami localnet up registry --with-storage`.

### Docker Compose {#docker-compose}

Compose v2 olan Linux-da köməkçi skript dərc edilmiş imicdən istifadə edərək ayrıca dörd validatorlu layihə hazırlayır:

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

Müştəri konfiqurasiyası `$HOME/iroha-compose/localnet/client.toml` faylıdır, portlar isə yuxarıdakılarla eynidir. Konteynersiz şəbəkə işləyirsə, əvvəlcə onu dayandırın.

Artıq yaratdığınız dəst üçün Compose faylı yazmaq məqsədilə eyni Iroha reviziyasının imici ilə `kagami docker` əmrindən istifadə edin:

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

Konteynerlər `localnet/nodes/` qovluğunu qoşur, ona görə də həmin fayllar konteyner istifadəçisinə məxsus olmalıdır. Köməkçi skript bunu sizin üçün edir; əl ilə daxil edilən əmrdən istifadə etdikdə bunu özünüz etməlisiniz.

### Nexus profili {#_3-nexus-profile}

`kagami localnet` ilə yaradılan lokal şəbəkə adi tərtibatçı şəbəkəsidir. SORA Nexus davranışını, məsələn, onun zolaqlarını və steyk əsaslı validatorlarını sınamaq üçün bunun əvəzinə Nexus dəsti yaradın:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

O, yuxarıdakı dəstlə eyni fayl adlarından istifadə edir, ona görə də müştəri konfiqurasiyası `./nexus/client.toml` faylıdır. Standart portlar da eynidir. Əvvəlcə digər şəbəkəni dayandırın və ya `--base-api-port` və `--base-p2p-port` ilə başqa portlar seçin.

Mənbə kodundakı `defaults/nexus/config.toml` operatorlar üçün nümunədir. Orada sizin təqdim etməli olduğunuz açar faylları və genezis heşi göstərilir, ona görə də o, özbaşına işə düşmür. Mövcud Nexus şəbəkəsi üçün qovşaq hazırlamaq məqsədilə `kagami wizard` əmrindən istifadə edin; bax: [SORA Nexus məlumat məkanlarına qoşulma](/az/get-started/sora-nexus-dataspaces.md).

## Lokal şəbəkənin dayandırılması {#_4-stop-the-local-network}

Konteynersiz yaradılmış lokal şəbəkə üçün:

```bash
bash ./localnet/stop.sh
```

Compose layihəsi üçün:

```bash
cd "$HOME/iroha-compose"
docker compose down
```

Hər ikisi reyestri saxlayır. Şəbəkəni əvvəlki əmrlə yenidən işə salın. Boş reyestrdən başlamaq üçün qovluğu silin və yenisini yaradın.

**İdarə olunan şəbəkə**

```bash
kagami localnet down
```
