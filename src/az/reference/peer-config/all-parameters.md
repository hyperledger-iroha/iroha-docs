---
translation_locale: az
translation_source: /reference/peer-config/all-parameters.md
translation_source_hash: fb201380cb5aad8ff02301397409bb8124b8a790ce448095d0d03060f447e570
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Qovşağın bütün ayarları {#all-node-settings}

Bu səhifədə `iroha3d` qovşağının qəbul etdiyi bütün ayarlar sadalanır. Siyahı bu saytın təsvir etdiyi Iroha reviziyasının konfiqurasiya mənbə kodundan yaradılıb, buna görə orada az sayda qovşağa lazım olan ayarlar da var.

Qovşaqların əksəriyyəti yalnız öz ünvanlarını və açarlarını təyin edir. İlk qovşaq faylınızı yazırsınızsa, bu səhifələrdən başlamağınız daha yaxşıdır:

- [Iroha-nın konfiqurasiyası](./index.md) səhifəsi faylları necə yazmağı və birləşdirməyi izah edir.
- [Konfiqurasiya parametrləri](./params.md) səhifəsi geniş istifadə olunan ayarları nümunələrlə izah edir.

## Siyahıdakı qeydi necə oxumalı {#read-an-entry}

| Hissə | Mənası |
| ----------- | --------------------------------------------------------------------------------- |
| Ayar | `torii.address` — `[torii]` cədvəlindəki `address` açarı |
| `[]` | Ondan əvvəlki ad cədvəllər siyahısıdır. Hər element üçün bir `[[name]]` cədvəli yazın |
| Tip | Dəyərin növü. Mümkün dəyərlər dəsti sabitdirsə, sütunda onların hamısı sadalanır |
| Mühit dəyişəni | Dəyəri təyin edən dəyişən. `--config` ilə işə saldığınız qovşaq onu nəzərə almır |

**Standart dəyər** sütununda dəyər və ya bu sözlərdən biri olur:

| Söz | Mənası |
| ---------- | --------------------------------------------------------------------------------------------- |
| `required` | Onu mütləq təyin etməlisiniz. İstəyə bağlı cədvəlin daxilində bu tələb yalnız faylınızda həmin cədvəl olduqda qüvvədədir |
| `none` | Ayar istəyə bağlıdır və siz onu təyin edənə qədər dəyəri olmur |
| `as below` | Cədvəlin standart dəyərləri siyahıda ondan sonra gələn öz ayarlarından götürülür |
| `derived` | Standart dəyəri qovşaq hesablayır, məsələn, başqa ayardan və ya protokol sabitindən |

Təsvirlər mənbə kodundan götürüldüyü üçün ingilis dilindədir.

## Ayarın tapılması {#find-a-setting}

<ConfigReferenceTable />

Eyni məlumat skriptlər üçün fayl şəklində də mövcuddur: [`config-parameters.json`](https://docs.iroha.tech/config-parameters.json).

## Bu siyahıya daxil olmayan ayarlar {#settings-outside-this-list}

Üç dəyər qrupu qovşaq ayarlarına bənzəyir, lakin onların yeri başqadır:

- Blok vaxtı və tranzaksiya limitləri kimi **bütün validatorların paylaşdığı qaydalar** zəncirdaxili parametrlərdir. Onlar əvvəlcə [genezis blokunda](/az/reference/genesis.md) təyin edilir və [`SetParameter`](/az/blockchain/instructions.md#setparameter) ilə dəyişdirilir.
- **Müştəri ayarları** başqa fayldadır. [Müştəri konfiqurasiyası](/az/guide/configure/client-configuration.md) səhifəsinə baxın.
- Yoxlamalar və bərpa bayraqları kimi **yalnız bir işəsalmaya aid seçimlər** əmr sətri seçimləridir. [`iroha3d` CLI](/az/reference/iroha3d-cli.md) səhifəsinə baxın.

## Naməlum, adı dəyişdirilmiş və silinmiş ayarlar {#unknown-renamed-and-removed-settings}

Iroha tanımadığı ayarı nəzərə almamazlıq etmir. Belə ayarı olan qovşaq işə düşmür və xətada ayarın adı göstərilir:

```text
unknown parameter: `torii.adress`
```

Buraxılış ayarın adını dəyişdikdə və ya ayarı sildikdə də eyni qayda tətbiq olunur. Köhnə ad elə həmin buraxılışda işləməyi dayandırır:

- Hər iki adın işlədiyi dövr yoxdur.
- Köhnə ad üçün ləqəb yoxdur və dəyişiklikdən əvvəl xəbərdarlıq verilmir.
- Qovşaq heç vaxt konfiqurasiyanızın bir hissəsini kənarda qoyaraq işə düşmür.

Buna görə dəyişikliyi faylı yoxlayarkən, qovşaq fərqli davranışla işləməyə başlamazdan əvvəl görürsünüz.

### Yeniləmədən əvvəl faylların yoxlanması {#check-your-files-before-an-upgrade}

1. Yeni `iroha3d` proqramını hazırkının yanında quraşdırın. İşləyən qovşağın icra faylını hələ əvəz etməyin.
2. Hər qovşağın konfiqurasiyasını yeni icra faylı ilə yoxlayın:

   ```bash
   ./iroha3d-new --config config.toml --check-config
   ```

3. Hər xəta üçün ayarı yuxarıdakı siyahıda axtarın. Sonra adı düzəldin və ya ayarı silin.
4. `Ready` yazılana qədər yoxlamanı təkrarlayın.
5. Yeni icra faylının qovşağın bloklarını eyni şəkildə təkrar yaratdığını təsdiqləmək üçün dayandırılmış qovşaqda [`--check-replay`](/az/reference/iroha3d-cli.md#arg-check-replay) əmrini işə salın.

Konfiqurasiyanı versiyalara nəzarət sistemində saxlayın. Onda qovşaq işə düşmədikdə hansı ayarın dəyişdiyini görə bilərsiniz.
