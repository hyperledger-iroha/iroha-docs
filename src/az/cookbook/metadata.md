---
translation_locale: az
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Metaməlumat {#metadata}

## Nəticə {#outcome}

Taira-da metaməlumatı oxuyun, komissiyası açıq şəkildə ödənilən tranzaksiya ilə bir hesab metaməlumatı dəyərini təyin edin və yoxlayın, sonra dəyəri yenidən silin. Metaməlumat hesabda, domendə, aktiv tərifində, NFT-də və ya triggerdə saxlanılan kiçik JSON dəyərləri xəritəsidir.

## İlkin şərtlər {#prerequisites}

- `curl`, `jq`, Python 3.11 və ya daha yeni versiya və cari `iroha` CLI.
- [Taira-ya qoşulma](./connect-to-taira.md) nümunəsindən alınan, vəsaiti olan `taira.client.toml`.
- Hədəf hesabın metaməlumatı üzərində səlahiyyət. Nümunə konfiqurasiya edilmiş səlahiyyətli hesabın özünü hədəf götürür; başqa hesab üçün dəqiq icazə tələb olunur.

## Addımlar {#steps}

### 1. İmzalayan hesab olmadan metaməlumatı oxuyun {#_1-read-metadata-without-a-signer}

Metaməlumat açarları yoxlanılan `Name` dəyərləri, qiymətləri isə JSON olan xəritədir. Boş xəritələr və boş filtrlənmiş çıxış düzgün nəticədir.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Metaməlumatdan kiçik təsviri və ya indeksləmə sahələri üçün istifadə edin. Böyük məzmunu reyestrdən kənarda yerləşdirin və əvəzində daycest, URI və ya SoraFS istinadı saxlayın.

### 2. Hədəf hesabın ID-sini törədin {#_2-derive-the-target-account}

Taira konfiqurasiyasından yalnız açıq açarı oxuyun və onu kanonik domensiz I105 formasına çevirin.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Bir JSON dəyəri təyin edin {#_3-set-one-json-value}

Standart girişdən oxunan JSON hesabın `cookbook_profile` dəyərinə çevrilir. O, [kanonik JSON](/az/blockchain/metadata.md#json-input-for-the-cli) olmalıdır: açarlar sıralanmış, boşluqsuz və sonunda sətir keçidi olmadan. Qlobal `--metadata <PATH>` seçimi fərqlidir: o, xəritəni hesaba deyil, tranzaksiyanın özünə əlavə edir.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI imzalamadan əvvəl dəqiq haqqı Taira-nın ödəniş aktivində hesablayıb göstərir, sonra əməliyyatı təqdim edir və işini bitirməzdən əvvəl Applied yekunluğunu gözləyir.

::: warning İcazə sərhədi

Hər obyekti kimin dəyişə biləcəyinə şəbəkənin icraçısı qərar verir. Başqa hesabı yeniləmək üçün adətən `CanModifyAccountMetadata` lazımdır; domenlərin, aktiv təriflərinin, NFT və triggerlərin hədəfə aid öz metaməlumat icazələri var. Lokal məşq üçün eyni əmrləri `./localnet/client.toml` və həmin hesabın kanonik I105 ID-si ilə icra edin.

:::

### 4. Açarı silin {#_4-remove-the-key}

Əvvəlcə təsdiqlənmiş dəyəri oxuyun, sonra silmə üçün ayrıca tranzaksiya göndərin.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Python tətbiqləri üçün uyğun tipləşdirilmiş qurucular `Instruction.set_account_key_value` və `Instruction.remove_account_key_value` metodlarıdır; onları [Python dərsliyindəki](/az/guide/tutorials/python.md#shared-setup) gözləyən köməkçi ilə göndərin.

## Yoxlama {#verify}

Təyin etmə tranzaksiyasından sonra `meta get` tərkibində `version: 1` olan obyekti qaytarmalıdır. Silmədən sonra birbaşa axtarış artıq dəyər qaytarmamalıdır:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

Hesabın ayrıca oxunması çatışmayan metaməlumat açarını şəbəkə və ya hesab xətasından fərqləndirir. Real istismar kodu dəyəri təyin etdikdən sonra bütün JSON dəyərini də yoxlamalıdır.

## Problemlərin həlli {#troubleshooting}

- Standart girişdə bir düzgün JSON dəyəri olmalıdır. Sətirlər JSON dırnaqlarında yazılmalı, obyektlər və massivlər düzgün qurulmalıdır.
- Metaməlumat açarları `Name` dəyərləridir və təhlildən sonra böyük-kiçik hərflərə həssasdır. Hər sxem dəyişikliyi üçün versiyalı açarlar yaratmaq əvəzinə sabit açar lüğəti saxlayın.
- `--metadata` tranzaksiyanın metaməlumatıdır; o, reyestr obyektinin metaməlumatını təyin etmir. Bunun üçün obyektin `meta set` alt əmrindən istifadə edin.
- Yazmadan dərhal sonra köhnə dəyər görünürsə, oxunuş bir blok geridə olan qovşağa düşmüş ola bilər. Yenidən göndərməzdən əvvəl sorğunu təkrarlayın.
- İcazə rəddi hədəf obyekti və səlahiyyət sərhədini göstərir. Lokal şəbəkədə sınaqdan keçirin və ya dəqiq tokeni istəyin; giriş nəzarətindən yan keçmək üçün tətbiqin məxfi məlumatlarını hamıya açıq metaməlumat sahəsinə köçürməyin.
- Metaməlumatda heç vaxt şəxsi açarları, xam şəxsi identifikatorları, giriş tokenlərini və ya böyük sənədləri saxlamayın.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə metaməlumat sorğularının inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Bərkidilmiş kommitdə Python SDK tranzaksiya qurucuları](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Metaməlumat](/az/blockchain/metadata.md)
- [Metaməlumat və reyestrdə saxlama seçimləri](/az/guide/configure/metadata-and-store-assets.md)
- [Təlimatlar üzrə istinad](/az/reference/instructions.md)
- [İcazə tokenləri](/az/reference/permissions.md)
