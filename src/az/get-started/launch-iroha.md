---
translation_locale: az
translation_source: /get-started/launch-iroha.md
translation_source_hash: 0ac43e5e6c5f024f01680df00fcb72feaca3137fef1f0e74b4a5106e226bf0df
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex+reviewed-supplemental-naming-link
---

# Iroha 3-ün işə salınması {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Bu səhifə kompüterinizdə müvəqqəti, dörd validatorlu Iroha 3 şəbəkəsini işə salır. Sonda işlək reyestriniz, balansı doldurulmuş müştəri hesabınız və bu saytdakı bütün digər dərsliklərdə istifadə edilə bilən müştəri konfiqurasiyanız olacaq.

Sizə `PATH` dəyişənində [Iroha 3-ün quraşdırılması](/az/get-started/install-iroha.md) səhifəsindəki icra faylları lazımdır. Əmrləri Iroha işçi nüsxəsinin kök qovluğundan icra edin.

Şəbəkəni işə salmağın üç yolu var:

| Yol | Nə vaxt seçməli |
| --- | --- |
| [Yaradılmış dəst](#_1-generate-a-local-multi-peer-network) | sabit portlar, oxunaqlı konfiqurasiyalar və özünüzün idarə etdiyi skriptlər istəyirsiniz |
| [İdarə olunan şəbəkə](#managed-network) | şəbəkəni bir əmrlə qurmaq istəyirsiniz və fayllarının harada saxlandığı sizin üçün önəmli deyil |
| [Docker komplekti](#docker-kit) | Linux VM üçün sınaqdan keçirilmiş, validatorlardan biri dayandıqdan sonra bərpanı da yoxlayan yüklənə bilən komplekt istəyirsiniz |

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

### Dörd validatorlu Docker komplekti {#docker-kit}

Qapalı mühitdə inteqrasiyanı sınaqdan keçirmək üçün bir Linux virtual maşınında (VM) dörd Iroha 3 təsdiqləyicisini işə salın. İmzalanmış tranzaksiya göndərin, bir təsdiqləyicini dayandırın və qalan üçünün növbəti tranzaksiyanı təsdiqlədiyini yoxlayın. Beləliklə, məlumat məkanı deyil, iştirak üçün icazə tələb edən müstəqil reyestr yaranır. Məlumat məkanı həmişə SORA Nexus şəbəkəsinə bağlıdır və orada ayrıca konfiqurasiya edilir.

#### VM-i hazırlayın {#prepare-the-vm}

Linux x86_64 sistemində Docker Engine, Buildx, Compose v2, Python 3.8 və ya daha yeni versiya, həmçinin `unzip` istifadə edin. Hesabınızın Docker-ə çıxışı olmalıdır. İlk yığım üçün GitHub, Docker Hub, Debian paket güzgüləri və crates.io ilə çıxış HTTPS bağlantısı tələb olunur.

Biz dəsti altı vCPU və 32 GiB RAM olan VM-də bəzi süni əməliyyatlarla qurub sınaqdan keçirdik. Öz iş yükünüz və saxlama müddətiniz üçün yaddaş ölçüsünü təyin edin. Hər Docker mühərriki üçün dəstin bir nüsxəsini istifadə edin və loopback portlarını 18080–18083 açıq saxlayın.

[Dörd təsdiqləyicili dəsti yükləyin](/downloads/iroha-trade-poc.zip). Ona işə salıcı, kilidlənmiş asılılıqlar siyahısı və iki yamaq daxildir. Dəst öz təsdiqləyicisini və müştərisini Iroha-nın `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb` kommitindən qurur və hər təsdiqləyici həmin kommitin `irohad` demonunu işlədir. Bu quruluş [`iroha3d` arayışının](/az/reference/iroha3d-cli.md) və bu saytın qalan hissəsinin sənədləşdirdiyi `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` kommitindən ayrıdır. Yükləmənin olduğu kataloqdan onu yoxlayın və arxivdən çıxarın.

```sh
echo '0fe5b372afa026073a0fc0d09b26f8bcc24c86c034da6e018d7c726d37aa3b35  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

#### Bütün dörd təsdiqləyicini işə salın və yoxlayın {#start-and-verify-all-four-validators}

```sh
python3 poc.py up
python3 poc.py verify
```

İlk işəsalma zamanı konteyner obrazı yığılır və virtual maşında (VM) zəncir identifikatoru, açarlar və imzalanmış başlanğıc bloku yaradılır. Hər təsdiqləyicinin öz daimi saxlama həcmi var. Yoxlama proqramı sınaq tranzaksiyasını imzalayır və dörd təsdiqləyicinin hər biri üç qonşu qovşağa qoşulduğunu və yeni blok üçün eyni heş aldığını bildirənədək gözləyir. Başlanğıc blokuna nümunə hesablar daxildir. Sintetik məlumatlardan istifadə edin və APIs-ləri yalnız yerli loopback interfeysində açın.

VM-dan ilk yoxlayıcının statusunu oxumaq üçün JSON-i açıq şəkildə tələb edin.

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

#### Təsdiqləyici uğursuzluğunu sınaqdan keçirin {#test-a-validator-failure}

```sh
python3 poc.py failover
```

Sınaq bir təsdiqləyicini dayandırır, yeni tranzaksiya göndərir və işləyən üç təsdiqləyicidə təsdiqlənmiş blokun heşini yoxlayır. Sonra dördüncü təsdiqləyicini yenidən işə salır və onun da həmin bloka çatmasını gözləyir. Virtual maşın (VM) sıradan çıxsa, dörd təsdiqləyicinin hamısı dayanır. Bir fiziki hostun sıradan çıxmasını sınaqdan keçirmək üçün dörd müstəqil hostun hər birində bir təsdiqləyici yerləşdirin.

#### Dayandır və davam et {#stop-and-resume}

```sh
python3 poc.py down
python3 poc.py up
```

Hər iki əmri dəsti açdığınız eyni qovluqda icra edin. Yenidən başladıqda validatorların əvvəlki reyestri aça bilməsi üçün `state/` qovluğunu və dörd Docker həcmini birlikdə saxlayın. İşəsalma dayanarsa, həmin qovluqda `python3 poc.py logs` əmrini icra edin.

### SORA Nexus profili {#_3-nexus-profile}

`kagami localnet` ilə yaradılan lokal şəbəkə adi tərtibatçı şəbəkəsidir. SORA Nexus davranışını, məsələn, onun zolaqlarını və steyk əsaslı validatorlarını sınamaq üçün bunun əvəzinə SORA Nexus dəsti yaradın:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

O, yuxarıdakı dəstlə eyni fayl adlarından istifadə edir, ona görə də müştəri konfiqurasiyası `./nexus/client.toml` faylıdır. Standart portlar da eynidir. Əvvəlcə digər şəbəkəni dayandırın və ya `--base-api-port` və `--base-p2p-port` ilə başqa portlar seçin.

Mənbə kodundakı `defaults/nexus/config.toml` operatorlar üçün nümunədir. Orada sizin təqdim etməli olduğunuz açar faylları və genezis heşi göstərilir, ona görə də o, özbaşına işə düşmür. Mövcud SORA Nexus şəbəkəsi üçün qovşaq hazırlamaq məqsədilə `kagami wizard` əmrindən istifadə edin; bax: [SORA Nexus məlumat məkanlarına qoşulma](/az/get-started/sora-nexus-dataspaces.md).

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

## İctimai API son nöqtəsini sınayın {#try-the-public-endpoint}

Tətbiq reyestr üçün virtual maşın (VM) işlətmədən Taira şəbəkəsində SORA Nexus universal məlumat məkanını oxuya bilər. `curl` və `jq` quraşdırılmış iş stansiyasından sınaq şəbəkəsinə bu yalnız oxuma sorğusunu göndərin.

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Cavab soruşulan node-un bağlı şəbəkə yoldaşlarını, tamamlanmış blokları, təsdiqlənmiş əməliyyatları və növbədəki əməliyyatları bildirir. Dağıtım planlaması üçün baxın [Şəbəkə İstismarı](/az/guide/best-practices/network-deployment.md).
