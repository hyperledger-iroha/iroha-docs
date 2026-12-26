---
translation_locale: ka
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# გარე ფუნქციების ინტერფეისები (FFI) {#foreign-function-interfaces-ffi}

Swift, Kotlin, Java და .NET SDK Iroha-ს Rust კოდს ერთი ნატიური ბიბლიოთეკით, `connect_norito_bridge`-ით იძახებს. ეს გვერდი ხსნის, რას აკეთებს ბიბლიოთეკა, როგორ ტვირთავს მას თითოეული SDK და როგორ გამოიძახოთ ის C-თან თავსებადი საკუთარი კოდიდან.

აპლიკაციების უმეტესობა ბიბლიოთეკას პირდაპირ არასოდეს იძახებს. თუ თქვენი ენისთვის [SDK](/ka/guide/tutorials/index.md) არსებობს, ის გამოიყენეთ.

## რატომ FFI {#why-ffi}

გარე ფუნქციების ინტერფეისი (FFI) ერთ ენაზე დაწერილ კოდს სხვა ენაზე დაწერილი კოდის გამოძახების საშუალებას აძლევს. Iroha მას იმისთვის იყენებს, რომ ყველა SDK-მ იმ ოპერაციების ერთი და იგივე Rust იმპლემენტაცია გაუშვას, რომლებშიც მცირე განსხვავებაც უსაფრთხოების პრობლემა იქნებოდა:

- ანგარიშის მისამართების, დომენის სახელებისა და სხვა სახელების შემოწმება
- ინსტრუქციების კოდირება და ტრანზაქციების ხელმოწერა
- ნულოვანი ცოდნის მტკიცებულებების შექმნა და შემოწმება კონფიდენციალური გადარიცხვებისა და Kaigi-ის კონფიდენციალური ზარებისთვის
- Kagemusha-ს ოფლაინ საფულის მუშაობა

SDK, რომელიც ბიბლიოთეკას ვერ ტვირთავს, ამ ოპერაციებისთვის შეცდომას აბრუნებს. ის სხვა იმპლემენტაციაზე არ გადადის.

## როგორ ტვირთავს ნატიურ კოდს თითოეული SDK {#how-each-sdk-loads-native-code}

| SDK | ნატიური ბიბლიოთეკა | როგორ იტვირთება |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | სტატიკური `NoritoBridge.xcframework`, რომელსაც Swift Package Manager აკავშირებს |
| Kotlin და Java | `connect_norito_bridge` | JNI. Android პაკეტებში ის შედის; ჰოსტის JVM ტესტები კითხულობს დირექტორიას, რომელიც `IROHA_NATIVE_LIBRARY_PATH`-შია მითითებული |
| C# / .NET | `connect_norito_bridge` | P/Invoke. NuGet პაკეტი შეიცავს აწყობებს პლატფორმებისთვის `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` და `win-x64` |
| JavaScript / TypeScript | `iroha_js_host` | Node.js დამატება, აწყობილი ბრძანებით `npm run build:native`; ბრაუზერის შესვლის წერტილები მას არ იყენებს |
| Python | `iroha_native._crypto` | Python-ის გაფართოების მოდული ცალკე wheel პაკეტში `iroha-native` |
| Rust | არ აქვს | აპლიკაციები Rust კრეიტებს პირდაპირ იყენებს |

JavaScript-ისა და Python-ის ბიბლიოთეკები ცალკე Rust კრეიტებია. გვერდის დანარჩენი ნაწილი `connect_norito_bridge`-ს ეხება.

## ხიდის აწყობა {#build-the-bridge}

ააწყვეთ ის საწყისი კოდის იმავე რევიზიიდან, საიდანაც SDK და კვანძი:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

აწყობის შედეგია დინამიკური ბიბლიოთეკა, სტატიკური ბიბლიოთეკა და Rust ბიბლიოთეკა. C დეკლარაციები ფაილშია [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h). Apple პლატფორმებისთვის გამოიყენეთ [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh), რომელიც ბიბლიოთეკას Swift Package Manager-ისთვის ამზადებს.

## ჯერ ვერსიის შემოწმება {#check-the-version-first}

ბიბლიოთეკასა და მის სათაურის ფაილს ABI-ის (აპლიკაციის ბინარული ინტერფეისის) საერთო ვერსია აქვს. შეადარეთ ისინი ნებისმიერ სხვა გამოძახებამდე და შეჩერდით, თუ განსხვავდება:

```c
#include <stdio.h>
#include "connect_norito_bridge.h"

int main(void) {
    if (connect_norito_bridge_abi_version() != CONNECT_NORITO_BRIDGE_ABI_VERSION) {
        fprintf(stderr, "bridge and header do not match\n");
        return 1;
    }
    return 0;
}
```

ამ რევიზიაში ვერსიაა `34`. მხოლოდ ეს რიცხვი არ ამტკიცებს, რომ რომელიმე ფუნქცია არსებობს, ამიტომ პროგრამამ, რომელიც ბიბლიოთეკას გაშვებისას ტვირთავს, თითოეული საჭირო ფუნქცია ცალკეც უნდა მოძებნოს.

