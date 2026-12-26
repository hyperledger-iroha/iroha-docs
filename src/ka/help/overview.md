---
translation_locale: ka
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# პრობლემების აღმოფხვრა {#troubleshooting}

ეს სექცია დაგეხმარებათ, თუ Iroha-სთან მუშაობისას პრობლემა შეგხვდათ. თუ რამე რიგზე ვერ არის, ჯერ [შეამოწმეთ გასაღებები](#check-the-keys). თუ ამან არ უშველა, გაეცანით პრობლემების აღმოფხვრის ინსტრუქციებს ყოველი ეტაპისთვის:

- [ინსტალაციის პრობლემები](./installation-issues.md)
- [კონფიგურაციის პრობლემები](./configuration-issues.md)
- [განთავსების პრობლემები](./deployment-issues.md)
- [ინტეგრაციის პრობლემები](./integration-issues.md)

თუ თქვენი პრობლემა აქ აღწერილი არ არის, დაგვიკავშირდით [Telegram](https://t.me/hyperledgeriroha)-ით.

## გასაღებების შემოწმება {#check-the-keys}

პრობლემების უმეტესობა გასაღებების შეუსაბამობის გამო ჩნდება. ამიტომ გირჩევთ, ამ წესს მიჰყვეთ: **თუ რამე რიგზე ვერ არის, ჯერ გასაღებები შეამოწმეთ**.

მოკლე განმარტება: შეცდომის შეტყობინებები, რომლებიც ჩნდება, როცა კვანძების გასაღებები სანდო კვანძების მასივის გასაღებებს არ ემთხვევა, ერთმანეთისგან ვერ განსხვავდება, რადგან ეს კვანძების საჯარო გასაღებს გაამჟღავნებდა. უფრო მაღალი დონის შეცდომების გამოკვლევამდე ყოველ კვანძზე შეადარეთ ეს მნიშვნელობები:

- [`public_key`](/ka/reference/peer-config/params.md#param-public-key) და გასაღები კვანძის ფაილში `secrets/validator.key`
- [`trusted_peers`](/ka/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ka/reference/peer-config/params.md#param-trusted-peers-pop), რომელიც ყველა ვალიდატორისთვის გასაღების ფლობის მტკიცებულებას უნდა შეიცავდეს

`iroha3d --config <file> --check-config` იტყობინება, თუ პირადი გასაღები `public_key`-ს არ შეესაბამება.

თუ ეჭვი გაქვთ, [შექმენით გასაღებების ახალი წყვილი](/ka/guide/security/generating-cryptographic-keys.md).
