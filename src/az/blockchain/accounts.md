---
translation_locale: az
translation_source: /blockchain/accounts.md
translation_source_hash: 05ab9cf2fa63de6ce76c3dbfbcb818b80873f8bb83845a47f0a5d7d9ebf2ec88
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Hesablar {#accounts}

Hesab tranzaksiyaları imzalaya və reyestrdəki vəziyyətə sahib ola bilən səlahiyyətli subyektdir. `AccountId` kanonikdir və tərkibində domen yoxdur: o, hesabın kontrollerindən törədilir və [I105](/az/reference/i105.md) kimi kanonik şəkildə kodlaşdırılır. İnsanın oxuya bildiyi domen və məlumat məkanı konteksti ayrıca hesab ləqəbi bağlamalarına aiddir.

## Struktur {#structure}

Qeydiyyatdan keçmiş `Account` obyektinin tərkibi belədir:

- `id`: kanonik `AccountId`
- `metadata`: hesabın ixtiyari metaməlumatı
- `label`: istəyə bağlı sabit ləqəb
- `uaid`: SORA Nexus axınlarında istifadə olunan, məcburi olmayan Universal Hesab ID-si
- `opaque_ids`: hesabın UAID-inə bağlanmış qeyri-şəffaf identifikatorlar

Hesab yaratmaq üçün istifadə olunan tranzaksiya məzmunu `NewAccount` strukturudur. O, qeydiyyatdan keçmiş hesabın istifadə etdiyi eyni kimlik, metaməlumat, etiket, UAID və qeyri-şəffaf ID sahələrini, həmçinin istəyə bağlı `controller` sahəsini daşıyır.

`uaid` kanonik `AccountId`-ni tamamlayır, onu əvəz etmir. SORA Nexus xidmətlərinə məlumat məkanları arasında sabit istifadəçi və ya təşkilat identifikatoru, məxfiliyi qoruyan qeydiyyat və ya xidmət imkanlarının axtarışı lazım olduqda ondan istifadə edin. İcra mühiti UAID ilə hesab arasında birə-bir uyğunluq indeksini saxlayır, qeyri-şəffaf identifikatorların UAID vasitəsilə bağlanmasını tələb edir və təkrarlanan və ya toqquşan qeyri-şəffaf identifikatorları rədd edir. SORA Nexus xidmət səviyyəsinin axını üçün [FHE və UAID](/az/blockchain/sora-nexus-services.md#fhe-and-uaid) bölməsinə baxın.

## Hesab kontrollerləri {#account-controllers}

Kontroller hesabın əməliyyatlara necə icazə verdiyini müəyyən edir. Onun iki növü var:

| Kontroller | Necə imzalayır |
| --- | --- |
| Tək açar | Hesabın adından bir açar cütü imzalayır. Standart müştəri konfiqurasiyası Ed25519 istifadə edir. |
| Çoximzalı | Bir neçə açar imzalayır. Hər açarın çəkisi var və tranzaksiyaya çəkilərinin cəmi həddə çatan imzalar lazımdır. |

Hesab ID-si kontrollerin kommitmentidir: açarı və ya siyasəti müəyyən edən, lakin açıqlamayan sabit uzunluqlu dəyərdir. Tək açarlı hesabın açarını şəbəkə hesab ilk dəfə imzalayanda qeydə alır. Çoximzalı hesab qeydiyyat zamanı öz siyasətini göstərməlidir. Bax: [Çoximzalı hesablar](/az/cookbook/multisig.md).

Müştəri konfiqurasiyası imzalayan səlahiyyətli hesabı qovşaq konfiqurasiyasından ayrı saxlayır:

```toml
[account]
profile = "taira"
public_key = "ed0120..."
private_key_file = "/absolute/path/to/private.key"
```

Açar formatları üçün [müştəri konfiqurasiyası](/az/guide/configure/client-configuration.md) və [açarların yaradılması](/az/guide/security/generating-cryptographic-keys.md) səhifələrinə baxın.

Hesab necə idarə olunduğunu da dəyişə bilər:

- `AddSignatory`, `RemoveSignatory` və `SetAccountQuorum` çoximzalı siyasəti dəyişir. Onları hesabın özü imzalayır.
- `SetAccountRecoveryPolicy` ləqəbi olan hesab üçün qəyyumları təyin edir. Sahib açarı itirsə, kifayət qədər qəyyum yeni açara razılıq verə bilər. Dəyişiklik gözləmə müddətindən sonra qüvvəyə minir və bu müddətdə hesab onu ləğv edə bilər.
- `SetAccountSigningKeyV1` API sorğularını imzalayan, lakin heç vaxt tranzaksiyaları imzalamayan ikinci açar əlavə edir. Şəbəkə əvvəlcə bu funksiyanı aktivləşdirməlidir.

Bax: [təlimatlar üzrə istinad](/az/reference/instructions.md#accounts-and-aliases).

## Taira-da sınayın {#try-it-on-taira}

İctimai Taira test şəbəkəsindən bir neçə kanonik hesab ID-sinin siyahısını alın:

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

Hesabın aktivlərini yoxlamaq üçün birinci çağırışın nəticəsindən hesab ID-sini kopyalayın və yola yazmazdan əvvəl onu URL üçün kodlaşdırın. Bu Python kod parçası siyahıdakı birinci hesab üçün bunu edir:

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

Bunlar açıq oxuma əməliyyatlarıdır. Hesabın yaradılması və ya yenilənməsi imzalanmış əməliyyatdır və [Taira və Minamoto ilə SORA Nexus üzərində tətbiq hazırlamaq](/az/get-started/sora-nexus-dataspaces.md) bölməsində təsvir olunan, test vəsaiti paylama xidməti vasitəsilə maliyyələşdirilmiş Taira quruluşunu tələb edir.

## Qeydiyyat və icazələr {#registration-and-permissions}

Hesablar ümumi [`Register` və `Unregister`](/az/blockchain/instructions.md#un-register) təlimatları ilə qeydiyyatdan keçirilir və qeydiyyatdan çıxarılır. Standart olaraq qeydiyyatdan keçmiş istənilən hesab başqa hesabı qeydiyyatdan keçirə bilər.

Hesabı yalnız onun özü və ya onun üçün `CanUnregisterAccount` icazəsi olan hesab qeydiyyatdan çıxara bilər. Hesab öz silinməsinin komissiyasını ödəyə bilməz, çünki silinmə komissiyanı ödəyən balansı da aparır. Komissiya sponsorundan istifadə edin və ya `CanUnregisterAccount` icazəsini başqa hesaba verin ki, təlimatı o göndərsin.

Hesab ilk dəfə aktiv və ya NFT aldıqda da Iroha onu yarada bilər. Bunu `iroha:default_account_admission_policy` zəncir parametri idarə edir:

| Ayar | Mənası | Standart dəyər |
| --- | --- | --- |
| `mode` | `ImplicitReceive` hesabları ilk qəbulda yaradır. `ExplicitOnly` qeydiyyat tələb edir. | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | Bir tranzaksiyanın bu yolla yarada biləcəyi hesabların ən böyük sayı | 16 |
| `max_implicit_creations_per_block` | Bir blokun bu yolla yarada biləcəyi hesabların ən böyük sayı | Limit yoxdur |
| `implicit_creation_fee` | Bu yolla yaradılan hər hesab üçün komissiya | Yoxdur |
| `min_initial_amounts` | Hər aktiv tərifi üçün ən kiçik ilk qəbul məbləği | Yoxdur |
| `default_role_on_create` | Yeni hesabın aldığı rol | Yoxdur |

Qeydiyyatdan sonra hesab bunları edə bilər:

- tranzaksiyaları imzalamaq
- aktivləri və NFT saxlamaq
- domenlərə, aktiv təriflərinə, triggerlərə və müqavilələrə sahib olmaq
- rollar və icazə tokenləri almaq
- metaməlumat saxlamaq
- müvafiq funksiyalar aktiv olduqda ləqəb, açarın dəyişdirilməsi, bərpa və SORA Nexus identifikasiya axınlarında iştirak etmək

## Kimlik problemlərinin həlli {#troubleshooting-identity-issues}

Tranzaksiya gözlənilmədən rədd edilirsə, bunları yoxlayın:

- müştərinin açıq açarı imzalama üçün istifadə olunan şəxsi açara uyğundur
- hesab mövcuddur: qeydiyyatdan keçib və ya aktiv alıb
- səlahiyyətli hesabda təlimatın tələb etdiyi icazələr var
- ciddi hesab sahələrində kanonik I105 hesab ID-si istifadə olunur, oxunaqlı adların hədəfi isə hesab ləqəbinin aktiv bağlaması ilə müəyyən edilir

Həmçinin bax:

- [İcazələr](/az/blockchain/permissions.md)
- [Metaməlumat](/az/blockchain/metadata.md)
- [Müştəri konfiqurasiyası](/az/guide/configure/client-configuration.md)
- [SORA Nexus məlumat məkanları](/az/get-started/sora-nexus-dataspaces.md)
