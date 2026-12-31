---
translation_locale: az
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Iroha NFT-si bir sahibi olan unikal reyestr obyektidir. Qeydin öz kimliyi, metaməlumatı, həyat dövrü hadisələri və sahibliyin köçürülməsi qaydası lazım olduqda, lakin ədədi balans lazım olmadıqda NFT istifadə edin.

Ədədi [aktivdən](/az/blockchain/assets.md) fərqli olaraq, NFT-nin dəqiqliyi, emissiya siyasəti və ya hər hesab üzrə miqdarı yoxdur. NFT bir qeydiyyatdan keçmiş obyekt kimi mövcuddur və sahiblik birbaşa həmin obyektdə izlənilir.

## Struktur {#structure}

Qeydiyyatdan keçmiş `Nft` obyektinin tərkibi belədir:

- `id`: `NftId`
- `content`: NFT-ni təsvir edən metaməlumat
- `owned_by`: NFT-nin sahibi olan hesab

`content` sahəsi `Metadata` xəritəsidir. Onu yığcam saxlayın: orada təsviri sahələri, sabit istinadları, heşləri, URI və ya SoraFS yollarını saxlayın. Böyük sənədləri, medianı və ya tez-tez dəyişən tətbiq vəziyyətini zəncirdən kənarda saxlayın, NFT-də isə yalnız yoxlanıla bilən istinad qoyun.

## Taira-da sınayın {#try-it-on-taira}

İctimai Taira test şəbəkəsində hazırda NFT qeydlərinin olub-olmadığını yoxlayın:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Qovşağın təqdim etdiyi NFT marşrutları üçün cari OpenAPI sənədini yoxlayın:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Boş `items` massivi ictimai test şəbəkəsində etibarlı cavabdır. Bu, NFT təlimatlarının əlçatan olmadığını deyil, cari səhifədə heç bir NFT olmadığını bildirir.

## NFT Şəxsiyyət vəsiqələri {#nft-ids}

`NftId` bu mətn formasından istifadə edir:

```text
name$domain
name$domain.dataspace
```

Məsələn, `badge$docs.universal` `docs.universal` domenindəki `badge` adlı NFT-ni göstərir. Məlumat məkanı göstərilməyibsə, analizator `universal` məlumat məkanından istifadə edir, ona görə də `badge$docs` `badge$docs.universal` kimi müəyyən edilir.

NFT ID-ləri üçün sabit adlardan istifadə edin. ID təlimatların, sorğuların, icazələrin, hadisə filtrlərinin və tətbiq istinadlarının istifadə etdiyi obyekt kimliyidir.

## Həyat dövrü {#lifecycle}

NFT-nin həyat dövrü əməliyyatları Iroha xüsusi təlimatlarından istifadə edir:

