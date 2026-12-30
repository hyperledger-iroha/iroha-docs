---
translation_locale: az
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Şəbəkə nümunəsi: üzvlər klubu {#example-network-a-members-club}

Bu dərslikdə lokal şəbəkədə kiçik, bitkin bir tətbiq qurursunuz. Klubun üzvlük haqqı ödəyən üzvləri, iki nəfərin nəzarət etdiyi xəzinəsi və kimin üzv ola biləcəyi barədə öz qaydası var.

Iroha-nın bu hissələrindən birlikdə istifadə edəcəksiniz:

| Kluba nə lazımdır | Iroha-nın hissəsi |
| --- | --- |
| Kimsə klubu qurur | [Administrator hesabı](#_1-start-the-network) |
| Heç kim pulu təkbaşına xərcləyə bilmir | [Çoximzalı xəzinə](#_3-create-the-treasury) |
| Üzvlər hər ay xatırlatma olmadan ödəyir | [Vaxt triggeri olan müqavilə](#_4-collect-the-dues) |
| Üzvlər bir-birinə etibar etmək məcburiyyətində qalmadan ticarət edir | [Atomik mübadilə](#_5-exchange-two-assets) |
| Klubun öz giriş qaydası var | [Müqavilə icazəsi](#_6-add-your-own-access-rule) |

Bu video 1-dən 5-ə qədər olan addımları iki dəqiqə yarımda göstərir. Videoda səs yoxdur, mətni isə ingilis dilindədir:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Sizə `iroha`, `iroha3d`, `kagami` və `musubi` icra faylları, həmçinin `jq` lazımdır. [Iroha-nın quraşdırılması](/az/get-started/install-iroha.md) səhifəsinə baxın. Bütün əmrləri bir terminalda və bir yeni qovluqda icra edin.

## 1. Şəbəkənin işə salınması {#_1-start-the-network}

Kagami dörd validatoru və artıq vəsaiti olan bir hesabı yaradır. Bu hesab klubun administratorudur:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Yavaş kompüterə daha çox vaxt lazımdırsa, `kagami localnet up --timeout 600` əmrindən istifadə edin.

::: tip Açarlar haradadır

Reyestrdə heç vaxt şəxsi açar olmur. Hər açar öz sahibinin faylında və ya cihazında qalır, şəbəkə isə yalnız imzaları görür. [Metaməlumata](/az/blockchain/metadata.md) açar, parol və ya şəxsi sənəd yazmayın: onu hər qovşaq saxlayır və siz onu tarixçədən silə bilməzsiniz. [Kriptoqrafik açarların saxlanması](/az/guide/security/storing-cryptographic-keys.md) səhifəsinə baxın.

:::

## 2. İştirakçıların yaradılması {#_2-create-the-people}

Hər şəxs üçün müştəri faylı yaradın. Köçürmə onlara komissiyalar üçün vəsait verir və hesablarını qeydiyyatdan keçirir:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice və Bob üzvdür. Carol və Dan xəzinəyə cavabdehdir.

## 3. Xəzinənin yaradılması {#_3-create-the-treasury}

Xəzinə [çoximzalı hesabdır](/az/cookbook/multisig.md). Onun şəxsi açarı yoxdur. Pul oradan yalnız hər iki məsul şəxs razılaşdıqda çıxır:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

İşi bölüşdürməyin başqa yolu roldur. Rolu olan hər kəs **təkbaşına** hərəkət edə bilər. Gündəlik işlər üçün roldan, bir neçə nəfər tələb edən əməliyyatlar üçün isə çoximzalı hesabdan istifadə edin.

## 4. Üzvlük haqlarının yığılması {#_4-collect-the-dues}

Bu müqavilə üzvlərin siyahısını saxlayır. Vaxt triggeri `collect` funksiyasını hər dəqiqə çağırır ki, onun işini izləyə biləsiniz. Real klub 30 gün istifadə edərdi:

<<< @/public/examples/contracts/dues.ko{kotodama}

Taymer yalnız blokda işləyir, boş dayanan şəbəkə isə blok yaratmır. `native_progress_attempts` sayəsində yığım vaxtı çatdıqda validatorlar blok yaradır. [Boş dayanan şəbəkədə cədvəllər](/az/blockchain/triggers.md#schedules-on-an-idle-network) bölməsinə baxın.

Iroha 3-də hesabın domeni yoxdur, ona görə “domenin bütün hesabları” anlayışı da yoxdur. Bunun əvəzinə müqavilə öz siyahısını saxlayır. Bu həm də daha təhlükəsizdir: insan yalnız öz imzası ilə üzv olur.

Müqaviləni `dues.ko` adı ilə saxlayın. [Musubi](/az/guide/tutorials/musubi.md) onu yığır, yerləşdirir və ona çağırışlar göndərir. Müqavilənin adı domenə aiddir, ona görə administrator əvvəlcə bir domeni icarəyə götürür. Bu iki funksiya sonradan yazmağı azaldır:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

Hər çağırış əvvəlcə bütün gas limiti üçün komissiyanı, burada təxminən 75 XOR, ehtiyata ayırır. Sonra yalnız istifadə etdiyi gas üçün ödəyir, bu isə 1 XOR-dan azdır.

Müqaviləni yerləşdirin və onun ilkin vəziyyətini təyin edin:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` öz nümunəsi üçün test də yaradır. `musubi test` əmrini icra etməzdən əvvəl həmin testi əvəz edin.

Müqavilə öz hesabı ilə hərəkət edir. Ona iki hüquq lazımdır və hər birini müvafiq obyektin sahibi verir:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

Burada hamı bir terminaldan istifadə edir. Real klubda hər üzvün paketin öz nüsxəsi və yalnız öz müştəri faylı olur.

Bir dəqiqədən çox gözləyin və nəticəni oxuyun:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` iki üzvü və yığımların sayını göstərir; bu saya ilk üzv qoşulmazdan əvvəlki yığımlar da daxildir. İki üzv olduqda xəzinə hər dəfə 10 XOR artır. Dayandırmaq istəyən üzv `leave` funksiyasını çağırır və icazəni geri alır.

::: warning Limiti olmayan icazə

`CanTransferAsset` icazəsinin maksimum məbləği yoxdur. Üzvlər müqavilənin koduna etibar edir, onun sahibi isə bu kodu əvəz edə bilər. Belə müqavilənin sahibliyini çoximzalı hesaba verin və mənbə kodunu dərc edin.

:::

## 5. İki aktivin mübadiləsi {#_5-exchange-two-assets}

Alice və Bob hər iki aktivi saxlayan üçüncü şəxs olmadan ticarət etmək istəyir. Bu müqavilədə `accept` hər iki köçürməni bir tranzaksiyada edir. Onlardan biri uğursuz olarsa, heç biri baş vermir:

<<< @/public/examples/contracts/exchange.ko{kotodama}

Əvvəlcə administrator ikinci aktivi, klubun xallarını yaradır və onlardan 10-nu Alice-ə verir:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Müqaviləni `exchange.ko` adı ilə saxlayın və yerləşdirin. Onun `hajimari` funksiyası yoxdur, ona görə ondan dərhal istifadə edə bilərsiniz. Alice 3 xalı 6 XOR-a satır. Hər tərəf müqaviləyə yalnız özünün verdiyi aktivi köçürməyə icazə verir:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

İndi Bob-un 3, Alice-in isə 7 xalı var:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Qorunmanı görmək üçün Alice-in adından onda olandan daha çox xal təklif edin. Şəbəkə Bob-un `accept` çağırışını rədd edir. Onun 6 XOR vəsaiti özündə qalır və o, yalnız komissiya ödəyir. Təşkilatlar arasındakı əqdlər üçün [hesablaşma təlimatlarından](/az/blockchain/payments.md#settle-trades) istifadə edin. Onlara müqavilə lazım deyil.

## 6. Öz giriş qaydanızın əlavə edilməsi {#_6-add-your-own-access-rule}

Klub öz qaydasını istəyir: yalnız üzvlər girə bilər. Bunun üçün şəbəkəni dəyişmək lazım deyil. Öz icazəsi olan müqavilə kifayətdir:

<<< @/public/examples/contracts/club.ko{kotodama}

[Girişin müqavilə ilə idarə edilməsi](/az/blockchain/executor.md#let-a-contract-manage-access) bölməsi müqavilənin `Member` icazəsini necə verdiyini izah edir. Şəbəkənin **bütün** tranzaksiyaları üçün olan qayda isə yeni icraçı tələb edir. [İcraçının əvəz edilməsi](/az/blockchain/executor.md#replace-the-executor) bölməsi əmri, riskləri və dəyişikliyin nəzərdən keçirilməsini göstərir.

## Metaməlumat, yoxsa açarlar {#metadata-or-keys}

Klub üç növ məlumatı üç yerdə saxlayır:

| Məlumat | Yer | Səbəb |
| --- | --- | --- |
| Şəxsi açarlar | Hər şəxsin cihazı və ya faylı | Açar kimdədirsə, hesaba o nəzarət edir |
| Üzvlərin siyahısı, açıq təkliflər | Müqavilənin vəziyyəti | Hər dəyişikliyi müqavilənin qaydaları qorumalıdır |
| Görünən ad, klub qaydalarına keçid | Hesabın və ya domenin [metaməlumatı](/az/blockchain/metadata.md) | Obyekti təsvir edir və oxuma hüququ olan hər kəs onu görə bilər |

## Şəbəkənin dayandırılması {#stop-the-network}

```bash
kagami localnet down
```

Reyestr diskdə qalır. `kagami localnet up` dayandığınız yerdən davam edir, `kagami localnet reset local` isə bu reyestri istifadədən çıxarır.

## Əlaqəli səhifələr {#related-pages}

- [Çəkili çoximzalı hesab](/az/cookbook/multisig.md)
- [Smart müqavilənin yığılması və yerləşdirilməsi](/az/cookbook/smart-contracts.md)
- [Triggerlər](/az/blockchain/triggers.md)
- [İcazələr və rollar](/az/cookbook/permissions-and-roles.md)
