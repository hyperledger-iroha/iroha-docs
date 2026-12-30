---
translation_locale: az
translation_source: /guide/configure/peer-management.md
translation_source_hash: 3d60b79c64b37fa9ea7ef5697e739de90ecce967c0950befdf6328597a5eff00
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Qovşaqların idarə edilməsi {#peer-management}

Qovşaq açıq açarı ilə tanınan, işləyən `iroha3d` nüsxəsidir. Bəzi qovşaqlar validatorlardır: onlar blok təklif edir və səs verir. Digərləri müşahidəçilərdir: onlar zənciri izləyir və sorğulara cavab verir. Bu səhifə yeni şəbəkənin validatorlarını necə seçməyi, müşahidəçiləri necə əlavə etməyi, qovşaqları necə qeydiyyatdan keçirməyi və ya silməyi izah edir.

## Kim səs verə bilər {#who-can-vote}

| Konsensus rejimi | İlk validatorlar | Validatorlar necə dəyişir |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `permissioned` | İmzalanmış genezisdə sadalanır | Dəyişmir. Başqa validatorlardan istifadə etmək üçün yeni şəbəkə yaradın |
| `npos` | İmzalanmış genezisdə sadalanır | Hər epoxanın sonundakı seçki qeydiyyatdan keçmiş və steyk qoymuş namizədlərdən seçir |

Hər iki rejimdə validatorlar qrupunda 4-dən 31-ə qədər olmaqla dəqiq `3f + 1` üzv var və onların ən çoxu `f` üzvü nasaz olduqda qrup əlçatan qalır. Validatorların hər birinin bir səsi var.

Qovşağın zəncirdə qeydiyyatı təkbaşına ona heç vaxt səs hüququ vermir.

## İlk validatorların yaradılması {#create-the-first-validators}

Hər operator açarları öz maşınında yaradır. Şəxsi açarlar heç vaxt oradan çıxmır.

<FlowScene name="networkCreation">

1. Validatorların serverlərinin hər biri öz açarlarını yaradır.
2. Serverlər şəbəkəni yaradana yalnız açıq dəyərləri göndərir.
3. Yaradan hər sahiblik sübutunu yoxlayır və genezisi imzalayır.
4. Eyni imzalanmış fayllar hər serverə göndərilir.
5. Hər server konfiqurasiyasını yoxlayır və işə düşür. Validatorlar bir-birinə qoşulur və blokları təsdiqləyir.

</FlowScene>

1. Validatorların serverlərinin hər birində qovşaq qovluğunu yaradın. Digər validatorların çata bildiyi ünvandan istifadə edin:

   ```bash
   kagami node init --dir ./node --public-address 203.0.113.7:1337
   ```

2. Hər operator çap edilmiş `validator:` sətrini şəbəkəni yaradan şəxsə göndərir. Sətirdə yalnız açıq dəyərlər var: açıq açar, ünvan və operatorda şəxsi açarın olduğunu sübut edən sahiblik sübutu.

3. Şəbəkəni yaradan bütün sətirlərlə bir əmr işə salır:

   ```bash
   kagami network create --out-dir ./network \
     --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
     --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
   ```

   Kagami hər sübutu yoxlayır, qrupun ölçüsünü yoxlayır və genezisi yeni açarla imzalayır.

4. `network.toml`, `genesis.signed.nrt`, `genesis.expected_hash` və `nexus-amx-context.v1.bin` fayllarını `./network` qovluğundan hər qovşağın qovluğuna kopyalayın. `./network/secrets/` qovluğunu məxfi saxlayın.

5. Hər serverdə konfiqurasiyanı yoxlayın və qovşağı işə salın:

   ```bash
   iroha3d --config node/config.toml --check-config
   iroha3d --config node/config.toml --sumeragi-assert-fresh-key
   ```

::: warning

`--sumeragi-assert-fresh-key` seçimindən yalnız yeni şəbəkənin ilk işə salınmasında istifadə edin. O, validatorun açarının heç vaxt heç nə imzalamadığını bildirir. Validatorun məlumatı itdikdən sonra ondan heç vaxt istifadə etməyin: validatorun iki ziddiyyətli səsi imzalaması mümkün olar.

:::

Postkvant ML-DSA-65 açarlarından istifadə edən validatorlar üçün hər serverdə `kagami node init` əmrinə `--validator-algorithm ml-dsa` ötürün. Bütün validatorlar eyni alqoritmdən istifadə etməlidir.

## Müşahidəçinin əlavə edilməsi {#add-an-observer}

Müşahidəçiyə qeydiyyat və səs lazım deyil:

1. Yeni serverdə `kagami node init` əmrini işə salın.
2. Eyni dörd şəbəkə faylını onun qovşaq qovluğuna kopyalayın.
3. Rolu onun `config.toml` faylında təyin edin:

   ```toml
   [sumeragi]
   role = "observer"
   ```

4. Onu `iroha3d --config node/config.toml` ilə işə salın.

Müşahidəçinin sahiblik sübutunu `trusted_peers_pop` siyahısına əlavə etməyin. Həmin siyahıda yalnız validatorlar göstərilir. Sübutu olmayan etibarlı qovşaq müşahidəçi sayılır.

Qovşağa hansı qovşaqların qoşula biləcəyini məhdudlaşdırmaq üçün `network.allowlist_only = true` təyin edin və onların açıq açarlarını `network.allow_keys` siyahısında göstərin. `network.deny_keys` ayrı-ayrı qovşaqları bloklayır.

## Qovşaqların qeydiyyatı {#registering-peers}

NPoS şəbəkəsi validatorluğa yeni namizədləri qəbul edir. Əvvəlcə namizədin açarı zəncirdə qeydiyyatdan keçirilməlidir, sonra onun operatoru validatorlar sırasında qeydiyyatdan keçməli və steyk qoymalıdır. Növbəti seçki onu seçə bilər.

### 1. İstifadəçiyə icazələrin verilməsi {#_1-grant-the-user-permissions}

Qovşağı qeydiyyatdan keçirən hesabda uyğun `Permission` olmalıdır.

::: info

Standart icraçı qovşaqların qeydiyyatı və qeydiyyatdan çıxarılması üçün `CanManagePeers` icazə tokenindən istifadə edir. O, bu icazənin verilməsini yalnız genezisdə qəbul edir, ona görə də qovşaqları hansı hesabın idarə edəcəyinə şəbəkəni yaratmazdan əvvəl qərar verin.

:::

İcazələr və rollar [ayrıca bölmədə](/az/blockchain/permissions.md) daha ətraflı izah olunur.

### 2. Qovşağın qurulması {#_2-set-up-a-peer}

Yeni qovşağı [Müşahidəçinin əlavə edilməsi](#add-an-observer) bölməsində təsvir edildiyi kimi hazırlayın, lakin `role` sahəsində standart `validator` dəyərini saxlayın. Seçki onu seçənə qədər qovşaq zənciri səs vermədən izləyir.

### 3. Təlimatın göndərilməsi {#_3-submit-the-instruction}

Açıq açarı sahiblik sübutu ilə birlikdə qeydiyyatdan keçirin:

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer register --key "$PEER_PUBLIC_KEY" --pop "$PEER_POP_HEX"
```

`kagami node init` əmri hər iki dəyəri `public_key` və `pop_hex` kimi göstərir. Açar BLS-normal və ya ML-DSA-65 növündə olmalıdır.

::: tip

Qovşağın qeydiyyatı təlimatının göndərilməsi _yeni qovşaq prosesini_ **yaratmır** (və yarada bilməz).

:::

Qeydiyyatdan keçmiş qovşaqların siyahısını bu əmrlə alın:

```bash
iroha --config client.toml ledger peer list all
```

## Qovşaqların qeydiyyatının ləğvi {#unregistering-peers}

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_PUBLIC_KEY"
```

Qovşaq hazırkı validatorlardan biridirsə və ya steyk qoymuş validatorun hesabına bağlıdırsa, şəbəkə bu təlimatı rədd edir. NPoS validatoru əvvəlcə çıxmalı və öz deaktivləşmə hündürlüyünü gözləməlidir.

Qovşağın qeydiyyatının ləğvi onun konsensus açarını deaktiv edir, lakin prosesi dayandırmır. Bağlantını da kəsmək üçün açarı digər qovşaqlarda `network.deny_keys` siyahısına əlavə edin və həmin qovşaqları yenidən işə salın.

İcazəli şəbəkədə pozuntuya yol verən validatoru səsvermə ilə çıxarmaq mümkün deyil. Nasaz validatorların sayı `f` dəyərini aşmadıqca şəbəkə işləməyə davam edir. Həmin validatoru əvəz etmək lazımdırsa, onsuz yeni şəbəkə yaradın.
