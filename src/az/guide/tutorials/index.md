---
translation_locale: az
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# SDK dərslikləri {#sdk-tutorials}

Bu səhifələr əsas iş sahəsi ilə təqdim edilən Iroha 3 müştərilərinin giriş nöqtələrini ümumiləşdirir: kanonik paket adları, quraşdırma yolları və minimal başlanğıc nümunələri.

## Tövsiyə olunan ardıcıllıq {#recommended-order}

1. [Iroha 3-ün quraşdırılması](/az/get-started/install-iroha.md)
2. [Iroha 3-ün işə salınması](/az/get-started/launch-iroha.md)
3. SDK seçin:
   - [Rust](/az/guide/tutorials/rust.md)
   - [Python](/az/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/az/guide/tutorials/javascript.md)
   - [Kotlin, Android və Java](/az/guide/tutorials/kotlin-java.md)
   - [Swift və iOS](/az/guide/tutorials/swift.md)
   - [C# və .NET](/az/guide/tutorials/csharp.md)
4. Müştəri tətbiqinin tam nümunəsi lazımdırsa, [nümunə tətbiqlərə](/az/guide/tutorials/sample-apps.md) baxın.
5. Görüşün həyat dövrü üzrə sübuta bağlı əməliyyatları reyestrin autentifikasiya olunmuş vəziyyəti ilə inteqrasiya etmək üçün [Kaigi avtorizasiyasından](/az/guide/tutorials/kaigi.md) istifadə edin.
6. Müqavilə yazmaq üçün [Kotodama dil turuna](/az/guide/tutorials/kotodama.md) başlayın, sonra zəncirdaxili reyestrdən sabitlənmiş asılılıqları olan təkrar istifadə edilə bilən Kotodama mənbə kitabxanaları üçün [Musubi paketlərindən](/az/guide/tutorials/musubi.md) istifadə edin.

## SDK seçimi {#choose-an-sdk}

Hər SDK-nı qoşulduğunuz qovşaqla eyni mənbə reviziyasından yığın.

| SDK | Paket | Tələblər | İmzalama üçün açar alqoritmləri |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` yığmasında aktiv olanların hamısı |
| Python | `iroha-python` | Python 3.10 və ya daha yeni | komissiyası təxmin edilmiş tranzaksiyalar üçün Ed25519; digər alqoritmlər kriptoqrafiya köməkçiləri ilə |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | standart olaraq ML-DSA-65, həmçinin Ed25519 və digərləri |
| Kotlin və Java | `core-jvm`, `client-android` | Java 8 API səviyyəsi və ya Android API 24 | ML-DSA-65, Ed25519 və digərləri |
| Swift | `IrohaSwift` | iOS 15 və ya macOS 12, Swift alətləri 5.9 | standart olaraq ML-DSA-65, həmçinin Ed25519 və digərləri |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | yalnız Ed25519 |

Rust crate-i istisna olmaqla, hər SDK hesab, kodlaşdırma və imzalama işlərinin bir hissəsi və ya hamısı üçün Iroha mənbə kodundan yığılmış nativ kitabxanadan istifadə edir. Hər səhifə bu kitabxananın nə üçün lazım olduğunu sadalayır.

## Ortaq nümunə {#the-shared-example}

Hər SDK səhifəsi eyni kiçik proqramdan istifadə edir:

1. Bir Torii son nöqtəsinə qoşulun.
2. Qovşağın statusunu və hesabın balanslarını oxuyun.
3. Aktivin bir vahidini köçürün.
4. Tranzaksiya `Applied` olana qədər gözləyin.
5. Yeni alıcının balansında `1 XOR` olduğunu yoxlayın.

Tranzaksiya aid olduğu şəbəkəni göstərir, ona görə də müştəriyə son nöqtədən başqa üç dəyər lazımdır: şəbəkə ID-si, şəxsi açar və bu açarın idarə etdiyi hesab. Şəbəkə ID-si şəbəkənin genezis blokunun heşidir. O, müştəri konfiqurasiyasındakı `chain` UUID dəyəri deyil.

### Köçürməni icra edin {#run-the-transfer}

Əvvəlcə SDK-nı yığın. JavaScript üçün repozitoriyanın təmiz nüsxəsindən istifadə edin ki, yerli komponentin yığılması zamanı mənbə kodunun dəyişdirilməmiş vəziyyəti qeydə alınsın. CLI istifadə edirsinizsə, SDK mərhələsini ötürün.

[Yaradılmış şəbəkəni](/az/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network) başladın. Arxivi Iroha repozitoriyasının kök qovluğunda saxlayın.

[Layihələri mənbə kodu ilə endirin](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Bir nişandakı əmrləri Python 3.11 və ya daha yeni versiya ilə icra edin. Hər icrada yeni alıcıya `1 XOR` göndərilir.

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

Son iki sətri yoxlayın. Balansı ayrıca yoxlamaq üçün `<RECIPIENT>` yerinə göstərilən ünvanı yazın.

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### Lokal şəbəkənin hazırlanması {#prepare-a-local-network}

Aşağıdakı quraşdırma yalnız ayrı-ayrı kod parçalarını icra etmək üçün lazımdır.

[Lokal şəbəkə yaradın və işə salın](/az/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), sonra alıcı üçün açar yaradın və nümunələrin oxuduğu dəyərləri ixrac edin. Yaradılmış müştərinin Ed25519 açarı və vəsaiti olan XOR balansı var:

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

`802620` konfiqurasiyada Ed25519 şəxsi açarını, `ed0120` isə Ed25519 açıq açarını bildirir. Hər prefiksdən sonrakı 64 onaltılıq rəqəm SDK tərəfindən qəbul edilən xam açardır. Aktiv XOR-dur və bu şəbəkədə şəbəkə komissiyası da onunla ödənilir. Standart hesab siyasəti ilə köçürmə alıcının hesabını yaradır.

::: warning
Mühit dəyişənlərində yalnız birdəfəlik açarlardan istifadə edin. Real istismardakı tətbiq öz açarını açar anbarından və ya məxfi dəyərlər menecerindən yükləyir.
:::

### “Tamamlandı” nə deməkdir {#what-done-means}

Qəbul edilmiş HTTP sorğusu tamamlanmış tranzaksiya deyil. Bütün SDK uğuru yalnız qovşağın qlobal vəziyyəti tranzaksiyanı blokda `Applied` kimi göstərdikdən sonra bildirir. `Rejected` və `Expired` yekun uğursuzluqlardır.

Göndərdikdən sonra bağlantı kəsilərsə, nəticə məlum deyil. Tranzaksiyanın heşini saxlayın və onun statusunu soruşun. İkinci tranzaksiya qurub göndərməyin: hər ikisi tətbiq edilə bilər.

## Nümunələr {#samples}

Mənbə kodunun iş sahəsində JavaScript nümunələri, Swift/iOS və Android nümunə layihələri və C# konsol nümunələri var.

- [Nümunə tətbiqlərə ümumi baxış](/az/guide/tutorials/sample-apps.md)
- [JavaScript tətbiqində Kaigi avtorizasiyası](/az/guide/tutorials/kaigi.md)
- [Kotodama-da determinizm və təsadüfilik](/az/guide/tutorials/randomness.md)

## Mötəbər mənbə {#source-of-truth}

Buradakı bütün SDK səhifələri ilkin mənbədəki cari iş sahəsinə əsaslanır:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (əvvəlcə Kotlin üçün hazırlanan Android interfeysinin Java qarşılığı)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

Şübhəniz olduqda həmin qovluqlardakı README faylına və paket metaməlumatına üstünlük verin; onlar yığdığınız mənbə reviziyasını təsvir edir.
