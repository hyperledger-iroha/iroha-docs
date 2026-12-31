---
translation_locale: az
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Konfiqurasiya və idarəetmə {#configuration-and-management}

Iroha konfiqurasiyasının üç əsas qatı var:

- **imzalanmış genezis**: zəncirin kimliyini, ilk validatorları və bütün qovşaqların paylaşmalı olduğu konsensus ayarlarını sabitləyir
- **qovşağın və müştərinin lokal konfiqurasiyası**: TOML fayllarında saxlanılır və proses işə düşəndə oxunur
- **zəncirdəki konfiqurasiya**: tranzaksiyalarla, [`SetParameter`](/az/blockchain/instructions.md#setparameter) vasitəsilə dəyişdirilir

Qovşağın kimliyi, ünvanlar, loqlama, yaddaş və müştərinin imza açarları üçün lokal konfiqurasiyadan istifadə edin. Şəbəkənin razılığa gəlməli olduğu və deterministik təkrar icra edilməli olan dəyərlər üçün zəncirdəki konfiqurasiyadan istifadə edin.

Real istismar davranışı bu konfiqurasiya qatlarından gəlməlidir. `--config` ötürdükdə `iroha3d` konfiqurasiya dəyərlərini mühit dəyişənlərindən oxumur. Müştəri proqramları isə bir neçə [mühit dəyişəni ilə əvəzləməni](/az/guide/configure/client-configuration.md#environment-overrides) qəbul edir.

## Qovşaq faylında nə olmalıdır {#what-goes-in-a-node-file}

Qovşaq faylında yalnız qovşaqlar arasında fərqlənən dəyərlər lazımdır. `kagami node init` tam fayl yazır:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

- `extends` əvvəlcə başqa TOML faylını yükləyir. Cari fayldakı dəyərlər üstündür.
- `data_dir` qovşağın qovluğudur. Şəxsi açarlar `<data_dir>/secrets/` qovluğundan oxunur, reyestrin vəziyyəti isə `<data_dir>/state/` qovluğunda saxlanılır.
- `network.toml` hər qovşaqda eyni fayldır. `kagami network create` onu zəncir ID-si, validatorların siyahısı, genezis ayarları və imzalanmış genezisin sabitlədiyi bütün ayarlarla yazır.

Qalan hər şeyin standart dəyəri var. Naməlum açarlar rədd edilir, ona görə də adı səhv yazılmış ayar nəzərdən qaçmır, qovşağı dayandırır.

<FlowScene name="configLayers">

1. Qovşaq `iroha3d` proqramına daxil edilmiş standart dəyərlərdən başlayır.
2. `network.toml` hər qovşağın paylaşdığı dəyərləri əlavə edir.
3. `config.toml` bu qovşağın dəyərlərini əlavə edir və hər ikisindən üstündür.
4. Qovşaq nəticəni imzalanmış genezislə müqayisə edir.
5. Onlar uyğundursa, qovşaq işə düşür. Uyğun deyilsə, qovşaq imtina edir və fərqi göstərir.

</FlowScene>

## Genezisin sabitlədiyi ayarlar {#settings-fixed-by-genesis}

İmzalanmış genezis `chain` dəyərini və `nexus`, `gov` və `oracle` bölmələrindəki konsensus ayarlarını sabitləyir. Qovşağın faylı onlardan birinə başqa dəyər verirsə, qovşaq işə düşməkdən imtina edir. Blok ritmi və konsensus rejimi də genezisdən gəlir; onların heç biri üçün qovşaq ayarı yoxdur.

Qovşağı işə salmazdan əvvəl faylı yoxlayın:

```bash
iroha3d --config node/config.toml --check-config
```

`nexus-amx-context.v1.bin` imzalanmış genezis faylının yanında olduqda hesabat fərqlənən hər `nexus` sahəsinin adını verir və hər iki dəyəri göstərir:

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## Ayarların dəyişdirilməsi {#changing-settings}

| Nəyi dəyişmək üçün | Nə etməli |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Ünvanlar, yaddaş, loqlar, növbələr | Qovşaq faylını redaktə edin, `--check-config` işə salın və həmin qovşağı yenidən başladın |
| Zəncirdaxili parametrlər | `CanSetParameters` icazəsi olan hesabdan [`SetParameter`](/az/blockchain/instructions.md#setparameter) göndərin |
| Zəncir ID-si, genezis validatorları, blok ritmi | Yeni imzalanmış genezislə yeni şəbəkə yaradın |

Konfiqurasiyanın əsas başlanğıc səhifələri bunlardır:

- [Genezis](/az/guide/configure/genesis.md)
- [Müştəri konfiqurasiyası](/az/guide/configure/client-configuration.md)
- [Şəbəkənin yerləşdirilməsi üçün açarlar](/az/guide/configure/keys-for-network-deployment.md)
- [Qovşaqların idarə edilməsi](/az/guide/configure/peer-management.md)
- [Birbaşa serverdə işə salma](/az/guide/advanced/running-iroha-on-bare-metal.md)
- [Qovşaq konfiqurasiyası üzrə istinad](/az/reference/peer-config/index.md)
