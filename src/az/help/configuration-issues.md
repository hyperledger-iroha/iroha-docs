---
translation_locale: az
translation_source: /help/configuration-issues.md
translation_source_hash: 18ffd0066b86c3c576516c95d4aac9016bf0527e4ba21aee1cba9e779847e744
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Konfiqurasiya problemlərinin həlli {#troubleshooting-configuration-issues}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Əvvəlcə qovşaq proqramına konfiqurasiyanı yoxlatdırın. O, birinci problemi bildirir və qovşağı işə salmır:

```bash
iroha3d --config node/config.toml --check-config
```

Yekun konfiqurasiyanı və mövcud genezis materialını yoxlayır, sonra şəbəkə soketlərinə bağlanmadan işini bitirir. Konfiqurasiya və genezis etibarlı olduqda qovşaq proqramı `Ready`, konfiqurasiya etibarlı olduqda, lakin genezis bloku lokal olaraq mövcud olmadıqda isə `Pending` yazır. Həqiqi işəsalmada olduğu kimi, çatışmayan SoraNet nəqliyyat və ya axın yayımı kimliyi əvvəlcə yaradılır.

[Açarları yoxlayın](./overview.md#check-the-keys)

Emal ediləcək iş olmadıqda zəncir boş bloklar yaratmır. Növbədə əməliyyatlar varsa, validatorların iş yükünü, saatların sinxronluğunu və şəbəkə bağlantısını yoxlayın. İmzalanmış əməliyyatın qüvvədə olma müddəti ilə növbədə gözləmə müddətinin yuxarı həddindən hansı daha qısadırsa, o tətbiq edilir. Müştərinin gözləmə müddəti daha tez bitə bilər. Yenidən göndərməzdən əvvəl ilkin əməliyyatın heşi ilə onun vəziyyətini yoxlayın.

```toml
[transaction]
time_to_live_ms = 180000
status_timeout_ms = 120000
```

## Docker Compose quraşdırmasında köhnəlmiş genezis {#outdated-genesis-on-a-docker-compose-setup}

Iroha-nın Docker Compose versiyasından istifadə edərkən qovşaq konteynerlərindən birinin `Error occurred while reading genesis block` və ya `Signed genesis policy mismatch` xətası ilə dayanması problemi ilə qarşılaşa bilərsiniz. Bu, adətən qovşağın, imzalanmış genezis faylının və yaradılmış konfiqurasiyanın fərqli Iroha reviziyalarından və ya fərqli Kagami icralarından alındığını bildirir.

Xətanı bu addımlarla yoxlayın:

1. Cari konteynerləri yoxlamaq üçün `docker ps` istifadə edin. Yaradılmış profildən asılı olaraq adətən `hyperledger/iroha:dev` konteynerlərini görəcəksiniz. Standart Docker Compose profilində dörd qovşaq konteyneri var, lakin sizin yaradılmış `docker-compose.yml` faylınız fərqli ola bilər.

2. Loqları yoxlayın və bu xətalardan birini axtarın. Iroha-nı `docker compose up -d` ilə arxa fonda işə salmısınızsa, `docker compose logs` əmrindən istifadə edin.

Belə problemin həlli Iroha-dan necə istifadə etdiyinizdən asılıdır. Bu, sadə nümayişdirsə və qovşaq verilənlərini saxlamaq lazım deyilsə, konteynerləri dayandırın, köhnə dəsti vəziyyəti ilə birlikdə silin və Kagami ilə uyğun dəst yaradın. İmici və Kagami-ni eyni Iroha reviziyasından yığın:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

Sonra yenidən işə salın və yeni yaradılmış `./localnet/client.toml` faylından istifadə edin.

Reyestri saxlamaq lazımdırsa, genezis fayllarına toxunmayın. Şəbəkənin yaradıldığı eyni `genesis.signed.nrt`, `genesis.expected_hash` fayllarını və qovşaq konfiqurasiyasını geri qoyun və qovşağı yenidən işə salın. Onun `state` qovluğunu silməyin.

Docker-də eyni reviziyadan yığılmış icra faylları ilə dörd təsdiqləyici qovşaq qurub işə salmaq üçün [Iroha 3-i işə sal](/az/get-started/launch-iroha.md#docker-kit) təlimatına əməl edin.

Təsdiqləyici qovşaqların jurnallarına baxmaq üçün dəstin qovluğunda `python3 poc.py logs` əmrini işlədin.

Eyni şəbəkəni yenidən işə salmaq üçün əvvəl `python3 poc.py down`, sonra `python3 poc.py up` əmrlərini işlədin. `state/` qovluğunu şəbəkənin dörd Docker yaddaş bölməsi ilə birlikdə saxlayın.

::: info

İşləyən şəbəkədə genezisi əvəz etmək olmaz. Fərqli imzalanmış genezis fərqli şəbəkə yaradır.

:::

## İmzalanmış genezis siyasətinin uyğunsuzluğu {#signed-genesis-policy-mismatch}

Bu xəta qovşaq faylındakı konsensus ayarının imzalanmış genezisdəki dəyərdən fərqləndiyini bildirir. Hansının fərqləndiyini qovşaqdan öyrənin:

```bash
iroha3d --config node/config.toml --check-config
```

`nexus-amx-context.v1.bin` imzalanmış genezis faylının yanındadırsa, hesabatda fərqlənən hər `nexus` sahəsi göstərilir. Şəbəkə ilə birlikdə gələn ortaq `network.toml` faylını bərpa edin. Hesabatda heç bir `nexus` sahəsi göstərilmirsə, `chain`, `gov` və `oracle` dəyərlərini yoxlayın.

## Naməlum parametrlər {#unknown-parameters}

`iroha3d` tanımadığı açarları rədd edir. Yazılışı düzəldin və ya açarı silin. Hər dəyərin hansı fayldan gəldiyini görmək üçün `--trace-config` əlavə edin.

## Şəxsi və açıq açarların multihash formatı {#multihash-format-of-private-and-public-keys}

[Müştəri konfiqurasiyasına](/az/guide/configure/client-configuration.md) baxsanız, oradakı açarların [multihash formatında](https://github.com/multiformats/multihash) verildiyini görəcəksiniz.

Açarı Kagami-nin və ya CLI-nin çap etdiyi kimi, dəqiq kopyalayın. İlk simvollar açarın alqoritmini və uzunluğunu göstərir, ona görə onları silməyin:

| Prefiks | Açıq açar alqoritmi |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

Ən çox bu səhvlərə yol verilir:

- **Sətri özünüz dekodlaşdırırsınız.** Mətni SDK-nın açar analizatoruna verin. Prefiksdən sonrakı onaltılıq rəqəmlər xam açardır, lakin analizatora prefiks lazımdır.
- **İki açarı qarışdırırsınız.** Şəxsi açarın prefiksi eyni alqoritmin açıq açarının prefiksindən fərqlidir.
- **Bir-birinə aid olmayan açarlardan istifadə edirsiniz.** Müştərilər və qovşaqlar konfiqurasiyanı yükləyərkən iki açarı müqayisə edir və uyğun gəlmədikdə işə düşmür.

Analizator düzgün qurulmuş istənilən açarı qəbul edir. O, açarın başqa hesaba aid olduğunu bildirə bilməz. Açarlar yüklənirsə, lakin tranzaksiyalar rədd edilirsə, hesabın bu şəbəkədə qeydiyyatdan keçdiyini yoxlayın.
