---
translation_locale: az
translation_source: /blockchain/ram-lfe.md
translation_source_hash: bd60a7643aef0f29ab77b909feca12c3235c7e255ea6cc7581492b3f69a03ce5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# RAM-LFE {#ram-lfe}

RAM-LFE Iroha-nın gizli funksiyaların hesablanması üçün siyasət və qəbz qatıdır. Siyasətin sahibi reyestrdə proqramı qeydiyyatdan keçirir, proqramın sirrini saxlayan qovşaq girişi hesablayır, çağıran isə nəticəni imzalanmış qəbzlə birlikdə alır. Əsas istifadə sahəsi identifikatorun hesaba bağlanmasıdır: telefon nömrəsi və ya e-poçt ünvanı ilkin dəyəri reyestrə yazılmadan hesabla əlaqələndirilir.

İşlək yol məlumatı gizlətmir. İlkin girişi həm siyasətin sahibi, həm də xidmət göstərən qovşaq görür. Real istismarda şifrələnmiş giriş üzərində icra mümkün deyil, çünki BFV şifrələmə profili təhlükəsiz deyil, gizli proqramın tam sübut münasibəti isə reallaşdırılmayıb.

## Cari əlçatanlıq {#current-availability}

| Backend | Cari davranış |
| --- | --- |
| `hkdf-sha3-512-prf-v1` | `signed` qəbzləri ilə mövcuddur. Qovşaq aldığı girişin açarlı heşini hesablayır. Şifrələnmiş giriş məxfiliyi təmin etmir. |
| `bfv-affine-v1` | Real istismarda qeydiyyat, aktivləşdirmə, bərpa, icra və qəbzin qəbulu bu profili rədd edir. |
| `bfv-programmed-v1` | Real istismarda qeydiyyat, aktivləşdirmə, bərpa, icra və qəbzin qəbulu bu profili rədd edir. |

Backend adları dəqiq protokol dəyərləridir. Siyasətin metaməlumatı əlçatan olmayan backend-i təsvir edə bilər. Onu dekodlaşdırmaq icranı aktivləşdirmir. Taira yalnız `signed` BFV icrasına icazə verir. `proof` rejimi əlçatan deyil.

## İdentifikatorun hesaba bağlanması {#claim-an-identifier}

İdentifikator siyasəti `phone#retail` və ya `email#retail` kimi ad məkanını, normallaşdırma qaydasını və normallaşdırılmış dəyəri qeyri-şəffaf identifikatora çevirən RAM-LFE proqramını göstərir. Normallaşdırma qaydaları bunlardır: `Exact`, `LowercaseTrimmed`, `PhoneE164`, `EmailAddress` və `AccountNumber`.

1. Sahib proqramı `RegisterRamLfeProgramPolicy`, identifikator siyasətini isə `RegisterIdentifierPolicy` ilə qeydiyyatdan keçirir, sonra onları müvafiq olaraq `ActivateRamLfeProgramPolicy` və `ActivateIdentifierPolicy` ilə aktivləşdirir.
2. Sahib identifikatoru saxlayacaq hesab üçün `POST /v1/accounts/{account_id}/identifiers/claim-receipt` sorğusunu imzalayır. Gövdə normallaşdırılmış dəyəri və yeni məxfi nonce dəyərini daşıyır. Birinci çağırış çıxış kommitmentinin açılışını hazırlayır; həmin açılışla ikinci çağırış bağlama qəbzini qaytarır.
3. Sahib və ya hesab qəbzin vaxtı bitməzdən əvvəl onunla birlikdə `ClaimIdentifier` göndərir. Hesabın universal hesab ID-si (UAID) olmalıdır.
4. Sonradan sahib dəyərə uyğun hesabı tapmaq üçün `POST /v1/identifiers/resolve` marşrutunu çağırır. `RevokeIdentifier` bağlamanı silir.

Qəbz ən çoxu 120 saniyə etibarlıdır. `phone#retail` üzrə telefon bağlamaları üçün nömrənin kanonik E.164 formasında olduğuna dair ayrıca attestasiya verən hesabın əlavə imzalanmış bəyanatı lazımdır.

