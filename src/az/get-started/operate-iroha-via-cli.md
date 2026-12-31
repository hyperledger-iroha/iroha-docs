---
translation_locale: az
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha 3-ün CLI ilə idarə edilməsi {#operate-iroha-3-via-cli}

`iroha` icra faylı Iroha 3-ün əmr sətri müştərisidir. Ondan reyestrin vəziyyətini sorğulamaq, tranzaksiya göndərmək və operator son nöqtələrini yoxlamaq üçün istifadə edin.

## 1. İlkin şərtlər {#_1-prerequisites}

Əvvəlcə lokal şəbəkəni işə salın:

- [Iroha 3-ün işə salınması](./launch-iroha.md)

Aşağıdakı nümunələrdə `iroha` faylının `PATH` dəyişənində olduğu fərz edilir və [Iroha 3-ün işə salınması](./launch-iroha.md) səhifəsində yaradılmış lokal şəbəkənin müştəri konfiqurasiyasından istifadə olunur:

```bash
./localnet/client.toml
```

## 2. CLI-nin ilkin ayarlanması {#_2-basic-cli-setup}

Üst səviyyəli yardım mətnini göstərin:

```bash
iroha --help
```

Hər qrupun və əmrin öz yardım mətni var, məsələn, `iroha ledger asset --help`. CLI bu üst səviyyəli əmr qruplarına bölünür:

| Qrup | Nə üçündür |
| --- | --- |
| `account` | hesablar, onların metaməlumatı, rolları, icazələri və tarixçəsi |
| `ledger` | domenlər, aktivlər, NFT, rollar, parametrlər, çoximzalı hesablar, bloklar və hadisələr |
| `tx` | tranzaksiya statusu, toplular və tranzaksiya köməkçiləri |
| `explorer` | filtrli və səhifələnən eksplorer lentləri |
| `trigger` | triggerlərin qeydiyyatı, yoxlanması və işə salınması |
| `contract` | müqavilə kodu, ləqəblər, çağırışlar, oxuma funksiyaları və lokal sazlama |
| `app` | ləqəb qurulması və idarəetmə kimi tətbiq API köməkçiləri |
| `dataspace` | məlumat məkanı tərifinin planlaşdırılması, tətbiqi və yoxlanması |
| `ops` | operator diaqnostikası |
| `taira` | Taira test şəbəkəsi: diaqnostika, faucet xidməti və ilkin qoşulma |
| `tools` | ünvan çevrilməsi, açar köməkçiləri və digər tərtibatçı alətləri |
| `offline`, `soracloud`, `sccp` | oflayn kodlaşdırıcılar və hesabatlar, SoraCloud tətbiq xidmətləri, SORA zəncirlərarası köçürmələri və sübutları |

Qlobal seçimlər qrupun adından əvvəl yazılır:

| Seçim | Təsiri |
| --- | --- |
| `--config <PATH>` | müştəri konfiqurasiyasını seçir |
| `--fee-payer authority` | tranzaksiya komissiyasını imzalayan hesab ödəyir; göndərilən hər tranzaksiyada komissiyanı ödəyən açıq göstərilməlidir |
| `--output-format text` və ya `json` | çıxış formatını seçir; standart format terminalda mətn, çıxış başqa əmrə ötürüldükdə JSON-dur |
| `--machine` | ciddi avtomatlaşdırma rejimi: JSON çıxışı və konfiqurasiya üçün ehtiyat variantın olmaması |

Komissiyanı sponsorun ödəməsi üçün sponsorun `--fee-program` və `--fee-program-revision` dəyərləri ilə birlikdə `--fee-payer sponsor` seçimindən istifadə edin.

## 3. İctimai Taira test şəbəkəsinin sınanması {#_3-try-the-public-taira-testnet}

Lokal qovşağı işə salmazdan və ya imzalayan yaratmazdan əvvəl Taira üzərində yalnız oxuyan yoxlamaları sınaya bilərsiniz. Bu əmrlər açıq Torii JSON marşrutlarından istifadə edir və test şəbəkəsinin XOR vəsaitini xərcləmir.

Taira statusunu yoxlayın:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Autentifikasiya olunmamış oxucuya görünən domenləri sadalayın:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Bir neçə aktiv tərifini və onların cari ümumi həcmini göstərin:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Cari `iroha` icra faylınız varsa, Taira diaqnostika köməkçisini işə salın:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml` faylını yalnız imzalanan əmrləri sınamağa hazır olduqda yaradın. Konfiqurasiya üçün [SORA Nexus məlumat məkanlarına qoşulma](/az/get-started/sora-nexus-dataspaces.md), faucet xidməti üçün [Taira-da test XOR-unun alınması](/az/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) səhifəsinə baxın. Faucet xidməti hesaba vəsait köçürənə qədər Taira-da yazma əmrlərini icra etməyin.

Balans göründükdən sonra kiçik bir tranzaksiya göndərin:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Əsas reyestr əmrləri {#_4-basic-ledger-commands}

Bütün domenlərin siyahısını alın:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Siyahı əmrlərinin ortaq seçimləri var: `--filter`, `--sort`, `--select`, `--limit` və `--cursor`. Məsələn, aktiv təriflərini yalnız iki sahə ilə göstərin:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Müştəri hesabının XOR balansını oxuyun:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Sadə ping tranzaksiyası göndərin:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Tranzaksiya göndərən əmr komissiyanı təxmin edir, imzalayır, göndərir və tranzaksiya tətbiq edilənə qədər gözləyir. Qəbzdə onun `hash` dəyəri var. Tranzaksiyanı yenidən tapmaq üçün ondan istifadə edin:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Son bloklardan birini oxuyun və ya blok hadisələrinə abunə olun:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` hər hadisəni Base64 ilə kodlaşdırılmış Norito kimi çap edir. Hadisələri JSON kimi oxumaq üçün [hadisə axını marşrutundan](/az/cookbook/stream-events.md) istifadə edin.

### Domenin yaradılması {#create-a-domain}

Domen icarəyə götürülən addır, buna görə `ledger domain` əmrində `register` alt əmri yoxdur. Musubi pulqabısı bir illik icarə haqqını hesablayır, ödəyir və domeni hesabınıza qeydiyyatdan keçirir:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` imzalayanı Musubi-nin özəl pulqabı yaddaşına `local` adı ilə kopyalayır. `--wallet` olmadıqda hər iki əmr `default` adlı pulqabıdan istifadə edir.

`iroha` müştərisi eyni işi əvvəlcə nəzərdən keçirdiyiniz JSON niyyətindən də edə bilər. Niyyət [SNS qeydiyyatçısının API-si](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) səhifəsində təsvir edilir. Planı bir dəqiqə ərzində tətbiq edin və ya yenidən yaradın:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

Niyyət məlumat məkanının ID-sini, kanonik sahib hesabı, icarə müddətini və cari qiymət qorumasını sabitləyir. Qoruma dəyərlərini başqa şəbəkədən əl ilə köçürməyin.

## 5. Operator əmrləri {#_5-operator-commands}

Konsensus üzrə operator əmrləri validatorların qəbul etdiyi açar tələb edir. Onu `client.toml` faylında saxlamayın və yalnız sahibin oxuya bildiyi faylı açıq şəkildə göstərin. Yol mütləq olmalıdır. Yaradılmış lokal şəbəkədə belə bir açar var:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Növbə, konveyer, seçki və zolaqlar üzrə mötəbər sayılmayan diaqnostika:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Konsensus zolaqları və bu qovşağın onların hər birindəki vəziyyəti:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Validatorların pozuntularına dair qeydə alınmış dəlillər:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

`ops sumeragi params` kimi bəzi operator əmrləri üçün `developer` və ya `full` [telemetriya profili](/az/reference/torii-endpoints.md#telemetry-profiles) olan qovşaq da lazımdır. Yaradılmış lokal şəbəkə `extended` profilindən istifadə edir. Zəncirdəki parametrləri operator açarı olmadan oxumaq üçün bundan istifadə edin:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Növbəti addımlar {#_6-where-to-go-next}

- [Nümunələr toplusu](/az/cookbook/)
- [SDK dərslikləri](/az/guide/tutorials/)
- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
- [Iroha icra faylları ilə iş](/az/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

Tam əmr istinadını Markdown faylına yazmaq üçün bu əmri icra edin:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
