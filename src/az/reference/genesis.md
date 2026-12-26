---
translation_locale: az
translation_source: /reference/genesis.md
translation_source_hash: fb7cbad1e213e189266d3ed34a21fe60677d1c10c9b892cb3d985044b1e48d61
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Genezis üzrə istinad {#genesis-reference}

Iroha 3-ün cari iş axınında `genesis.json` manifesti şəbəkə işə düşəndə tətbiq ediləcək ilk tranzaksiyaları və parametrləri təsvir edir.

Qovşaqlara paylanan imzalanmış artefakt `kagami genesis sign` əmrinin yaratdığı, Norito ilə kodlaşdırılmış `.nrt` faylıdır.

Bu səhifədə manifestin sahələri sadalanır, genezis blokunun əl ilə necə yaradılması, imzalanması və paylanması göstərilir. İnkişaf şəbəkəsi üçün `kagami localnet up` bütün bunları sizin yerinizə edir. Ayrı maşınlardakı validatorlar üçün [genezis bələdçisində](/az/guide/configure/genesis.md) təsvir edildiyi kimi `kagami node init` və `kagami network create` əmrlərindən istifadə edin.

## Əsas sahələr {#main-fields}

Genezis manifesti bunları müəyyən edə bilər:

- `chain` zəncir identifikatoru üçün
- `chain_discriminant` — manifestdəki hesab ID-lərinin [I105 şəbəkə prefiksi](/az/reference/i105.md)
- `executor` icraçını yeniləyən baytkodun istəyə bağlı yolu üçün
- `ivm_dir` triggerlərin və yeniləmələrin istifadə etdiyi IVM kitabxanaları üçün
- `consensus_mode` — şəbəkənin istifadə etdiyi konsensus rejimi: `Permissioned` və ya `Npos`
- `wire_protocol_version` — konsensus protokolunun versiyası; dəyəri `1`-dir
- `consensus_fingerprint` — konsensus parametrlərinin istəyə bağlı barmaq izi
- `sumeragi_context` — hər qovşaqda eyni olmalı konsensus ayarları, məsələn, məlumat əlçatanlığının tərtibatı və siyasət heşləri
- `transactions` ardıcıl parametr yeniləmələri, təlimatlar, triggerlər və topologiya üçün
- `crypto_admission_policy` — hesabların istifadə edə biləcəyi imza alqoritmləri; bu sahə məcburidir

`transactions` daxilində topologiya elementləri qovşaq ID-lərini və PoPs dəyərlərini cütləşdirir:

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

PoP, yəni sahiblik sübutu, qovşağın öz validatorluq kimliyinə aid şəxsi açara sahib olduğunu göstərir. Manifesti redaktə edərkən o olmaya bilər, lakin imzalamadan əvvəl mütləq mövcud olmalıdır. Topologiyada dəqiq `3f + 1` validatorun adı olmalıdır; say 4 ilə 31 arasındadır.

## Manifestin yaradılması {#generate-a-manifest}

Şablon yaratmaq üçün Kagami istifadə edin:

```bash
cargo run -p iroha_kagami -- genesis generate \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

Siyasətdəki hər alqoritm üçün `--allowed-signing` seçimini təkrarlayın. Kagami buraxdığınız heç nəyi özü əlavə etmir. Məlum şəbəkənin zəncir ID-sini, blok vaxtlarını və konsensus rejimini seçmək üçün `--profile` seçimini `iroha3-dev`, `iroha3-taira` və ya `iroha3-nexus` dəyəri ilə istifadə edin.

İctimai SORA Nexus məlumat məkanı üçün gözlənilən konsensus rejimi `npos` rejimidir. Digər Iroha 3 yerləşdirmələri hədəf profildən asılı olaraq icazəli rejimdən və ya NPoS rejimindən istifadə edə bilər.

## Manifestin imzalanması {#sign-the-manifest}

JSON-u redaktə edib yoxladıqdan sonra onu yerləşdirilə bilən `.nrt` bloku kimi imzalayın:

```bash
cargo run -p iroha_kagami -- genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` genezisin açıq açarını manifestdən oxuyur və yerləşdirilə bilən imzalanmış bloku yaratmaq üçün sahibinə məxsus, tək sərt keçidi olan adi fayldakı şəxsi açardan istifadə edir. Faylda bir kanonik şəxsi açar multihash dəyəri və ardınca yeni sətir işarəsi olmalıdır; Kagami simvolik keçidləri və `0600` rejimindən fərqli rejimləri rədd edir. Xam şəxsi açarlar əmr sətrində qəbul edilmir. Nəticə qovşaqların öz konfiqurasiyasında göstərməli olduğu fayldır.

`genesis.expected_hash` faylında şəbəkə ID-si, yəni imzalanmış genezis blokunun yoxlanmış heşi saxlanılır. Onu qovşaq operatorlarına və müştəri istifadəçilərinə etibar etdikləri kanalla göndərin. Bu, onların hər birinə genezis blokunun nəzərdə tutulan şəbəkəyə aid olduğunu təsdiqləməyə imkan verir.

## `iroha3d` proqramının konfiqurasiyası {#configure-iroha3d}

Qovşaq proqramına imzalanmış genezis blokunu göstərin:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

Qovşaqda imzalanmış fayl olsa belə, gözlənilən heş məcburidir. `expected_hash_file` və ya `expected_hash` sahələrindən birini təyin edin. Müştərilər həmin faylı öz `network_id_file` faylı kimi istifadə edir.

## Əlaqəli alətlər {#related-tools}

| Əmr | Təyinatı |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | Manifesti yoxlayır və yanlış identifikatorları bildirir |
| `kagami genesis validate-prepared` | Manifestin, imzalanmış blokun, imzalayanın və şəbəkə ID-sinin bir-birinə uyğun olduğunu yoxlayır |
| `kagami genesis normalize` | Manifesti açır və yekun sıralanmış tranzaksiyaları göstərir |
| `kagami genesis embed-pop` | Manifestə sahiblik sübutlarını əlavə edir |
| `kagami genesis materialize` | Mənbə şablonunu NPoS validatorlarının steyk etdiyi aktivlə tamamlayır |
| `kagami verify` | Manifesti adı göstərilən profillə tutuşdurur |
| `kagami localnet generate` | İmzalanmış genezisi olan tam lokal dəst yaradır |
| `cargo xtask kagami-profiles` | Adlandırılmış profillərin dəstlərini yaradır |

Generatorun reallaşdırması və əmr təfərrüatları üçün [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami/README.md) faylına baxın.