Python-da `ToriiClient` obyektinin `prepare_identifier_claim`, `issue_identifier_claim_receipt` və `resolve_identifier` metodlarından, həmçinin `TransactionDraft.claim_identifier` metodundan istifadə edin. JavaScript-də `issueIdentifierClaimReceipt` və `resolveIdentifier` istifadə edin.

### Kim nəyi görür {#who-sees-what}

| Oxuyan | Nəyi görür |
| --- | --- |
| Reyestri oxuya bilən hər kəs | Siyasəti, qeyri-şəffaf identifikatoru, hesabı və onun UAID dəyərini, qəbzin heşini, yoxlama və bitmə vaxtlarını. Telefon nömrəsini və ya e-poçt ünvanını görmür. |
| Siyasətin sahibi | Özünün göndərdiyi ilkin dəyəri |
| Proqramı icra edən qovşaq | İlkin dəyəri və proqramın sirrini |
| Proqramın sirrini əldə edən hər kəs | Ehtimalları yoxlamağa kifayət edən məlumatı. Telefon nömrələrini və e-poçt ünvanlarını bir-bir yoxlamaq asandır, ona görə də sirri siyahının özü kimi qoruyun. |

### Xidmətin işə salınması {#run-the-service}

Qovşaq proqrama yalnız `[torii.ram_lfe]` onu sadaladıqda xidmət göstərir. `programs` siyahısının hər yazısında `program_id`, `secret_hex` törətmə sirri, `hidden_program_hex`, qəbzləri imzalayan ML-DSA-87 açarı `signer_private_key` və `receipt_ttl_ms` var. Bu faylı məxfi saxlayın.

Siyasətin sahibi proqramı birbaşa da icra edə bilər. `POST /v1/ram-lfe/programs/{program_id}/execute` sahibin imzaladığı sorğuda `normalized_input` (ən çoxu 512 simvol) və `input_nonce` (64 kiçik hərfli onaltılıq simvol) qəbul edir. `GET /v1/ram-lfe/program-policies` və `GET /v1/identifier-policies` siyasətləri sadalayır, `POST /v1/ram-lfe/receipts/verify` isə qəbzi yoxlayır.

## Torii marşrutları {#torii-routes}

Taira-da qeydiyyatdan keçmiş aktiv BFV proqramının sahibi müstəqil yoxlanmış siyasətlə Rust-da `Client::execute_taira_bfv_program(policy, input)` funksiyasını çağıra bilər. Müştəri girişi şifrələyir, `POST /v1/ram-lfe/programs/{program_id}/execute` sorğusunu imzalayır və həlledici xidmətin qəbzini yoxlayır.

Yalnız açıq süni verilənlərdən istifadə edin. Taira-dakı SoraCloud FHE işləri icazə və istənilən şəxsin verilənləri deşifrə etmək üçün istifadə edə biləcəyi sabit test açarı tələb edir. Bu testlər təhlükəsizlik baxımından yararlılığı təsdiqləmir.

**Ayrıca imzalanan RNS-BGV sınaq tapşırığı**

Taira-da qeydiyyatdan keçmiş hesab `POST /v1/ram-lfe/taira/affine` marşrutunda RNS-BGV vurmasını və afin RAM-LFE hesablamasını sınaya bilər. Yalnız açıq test verilənlərindən istifadə edin. Qovşaq bütün 32 giriş baytını görür və qəbz vermir. CLI nəticəni lokal olaraq yoxlayır.

```sh
iroha --config /private/runtime/taira/client.toml taira ram-lfe-affine \
  --challenge 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f --json
```

**Real istismar məhdudiyyətləri**

Torii HKDF proqramı üçün şifrələnmiş giriş qəbul etmir. Təhlükəsiz olmadığı məlum olan profil üzrə rədd cavabı `ram_lfe_encryption_unavailable` ilə HTTP 503 kimi qaytarılır. SDK-nın açıq mətni lokal şifrələyən köməkçiləri də girişi emal etməzdən əvvəl imtina edir. İlkin dəyərlər, küy parametrləri, qəbz rejimləri və qovşaq konfiqurasiyası bu profili aktivləşdirə bilməz.