- [`Register`](/az/blockchain/instructions.md#un-register) ilkin `content` ilə NFT yaradır. İmzalayan hesab onun sahibi olur.
- [`Unregister`](/az/blockchain/instructions.md#un-register) NFT-ni silir.
- [`Transfer`](/az/blockchain/instructions.md#transfer) `owned_by` sahəsini dəyişir.
- [`SetKeyValue` və `RemoveKeyValue`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) NFT-nin metaməlumatını yeniləyir.

## Lokal olaraq sınayın {#try-it-locally}

Bu nümunələrdə lokal şəbəkəni işə saldığınız və [CLI bələdçisində](/az/get-started/operate-iroha-via-cli.md) yaradılmış müştəri konfiqurasiyasının sizdə olduğu fərz edilir. Tranzaksiya göndərən əmrlər komissiyanı ödəyəni `--fee-payer authority` ilə göstərir:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Yaradılan yerli şəbəkə öz müştərisi üçün heç bir tətbiq domeni qeydiyyatdan keçirmir. `NFT_DOMAIN` qiymətini imzalayan hesabın sahib olduğu və ya həmin hesabın `CanRegisterNft` icazəsinə malik olduğu domenə təyin edin. Domen yaratmaq üçün [Domenlər](/az/blockchain/domains.md#registration) bölməsindəki deklarativ `app alias setup plan` və `app alias setup apply` iş axınından istifadə edin.

NFT-ni qeydiyyatdan keçirin. Qeydiyyat ilkin məzmun JSON-unu standart girişdən oxuyur:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT-ni birbaşa yoxlayın, sonra bütün NFT siyahısını çıxarın:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Metaməlumat açarı əlavə edin və NFT-ni yenidən oxuyun:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Metaməlumat açarını silin:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

İstəyə görə NFT-ni köçürün. Cari sahibi `owned_by` sahəsindən oxumaq üçün `ledger nft get`, təyinat hesabının ID-sini tapmaq üçün isə `account list --all` istifadə edin.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Nümunəni tamamladıqdan sonra nümunə NFT-ni silin. NFT başqa hesaba köçürüldükdən sonra belə onun domeninin sahibi onu silə bilər:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Sorğular və hadisələr {#queries-and-events}

NFT siyahısını çıxarmaq üçün [`FindNfts`](/az/reference/queries.md#assets-nfts-and-rwas), birini oxumaq üçün [`FindNftById`](/az/reference/queries.md#assets-nfts-and-rwas), bir hesabın sahib olduğu NFT siyahısı üçün isə [`FindNftsByAccountId`](/az/reference/queries.md#assets-nfts-and-rwas) istifadə edin.

NFT-nin qeydiyyatı, silinməsi, köçürülməsi və metaməlumatının yenilənməsi NFT məlumat hadisələri yaradır. Reyestr dəyişikliklərinə abunə olarkən və ya NFT-nin həyat dövrü hadisələrinə reaksiya verən triggerlər qurarkən `Nft` məlumat hadisəsi filtrindən istifadə edin.

## İcazələr {#permissions}

Domenin sahibi oradakı NFT üzərində nəzarətə malikdir. NFT-nin sahibi onu köçürə bilər, lakin token olmadan məzmununu dəyişə və ya onu silə bilməz:

| Əməliyyat | Standart olaraq kim edə bilər | Başqa hesab üçün token |
| --- | --- | --- |
| NFT-ni qeydiyyatdan keçirmək | Domenin sahibi | `CanRegisterNft` |
| NFT-ni qeydiyyatdan çıxarmaq | Domenin sahibi | `CanUnregisterNft` |
| NFT-ni köçürmək | NFT-nin və ya domenin sahibi | `CanTransferNft` |
| NFT məzmununu dəyişmək | Domenin sahibi | `CanModifyNftMetadata` |

Bu qaydaları şəbəkənin [icraçısı](/az/blockchain/permissions.md#runtime-validators) tətbiq edir, ona görə də şəbəkə onu yeniləməklə avtorizasiyanı fərdiləşdirə bilər. Standart tokenlərin siyahısı üçün [İcazə tokenləri](/az/reference/permissions.md) səhifəsinə baxın.

## NFT satışı {#selling-nfts}

Sadə köçürmə ödəniş almır. Məlumat modelində sabit qiymətə satış da var: satıcı NFT-ni müəyyən qiymətə təklif edir, alıcı isə bir addımda ödəyir və onu alır. Standart icraçı bu təlimatları rədd edir. Bax: [NFT təklifləri](/az/blockchain/financial-instruments.md#nft-offers).

## NFT nə vaxt seçilməlidir {#choosing-nfts}

Unikallığın və sahibliyin vacib olduğu qeydlər üçün NFT istifadə edin:

- sertifikatlar, nişanlar, lisenziyalar və attestasiyalar
- üzvlük və ya giriş hüququ qeydləri
- kimliyə bağlı və ya hesaba məxsus tətbiq qeydləri
- zəncirdənkənar mediaya, sənədlərə və ya manifestlərə istinadlar

Əvəzolunan balanslar üçün ədədi aktivdən, məlumat yalnız mövcud reyestr obyektinin yığcam atributu olduqda isə adi [metaməlumatdan](/az/blockchain/metadata.md) istifadə edin.

Həmçinin bax:

- [Aktivlər](/az/blockchain/assets.md)
- [Metaməlumat](/az/blockchain/metadata.md)
- [Təlimatlar](/az/blockchain/instructions.md)
- [Sorğular](/az/blockchain/queries.md)
