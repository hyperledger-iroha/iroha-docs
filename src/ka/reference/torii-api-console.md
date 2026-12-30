---
translation_locale: ka
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# Torii API-ის კონსოლი {#torii-api-console}

გამოიყენეთ OpenAPI-ის აქტუალური დოკუმენტი გაშვებული Torii ენდპოინტიდან, რათა დაათვალიეროთ მარშრუტები, გაგზავნოთ სატესტო მოთხოვნები, დააკოპიროთ curl ბრძანებები და შექმნათ კლიენტის კოდი.

<ToriiApiConsole />

## მოთხოვნები {#requirements}

- Torii ენდპოინტმა `/openapi.json` უნდა გასცეს.
- ბრაუზერიდან ტესტირებას სჭირდება CORS, რომელიც დოკუმენტაციის ამ საიტის წყაროს (origin) უშვებს.
- ბრაუზერს ენდპოინტთან პირდაპირ დაკავშირება უნდა შეეძლოს.
- კოდის გენერირებას სჭირდება Node.js, pnpm და Java-ს შესრულების გარემო OpenAPI Generator-ისთვის.

კონსოლის ნაგულისხმევი მისამართია `https://taira.sora.org`. ლოკალური შემუშავებისას, თუ Torii თქვენს კომპიუტერზეა გაშვებული, ჩვეულებრივ გამოდგება `http://127.0.0.1:8080`.

## ჯერ Taira-ს მოსინჯვა {#try-taira-first}

კლიენტის გენერირებამდე შეამოწმეთ, რომ OpenAPI-ის საჯარო დოკუმენტი თქვენი კომპიუტერიდან ხელმისაწვდომია:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

შემდეგ კონსოლში ჩასვით `https://taira.sora.org/openapi.json` და სცადეთ მხოლოდ წაკითხვის მარშრუტი, მაგალითად `GET /status`, `GET /v1/domains` ან `GET /v1/assets/definitions`. ხელმოწერილი ტრანზაქციებისა და პირადი გასაღების პროცესები SDK-ს ან CLI კლიენტს დაუტოვეთ, რომელიც საიდუმლოებებს იმ გარემოდან ტვირთავს, სადაც პროგრამა ეშვება.

## გენერირებული კლიენტები {#generated-clients}

გენერატორის ბრძანება OpenAPI-ის იმავე მიმდინარე დოკუმენტს იყენებს, რომელსაც კონსოლი ტვირთავს. ეს სასარგებლოა ოპერატორის, ექსპლორერის, აპლიკაციისა და ტელემეტრიის JSON მარშრუტებისთვის.

რეესტრის ხელმოწერილი ტრანზაქციებისთვის, ხელმოწერილი მოთხოვნებისა და Norito-ს ფორმატის შიგთავსისთვის Iroha-ს ოფიციალური SDK ამჯობინეთ. OpenAPI კლიენტები თქვენ ნაცვლად ხელმოწერებს არ აწყობს, ანგარიშის გასაღებებს არ მართავს და ტრანზაქციების Norito ტანებს არ კოდირებს.

OpenAPI Generator-ის მხარდაჭერილი ყველა გენერატორის სანახავად გაუშვით:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