Tipləşdirilmiş siyasət, şifrəli mətn sorğusu və qəbz modelləri əlçatan qalır. Dekoderlər naməlum backend adlarını və rejimləri rədd edir. Şifrəli mətn sorğusunun qurulması nə təhlükəsizliyi, nə də qəbul edilə bilməyi təsdiqləyir. İmkanın əlçatanlığını JSON-un uğurla dekodlaşdırılmasından ayrı tutun.

Hesabın, ləqəbin və komissiya sponsorluğunun qurulması identifikator bağlamaları olmadan davam edə bilər. Bunun əvəzi kimi şəxsi əlaqə məlumatlarını heç vaxt açıq ləqəblərə, tranzaksiya metaməlumatına və ya qlobal vəziyyətə yazmayın.

## Şifrəli mətn, açılışlar və qəbzlər {#ciphertext-openings-and-receipts}

İcra cavabında çıxış və icra qəbzi var. HKDF proqramı üçün çıxış qeyri-şəffaf açarlı heş materialıdır. BFV proqramı üçün o, açıq mətn açılışı olmayan şifrəli mətndir. Şifrəli mətnin heşi açıq mətnin heşi deyil. Həlledici xidmətin imzası onun bəyanatını autentifikasiya edir; şifrələnmiş icranın və ya açıq mətn çıxışının düzgünlüyünü sübut etmir.

İdentifikatorun yoxlanması ayrıca təqdim edilən açılışı müstəqil bərkidilmiş səlahiyyətli hesab, imza, proqram kimliyi, şifrəli mətnlər, parametrlərin və hesablama açarının daycestləri və etibarlılıq müddəti ilə tutuşdurur. Şəbəkə, siyasət sahibi, proqram və səlahiyyətli hesab üzrə etibar dayaqlarını etibarsız siyasət cavablarından asılı olmadan əldə edin.

Telefon iddiaları həmçinin girişin kanonik E.164 formasında olduğuna dair kanonikliyi təsdiqləyən bərkidilmiş hesabın attestasiyasını və şəbəkə ilə məhdudlaşan açarlı nullifikatoru tələb edir. Açılış təkbaşına nə normallaşdırmanı, nə də təsadüfiləşdirilmiş şifrəli mətnlər arasında unikallığı sübut edir. Bu yoxlamalar təhlükəsiz olmayan şifrələməni düzəldə bilməz.

## Real istismar üçün şifrələmə niyə əlçatan deyil {#why-encryption-is-unavailable}

Diaqnostika konstruksiyası həm şifrəli mətnin modulunu, həm də açıq açarın xətalarını açıq mətnin moduluna bölünən edir. Açıq mətn halqasına reduksiya xətanı açıq açar tənliyindən çıxarır. İmzalar və icra sübutları məxfiliyi bərpa edə bilməz. Hesab əməliyyatları üzrə deterministik sınaq verilənləri təhlükəsizlik dəlili deyil və onlarla tətbiq verilənləri şifrələnməməlidir.

## Aktivləşdirmə tələbləri {#requirements-for-activation}

Əvəzedici həll girişin və funksiyanın məxfiliyinə açıq zəmanətlər, nəzərdən keçirilmiş açar/şifrəli mətn qəbulu, deşifrə davranışı, düzgünlük/küy hədləri və proqram limitləri tələb edir. Onun sübutu bütöv interpretatoru məhdudlaşdırmalı, girişi, çıxışı, proqramı və mötəbər siyasət kontekstini bağlamalıdır.

Aktivləşdirmə dəyişməz resurs limitləri daxilində həqiqi müsbət və hücum ssenariləri üzrə sübutlar, müstəqil kriptoqrafik ekspertiza və buraxılmış SDK/qovşaq yararlılığının təsdiqini tələb edir. Tərtibatçı API-si yararlılığı təsdiqlənmiş profili, təhlükəsiz təsadüfiliyi və məxfi dəyərlərin sahibliyini avtomatik seçməlidir; tətbiqlər transkriptin daxili elementlərini və ya şifrələmənin ilkin dəyərlərini deyil, öz proqramını və girişini təqdim edir.