## გამოძახების წესები {#calling-rules}

C ფუნქციები ერთსა და იმავე წესს მიჰყვება:

- **დაბრუნებული მნიშვნელობა.** `0` წარმატებას ნიშნავს. უარყოფითი რიცხვი შეცდომის კოდია. სათაურის ფაილი კოდებს ასახელებს და აღწერს ყველა ფუნქციას, რომელიც ამ წესისგან განსხვავდება.
- **შესატანი მონაცემები.** გადაეცით მიმთითებელი და სიგრძე. სტრიქონები UTF-8 კოდირებითაა და ბოლოში ნულოვანი ბაიტი არ სჭირდება.
- **გამოსატანი მონაცემები.** გადაეცით მიმთითებლის მისამართი და სიგრძის მისამართი. წარმატების შემთხვევაში ბიბლიოთეკა ბუფერს გამოყოფს და ორივეს შეავსებს.
- **მფლობელობა.** დაბრუნებული ბუფერი თქვენია და `connect_norito_free`-ით უნდა გაათავისუფლოთ. C-ის ფუნქცია `free` არ გამოიყენოთ.
- **კონფიდენციალური მონაცემები.** `iroha_privacy_*` ფუნქციებიდან მიღებული ბუფერები `iroha_privacy_free_buffer`-ით გაათავისუფლეთ, რომელიც მეხსიერებასაც ასუფთავებს.

::: warning

ბიბლიოთეკას არ შეუძლია შეამოწმოს, რომ მიმთითებელი სწორია. არასწორი სიგრძე, გათავისუფლების შემდეგ გამოყენებული ბუფერი ან გამოსატანი ბუფერი, რომელიც მეხსიერებაში შესატანს გადაეფარება, განუსაზღვრელი ქცევაა.

:::

## მაგალითი {#example}

ეს ფუნქცია ანგარიშის მისამართს ერთი ქსელისთვის ამოწმებს და მის 50-ბაიტიან ანგარიშის ID-ს კითხულობს:

```c
#include <stdint.h>
#include <string.h>
#include "connect_norito_bridge.h"

int read_account_id(const char *address, uint16_t network, uint8_t account_id[50]) {
    uint8_t *canonical = NULL, *error = NULL;
    unsigned long canonical_len = 0, error_len = 0;
    uint16_t prefix = 0;

    int32_t status = connect_norito_account_address_parse(
        address, strlen(address), network, 1,
        &canonical, &canonical_len, &prefix, &error, &error_len);

    int ok = status == 0 && canonical_len == 50;
    if (ok) {
        memcpy(account_id, canonical, 50);
    }
    connect_norito_free(canonical);
    connect_norito_free(error);
    return ok ? 0 : -1;
}
```

მეოთხე არგუმენტი მიუთითებს, რომ `network` ჯაჭვის მოსალოდნელი დისკრიმინანტია. თუ მისამართი არასწორია, ფუნქცია `-200`-ს აბრუნებს, `error` კი JSON აღწერას შეიცავს. ფორმატი აღწერილია გვერდზე [I105 ანგარიშის მისამართები](./i105.md).

## ხშირად გამოყენებული ფუნქციები {#common-functions}

| ამოცანა | ფუნქცია |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| ანგარიშის მისამართის წაკითხვა ან ჩაწერა | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| საჯარო გასაღების შემოწმება მისგან ანგარიშის გამოყვანამდე | `connect_norito_account_public_key_admit_v1` |
| `domain.dataspace` სახელის შემოწმება | `connect_norito_domain_id_validate_v1` |
| სახელის შემოწმება | `connect_norito_name_validate_v1` |
| ტრანზაქციის კოდირებული შიგთავსის ხელმოწერა | `connect_norito_sign_transaction_payload_v1` |
| ხელმოწერილი ტრანზაქციის JSON-ის სახით ჩვენება | `connect_norito_decode_signed_transaction_json_v1` |
| ერთი ინსტრუქციის გარდაქმნა ორ Norito განლაგებას შორის | `connect_norito_transcode_instruction_v1` |

ფუნქციები, რომლებიც [Norito განლაგებაზეა](./norito.md) დამოკიდებული, მას არგუმენტად იღებს: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) ან `CONNECT_NORITO_LAYOUT_DENSE` (`1`). ბიბლიოთეკა განლაგებას ბაიტებიდან არასოდეს გამოიცნობს.

სათაურის ფაილში ასევე გამოცხადებულია ფუნქციები საცალო საკომისიოებისთვის, დაფიქსირებული ტრანზაქციების შემოწმებისთვის, კონფიდენციალური ანგარიშსწორებებისთვის, Kaigi-სთვის, პარლამენტის ბიულეტენებისთვის, SoraFS-ისთვის და Kagemusha-ს საფულისთვის. მათი უსაფრთხოების წესები აღწერილია [ხიდის README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md)-ში.
