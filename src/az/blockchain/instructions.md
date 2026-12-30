---
translation_locale: az
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha xüsusi təlimatları {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

[Iroha-nın necə işlədiyini](/az/blockchain/iroha-explained) izah edərkən demişdik ki, Iroha xüsusi təlimatları (ISI) qlobal vəziyyəti dəyişir. Smart müqavilələr onu eyni təlimatlar vasitəsilə dəyişir. Bu dərslikdə ayrı-ayrı dillər üzrə bələdçiləri oxumusunuzsa, artıq bir neçə təlimatla tanışsınız: `Register<Account>` və `Mint<Quantity, Asset>`.

Bu səhifədə əksər tətbiqlərin istifadə etdiyi təlimatlar izah olunur. [Təlimatlar üzrə istinad səhifəsi](/az/reference/instructions.md) bütün təlimatları sadalayır və şəbəkənin standart olaraq hansılarını qəbul etdiyini göstərir.

| Təlimat | Təsvir |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Qeydiyyat və qeydiyyatın ləğvi](#un-register) | Blokçeyndəki yeni obyektə ID verir. |
| [Mint/Burn](#mint-burn) | Ədədi aktivləri emissiya və ya məhv edir, yaxud triggerin təkrar sayını artırır və ya azaldır. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Blokçeyn obyektinin metaməlumatını yeniləyir. |
| [SetParameter](#setparameter) | Bütün zəncirə aid parametri təyin edir. |
| [Grant/Revoke](#grant-revoke) | İcazə və rolları verir və ya geri alır. |
| [Transfer](#transfer) | Sahibliyi və ya aktivin dəyərini köçürür. |
| [Daxili eskrou və aktiv kilidləri](#native-escrow-and-asset-locks) | Ədədi aktivləri protokol kastodisində kilidləyir. |
| [Maliyyə təlimatları](#financial-instructions) | Əqdlər üzrə hesablaşmaq, istiqraz və repo əməliyyatları aparmaq, limitlər təyin etmək. |
| [Atomik məxfi hesablaşma](#atomic-private-settlement) | Konfidensial fondları və atomik dəstləri idarə edir. |
| [ExecuteTrigger](#executetrigger) | Triggerləri icra edir. |
| [Log/Custom/Upgrade](#other-instructions) | Loqa yazır, icra mühitinin davranışını genişləndirir və ya yeniləyir. |

Iroha xüsusi təlimatlarının xülasəsindən başlayaq: hər təlimat hansı obyektlər üçün çağırıla bilər və hər obyekt üçün hansı təlimatlar mövcuddur.

## Xülasə {#summary}

Hər təlimat üçün onun tətbiq oluna biləcəyi obyektlərin siyahısı verilir. Məsələn, köçürmə variantları sahibi ola bilən reyestr obyektlərini və ədədi aktivləri, emissiya isə ədədi aktivləri və trigger təkrarlarını əhatə edir.

Bəzi təlimatlar üçün təyinat göstərilməlidir. Məsələn, aktivləri köçürürsünüzsə, onları hansı hesaba köçürdüyünüzü həmişə göstərməlisiniz. Nəyisə qeydiyyatdan keçirdikdə isə sizə yalnız qeydiyyatdan keçirmək istədiyiniz obyekt lazımdır.

| Təlimat | Obyektlər | Təyinat |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | adi domenin, məlumat məkanı ləqəbinin və hesab ləqəbinin qurulması | |
| [Qeydiyyat və qeydiyyatın ləğvi](#un-register) | hesablar, aktiv tərifləri, NFT, rollar, triggerlər, qovşaqlar; domenin silinməsi | |
| [Mint/Burn](#mint-burn) | ədədi aktivlər, trigger təkrarları | hesablar və ya triggerlər |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | [metaməlumatı](./metadata.md) olan obyektlər: domenlər, hesablar, aktiv tərifləri, NFT, RWA, triggerlər | |
| [SetParameter](#setparameter) | zəncir parametrləri | |
| [Grant/Revoke](#grant-revoke) | [rollar, icazə tokenləri](/az/blockchain/permissions.md) | hesablar və ya rollar |
| [Transfer](#transfer) | domenlər, aktiv tərifləri, ədədi aktivlər, NFT | hesablar |
| [Daxili eskrou və aktiv kilidləri](#native-escrow-and-asset-locks) | ədədi aktiv eskrouları, aktiv kilidləri, şərti eskroular | alıcılar, təyinat hesabları və ya mübahisə üzrə bölgülər |
| [Maliyyə təlimatları](#financial-instructions) | hesablaşmanın hissələri, istiqrazlar, repo razılaşmaları, aktiv köçürmələrinə nəzarət | hesablar |
| [Atomik məxfi hesablaşma](#atomic-private-settlement) | marşrutla məhdudlaşan konfidensial fondlar, siyasət rotasiyaları, yekunlaşmış dəstlər və ləğv işarələri | |
| [ExecuteTrigger](#executetrigger) | triggerlər | |
| [Log/Custom/Upgrade](#other-instructions) | loqlar, icraçıya xas məzmunlar, icraçı yeniləmələri | |

ISI-yə başqa cür, yəni təsir etdikləri reyestr obyekti baxımından da yanaşmaq olar:

| Hədəf | Təlimatlar |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Hesab | hesabı qeydiyyatdan keçirmək/çıxarmaq, aktiv almaq, hesabın metaməlumatını yeniləmək, icazə və rolları vermək/geri almaq |
| Domen | domenin qurulmasını təmin etmək, domeni qeydiyyatdan çıxarmaq, domen sahibliyini köçürmək, domenin metaməlumatını yeniləmək |
| Aktiv tərifi | tərifi qeydiyyatdan keçirmək/çıxarmaq, sahibliyi köçürmək, metaməlumatı yeniləmək |
| Aktiv | ədədi miqdarı emissiya/məhv etmək, ədədi miqdarı köçürmək |
| Eskrou | daxili kastodi qeydlərini yaratmaq, qəbul etmək, ödənişin göndərildiyini qeyd etmək, vəsaiti buraxmaq, ləğv etmək, mübahisə açmaq, mübahisəni həll etmək, attestasiya vermək, kiliddən çıxarış etmək və ya vaxtı bitmiş kimi bağlamaq |
| NFT | NFT qeydiyyatdan keçirmək/çıxarmaq, sahibliyi köçürmək, metaməlumatı yeniləmək |
| RWA | lotları qeydiyyatdan keçirmək, miqdarı köçürmək, bloklamaq/blokdan çıxarmaq, dondurmaq/dondurmanı ləğv etmək, geri ödəmək, birləşdirmək, metaməlumatı və nəzarət ayarlarını yeniləmək |
| Trigger | qeydiyyatdan keçirmək/çıxarmaq, trigger təkrarlarının sayını artırmaq/azaltmaq, triggeri icra etmək, triggerin metaməlumatını yeniləmək |
| Qlobal vəziyyət | qovşaqları və rolları qeydiyyatdan keçirmək/çıxarmaq, parametrləri təyin etmək, icraçını yeniləmək |

## CLI nümunələri {#cli-examples}

Bu səhifədəki nümunələr `iroha` icra faylından və [lokal şəbəkənin](/az/get-started/launch-iroha.md) müştəri konfiqurasiyasından istifadə edir:

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Tranzaksiya göndərən hər əmr üçün `--fee-payer` lazımdır. `authority` dəyəri komissiyanı imzalayan hesabın ödədiyini bildirir. Aşağıdakı şərti dəyərləri şəbəkənizin dəyərləri ilə əvəz edin:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Nümunələri ictimai Taira test şəbəkəsində icra etmək üçün Taira müştəri konfiqurasiyasından istifadə edin və əvvəlcə test XOR-u alın. Bax: [Taira-da test XOR-unun alınması](/az/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

## EnsureAlias {#ensurealias}

`EnsureAlias` domenləri və onların Sora Name Service (SNS) icarələrini yaradır. O, dəqiq məlumat məkanını, sahibi, icarə müddətini və qiymət qorumasını deklarativ şəkildə bağlayır, sonra tələb olunan bütün vəziyyəti atomik olaraq yaradır və ya düzəldir. Autentifikasiya olunmuş `POST /v1/aliases/setup/plan` son nöqtəsindən və ya ona uyğun CLI iş axınından istifadə edin:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

Niyyətdə və planda məxfi məlumat yoxdur, lakin tətbiq addımı konfiqurasiyadakı hesabla adi tranzaksiyanı imzalayıb göndərir. Plan öz şəbəkəsinə, səlahiyyətli hesabına, cari vəziyyətin istinad nöqtəsinə və son icra vaxtına bağlıdır; onu heç vaxt başqa şəbəkədə təkrar istifadə etməyin.

## Qeydiyyat və qeydiyyatın ləğvi {#un-register}

Qeydiyyatdan keçirmə və qeydiyyatdan çıxarma blokçeyndəki yeni obyektə ID vermək üçün istifadə olunan təlimatlardır.

Qeydiyyatdan keçirilə bilən hər şey həm `Registrable`, həm də `Identifiable` olur, lakin `Identifiable` olan hər şey `Registrable` deyil. Obyektlərin çoxu birbaşa qeydiyyatdan keçirilir, amma bəzi hallarda blokçeyndəki təmsildə xeyli çox məlumat olur. Təhlükəsizlik və məhsuldarlıq səbəbindən belə məlumat strukturları üçün quruculardan (məsələn, `NewAccount`) istifadə edirik, qovşağın qeydiyyatı üçün isə sahiblik sübutu tələb edən ayrıca təlimat var. Bir qayda olaraq, qeydiyyatdan keçirilə bilən hər şeyi qeydiyyatdan çıxarmaq da olar, lakin bu, istisnasız qayda deyil.

Hesabları, aktiv təriflərini, NFT, qovşaqları, rolları və triggerləri qeydiyyatdan keçirə bilərsiniz. Domenin qurulması `EnsureAlias` istifadə edir; xam `Register::Domain` məzmunu yalnız genezis və ilkin yükləmə üçün ayrılıb. Qovşağın qeydiyyatı qovşaq açarı üçün sahiblik sübutunu daşıyan `RegisterPeerWithPop` təlimatından istifadə edir. Obyekt adlarına qoyulan məhdudiyyətləri öyrənmək üçün [adlandırma qaydalarına](/az/reference/naming.md) baxın.

RWA lotları bunun üçün ayrılmış `RegisterRwa` təlimatı ilə yaradılır. `UnregisterRwa` təlimatı yoxdur; təmsil olunan miqdarı dövriyyədən çıxarmaq üçün `RedeemRwa` istifadə edin. Standart icraçı RWA təlimatlarını rədd edir, ona görə də şəbəkə onları qəbul edən icraçı quraşdırmalıdır. Bax: [Real dünya aktivləri](/az/blockchain/rwas.md).

::: info

Qeydiyyatdan keçmiş istənilən hesab başqa hesabı qeydiyyatdan keçirə bilər. Iroha hesabı ilk dəfə aktiv alanda da yarada bilər. Bunun baş verib-verməyəcəyini, bir tranzaksiyanın neçə hesab yarada biləcəyini və hansı komissiyanın tətbiq olunduğunu şəbəkənin hesab qəbulu siyasəti müəyyən edir. Bax: [Hesablar](/az/blockchain/accounts.md).

:::

::: info

Etibarlı qovşaqların ilkin dəstinə daxil olmayan qovşağı əlavə etmək üçün onu qeydiyyatdan keçirin.

:::

Blokçeyn obyektlərini qeydiyyatdan keçirmək üçün dilinizə uyğun bələdçidən istifadə edin:

| Dil | Bələdçi |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | Domenləri qurmaq, hesabları və aktivləri qeydiyyatdan keçirmək üçün [Iroha CLI](/az/get-started/operate-iroha-via-cli.md) istifadə edin. |
| Rust | [Rust dərsliyindən](/az/guide/tutorials/rust.md) istifadə edin. |
| Kotlin/Java | [Kotlin/Java dərsliyindən](/az/guide/tutorials/kotlin-java.md) istifadə edin. |
| Python | [Python dərsliyindən](/az/guide/tutorials/python.md) istifadə edin. |
| JavaScript/TypeScript | [JavaScript/TypeScript dərsliyindən](/az/guide/tutorials/javascript.md) istifadə edin. |

Adi domenin qurulmasını planlaşdırın və tətbiq edin, sonra domen lazım olmadıqda onu qeydiyyatdan çıxarın:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Hesabları qeydiyyatdan keçirin və qeydiyyatdan çıxarın. `BOB` hesabını qeydiyyatdan çıxarmaq üçün imzalayana həmin hesab üzrə `CanUnregisterAccount` icazəsi lazımdır; onu `BOB` verə bilər. Bax: [Qeydiyyat və icazələr](/az/blockchain/accounts.md#registration-and-permissions):

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Aktiv təriflərini qeydiyyatdan keçirin və qeydiyyatdan çıxarın. Domendə tərifi yalnız həmin domenin sahibi qeydiyyatdan keçirə bilər:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

NFT qeydiyyatdan keçirin və çıxarın. NFT qeydiyyatı məzmun JSON-unu standart girişdən oxuyur:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Rolları qeydiyyatdan keçirin və çıxarın:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Triggerləri qeydiyyatdan keçirin və qeydiyyatdan çıxarın. Triggerin qeydiyyatı üçün ya kompilyasiya edilmiş IVM baytkodu, ya da seriallaşdırılmış təlimat siyahısı lazımdır. Bu nümunə CLI ilə `Log` təlimatını qurur və onu triggerin qeydiyyatına ötürür. Trigger saatda bir dəfə, cəmi 24 dəfə işə düşür:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Qovşaqları qeydiyyatdan keçirin və qeydiyyatdan çıxarın. İmzalayana `CanManagePeers` icazəsi lazımdır; onu yalnız genezis verə bilər və yaradılmış lokal şəbəkədə bu icazə yoxdur. BLS açarınız və PoP dəyəriniz hələ yoxdursa, onları `kagami` ilə yaradın:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Emissiya və məhvetmə {#mint-burn}

Emissiya və məhvetmə ədədi aktivlərə və təkrar sayı məhdud olan triggerlərə aid ola bilər. Aktiv tərifi aktivin neçə dəfə emissiya edilə biləcəyini müəyyən edir: məhdudiyyətsiz, bir dəfə, müəyyən sayda və ya heç vaxt.

Aktiv tərifinin sahibi və [emissiya icazəsi](/az/reference/permissions.md) olan hesab istənilən hesaba emissiya edə bilər. Balansı onun sahibi olan hesab, tərifin sahibi və ya məhvetmə icazəsi olan hesab məhv edə bilər. Aktiv miqdarları mənfi olmur, ona görə də heç vaxt `$-1.0` aktiviniz ola bilməz və ya mənfi məbləği məhv edib emissiya əldə edə bilməzsiniz.

Blokçeyn aktivlərini emissiya etmək üçün dilinizə uyğun bələdçidən istifadə edin:

- [CLI](/az/get-started/operate-iroha-via-cli.md)
- [Rust](/az/guide/tutorials/rust.md)
- [Kotlin/Java](/az/guide/tutorials/kotlin-java.md)
- [Python](/az/guide/tutorials/python.md)
- [JavaScript/TypeScript](/az/guide/tutorials/javascript.md)

Aktivlərin məhv edilməsinə dair nümunələr:

- [CLI](/az/get-started/operate-iroha-via-cli.md)
- [Rust](/az/guide/tutorials/rust.md)

Ədədi aktivləri emissiya və məhv edin:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Trigger təkrarlarının sayını artırın və azaldın:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Köçürmə {#transfer}

Köçürmələr sahibliyi və ya dəyəri hesablar arasında hərəkət etdirir. Ümumi köçürmə variantları domenləri, aktiv təriflərini, ədədi aktivləri və NFT əhatə edir. RWA miqdarının köçürülməsi [Real dünya aktivləri](/az/blockchain/rwas.md) səhifəsində təsvir edilən ayrıca `TransferRwa` və `ForceTransferRwa` təlimatlarından istifadə edir.

Hesab öz balanslarını köçürə bilər. Başqa hesabın saxladığı balansı köçürmək üçün ona [köçürmə icazəsi](/az/reference/permissions.md) lazımdır. Aktivlərin [CLI](/az/get-started/operate-iroha-via-cli.md) və ya [Rust](/az/guide/tutorials/rust.md) ilə köçürülməsi nümunələrinə baxın.

Ədədi aktivləri köçürün:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Domenin, aktiv tərifinin və NFT-nin sahibliyini köçürün:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Daxili eskrou və aktiv kilidləri {#native-escrow-and-asset-locks}

Daxili eskrou təlimatları ədədi aktivləri reyestrin idarə etdiyi protokol kastodisində kilidləyir. Onlardan ticarət meydançası tipli hesablaşma, ümumi aktiv kilidləri və şərti ödənişlər üçün istifadə olunur.

Ticarət meydançası eskrousu `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` və `ResolveEscrowDispute` təlimatlarından istifadə edir. Ümumi aktiv kilidləri `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` və `ExpireAssetLock` təlimatlarından istifadə edir. Şərti eskrou `OpenConditionalEscrow`, `AttestEscrowCondition` və `ExpireConditionalEscrow` təlimatlarından istifadə edir.

CLI-də bu ISI üçün tipləşdirilmiş əmrlər yoxdur. Tipləşdirilmiş SDK qurucularından və ya seriallaşdırılmış təlimat məzmunundan istifadə edin; həyat dövrünün təfərrüatları, icazələr, sorğular, hadisələr və Rust nümunələri üçün [Daxili aktiv eskrousu](/az/blockchain/escrow.md) səhifəsinə baxın.

## Maliyyə təlimatları {#financial-instructions}

Iroha-da geniş yayılmış maliyyə iş axınları üçün daxili təlimatlar var:

- `DvpIsi`, `PvpIsi` və `SettleAtomic` bir neçə balansı bir addımda mübadilə edir: ya bütün hissələr köçürülür, ya da heç biri.
- `RepoIsi` və onunla əlaqəli təlimatlar repo razılaşmalarını açır, yoxlayır və bağlayır.
- `RegisterBond` və onunla əlaqəli təlimatlar istiqraz buraxır, onun kuponlarını və geri ödənişini həyata keçirir.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` və `SetAssetHoldingLimit` aktivin emitentinə hesabın köçürmələrini dayandırmağa, gündəlik, həftəlik və ya aylıq çıxan məbləğini məhdudlaşdırmağa və ya balansına yuxarı hədd qoymağa imkan verir.

Onların hər birinin həyat dövrü və avtorizasiyası üçün [Maliyyə alətləri](/az/blockchain/financial-instruments.md) səhifəsinə baxın.

## Atomik məxfi hesablaşma {#atomic-private-settlement}

İdarəetmə ilə təsdiqlənən atomik məxfi hesablaşma təlimatları ailəsi şəffaf Native AMX-dən ayrıdır. `ActivatePrivateSettlementPoolV1` idarəetmə məlumatının məxfi hissələri çıxarılmış proyeksiyası və kanonik başlanğıc kommitmentləri əsasında bir marşruta aid konfidensial fond yaradır. `RegisterAtomicPrivateSettlementPrepareV1` hazırlanmış dəstin istifadə etdiyi vəziyyəti komitələr onu təsdiqləmək üçün səs verməzdən əvvəl kilidləyir. `FinalizeAtomicPrivateSettlementV1` komitələrin sertifikatlaşdırdığı bir tam dəsti atomik şəkildə tətbiq edir, `AbortAtomicPrivateSettlementV1` isə yalnız sponsorun icazə verdiyi açıq son qeydi dərc edir.

`RotatePrivateSettlementPoolPolicyV1` yalnız məxfilik idarəetməsinə açıqdır. O, cari idarəetmə daycestini dəqiq tələb edir, marşrutu, fondu, aktiv bağlama kommitmentini, vəziyyətin ön sərhədini, təkrar göndərmədən qorunma dəstlərini və yekunlaşmış qəbzləri saxlayır, açıq redaksiyanı bir vahid artırır və daha yeni auditor açarı epoxasından istifadə edir. Rotasiya daxil edildiyi blokun hündürlüyündə aktivləşir və eyni marşrut/fond üçün qəbzlə eyni hündürlükdə ola bilməz. Açıq redaksiyaların ardıcıllığı sayəsində rotasiyadan əvvəl yekunlaşmış qəbzlər yenidən işə düşdükdən sonra da etibarlı qalır, belə bir qəbzin dəqiq təkrarı isə vəziyyəti dəyişdirmədən rədd edilir. Fondda hazırlanmış dəst qeydiyyatda olduğu müddətdə rotasiya rədd edilir. Operatorlar saxlanılan kapsullar üçün köhnə deşifrə açarlarını saxlamalı və ya onları məhv etməzdən əvvəl kapsulların yenidən bükülməsini idarəetmə ilə təsdiqləyib sınaqdan keçirməlidir.

İdarəetmə hər məlumat məkanında hesablaşma fondunu aktivləşdirənə qədər bu yol heç nə etmir və onun real istismar üçün yararlılığı təsdiqlənməyib. Konfiqurasiya, səlahiyyət, audit, bərpa və buraxılış tələbləri üçün [Məlumat məkanları arasında atomik məxfi hesablaşmanın icrası](/az/get-started/atomic-private-settlement) səhifəsinə baxın.

## İcazə və rolların verilməsi və geri alınması {#grant-revoke}

İcazə vermə və geri alma təlimatları hesabın [icazələri və rolları](permissions.md) üçün istifadə olunur.

`Grant` hesaba ya tək icazə, ya da icazələr qrupu (“rol”) verir. Verilən icazə `Revoke` təlimatı onu geri alana və ya icazədə adı çəkilən obyekt qeydiyyatdan çıxarılana qədər qüvvədə qalır. İcazələri ehtiyatla verin.

Hesaba rol verin və geri alın:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

İcazə tokenlərini verin və geri alın. İcazə əmrləri icazə obyektini standart girişdən oxuyur:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Rola icazələr verin və geri alın:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Bu təlimatlar obyektin [metaməlumatını](/az/blockchain/metadata.md) yeniləyir. Metaməlumat yazısını əlavə etmək və ya əvəz etmək üçün `SetKeyValue`, silmək üçün isə `RemoveKeyValue` istifadə edin.

Metaməlumatın `set` əmrləri JSON dəyərini standart girişdən oxuyur:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

Eyni üsul hesablar, aktiv tərifləri, NFT, RWA və triggerlər üçün də işləyir:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` aktiv məlumat modelinin və icraçının təqdim etdiyi, bütün zəncirə aid parametrləri dəyişir.

Parametri təyin etmək üçün standart girişə bir parametrdən ibarət JSON obyekti ötürün. Obyekt parametrlər qrupunu və onun bir parametrini göstərir. Bu nümunə bloku 512 tranzaksiya ilə məhdudlaşdırır:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Bu təlimat [triggerləri](./triggers.md) icra etmək üçün istifadə olunur.

Yalnız çağırışla işləyən, yəni `ExecuteTrigger` filtri olan trigger bu üsulla icra edilə bilər. Arqument kimi JSON obyekti ötürə bilərsiniz:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Digər təlimatlar {#other-instructions}

Iroha icra mühiti və icraçı ilə inteqrasiya üçün daha aşağı səviyyəli təlimatlar da təqdim edir:

- `Log`: icra zamanı loq yazısı yaradır
- `CustomInstruction`: icraçıya aid JSON məzmununu daşıyır. Standart icraçı yalnız öz çoximzalı məzmununu qəbul edir.
- `Upgrade`: IVM baytkoduna kompilyasiya edilmiş [icraçını](/az/blockchain/permissions.md#runtime-validators) quraşdırır. Hesaba `CanUpgradeExecutor` icazəsi lazımdır.

Ping köməkçisi ilə `Log` təlimatını göndərin:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Quraşdırdığınız icraçı üçün fərdi təlimatı seriallaşdırılmış `InstructionBox` kimi göndərin. Məzmunun forması icraçıdan asılıdır, ona görə də təlimatı uyğun SDK və ya icraçı alətləri ilə yaradın:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

İcraçını kompilyasiya edilmiş IVM baytkod faylından yeniləyin:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
