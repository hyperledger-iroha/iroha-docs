---
translation_locale: az
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## Nəticə {#outcome}

Taira-da NFT vəziyyətinə baxın, sonra yaradılmış lokal şəbəkədə unikal NFT-ni qeydiyyatdan keçirin, yeniləyin, köçürün və sorğulayın. İş axını tam dəqiqləşdirilmiş `name$domain.dataspace` NFT ID-sindən və sahiblərin kanonik I105 ID-lərindən istifadə edir.

## İlkin şərtlər {#prerequisites}

- `curl`, `jq` və cari `iroha`, `kagami` və `musubi` icra faylları.
- Taira-ya yalnız oxumaq üçün giriş.
- Yazma əməliyyatları üçün [Iroha-nın işə salınması](/az/get-started/launch-iroha.md) səhifəsindəki yaradılmış lokal şəbəkə, `./localnet/client.toml` faylı və `http://127.0.0.1:8080` ünvanındakı Torii.

## Addımlar {#steps}

### 1. Açıq Taira kolleksiyasını yoxlayın {#_1-inspect-the-public-taira-collection}

Boş səhifə uğurlu oxumadır: o, sorğulanan səhifədə görünən NFT olmadığını bildirir.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT ədədi balans deyil, unikal qeydlərdir. Onların ID-si, bir sahibi və yığcam JSON dəyərləri xəritəsi var. Kolleksiya bu xəritəni `metadata`, NFT qeydi və `iroha` CLI isə `content` adlandırır.

### 2. Lokal sahiblərin ID-lərini hazırlayın {#_2-prepare-local-owner-ids}

NFT domenə aiddir və domenin sahibi orada NFT qeydiyyatdan keçirə bilər. Lokal müştəri hesabı üçün domen əldə edin:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Müştərinin hesab ID-sini şəxsi açarını açıqlamadan törədin, sonra NFT-ni qəbul edən ikinci hesabı yaradın:

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

Bu şəbəkədə artıq başqa nümunəni icra etmisinizsə, `musubi`, `kagami` və `account register` əmrlərini ötürün və yalnız dəyişənləri təyin edin.

`$` ayırıcısı NFT mətn formasına aiddir. `docs.universal` domen və məlumat məkanı sonluğunu tam saxlayın.

### 3. NFT-ni ilkin məzmunla qeydiyyatdan keçirin {#_3-register-the-nft-with-initial-content}

CLI ilkin JSON obyektini standart girişdən oxuyur. Cari səlahiyyətli hesab sahib olur.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Məzmun xəritəsini yeniləyin {#_4-update-the-content-map}

Metaməlumat dəyərləri JSON formatındadır. Açarın təyin edilməsi həmin bir elementi əlavə edir və ya əvəz edir; o, bütün NFT qeydini əvəz etmir.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Sahibliyi köçürün {#_5-transfer-ownership}

Hər iki hesabın kanonik I105 ID-sini verin. Ləqəb `--from` və ya `--to` kimi istifadə edilməzdən əvvəl hesab ID-sinə çevrilməlidir.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning İcazə sərhədi

Eyni əmrlər Taira-da `taira.client.toml` və hesabınızın orada icarəyə götürdüyü domenlə işləyir. Domenin və ya NFT-nin sahibi olmayan hesaba dəqiq icazə lazımdır: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` və ya `CanModifyNftMetadata`.

:::

### 6. Müqavilədə NFT ilə işləyin {#_6-use-nfts-in-a-contract}

Müqaviləyə məxsus iş axınları üçün Kotodama tipləşdirilmiş NFT host çağırışları təqdim edir. Bu nümunə NFT-ni qeydiyyatdan keçirir, köçürür, məzmununu yeniləyir və silir:

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

İki sabit hesab ID-si test dəyərləridir. Onlar CLI addımlarındakı `CURRENT_OWNER` və `NEW_OWNER` deyil. Tətbiq müqaviləsi üçün hesabları arqument kimi qəbul edin, sonra müqaviləni [Smart müqavilələr](./smart-contracts.md) nümunəsi üzrə kompilyasiya edin, sınaqdan keçirin, yerləşdirin və çağırın. Müqavilə öz reyestr hesabı kimi fəaliyyət göstərir, ona görə də həmin hesabın domen və NFT üzərində səlahiyyəti olmalıdır.

## Yoxlama {#verify}

NFT-ni birbaşa oxuyun və məzmunu ona bağlı qaldığı halda sahibinin dəyişdiyini yoxlayın:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Hesabın sahib olduğu bütün NFT üçün kolleksiyanı filtrləyin:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Problemlərin həlli {#troubleshooting}

- NFT ID-sini həmişə tam `name$domain.dataspace` formasında yazın. Komanda qabığında onu tək dırnağa alın ki, `$` açılmasın.
- Eyni NFT ID-sinin təkrar qeydiyyatı rədd edilir. Yeni lokal şəbəkədən istifadə edin və ya ayrı qeyd üçün yeni sabit ID seçin.
- Metaməlumat girişi standart girişdə düzgün JSON olmalıdır. JSON dırnaqları olmayan komanda qabığı sətri metaməlumat dəyəri deyil.
- Cari sahibdən fərqli hesabın imzaladığı köçürmə üçün NFT domeninə sahiblik və ya dəqiq `CanTransferNft` icazəsinin verilməsi lazımdır; `--from` dəyərini dəyişmək imzalayanı dəyişmir.
- Köçürmə yalnız `owned_by` sahəsini dəyişir. Metadata yeniləmələri və qeydiyyatdan çıxarma domen sahibində və ya həmin NFT üçün `CanModifyNftMetadata` ya da `CanUnregisterNft` icazəsinə malik hesabda qalır; yeni sahib onu növbəti hesaba köçürə bilər.
- Taira boş NFT kolleksiyası qaytara bilər. `items: []` cavabını NFT təlimatlarının mövcud olmadığının sübutu saymayın.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə NFT inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Bərkidilmiş kommitdə Kotodama NFT host çağırışı testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Bərkidilmiş kommitdə Kotodama NFT həyat dövrünün dəqiq sınaq verilənləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Sabitlənmiş mənbə kodu reviziyasında Kotodama sənədləşmə nümunələrinin testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/az/blockchain/nfts.md)
- [Metaməlumat](/az/blockchain/metadata.md)
- [Təlimatlar](/az/blockchain/instructions.md)
- [İcazə tokenləri](/az/reference/permissions.md)
