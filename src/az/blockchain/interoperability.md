---
translation_locale: az
translation_source: /blockchain/interoperability.md
translation_source_hash: f5c05637d8f0c83256bb4a5d606dec6ece652172189c5510d82a333a5c44bf19
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Qarşılıqlı uyğunluq {#interoperability}

Iroha öz bloklarını digər sistemlərə sübut edə, həmçinin digər blokçeynlərlə qarşılıqlı şəkildə dəyər köçürə bilir. Bunun iki səviyyəsi var:

- **Yekunluq sübutları** istənilən proqrama Iroha blokunun yekun olduğunu onu təqdim edən qovşağa etibar etmədən yoxlamağa imkan verir. Onlardan körpülər, yüngül müştərilər, birjalar və auditorlar üçün istifadə edin.
- **SCCP**, yəni SORA-nın zəncirlərarası protokolu, aktivləri SORA Taira şəbəkəsi ilə Ethereum, BNB Smart Chain və TON arasında köçürmək üçün həmin sübutdan istifadə edir. Heç bir körpü operatoru vəsaiti saxlamır və köçürmələri imzalamır.

::: warning
SCCP reallaşdırılıb, lakin real istismar üçün yararlılığı təsdiqlənməyib və standart olaraq heç bir dəyər daşımır. Şəbəkə marşrutsuz başlayır. Kimsə köçürmə edə bilməzdən əvvəl Parlament marşrutu qeydiyyatdan keçirməlidir, bu buraxılışda isə Parlamentə bunun üçün lazım olan təsdiqlənmiş səs bülleteni yoxdur. Bax: [İdarəetmənin nəyi aktivləşdirməli olduğu](#what-governance-must-activate).
:::

## Iroha yekunluğunun yoxlanması {#verify-iroha-finality}

Validatorların üçdə ikisindən çoxu bloku imzaladıqda blok yekun olur. Iroha həmin imzaları bir Commit sertifikatında birləşdirir. Yüngül müştəri qovşaq işlətmək əvəzinə sertifikatları yoxlayan proqramdır.

### Sübutun alınması {#get-a-proof}

| Marşrut | Nə qaytarır |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `GET /v1/bridge/finality/{height}` | Bir blokun yekunluq sübutunu |
| `GET /v1/bridge/finality/interval/{from}/{to}` | Ən çoxu 64 ardıcıl blokun sübutlarını |
| `GET /v1/bridge/finality/bundle/{height}` | Sübutu şəbəkə ID-si ilə birlikdə |
| `GET /v1/bridge/finality/attestation/{height}` | Ən yeni blok haqqında bu qovşağın imzaladığı bəyanatı |
| `GET /v1/bridge/finality/attestation/latest` | Eyni bəyanatı, hansı blokun ən yeni olmasından asılı olmayaraq |

`SumeragiFinalityProof` üç hissədən ibarətdir: blokun başlığı, Commit sertifikatı və nəticələri ilə birlikdə tam imzalanmış blok, həmin hündürlük üçün validatorlar komitəsi və onun hər üzvünün açara sahiblik sübutu. Cavablar standart olaraq Norito formatındadır; `Accept` başlığı ilə istəsəniz, JSON qaytarılır.

Attestasiya üçün `X-Iroha-Finality-Challenge` başlığında kiçik hərfli onaltılıq formada yeni 32 baytlıq təsadüfi yoxlama dəyəri lazımdır. O, bir qovşağın nə gördüyünü bildirir və yekunluq sübutunu əvəz etmir.

::: warning
Bu sübutlarda tam bloklar var. İctimai şəbəkədə hər kəs onları, o cümlədən məhdud məlumat məkanlarına aid yazıları hesab olmadan oxuya bilər. Bunun yolverilməz olduğu qovşaqlarda `torii.require_api_token` təyin edin. Yerli yekunluğu olan özəl məlumat məkanı həmişə öz tokenini tələb edir.
:::

### Sübutun yoxlanması {#check-the-proof}

Sübut öz komitəsini özü göstərir, ona görə də təkcə sübut kifayət deyil. Etibar etdiyiniz nöqtədən başlayın və irəliləyin:

1. İmzalanmış genezis blokunu yoxladığınız qovşaqdan deyil, etibar etdiyiniz mənbədən alın. Onu zəncir ID-si və genezis validatorları ilə birlikdə `SumeragiFinalityVerifier::new` funksiyasına ötürün.
2. Əvvəl 1-ci, sonra 2-ci blokun sübutunu yoxlayın və bu qayda ilə davam edin. Yoxlayıcı yalnız növbəti hündürlüyü qəbul edir. Hər blok üçün o, əvvəlki blokla əlaqəni, əvvəlki blokun təyin etdiyi komitəni və birləşdirilmiş imzanı yoxlayır.
3. Tranzaksiyanın və onun uğurlu nəticəsinin yoxlanmış blokun içində olduğunu təsdiqləmək üçün `verify_committed_transaction` istifadə edin.

Rust müştərisi növbəti sübutu bir çağırışla alır və yoxlayır. Burada `client` `iroha::blocking::Client` tipindədir, `verifier` isə 1-ci addımdakı `SumeragiFinalityVerifier` obyektidir:

```rust
let proof = client
    .client()
    .get_next_sumeragi_finality_proof(height, &mut verifier)?;
```

`get_sumeragi_finality_proof` yalnız sübutun strukturunu yoxlayır. O, komitəni autentifikasiya etmir.

Hər dəfə genezisdən başlamamaq üçün `export_checkpoint` ilə nəzarət nöqtəsini saxlayın və onu `from_trusted_checkpoint` ilə yükləyin. Nəzarət nöqtəsi etibarın yeni başlanğıc nöqtəsidir. Yalnız özünüzün yaratdığınız və ya müstəqil şəkildə əldə etdiyiniz nöqtəni yükləyin, yoxladığınız qovşaqdan alınanı isə heç vaxt yükləməyin.

## Aktivlərin SCCP ilə köçürülməsi {#move-assets-with-sccp}

SCCP Taira-nı bu şəbəkələrlə birləşdirir:

| Şəbəkənin adı | Zəncir | Aktiv | Həmin zəncirdəki token |
| ------------------ | ----------------------- | ----- | --------------------------- |
| `ethereum-mainnet` | Ethereum, zəncir ID-si 1 | XOR | ERC-20, daxili körpü ilə |
| `bsc-mainnet` | BNB Smart Chain, ID 56 | XOR | BEP-20, daxili körpü ilə |
| `ton-mainnet` | TON | XOR | Jetton, daxili körpü ilə |
| `ton-testnet` | TON test şəbəkəsi | XOR | Jetton, daxili körpü ilə |
| `ton-testnet-kusd` | TON test şəbəkəsi | KUSD | Jetton, daxili körpü ilə |

Başqa heç bir şəbəkə və ya aktiv dəstəklənmir.

SCCP kilidləmə və emissiya ilə işləyir. Reyestr orijinal aktivi yalnız protokolun vəsait silə bildiyi eskrou hesabında kilidləyir, digər zəncirdəki müqavilə isə eyni məbləğdə bükülmüş token emissiya edir. Əks istiqamətdə müqavilə tokeni məhv edir, reyestr isə orijinal aktivi buraxır. Hər müqavilənin sabit emissiya həddi var; sahibi və ya inzibatçı açarı isə yoxdur.

### Taira-dan digər zəncirə göndərmə {#send-from-taira-to-another-chain}

<FlowScene name="bridge">

1. Göndərən `RecordSccpMessage` təlimatını imzalayır, reyestr isə məbləği kilidləyir.
2. Blok təsdiqlənir. Onun sertifikatı bütün zəncirlərarası mesajların kökünü əhatə edir.
3. İstənilən şəxs sübutu Torii-dən ala bilər.
4. O, sübutu digər zəncirdəki müqaviləyə göndərir. Müqavilə validatorların imzasını, mesajın yolunu, nonce dəyərini və son tarixi yoxlayır.
5. Müqavilə alıcıya eyni məbləği emissiya edir.

</FlowScene>

1. Göndərən şəbəkəni, marşrutun redaksiyasını, məbləği və alıcının ünvanını göstərməklə `RecordSccpMessage` təlimatını imzalayır. Reyestr məbləği kilidləyir və unikal nonce dəyəri və son tarixi olan mesajı qeydə alır.
2. Blok təsdiqlənir. Onun sertifikatı bütün zəncirlərarası mesajların kökü daxil olan kiçik başlığı əhatə edir, ona görə də sübut dərhal mövcud olur.
3. İstənilən şəxs sübutu `GET /v1/sccp/messages/{message_id}/proof` marşrutundan oxuyur və müqaviləyə göndərir.
4. Müqavilə validatorların birləşdirilmiş imzasını, mesajdan imzalanmış kökə gedən yolu və nonce dəyərinin istifadə olunmadığını yoxlayır. Sonra alıcıya emissiya edir.

Alıcı və məbləğ imzalanmış mesajın bir hissəsidir, ona görə də sübutu göndərən şəxs onları dəyişə bilməz.

Son tarixə qədər (standart olaraq 7 gün) heç kim sübutu göndərməsə, müqavilə artıq həmin mesaj üzrə emissiya edə bilməz. Bundan sonra istənilən şəxs digər zəncirdə nonce dəyərini etibarsız edə və bunu Taira-da `SubmitSccpOutboundVoidV1` ilə sübut edə bilər. Reyestr vəsaiti göndərənə geri qaytarır.

Emissiya edilmiş köçürməni geri qaytarmaq mümkün deyil. Alıcının ünvanını diqqətlə yoxlayın.

### Aktivlərin Taira-ya qaytarılması {#bring-assets-back-to-taira}

1. Sahib Ethereum və ya BNB Smart Chain müqaviləsində `transferToTaira` funksiyasını çağırır və ya TON-da Jetton tokenini məhv edir və Taira-dakı alıcını göstərir.
2. Digər zəncir məhvetməni yekunlaşdırır.
3. İstənilən şəxs dəlilləri toplayır və Taira-da `SubmitSccpInboundMessageV1` göndərir.
4. Taira validatorlarının hər biri dəlilləri digər zəncirin reyestrin özündə saxlanılan yüngül müştərisi ilə yoxlayır. Dəlil etibarlıdırsa, reyestr aktivi alıcıya buraxır.

Marşrut dayandırılıbsa, sübut edilmiş tələb `Pending` statusunda gözləyir. İstənilən şəxs sonra `SettleSccpV1` ilə, yeni sübut olmadan yenidən cəhd edə bilər. Məhvetmə dəlilini ləngitmədən göndərin: hər yüngül müştəri dəlili yalnız məhdud müddət ərzində qəbul edir.

Komissiya üçün XOR-u olmayan alıcı vəsaiti özü tələb edə bilər. Alıcının özünün göndərdiyi etibarlı tələb üçün tranzaksiya komissiyası ödənilmir. Reyestr buraxdığı məbləğdən kiçik komissiya, standart olaraq aktivin 0.01 vahidini tutur.

### Taira digər zəncirləri necə yoxlayır {#how-taira-checks-the-other-chains}

Reyestr hər mənbə zənciri üçün bir yüngül müştəri saxlayır:

| Zəncir | Yüngül müştəri nəyi yoxlayır |
| --------------- | ------------------------------------------------------------------------------------ |
| Ethereum | Yekun blok üzərində sinxronlaşdırma komitəsinin ən azı üçdə ikisinin imzalarını |
| BNB Smart Chain | Validatorlar dəstinin ən azı üçdə ikisinin sürətli yekunluq səslərini |
| TON | Masterchain bloku üzərində validatorların ümumi çəkisinin üçdə ikisindən çoxunun imzalarını |

Yekun blokdan Merkle yolu birbaşa məhvetmə hadisəsinə aparır. Heç kim yeniləməsə, yüngül müştərilər köhnəlir. İstənilən şəxs onları öz sübutunu daşıyan `AdvanceSccpLightClientV1` ilə irəli apara bilər.

### Ötürücülər nə edir {#what-relayers-do}

Ötürücü sübutu bir zəncirdən digərinə aparan istənilən tərəfdir: göndərən, alıcı və ya xidmət. Ötürücülərə icazə, steyk və ya xüsusi açar lazım deyil. Onlar komissiyanı sübutu göndərdikləri zəncirdə ödəyir. Ötürücü ləngiyə və ya heç işləməyə bilər, lakin köçürməni saxtalaşdıra, başqa ünvana yönəldə və ya təkrar göndərə bilməz.

Validatorların qovşaqları standart olaraq keeper xidmətini də işlədir. O, yüngül müştəriləri yeniləyir, boş dayanan şəbəkələrdə SCCP-yə lazım olan blokların yaranmasını təmin edir və müqavilələrdə Taira-nın heç vaxt yaratmadığı sertifikatları axtarır. Xidmət digər zəncirlərin açıq son nöqtələrindən və vəsait tələb etməyən açardan istifadə edir. O, sizin köçürmələrinizi çatdırmır. Onu `[sccp.keeper]` və `[sccp.light_client_keeper]` bölmələrində konfiqurasiya edin.

### Nəyə etibar edirsiniz {#what-you-trust}

- **Taira-dan:** müqavilə Taira-nın validatorlarına etibar edir. Tərkibdən çıxmış validatorun köhnə açarı özündə qalır, ona görə də hər hansı müqavilə həmin açarı qəbul edə bildiyi müddətdə onun steyki kilidli qalır və cərimə olaraq silinə bilər. İstənilən şəxs saxta sertifikat barədə `SubmitSccpForgeryEvidenceV1` ilə məlumat verə bilər. Hər müqavilə komitəyə standart olaraq 14 gün etibar edir. Heç kim ona vaxtında daha yeni komitə təqdim etməsə, müqavilə emissiyanı dayandırır, gözləyən köçürmələr isə etibarsız edilib geri qaytarıla bilər.
- **Taira-ya:** reyestr mənbə zəncirinin yekunluğuna, Taira-nın öz validatorlarına və yüngül müştəri üçün Parlamentin razılıq verdiyi başlanğıc nöqtəsinə etibar edir.
- **İdarəetmə:** marşrutlara və yüngül müştərilərə Parlament nəzarət edir.

Müqavilədə nə vaxtsa saxta sertifikat istifadə olunarsa, Parlament həmin marşrutu karantinə ala bilər. Bundan sonra tələblər qalan vəsaitdən ödənilir və bu, onların tam dəyərindən az ola bilər.

### İdarəetmənin nəyi aktivləşdirməli olduğu {#what-governance-must-activate}

SCCP şəbəkədə yalnız onun genezisində `InitializeSccpV1` olduqda mövcuddur. Bu təlimat parametrləri təyin edir və eskrou hesablarını yaradır, lakin marşrut yaratmır. Sonra [SORA Parlamenti](/az/blockchain/governance.md) bu addımların hər birini SCCP marşrutu təklifi vasitəsilə qüvvəyə mindirməlidir:

| Addım | Əməliyyat |
| -------------------------------- | ---------------------------- |
| Mənbə zəncirinin yüngül müştərisini quraşdırmaq | `InitializeLightClient` |
| Yerləşdirilmiş müqaviləni qeydiyyatdan keçirmək | `RegisterRoute` |
| Marşrutu köçürmələr üçün açmaq | `ActivateRevision` |

Yeni marşrut `Staged` vəziyyətində başlayır və aktivləşdirilənə qədər dəyər daşıya bilmir. Parlament marşrutu dayandıra, əvəz edə, çıxan yeni köçürmələrin qarşısını ala, istifadədən çıxara və ya yüngül müştərini dondura da bilər. Daha kiçik vətəndaş heyəti şəbəkəni tez dayandıra bilər. O, başqa heç nə edə bilməz və onun qoyduğu dayandırma standart olaraq 10 gündən sonra öz-özünə bitir.

`RegisterRoute` üçün daha iki şərt var: Parlament üçün yararlılığı təsdiqlənmiş postkvant səs bülleteni və karantindəki marşrutlar üçün yararlılığı təsdiqlənmiş uçot. Bu buraxılışda onların heç biri üçün təsdiq yoxdur, ona görə də reyestr real istismar şəbəkəsində marşrutu qeydiyyatdan keçirməkdən imtina edir. Yeganə istisna genezisi `sccp_test_network_operator` sahəsində operatoru göstərən test şəbəkəsidir. Bu halda həmin bir hesab Parlamentin yerini tutur, ona görə də belə şəbəkədə bu səhifədə təsvir olunan müdafiə yoxdur. Orada marşrutu aktivləşdirmək üçün SCCP risk uçotu da genezisdə seçilməlidir.

Şəbəkə əsasında nəsə qurmazdan əvvəl onun vəziyyətini yoxlayın:

```bash
iroha --config client.toml sccp info
iroha --config client.toml sccp routes
iroha --config client.toml sccp governance readiness
iroha --config client.toml sccp light-client status
```

### CLI ilə köçürmə {#transfer-with-the-cli}

`iroha sccp` bütün axını əhatə edir: `send`, `finalize`, `burn`, `claim`, `void`, `refund` və `status`. O, şəbəkəni qovşağın dediyi ilə deyil, sizin təqdim etdiyiniz imzalanmış genezis və reyestr vəziyyətinin sertifikatlaşdırılmış nüsxəsi ilə tutuşdurur. Həmin nüsxəni `iroha sccp export-cut` ilə saxlayın. Hər köçürmənin axın ID-si var. Eyni köçürməni davam etdirmək üçün qəza dayanmasından sonra ondan yenidən istifadə edin.

Oxuma marşrutları `/v1/sccp/*` altındadır və hesab tələb etmir. Bax: [Torii son nöqtələri](/az/reference/torii-endpoints.md#nexus-bridges-and-storage).

## Ümumi körpü təlimatları {#generic-bridge-instructions}

Məlumat modeli digər körpü həlləri üçün `SubmitBridgeProof` və `RecordBridgeReceipt` təlimatlarını da müəyyən edir. Reyestrdə onların sübut formatları üçün yoxlayıcı yoxdur və o, göndərilən hər sübutu rədd edir. Onların əsasında heç nə qurmayın. Başqa zənciri qoşmaq üçün körpünüzün Iroha tərəfində yekunluq sübutlarından istifadə edin.

## Əlaqəli səhifələr {#related-pages}

- [Konsensus](/az/blockchain/consensus.md)
- [İdarəetmə](/az/blockchain/governance.md)
- [Ödənişlər](/az/blockchain/payments.md)
- [Körpü yekunluğunun spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/bridge_finality.md)
- [SCCP spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sccp.md)
- [EVM müqaviləsi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/contracts/evm/sccp/SccpTairaXor.sol)
