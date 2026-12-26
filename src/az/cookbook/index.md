---
translation_locale: az
translation_source: /cookbook/index.md
translation_source_hash: 1fc8744cf7d610659380c2922cd158e0a41ab88ee955976d9eb3c0a04bd593f5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha 3 tətbiqləri üçün nümunələr toplusu {#iroha-3-application-cookbook}

Kiçik, yoxlanıla bilən nümunələrlə Iroha 3 üzərində tətbiqlər qurun. Oxunuşlar ictimai Taira test şəbəkəsindən istifadə edir. Yazma əməliyyatlarının çoxu öz maşınınızda yaratdığınız lokal şəbəkədə işləyir; orada müştəri hesabının vəsaiti və lazım olan icazələrin əksəriyyəti var. Əmrlər I105 hesab ID-lərindən, komissiyanın açıq seçimindən və Iroha-nın [`a75648058b70af6a961af0570ed8142520aeca8b`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b) kommitindəki davranışdan istifadə edir.

Lokal şəbəkə və onun `./localnet/client.toml` faylını əldə etmək üçün [Iroha-nın işə salınması](/az/get-started/launch-iroha.md) səhifəsi ilə başlayın. Test şəbəkəsinə tranzaksiya göndərmək üçün `taira.client.toml` faylını yaradan [Taira-ya qoşulma](./connect-to-taira.md) nümunəsini izləyin.

## Giriş səviyyələri {#access-levels}

- **Açıq oxunuş** — imzalayan olmadan Taira ilə işləyir.
- **Taira-ya yazma** — faucet xidmətinin maliyyələşdirdiyi Taira hesabı tələb edir.
- **Lokal şəbəkə** — yaradılmış lokal şəbəkədə işləyir. Hesabınızda nümunədə göstərilən domen, icazə və ya balans olduqda eyni əmrlər Taira-da da işləyir; lokal uğur Taira-da səlahiyyət vermir.

Nümunələr toplusundakı heç bir nümunə Minamoto-ya yazma əməliyyatı göndərmir.

## Başlanğıc və göndərmə {#start-and-submit}

| Nümunə | Giriş səviyyəsi | Nəticədə nə əldə edirsiniz |
| --------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------ |
| [Taira-ya qoşulma](./connect-to-taira.md) | Taira-ya yazma | Vəsaiti olan I105 hesabı və tətbiq edilmiş bir test tranzaksiyası |
| [Tranzaksiyaların göndərilməsi və yoxlanması](./submit-and-verify-transactions.md) | Taira-ya yazma | Komissiyası təxmin edilmiş tranzaksiya, konveyerin yekun nəticəsi və saxlanılmış qəbz |

## Reyestr vəziyyəti {#ledger-state}

| Nümunə | Giriş səviyyəsi | Nəticədə nə əldə edirsiniz |
| ------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| [Hesablar və ləqəblər](./accounts-and-aliases.md) | Açıq oxunuş, sonra lokal şəbəkə | I105 hesabı və ona yönələn oxunaqlı ləqəb |
| [Əvəzolunan aktivlər](./fungible-assets.md) | Açıq oxunuş, sonra lokal şəbəkə | Qeydiyyatdan keçmiş tərif, emissiya edilmiş balans və yoxlanmış köçürmə |
| [NFT](./nfts.md) | Açıq oxunuş, sonra lokal şəbəkə | Qeydiyyatdan keçmiş NFT, köçürülmüş sahiblik və son vəziyyətin sorğusu |
| [Metaməlumat](./metadata.md) | Açıq oxunuş, sonra Taira-ya yazma | Metaməlumatın yazılması və ardınca dəqiq oxunuşu |
| [Reyestr vəziyyətinin sorğulanması](./query-ledger-state.md) | Açıq oxunuş | Yazma olmadan səhifələnmiş və filtrlənmiş nəticələr |

## Giriş və avtomatlaşdırma {#access-and-automation}

| Nümunə | Giriş səviyyəsi | Nəticədə nə əldə edirsiniz |
| --------------------------------------------------- | ------------- | --------------------------------------------------------------------- |
| [İcazələr və rollar](./permissions-and-roles.md) | Lokal şəbəkə | Başqa hesabın istifadə etdiyi, sonra rola yığılan məhdud əhatəli icazə |
| [Hadisələrin axınla oxunması](./stream-events.md) | Açıq oxunuş | Yenidən qoşulan və bağlantı kəsildikdən sonra vəziyyəti tutuşduran SSE istehlakçısı |
| [Triggerlər](./triggers.md) | Lokal şəbəkə | Çağırışla işləyən trigger, icra qəbzi və tamamlanma hadisəsi |
| [Çoximzalı hesab](./multisig.md) | Lokal şəbəkə | Çəkili çoximzalı hesab və kvorumun razılıq verdiyi təklif |

## Tipik tətbiq ssenariləri {#application-patterns}

| Nümunə | Giriş səviyyəsi | Nəticədə nə əldə edirsiniz |
| --------------------------------------- | ------------------------------- | --------------------------------------------------------------- |
| [Smart müqavilələr](./smart-contracts.md) | Lokal şəbəkə, sonra Taira-ya yazma | Sınaqdan keçirilmiş Kotodama müqaviləsi, onun yerləşdirilməsi və müqavilə çağırışı |
| [Wallet Connect](./wallet-connect.md) | Lokal şəbəkə | Pulqabının razılıq verdiyi aktiv köçürməsi və onun tranzaksiya heşi |
| [Daxili eskrou](./native-escrow.md) | Lokal şəbəkə | Yekun vəziyyəti sorğulanmış daxili kilid və ya ticarət meydançası eskrousu |

## Yoxlanılmış nümunə interfeysləri {#verified-example-surfaces}

Aşağıdakı işarələr imkandan istifadə edə bilən bütün SDK-ları deyil, hər nümunədəki kodları göstərir.

| Nümunə | HTTP / curl | CLI | Rust | JavaScript | Python | Kotodama |
| --------------------- | :---------: | :-: | :--: | :--------: | :----: | :------: |
| Taira-ya qoşulma | ✓ | ✓ | — | — | — | — |
| Göndərmə və yoxlama | ✓ | ✓ | — | — | — | — |
| Hesablar və ləqəblər | ✓ | ✓ | — | — | — | — |
| Əvəzolunan aktivlər | ✓ | ✓ | — | ✓ | — | — |
| NFT | ✓ | ✓ | — | — | — | ✓ |
| Metaməlumat | ✓ | ✓ | — | — | — | — |
| Reyestr vəziyyətinin sorğulanması | ✓ | ✓ | ✓ | ✓ | — | — |
| İcazələr və rollar | — | ✓ | ✓ | — | — | — |
| Hadisələrin axınla oxunması | ✓ | ✓ | — | ✓ | — | — |
| Triggerlər | — | ✓ | ✓ | — | — | — |
| Çoximzalı hesab | — | ✓ | ✓ | — | — | — |
| Smart müqavilələr | — | ✓ | — | — | — | ✓ |
| Wallet Connect | — | ✓ | ✓ | ✓ | — | — |
| Daxili eskrou | — | — | ✓ | ✓ | ✓ | ✓ |

Hər nümunə real istismar arxitekturası, istismar, SDK və API üzrə tövsiyələrə keçid verir. Nümunənin özü bir uğurlu yolu göstərir. Ona nəticəni təsdiqləmək üçün lazım olan yoxlamalar da daxildir.
