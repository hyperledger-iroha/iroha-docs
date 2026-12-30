---
translation_locale: az
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Müştəri konfiqurasiyası {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Iroha CLI və SDK müştəriləri TOML konfiqurasiyasından istifadə edir. Repozitoriyada cari standart konfiqurasiya `defaults/client.toml` faylındadır; yaradılan lokal şəbəkələr də çıxış qovluğuna uyğun `client.toml` faylını yazır.

::: details Müştəri konfiqurasiyası şablonu

<<< @/snippets/client.template.toml

:::

## Müştəri konfiqurasiyasını yaradın {#build-a-client-configuration}

Şəbəkə seçin və başlanğıc şablonunu endirin. Öz maşınınızdakı yer tutucuları dəyişdirin. Zəncir və şəbəkə identifikatorlarını operatorla yoxlayın. Şəxsi açarı ayrı bir faylda saxlayın.

<ClientTemplate />

## Əsas sahələr {#core-fields}

Müştəri konfiqurasiyası ən azı zənciri, şəbəkəni, Torii son nöqtəsini və imzalayan hesabı göstərir:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` göndərilən tranzaksiyaların aid olduğu zənciri seçir.
- `network_id_file` Kagami-nin imzalanmış genezisin yanında yazdığı `genesis.expected_hash` faylını göstərir. Dəyəri birbaşa faylın özündə yazmaq üçün `network_id = "hash:..."` istifadə edin. Bu ikisindən yalnız birini təyin edin. Şəbəkə ID-si genezis blokundan gəlir, ona görə də zəncir ID-si eyni olan iki şəbəkəni fərqləndirir.
- `network_id` genezisdən törəyən və hər imzalanmış sorğunun bağlandığı şəbəkə kimliyidir. `network_id` və ya `network_id_file` seçimlərindən dəqiq birini konfiqurasiya edin; qovşaq qiyməti `GET /v1/accounts/capabilities` ünvanında elan edir.
- `torii_url` qovşağın Torii HTTP API-sini göstərir.
- `[account].chain_discriminant` [I105 hesab ünvanlarının](/az/reference/i105.md) şəbəkə prefiksini seçir. İctimai SORA şəbəkəsi üçün bunun əvəzinə `profile = "taira"` və ya `profile = "minamoto"` yaza bilərsiniz.
- `[account].public_key` və onun şəxsi açarı tranzaksiyaları imzalayır. `private_key_file` və `private_key` seçimlərindən yalnız birini təyin edin. Açar faylı yalnız sahibinin oxuya bildiyi adi fayl olmalıdır.

Naməlum açarlar rədd edilir. Hesab ID-sində domen yoxdur, ona görə də `[account]` bölməsində `domain` sahəsi yoxdur.

Hesab zəncirdə artıq mövcud olmalıdır. Standart lokal şəbəkədə bunu dəstə daxil olan genezis manifesti təmin edir.

## Baza autentifikasiyası {#basic-authentication}

İstəyə bağlı `[basic_auth]` bölməsi müştəri sorğularına HTTP `Authorization` başlığını əlavə edir. Iroha qovşaqları bu giriş məlumatlarını birbaşa şərh etmir; Torii Nginx kimi əks proksinin arxasında olduqda onlardan istifadə edin.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Tranzaksiya ayarları {#transaction-settings}

Tranzaksiya davranışı `[transaction]` bölməsi ilə konfiqurasiya edilir:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` tranzaksiyanın millisaniyə ilə yaşama müddətidir.
- `status_timeout_ms` müştərinin tranzaksiya statusunu nə qədər gözlədiyini müəyyən edir.
- `nonce = true` müştəridən nonce dəyəri əlavə etməyi istəyir ki, təkrarlanan tranzaksiyaların heşləri fərqli olsun.

Göstərilən dəyərlər standart dəyərlərdir. `time_to_live_ms` ən azı 1000 olmalıdır, `status_timeout_ms` isə `time_to_live_ms` dəyərindən uzun ola bilməz.

Konfiqurasiya tranzaksiya komissiyalarını kimin ödədiyini göstərmir. CLI ilə işləyərkən tranzaksiya göndərən hər əmrdə komissiyanı ödəyəni seçin, məsələn, `--fee-payer authority`.

## Mühit dəyişənləri ilə əvəzləmə {#environment-overrides}

SDK və CLI bu dəyişənləri oxuyur. Təyin edilmiş dəyişən fayldakı dəyərdən üstündür:

| Dəyişən | Sahə |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect növbəsinin ayarları {#connect-queue-settings}

`iroha` CLI lokal növbə vəziyyəti üçün istəyə bağlı `[connect]` bölməsini də oxuyur:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI bu qovluqdan [Iroha Connect](/az/cookbook/wallet-connect.md) növbə diaqnostikasını yoxlamaq və ixrac etmək üçün istifadə edir. Standart qovluq `~/.iroha/connect` qovluğudur. Bu bölmə CLI-yə aiddir: eyni faylı Rust SDK ilə yükləyən proqram əvvəlcə onu silməlidir.

## Konfiqurasiyaların yaradılması {#generating-configurations}

Birdəfəlik lokal şəbəkələr üçün Kagami-yə üstünlük verin, çünki o, bir-birinə uyğun Iroha 3 konfiqurasiyalarını, genezisi, skriptləri və README faylını yazır:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Qovşaqları `bash ./localnet/start.sh` ilə işə salın, sonra CLI ilə yaradılmış `./localnet/client.toml` faylından istifadə edin:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Ayrı-ayrı maşınlardan ibarət şəbəkə üçün `kagami network create` operator hesabına aid `client.toml` faylını yazır. Bax: [Şəbəkənin yerləşdirilməsi üçün açarlar](/az/guide/configure/keys-for-network-deployment.md).
