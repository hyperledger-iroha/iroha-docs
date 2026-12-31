---
translation_locale: az
translation_source: /guide/configure/peer-management.md
translation_source_hash: 1ada0b0b694c8d15c568ed8e11af01b576f586fcdd452e344f16f05764a73c22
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

İşləyən şəbəkəyə istənilən vaxt müşahidəçi əlavə edə bilərsiniz. Onun zəncirdə qeydiyyatı lazım deyil. Ona lazım olan dörd faylda yalnız açıq dəyərlər var.

`permissioned` şəbəkəsində validatorlar da müşahidəçiyə etibar etməlidir: onu validatorların `trusted_peers` siyahısına əlavə edin və bir validatoru yenidən başladın. `npos` şəbəkəsi istənilən müşahidəçini qəbul edir.

Bu nümunələrdə `./network` `kagami network create` əmrinin yaratdığı qovluq, `203.0.113.9` isə yeni serverin ünvanıdır. Sonradan müqayisə edə bilmək üçün əvvəlcə şəbəkənin vəziyyətini qeyd edin:

```bash
curl -fsS -H 'Accept: application/json' http://203.0.113.7:8080/status |
  jq '{blocks, peers}'
```

`peers` bu validatora qoşulmuş qovşaqları sayır, validatorun özünü isə saymır. Dörd validatorlu şəbəkədə bu dəyər `3` olur.

### Birbaşa serverdə {#on-bare-metal}

1. Yeni serverdə qovşaq qovluğunu yaradın və şəbəkə fayllarını ora kopyalayın:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337
   cp ./network/network.toml ./network/genesis.signed.nrt \
     ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
     ./observer/
   ```

2. Rolu təyin edin:

   ```bash
   printf '\n[sumeragi]\nrole = "observer"\n' >> ./observer/config.toml
   ```

3. `permissioned` şəbəkəsində [validatorların onu qəbul etməsini təmin edin](#let-the-validators-accept-it).

4. Konfiqurasiyanı yoxlayın və qovşağı işə salın:

   ```bash
   iroha3d --config ./observer/config.toml --check-config
   iroha3d --config ./observer/config.toml
   ```

### Docker imici ilə {#with-a-docker-image}

1. Qovluğu yuxarıdakı addımlarda olduğu kimi yaradın, lakin Torii konteynerin bütün interfeyslərində dinləsin:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337 \
     --api-address 0.0.0.0:8080
   ```

   Sonra eyni qaydada şəbəkə fayllarını kopyalayın, rolu təyin edin və validatorların müşahidəçini qəbul etməsini təmin edin.

2. Bir konteyner işə salın. İmicdəki Iroha versiyası şəbəkədəki ilə eyni olmalıdır:

   ```bash
   export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

   docker run --detach --name iroha-observer \
     --restart unless-stopped \
     --user "$(id -u):$(id -g)" \
     --volume "$PWD/observer:/var/lib/iroha/node" \
     --publish 1337:1337 --publish 127.0.0.1:8080:8080 \
     --entrypoint iroha3d \
     "$IMAGE" --config /var/lib/iroha/node/config.toml
   ```

   `--user` qovşağı qovluğun sahibi kimi işə salır. `iroha3d` başqa istifadəçiyə məxsus şəxsi açarları rədd edir. Müşahidəçi öz zəncirini qoşulmuş qovluqda saxlayır, ona görə zənciri itirmədən konteyneri əvəz edə bilərsiniz.

3. Jurnalı oxuyun:

   ```bash
   docker logs --follow iroha-observer
   ```

### Validatorların müşahidəçini qəbul etməsi {#let-the-validators-accept-it}

Bu addım yalnız `permissioned` şəbəkəsində lazımdır. `kagami node init` müşahidəçi üçün `validator:` sətrini göstərmişdi. `=` işarəsindən əvvəlki hissə onun açıq açarı və ünvanıdır. Bu hissəni hər validatorda `network.toml` faylındakı siyahıya əlavə edin:

```toml
trusted_peers = [
  # Keep the lines of the validators, and add the observer:
  "ea0130…@203.0.113.9:1337",
]
```

Sonra bir validatoru yenidən başladın və hündürlüyünün digərlərininki ilə üst-üstə düşməsini gözləyin. O, müşahidəçiyə etibarını digər validatorlara ötürür, buna görə onlar müşahidəçini yenidən başlamadan qəbul edir. Onlar bunu yalnız yaddaşda saxlayır, buna görə faylı hamısında dəyişin. Növbəti yenidən başlama zamanı onu oxuyacaqlar.

Müşahidəçinin sahiblik sübutunu `trusted_peers_pop` siyahısına əlavə etməyin. Həmin siyahıda yalnız validatorlar göstərilir. Sübutu olmayan etibarlı qovşaq müşahidəçi sayılır.

Validatorlar müşahidəçiyə etibar etmirsə, onların jurnallarında `Dropping untrusted observer in permissioned network` görünür, müşahidəçinin `/readyz` ünvanı isə `503` cavabını verir.

### Onun digərlərinə çatdığını yoxlayın {#check-that-it-has-caught-up}

Müşahidəçi zənciri genezisdən başlayaraq endirir və icra edir. Onun hündürlüyünü validatorun hündürlüyü ilə müqayisə edin:

```bash
curl -fsS http://203.0.113.7:8080/status/blocks; echo
curl -fsS http://127.0.0.1:8080/status/blocks; echo
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Hər iki hündürlük bərabər olduqda və `/readyz` `Ready` cavabını verdikdə o, digərlərinə çatmış olur. Bundan əvvəl tətbiqlərin trafikini ona göndərməyin. Şəbəkədə fəaliyyət yoxdursa, bir tranzaksiya göndərin və hər iki hündürlüyün artdığını yoxlayın.

Sonra şəbəkəni əvvəlki vəziyyəti ilə müqayisə edin:

| | Əvvəl | Müşahidəçi ilə | Onu çıxardıqdan sonra |
| --- | --- | --- | --- |
| Validatorlar | 4 | 4 | 4 |
| Müşahidəçilər | 0 | 1 | 0 |
| Validatorda `peers` | 3 | 4 | 3 |
| Blok üçün lazım olan səslər | 3 | 3 | 3 |

Müşahidəçi şəbəkənin nasazlıqlara dözümlülüyünü nə artırır, nə də azaldır. Zəncirdə qeydiyyatdan keçməmiş müşahidəçi öz `/status` cavabında `peers` üçün həmişə `0` göstərir.

Qovşağa hansı qovşaqların qoşula biləcəyini məhdudlaşdırmaq üçün `network.allowlist_only = true` təyin edin və onların açıq açarlarını `network.allow_keys` siyahısında göstərin. `network.deny_keys` ayrı-ayrı qovşaqları bloklayır.

### Müşahidəçinin çıxarılması {#remove-the-observer}

Ona trafik göndərməyi dayandırın, sonra prosesi və ya konteyneri dayandırın:

```bash
docker stop iroha-observer
docker rm iroha-observer
```

Zəncirdə heç nə dəyişmir, çünki müşahidəçi heç vaxt qeydiyyatdan keçməyib. Onu sonradan yenidən işə salmaq istəyirsinizsə, qovluğunu saxlayın. Əks halda qovluğu silin, çünki orada şəxsi açarlar var. Həmçinin validatorlarda müşahidəçinin sətrini `trusted_peers` siyahısından silin.

## Neçə qovşaq əlavə edə və ya çıxara bilərsiniz {#how-many-nodes-you-can-add-or-remove}

| Qovşaqlar | Əlavə etmək | Çıxarmaq və ya dayandırmaq |
| --- | --- | --- |
| Müşahidəçilər | İstənilən sayda. Hər biri bütün zənciri endirir, ona görə onları bir-birinin ardınca əlavə edin | İstənilən sayda, istənilən vaxt |
| `permissioned` şəbəkəsində validatorlar | Heç biri. Qrupu genezis müəyyən edir | Eyni vaxtda ən çoxu `f` validatoru dayandırın. Daha çoxu işləmirsə, onlar qayıdana qədər şəbəkə dayanır |
| `npos` şəbəkəsində namizədlər | İstənilən sayda. Onlara səs hüququnu yalnız seçki verir | Namizəd validatorların sırasında olduğu müddətdə yox. O, əvvəlcə bu sıradan [çıxmalıdır](/az/blockchain/staking.md) |

`n = 3f + 1` sayda validatorla blok üçün `2f + 1` səs lazımdır:

| Validatorlar | İşləməyə bilər (`f`) | Lazım olan səslər |
| --- | --- | --- |
| 4 | 1 | 3 |
| 7 | 2 | 5 |
| 10 | 3 | 7 |
| 31 | 10 | 21 |

Texniki xidmət zamanı validatorları bir-bir yenidən başladın. Növbətisini dayandırmazdan əvvəl yenidən başladılanın hündürlüyünün digərlərininki ilə üst-üstə düşməsini gözləyin.

## Yerləşdirmə alətləri nəyi edə bilər və nəyi edə bilməz {#what-deployment-tools-can-and-cannot-do}

Kagami, Docker Compose və Kubernetes fayllar yaradır və prosesləri işə salır. Kimin səs verəcəyinə onlar qərar vermir:

| Tapşırıq | Yerləşdirmə aləti | Zəncirdə |
| --- | --- | --- |
| Yeni şəbəkə üçün açarların, konfiqurasiyanın və genezisin yaradılması | Bəli | — |
| Qovşağın işə salınması, dayandırılması və ya köçürülməsi | Bəli | — |
| Müşahidəçinin əlavə edilməsi | Bəli | — |
| Namizədin qeydiyyatı | — | `ledger peer register` |
| Namizədə səs hüququnun verilməsi | — | `npos` seçkisi |
| `permissioned` şəbəkəsində validatorun əvəz edilməsi | Yeni şəbəkə yaradın | — |

Generatoru daha çox qovşaqla yenidən işə salsanız, başqa genezisi olan başqa şəbəkə alınır. Bu, işləyən şəbəkəni genişləndirmir.

## Qovşaqların qeydiyyatı {#registering-peers}

NPoS şəbəkəsi validatorluğa yeni namizədləri qəbul edir. Əvvəlcə namizədin açarı zəncirdə qeydiyyatdan keçirilməlidir, sonra onun operatoru validatorlar sırasında qeydiyyatdan keçməli və steyk qoymalıdır. Növbəti seçki onu seçə bilər.

### 1. İstifadəçiyə icazələrin verilməsi {#_1-grant-the-user-permissions}

Qovşağı qeydiyyatdan keçirən hesabda uyğun `Permission` olmalıdır.

::: info

Standart icraçı qovşaqların qeydiyyatı və qeydiyyatdan çıxarılması üçün `CanManagePeers` icazə tokenindən istifadə edir. O, bu icazənin verilməsini yalnız genezisdə qəbul edir, ona görə də qovşaqları hansı hesabın idarə edəcəyinə şəbəkəni yaratmazdan əvvəl qərar verin.

:::

İcazələr və rollar [ayrıca bölmədə](/az/blockchain/permissions.md) daha ətraflı izah olunur.

### 2. Qovşağın qurulması {#_2-set-up-a-peer}

Yeni qovşağı [Müşahidəçinin əlavə edilməsi](#add-an-observer) bölməsində təsvir edildiyi kimi hazırlayın, lakin `role` sahəsində standart `validator` dəyərini saxlayın. Seçki onu seçənə qədər qovşaq zənciri səs vermədən izləyir. Onu qeydiyyatdan keçirməzdən əvvəl [digərlərinə çatmasını](#check-that-it-has-caught-up) gözləyin.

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
