---
translation_locale: az
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: cb6275659f3917d54adc7ee692dc88d2ff724650e27144765ad2ead17286737a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Taira və Minamoto ilə SORA Nexus üzərində tətbiq hazırlamaq {#build-on-sora-3-taira-and-minamoto}

SORA Nexus Iroha 3 əsasında işləyir. Tətbiqinizi əvvəlcə Taira üzərində hazırlayın və sınaqdan keçirin. Eyni müştəri konfiqurasiyasını Minamoto şəbəkəsinə yalnız əsas şəbəkə üçün ayrıca açarlarınız, komissiya ödənişi üçün həqiqi XOR və istehsal mühitində fəaliyyət üçün təsdiqiniz olduqda köçürün.

Bu təlimat SORA Nexus-un iki açıq şəbəkəsi üçün Iroha müştərisinin necə konfiqurasiya edildiyini göstərir.

- Taira testnet `https://taira.sora.org` ünvanında
- Minamoto əsas şəbəkə `https://minamoto.sora.org` ünvanında

İnteqrasiya testləri, testnet-də maliyyələşdirilmiş yazma kanariləri və yerləşdirmə məşqləri üçün Taira-dən istifadə edin. Sadəcə istehsalata hazır mainnet fəaliyyətləri üçün Minamoto-dən istifadə edin. Hər iki şəbəkə XOR-də ödəniş alır:

- Taira ictimai testnet maliyyələşdirmə xidmətindən testnet XOR istifadə edir.
- Minamoto həqiqi XOR istifadə edir. Minamoto üçün testnet maliyyələşdirmə xidməti yoxdur.

## Tikinti Yolu {#builder-path}

|Addım| Taira Testnet | Minamoto Əsas şəbəkə |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
|Şəbəkə vəziyyətini oxumağa başlayın|Açarlar olmadan Sorğu `/status`| Əvvəlcə xidmət ünvanını və onun TLS sertifikatını yoxlayın |
|Bir məlumat məkanı seçin|Tətbiqinizə öz idarə olunan məlumat məkanı lazım olmadıqca ictimai `universal`-dən istifadə edin|Yalnız əsas şəbəkə təsdiqindən sonra eyni məlumat məkanından istifadə edin|
|Ödəniş aktivini əldə et|İctimai Taira testnet maliyyələşdirmə xidmətindən istifadə edin|Minamoto maliyyələşdirilmiş hesabdan və ya təsdiqlənmiş xəzinədarlıq axınından XOR alın|
|Test yazır|Testnet-dən maliyyələşdirilmiş testi istifadə edin XOR|Test alətlərindən istifadə etməyin; yazılar həqiqi XOR xərcləyir|
| İstehsala keçid | Təkrar cəhd məntiqini, monitorinqi və kriptoqrafik imzalayıcı idarəsini saxlayın | Ayrı açarlardan, maliyyələşdirmədən və buraxılış nəzarətlərindən istifadə edin |

Praktik axın belədir:

1. Müştərini Taira üçün hazırlayın və açıq `universal` məlumat məkanından istifadə edin.
2. Kriptoqrafik imzalayıcı əlavə edin və onu Taira testnet maliyyələşdirmə xidməti ilə maliyyələşdirin.
3. Tətbiq məntiqinizi Taira-a qarşı məşq edin, ta ki uğursuzluqlar darıxdırıcı və müşahidə oluna bilən olana qədər.
4. Ayrıca Minamoto kriptoqrafik imzalayıcısı yaradın, onu həqiqi XOR ilə maliyyələşdirin və yalnız sınaqdan keçmiş eyni əməliyyatları mainnet-ə köçürün.

## Mətbəx kitabı ilə davam et {#continue-with-the-cookbook}

Bu təlimatdan istifadə edərək şəbəkəni seçin, kriptoqrafik imzalayıcıyı konfiqurasiya edin və ödənişləri maliyyələşdirin. Sonra yaratmaq istədiyiniz tətbiq davranışına uyğun reseptlə davam edin:

|Məqsəd|Resept|
| --- | --- |
| Taira-i yoxlayın və müştəriyi konfiqurasiya edin | [Taira-ə qoşul](/az/cookbook/connect-to-taira.md) |
|Birinci yazını göndərin və nəticəsini yoxlayın| [Əməliyyatları təqdim et və təsdiqlə](/az/cookbook/submit-and-verify-transactions.md) |
|Qeydiyyatdan keçirin, verin və dəyəri hərəkət etdirin| [Mübadilə Olunan Aktivlər](/az/cookbook/fungible-assets.md) |
|Filtrlənmiş tətbiq vəziyyətini oxu| [Blokçeyn dəftər vəziyyətini sorğula](/az/cookbook/query-ledger-state.md) |
|Son dəyişikliklərə reaksiya verin| [Axın Hadisələri](/az/cookbook/stream-events.md) |

Resept kitabı hər iş axınını mərkəzləşdirilmiş halda saxlayır və Taira maliyyələşdirməyə və ya SORA Nexus şəbəkə kontekstinə ehtiyac duyduqda buraya geri bağlantı verir.

## 1. Quraşdırdığınız şeyi anlayın {#_1-understand-what-you-are-setting-up}

SORA Nexus-da məlumat məkanı bir qurumun və ya tətbiqin vəziyyəti, səlahiyyəti, idarəetməsi, məxfilik və giriş siyasəti, habelə tətbiqləri üçün mühitdir. Zolaq məlumat məkanı üçün əməliyyat paketlərini marşrutlaşdırır, yayır və sertifikatlaşdırır. Məlumat məkanı kataloqu məlumat məkanlarını müəyyən edir. Zolaq kataloqu zolaqları ayrıca müəyyən edir: hər zolaq bir məlumat məkanına aiddir (onun `LaneConfig.dataspace_id` sahəsi), bir məlumat məkanının isə bir neçə zolağı ola bilər. `LaneId` və `DataSpaceId` fərqli identifikatorlardır. Qlobal zəncir `0` zolağını birbaşa sıralayır; digər aktiv ictimai zolaqlar qlobal zəncirin birləşdirdiyi və ortaq vəziyyətə qarşı icra etdiyi sıralanmış paketləri sertifikatlaşdırır. Öz imzalanmış genezisi, vəziyyəti, konsensus nüsxəsi və lokal yekunluğu olan müstəqil imzalanmış məlumat məkanı kökü ayrıca icra sərhədidir; təkcə kataloq qeydi və ya zolaq belə kök yaratmır. [Lüğətə](/az/reference/glossary.md#data-space) baxın.

Müştəri sadəcə `client.toml` faylını dəyişməklə yeni ictimai məlumat məkanı yaratmır. Müştəri quraşdırması iki iş görür:

1. müştərini düzgün Torii son nöqtəsinə yönəldir
2. kanonik hesabı üçün şəbəkə kontekstini və imzalama açarını seçir

`AccountId` həmişə kanonikdir və domen daşımır; `client.toml` daxilində domen parametri yoxdur: `[account].profile` yalnız şəbəkənin I105 prefiksini seçir. Domen konteksti ləqəblərə və domenin sahib olduğu obyektlərə aiddir. Əksər tətbiqlər üçün açıq `universal` məlumat məkanından başlayın. Domen konteksti `domain.dataspace` formasından istifadə edir, məsələn:

```text
wonderland.universal
```

Özəl tətbiq üçün yeni məlumat məkanı lazımdırsa, müştəri konfiqurasiyasını dəyişmək əvəzinə onu məlumat məkanı tərifi ilə qeydiyyatdan keçirin. Aşağıdakı [Yeni məlumat məkanı qurun](#_8-provision-a-new-dataspace) bölməsinə baxın.

## 2. Açıq Torii son nöqtəsini yoxlayın {#_2-check-the-public-torii-endpoint}

Taira sınaq şəbəkəsinin vəziyyətini `curl` və `jq` ilə yoxlayın. Bunun üçün açar və ya yerli qovşaq lazım deyil.

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Qovşağın təqdim etdiyi məlumat məkanı və zolaq görünüşünü yoxlayın:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Minamoto-dan istifadə etməzdən əvvəl əsas şəbəkənin xidmət ünvanını operatorla dəqiqləşdirin və TLS sertifikatının host adına uyğun olduğunu yoxlayın.

## Taira MCP agentlər üçün {#taira-mcp-for-agents}

Taira həmçinin agent proqram təminatı icra mühitləri üçün Torii-yerli Model Kontekst Protokolu (MCP) körpüsünü təqdim edir. Agent canlı testnet oxumalarına, skriptləşdirilmiş diaqnostikalara və ya diqqətlə gözdən keçirilmiş yazı məşqlərinə ehtiyac duyduqda, əvvəlcə xüsusi Torii müştəri yaratmadan istifadə edin.

|Quraşdırma|Dəyər|
| --- | --- |
| MCP son nöqtəsi | `https://taira.sora.org/v1/mcp` |
|Şəbəkə kökü| `https://taira.sora.org` |
|Niyyət edilən istifadə| Taira testnet oxumaları və testnet tərəfindən maliyyələşdirilən yazı məşqləri|
| İstehsal mühiti qarşılığı | Əsas şəbəkə MCP son nöqtəsi və buraxılış nəzarətləri açıq şəkildə təsdiqlənməyibsə, bu qeydi Minamoto-ya yönəltməyin |

Körpü yalnız vəziyyətsiz JSON-RPC `POST` sorğularını qəbul edir. İmzalama materialı əlavə etməzdən əvvəl onun kəşf metaməlumatını yoxlayın:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}' \
  | jq '{versions: .result.supportedVersions, server: .result._meta["io.modelcontextprotocol/serverInfo"].name, toolset: .result.capabilities.extensions["org.hyperledger.iroha/tools"].toolsetVersion}'
```

URL agent proqram təminatı icra mühitində istifadəçi-yerli MCP server olaraq konfiqurasiya edin. Agent MCP konfiqurasiyasını, API tokenlərini, ötürülmüş auth header-ları, `authority` və ya `private_key` dəyərlərini bu sənəd repo-suna və ya tətbiq repo-suna saxlamayın.

Taira ilə yaxşı işləyən agent sorğu qaydaları:

- Onları çağırmazdan əvvəl MCP serverindən alətləri kəşf edin; əgər server `listChanged` bildirirsə, yenidən kəşf edin.
- Xam `torii.*` alətlərdən daha çox seçilmiş `iroha.*` alətləri üstün tutun.
- Yalnız oxumağa başla: yazılar təklif etməzdən əvvəl vəziyyəti, hesabları, aktivləri, ləqəbləri, blokları, idarəetmə vəziyyətini və əməliyyat vəziyyətini yoxla.
- Canlı testnet dəyişikliklərindən əvvəl açıq insan göstərişi tələb olunur. Əvvəlcədən imzalanmış əməliyyat məlumat konteynerləri üçün `iroha.transactions.submit_and_wait`-dən istifadə edin ki, agent yalnız təqdim etməklə kifayətlənməyib nəticəni gözləsin.
- Agentin cavabında əməliyyat kriptoqrafik xəşləri, son vəziyyəti və server doğrulama səhvlərini yekunlaşdırın.

### Agentlər ilə İnkişaf İş Axını {#development-workflow-with-agents}

Iroha müştərilər, əməliyyat qurucuları, diaqnostik skriptlər və testnet iş kitabları üçün inkişaf köməkçiləri kimi agentlərdən istifadə edin. Agentin səlahiyyət əsasını dar saxlayın: O kodu yoxlaya, Taira vəziyyətini oxuya, dəyişikliklər təklif edə və yerli testləri keçirə bilər, amma insan dəqiq əməliyyatı təsdiqləməyincə canlı şəbəkəni dəyişdirməməlidir.

Praktik iş axını belədir:

1. Agentdən kod yazmazdan əvvəl müvafiq sənədləri, SDK kodunu, CLI əmri və ya MCP alət sxemini yoxlamağı xahiş edin.
2. Agentdən xahiş edin ki, ən kiçik müştəri yolunu əvvəl yazsın: vəziyyət yoxlaması, hesab axtarışı, təxəllüs həlli və ya balans yoxlaması.
3. Yalnız oxuma çağırışları Taira üzərində işlədikdən sonra əməliyyat qurma kodunu əlavə edin.
4. Canlı şəbəkə testlərini könüllü saxlayın, məsələn `TAIRA_LIVE=1` arxasında, belə ki, normal bir vahid test çalışması heç vaxt testnet vəsaitlərini xərcləməsin və ya şəbəkə mövcudluğuna bağlı olmasın.
5. Hər hansı bir əməliyyatı göndərmədən əvvəl agentdən şəbəkə kökü, zəncir, səlahiyyət verilən əsas hesab, təlimat xülasəsi, ödəniş aktivləri və gözlənilən vəziyyət dəyişikliyi barədə hesabat verməsini tələb edin.
6. Yaradılmış kodu gizli məlumatların idarəsi, yenidən cəhd davranışı, idempotentlik və rədd etmə idarəsi baxımından nəzərdən keçirin, sonra onu CI və ya əsas şəbəkə iş axınlarına göndərin.

İnkişaf üçün faydalı yalnız oxumaq üçün MCP alətlərinə hesab aktivlərinin yoxlanması, ləqəb həlli, blok axtarışı, əməliyyat axtarışı, əməliyyat siyahıları və proqram təminatı emal iş axını vəziyyəti yoxlamaları daxildir. İstənilən imzalanmış yükü təqdim etmədən əvvəl əminliyi artırmaq üçün bunlardan istifadə edin.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### Agentlər vasitəsilə əməliyyat iş prosesi {#transaction-workflow-through-agents}

MCP körpüsü imzalanmış Iroha əməliyyatını təqdim edə bilər, lakin bu, normal əməliyyat tələblərini aradan qaldırmır. Əməliyyat hələ də düzgün avtorizasiya prinsipi, icazələr, ödəniş fondları, zəncir ID-si, metadatalar və imza tələb edir.

Xam Iroha əməliyyatlar üçün əvvəlcə əməliyyat məlumatları konteynerini SDK və ya CLI ilə qurun və imzalayın, sonra agentə yalnız təkini verin protokol-standartlı imzalanmış əməliyyat baytları `body_base64` kimi kodlanıb. Agent məlumat konteynerini `iroha.transactions.submit_and_wait` ilə təqdim edə bilər, və ya `iroha.transactions.submit` ilə təqdim edib `iroha.transactions.wait` ilə sorğulaya bilər.

Açarları agent istəyi pəncərəsinə yapışdırmayın. Əgər agent əməliyyat qurmalıdırsa, onu istifadəçinin proqram icra mühitindən sirləri yükləyən yerli koda yönəldin mühit, açar zənciri, aparat kriptoqrafik imzalayıcı, və ya nəzərə alınmayan testnet konfiqurasiya faylı. Agent açar materialını heç vaxt Markdown-a, test artefaktlarına, qeydlərə və ya yekunlaşdırmalara yazmamalıdır.

Əməliyyatı təqdim etməzdən əvvəl, agentin qısa bir əməliyyat planı hazırlamasını təmin edin:

- `network`: Taira testnet əsas və zəncir ID
- `authority`: hesab ki, ödənişləri imzalayır və ödəyir
- `instructions`: qeydiyyat, buraxılış, məhv, köçürmə, metadatası, icazə, və ya müqavilə texniki çağırış xülasəsi
- `fee asset`: Taira tarixində tutulacaq əmlak
- `preflight reads`: hesab, aktiv balansı, icazələr, təxəllüs və ya blok yoxlamaları artıq aparılıb
- `expected result`: təsdiq edildikdən sonra görünməli olan vəziyyət
- `idempotency`: eyni sorğu təkrar olunarsa nə baş verir

Göndərdikdən sonra, agentin son vəziyyəti gözləməsini təmin edin, sonra vəziyyət dəyişməsini oxu sorğusu ilə yoxlayın. Faydalı tamamlanma hesabatı aşağıdakılardan ibarətdir:

- əməliyyat kriptoqrafik xəş
- terminal vəziyyəti kimi `Committed`, `Applied`, `Rejected` və ya `Expired`
- mövcud olduqda blok və ya araşdırıcı detalları
- təsdiq oxuma nəticələri
- rədd mesajı və xətanın icazələr, haqlar, validasiya, köhnəlmiş vəziyyət və ya son nöqtənin əlçatanlığı ilə əlaqəli görünüb-görünməməsi

Nümunə qorunan sorğu:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

İmzalanmış məlumat konteyneri artıq hazır olduqda:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Taira MCP-ü ictimai testnet idarəetmə səthi kimi qəbul edin. Taira açarları, testnet XOR, testnet maliyyələşdirmə xidməti hesabları və kanarya kriptoqrafik imzalayıcılar istifadədən sonra atıla biləndir və Minamoto açarları ilə istehsal buraxılış iş axınlarından ayrı saxlanmalıdır.

## İndi Sınaqdan Keçirə Biləcəyiniz Toy Nümunələri {#toy-examples-you-can-try-now}

Bu nümunələr hesab açarları olmadan Taira-dan məlumat oxuyur.

Hər Taira zolağını onun məlumat məkanı və görünürlüyü ilə birlikdə sadalayın:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | select(.visibility == "public")
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Bir tablosu, botu və ya yerləşdirmə yoxlaması üçün kiçik bir Node.js vəziyyət probe-u qurun:

```bash
node --input-type=module <<'EOF'
const response = await fetch('https://taira.sora.org/status', {
  headers: { Accept: 'application/json' },
});
if (!response.ok) throw new Error(`Taira HTTP ${response.status}`);
const status = await response.json();
const publicLanes = status.teu_lane_commit
  .filter((lane) => lane.visibility === 'public')
  .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
  .join(', ');
console.log(`Taira: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`);
EOF
```

İlk yazma tərəfi oyuncağı Taira testnet maliyyələşdirmə xidməti tələbiyyatı olmalıdır. O, testnet XOR-dən istifadə edir və heç vaxt Minamoto-ə yönəldilməməlidir.

## 3. Taira Müştəri Konfiqurasiyasını yaradın {#_3-create-a-taira-client-config}

Əgər artıq bir cüt açarınız yoxdursa, bir cüt açar yaradın:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
```

`taira.client.toml` yarat

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
# The exact `network_id` from https://taira.sora.org/v1/accounts/capabilities
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<ED25519_PUBLIC_KEY_HEX>"
private_key = "<ED25519_PRIVATE_KEY_HEX>"

[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

Yuxarı səviyyəli `chain` dəqiq Taira əməliyyat zənciri ID-sidir; `network_id` isə hər imzanın bağlandığı dəqiq şəbəkə kimliyidir. `network_id` və ya `network_id_file` seçimlərindən dəqiq birini konfiqurasiya edin. `[account].profile = "taira"` parametri Taira I105 zəncir ayırdedicisini müstəqil seçir. Zəncir ID-si hesab profilini seçmir.

Yalnız oxumaq üçün yoxlamanı işə salın:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

Yazma testlərindən əvvəl ictimai Taira diaqnostikalarını işə salın:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Haqq tələb edən yazmalar işlətməzdən əvvəl Taira hesabını test vəsaiti paylama xidməti ilə maliyyələşdirin. Əvvəlcədən hazırlanan vəsait alma axını [Taira üzərində testnet XOR əldə etmək](#_4-get-testnet-xor-on-taira) bölməsindədir.

Hesab maliyyələşdirildikdən sonra imzalanmış jurnal təlimatı ilə ilkin yazma sınağı keçirmək olar. Hər göndərilən əməliyyat haqq ödəyicisini göstərir və CLI imzalamadan əvvəl dəqiq haqqı hesablayıb göstərir:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "taira smoke test"
```

Əmr təsdiqi gözləyir. Taira açıq testnetdir, buna görə vəsait paylama xidməti işləsə belə növbənin dolması ping-in uğursuz olmasına səbəb ola bilər. `taira doctor` dolmuş növbə bildirirsə və ya ping `PRTRY:NEXUS_FEE_ADMISSION_REJECTED` qaytarırsa, bunu müştəri konfiqurasiya xətası saymazdan əvvəl gözləyin və yenidən cəhd edin.

Nəzarətsiz ilkin işləkliyə dair sınaqlar üçün ping-i cəhd sayı məhdud dövrə daxil edin:

```bash
ok=false
for attempt in 1 2 3 4 5; do
  iroha --config ./taira.client.toml --fee-payer authority \
    tx ping --msg "taira smoke test" && ok=true && break

  sleep 60
done

test "$ok" = true
```

Əgər `iroha taira doctor` ciddi xətalar göstərirsə, yenidən cəhd etməyi dayandırın. Növbə tıxanması və ödəniş qəbul edilməməsi müvəqqəti ictimai testnet şəraitləridir; DNS, TLS və ya `status = "fail"` diaqnostikaları isə belə deyil.

## SORA Nexus Hesab İD-si Yarat {#generate-a-sora-nexus-account-id}

SORA Nexus hesab ID-si hesabın açıq açarından və hədəf şəbəkə prefiksindən törəyən kanonik I105 ünvanıdır. Eyni açıq açar Taira və Minamoto üzərində fərqli ID-lərə kodlanır; istehsal istifadəçiləri Minamoto üçün ayrıca açar cütü yaratmalıdır.

Hesaba nəzarət edəcək Ed25519 açar cütününü yaradın və ya yükləyin:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

İctimai açarı Taira hesab ID-sinə çevirin:

```bash
iroha tools address convert --profile taira <ED25519_PUBLIC_KEY_HEX>
```

Əsas şəbəkə prefiksi ilə Minamoto açıq açarı çevirin:

```bash
iroha tools address convert --profile minamoto <ED25519_PUBLIC_KEY_HEX>
```

SORA Nexus API və ya CLI əmri kanonik hesab ID-si tələb etdikdə, məsələn balans sorğularında, ciddi hesab sahələrində və ya ləqəb bağlamalarında, alınmış hesab ID-sini istifadə edin. Uyğun şəxsi açarı müştəri konfiqurasiyasında saxlayın və `[account].profile = "taira"` və ya `[account].profile = "minamoto"` ilə eyni açıq şəbəkəni seçin.

ID yaratmaq özü-özlüyündə maliyyələşdirilmiş zəncir üzərində hesab yaratmır. Taira üzərində testnet maliyyələşdirmə xidməti testnet yazıları üçün hesab yaradıb maliyyələşdirə bilər. Minamoto üzərində isə təsdiqlənmiş mainnet qeydiyyat və ya xəzinə axınından istifadə edin.

### Açar Saxlama və Ehtiyat Nüsxə {#key-storage-and-backup}

Hesab ID-si və açıq açıq açarı paylaşmaq olar. Uyğun şəxsi açar, şifrə, toxum və bərpa materialı isə gizli saxlanılmalıdır.

Bu təcrübələrdən SORA Nexus hesablar üçün istifadə edin:

- Şəxsi açarları şifrələnmiş parol menecerində, aparat dəstəkləyən açar anbarında və ya xüsusi imzalama xidmətində saxlayın. Protokol yekunlaşdırma açarlarını mənbə idarəetməsinə yerləşdirməyin və ya istehsal açarlarını shell tarixçəsində, qeydlərdə, çatlarda, biletlərdə və ya şifrələnməmiş ehtiyat nüsxələrdə qoymayın.
- Hər bir anbar və ya istehsal kriptoqrafik imzalayıcı üçün unikal yüksək entropiyalı şifrə ifadəsindən istifadə edin. Şifrə ifadələrini parol meneceri və ya bölünmüş etibarlılıq prosesi ilə saxlayın, onları şifrələnmiş şəxsi açarla eyni faylda və ya ehtiyat nüsxə paketində saxlamayın.
- Taira və Minamoto açarları ayrı saxlayın. Taira açarlarını atılabilir testnet materialı kimi, Minamoto açarlarını isə istehsal fondu səlahiyyət prinsipi kimi qəbul edin.
- Kriptoqrafik imzalama cihazını bərpa etmək üçün lazım olan xüsusi açarı, açıq açarı, hesab ID-sini, hesab profilini və hər hansı bir hesab bərpa və ya saxlama qeydlərini ehtiyat nüsxəsini çıxarın. Şəbəkə konteksti olmayan xüsusi açar bərpa zamanı asanlıqla yanlış istifadə edilə bilər.
- İstehsal kriptoqrafik imzalayıcıları üçün ən azı bir şifrələnmiş oflayn ehtiyat nüsxə və bir coğrafi cəhətdən ayrı şifrələnmiş ehtiyat nüsxə saxlayın. Ehtiyat nüsxəyə güvənmədən əvvəl kiçik oxumaq üçün əməliyyat ilə bərpa prosesini test edin.
- Əgər şəxsi açar, şifrələmə sözü, ehtiyat vasitəsi və ya imzalama hostu ifşa olunmuş ola bilərsə, kriptoqrafik imzalayıcıyı döndərin və ya əvəz edin.

Daha ətraflı məlumat üçün [Kriptoqrafik Açarların Saxlanması](/az/guide/security/storing-cryptographic-keys.md) və [Şifrə Təhlükəsizliyi](/az/guide/security/password-security.md)-ə baxın.

## 4. Taira üzərində XOR Testnet əldə edin {#_4-get-testnet-xor-on-taira}

CLI-nin əvvəlcədən hazırlanan vəsait alma axını ilə testnet XOR tələb edin. Xidmət `taira.client.toml` daxilində konfiqurasiya edilmiş hesabı maliyyələşdirir və hesab hələ yoxdursa, əvvəlcə onu qeydiyyatdan keçirir. Axın belədir:

1. Açıq vəsait paylama siyasətini oxuyun: xidmətin səlahiyyət sahibi, haqq aktivi və məbləğ.
2. Vəsait alma tələbini hazırlayın. CLI iş sübutunu həll edir, Torii-nin hazırlayıb imzaladığı dəqiq əməliyyatı yoxlayır və göndərmədən özəl jurnal qovluğunda saxlayır.
3. Saxlanılan əməliyyatı bir dəfə göndərin.
4. Haqq tələb edən yazmalar göndərməzdən əvvəl aktiv balansının görünməsini gözləyin.

Siyasəti oxuyun:

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq .
```

Cavabın bu şəklidir:

```json
{
  "schema_version": 1,
  "network_id": "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774",
  "network_prefix": 369,
  "authority": "<TAIRA_FAUCET_AUTHORITY_I105>",
  "asset_definition_id": "6TEAJqbb8oEPmLncoNiMRbLEK6tw",
  "amount": "25000"
}
```

Siyasət imzalanmamış kəşf məlumatıdır. Avtomatlaşdırma hər cavaba etibar etmək əvəzinə gözlədiyi səlahiyyət sahibini, aktiv tərifini və məbləği sabitləməlidir. `prepare` ötürdüyünüz qiymətlərdən fərqlənən hazırlanmış əməliyyatı rədd edir.

Vəsait alma tələbini hazırlayın və göndərin:

```bash
export TAIRA_FEE_ASSET="$(
  jq -er '.asset_definition_id' ./taira-faucet-policy.json
)"

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --journal ./taira-faucet \
  --issuer "$(jq -er '.authority' ./taira-faucet-policy.json)" \
  --asset-definition "$TAIRA_FEE_ASSET" \
  --amount "$(jq -er '.amount' ./taira-faucet-policy.json)"

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet
```

`prepare` jurnal qovluğunu özəl giriş hüquqları ilə yaradır və mövcud qovluğu əvəz etməkdən imtina edir; buna görə hər tələb üçün yeni qovluq istifadə edin. Vəsait paylama xidməti açıq testnet xidmətidir. `submit` `Pending` bildirirsə, vaxt aşımına uğrayırsa və ya `502` alırsa, başqa tələb hazırlamaq əvəzinə eyni konfiqurasiya və jurnalla `taira account faucet resume` işlədin. Köhnəlmiş iş sübutu dayaq nöqtəsi `prepare` əməliyyatını uğursuz edir; yeni jurnal qovluğunda yenidən hazırlayın.

Sonra öz ödənişli əməliyyatlarınızı təqdim etməzdən əvvəl maliyyələşdirilmiş aktiv üçün sorğu aparın:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account <TAIRA_I105_ACCOUNT_ID>
```

Tələb tətbiq olunub, lakin aktiv hələ görünmürsə, yazma göndərməzdən əvvəl gözləyin və oxumanı yenidən sınayın.

Test vəsaiti paylama xidməti yalnız Taira test şəbəkəsinin vəsaitləri üçündür. Test şəbəkəsi XOR-unu, həmin xidmətin hesablarını və ya Taira yoxlama tranzaksiyalarının imzalayıcılarını Minamoto əməliyyatlarında istifadə etməyin.

## 5. Minamoto Müştəri Konfiqurasiyasını yaradın {#_5-create-a-minamoto-client-config}

Minamoto-dan istifadə etməzdən əvvəl əsas şəbəkənin xidmət ünvanını operatorla dəqiqləşdirin və TLS sertifikatının host adına uyğun olduğunu yoxlayın.

Minamoto üçün ayrı bir açar cütündən istifadə edin. Taira açarlarını mainnet üçün təkrar istifadə etməyin.

`minamoto.client.toml` yarat

```toml
chain = "00000000-0000-0000-0000-000000000753"
# The exact `network_id` from https://minamoto.sora.org/v1/accounts/capabilities
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<ED25519_PUBLIC_KEY_HEX>"
private_key = "<ED25519_PRIVATE_KEY_HEX>"

[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

Yuxarı səviyyəli `chain` cari SORA Nexus əsas şəbəkəsinin zəncir ID-sidir; `network_id` isə Minamoto-nun dəqiq şəbəkə kimliyidir. Onu ilk imzalanmış əməliyyatdan əvvəl imkanlar marşrutundan oxuyun. `[account].profile = "minamoto"` Minamoto I105 zəncir ayırdedicisini seçir; son nöqtənin host adı və zəncir ID-si bunu dolayı yolla seçmir.

Minamoto açıq açarını əsas şəbəkə prefiksi ilə onun tək protokol-standart I105 hesab ID-sinə çevirin:

```bash
iroha tools address convert --profile minamoto <ED25519_PUBLIC_KEY_HEX>
```

Hesab əsas şəbəkə qoşulması və ya idarəetmə prosesi vasitəsilə təmin olunana və maliyyələşdirilənə qədər yalnız oxuma tərəfi yoxlamalarını aparın:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

Taira vəsait paylama və ya ilkin işləkliyə dair sınaq əmrlərini Minamoto üzərində işlətməyin.

## 6. XOR ilə Minamoto Hesabına vəsait qoyun {#_6-fund-a-minamoto-account-with-xor}

Minamoto ödənişləri XOR istehsalı ilə ödənilir və Minamoto açıq testnet maliyyələşdirmə xidmətinə malik deyil. Konfiqurasiya edilmiş hesabı təsdiqlənmiş mainnet qeydiyyatı və ya xəzinə köçürməsi vasitəsilə maliyyələşdirin, və ya mövcud maliyyələşdirilmiş Minamoto hesabından XOR alın.

Yazma əməliyyatını təqdim etməzdən əvvəl oxumaq üçün yoxlamalarla tək protokol-standart hesab ID-sini və maliyyələşməni təsdiqləyin. Minamoto XOR-ni istehsal vəsaiti kimi qəbul edin: eyni əməliyyatı əvvəlcə Taira-də məşq edin, istehsal açarlarını ayrı saxlayın və əsas şəbəkə əməliyyatının sıfırlana biləcəyini fərz etməyin.

Taira XOR Minamoto ödənişlərini ödəyə bilmir. Testnet balansları və testnet maliyyələşdirmə xidməti tələbləri Minamoto-yə köçürülmür.

## 7. Mövcud məlumat məkanı daxilində işləyin {#_7-work-inside-an-existing-dataspace}

Məlumat məkanında yerləşən reyestr obyektləri üçün tam müəyyənləşdirilmiş domen adlarından istifadə edin. Məsələn, açıq məlumat məkanındakı layihə domeni belə olmalıdır:

```text
apps.universal
```

Hesabınız lazım olan icazələrə malik olduqdan sonra, domen üçün gizlisiz `AliasSetupPlanRequestV1` niyyət yaradın və deklarativ planlaşdırıcıdan istifadə edin:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Minamoto üçün ayrıca əsas şəbəkə niyyəti və planı yaradın və təsdiqləyin. Planlar zəncirlərinə, səlahiyyət prinsiplərinə, canlı vəziyyət bağlantısına və son tarixə bağlıdır, buna görə Taira planını irəli çəkmək və ya təkrar oynatmaq olmaz:

```bash
iroha --config ./minamoto.client.toml \
  app alias setup plan \
  --intent-file ./minamoto-apps-domain.intent.json \
  --plan-file ./minamoto-apps-domain.plan.json

iroha --config ./minamoto.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./minamoto-apps-domain.plan.json
```

Hesab ləqəbləri eyni məlumat məkanı sonluğundan istifadə edir:

```text
alice@apps.universal
alice@universal
```

Sərt hesab sahələri hələ də tək protokol-standart I105 hesab identifikatorlarından istifadə edir. Əlavələri tək protokol-standart hesab identifikatorlarına həll edən insan oxunaqlı əlaqələr kimi qəbul edin.

## 8. Yeni məlumat məkanı qurun {#_8-provision-a-new-dataspace}

Yeni məlumat məkanı müştəri parametri deyil, öz ana şəbəkəsində təsdiqlənən kataloq dəyişikliyidir. Dəstəklənən əmr `iroha dataspace plan|apply|status` əmridir. O, ana şəbəkənin mövcud təsdiqləyiciləri üzərində özəl tətbiq üçün bir məlumat məkanını qeydiyyatdan keçirir. Bu icra mühiti imzalanmış genezis siyahısına uyğun dörd cari NPoS təsdiqləyicisi olan HTTPS ana şəbəkə tələb edir və sahibin təqdim etdiyi komitələri, SSH və ya kənar qovşaqlar vasitəsilə təminatı və `[monitor]` parametrlərini rədd edir. Ana şəbəkənin təsdiqləyiciləri yeni məlumat məkanının zolağındakı blokları sertifikatlaşdırır; qlobal zəncir həmin blokları istinadla birləşdirir və onların əməliyyatlarını ortaq vəziyyətə qarşı icra edir, buna görə məlumat məkanı müstəqil imzalanmış məlumat məkanı kökü deyil. Məhdud görünürlük Torii oxumalarını və qovşaqlararası yayımı filtrləyir, lakin hər ana şəbəkə təsdiqləyicisi və müşahidəçisi həmin zolağın məlumatlarını yenə də icra edir və saxlayır: məhdud məxfi demək deyil.

[Repozitoriyaya əlavə edilmiş DPN tərifini](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/dataspaces/dpn.toml) əks etdirən `dpn.toml` kimi bir tərif yaradın:

```toml
[dataspace]
name = "dpn"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/dpn-owner.key"
account_alias = "admin"
max_fee = "25000" # Total cap, in the parent's fee asset
```

Tərif yalnız sahibin qərarlarını saxlayır: ad, ana şəbəkə, sahib açarı, `admin` kimi ixtiyari `account_alias` etiketi (bu nümunədə `admin@dpn` kimi qeydiyyatdan keçir) və ümumi ödəniş həddi. Məhdud görünürlük, ana şəbəkənin komitəsi və bir illik ad sahəsi icarəsi standart dəyərlərdir. Sahib hesabı `owner_key` yolundakı Ed25519 açarından törədilir; tərif açarın özünü deyil, yalnız yolunu saxlayır. Unix-də sahib və operator açar fayllarının hər biri cari istifadəçiyə məxsus, yalnız bir keçidi olan adi fayl olmalı və rejimi məhz `0600` olmalıdır; Windows-da hər biri yalnız cari istifadəçi üçün qorunan ACL tələb edir. `max_fee` dəqiq ad sahəsi icarə haqları və bərpa da daxil olmaqla bütün üç yerləşdirmə əməliyyatı üçün ana şəbəkənin ad sahəsi siyasətinin seçdiyi ödəniş aktivində vahid həddir. Sıfır həddi rədd edilir.

Əmrlərə həmçinin ictimai etibar profili lazımdır. Şəbəkə operatoru onu hər ana şəbəkə üçün `iroha dataspace export-profile` ilə imzalanmış genezisdən, genezisin açıq açarından, dörd təsdiqləyici qovşaq qeydindən və müstəqil seçilmiş şəbəkə ID-si, zəncir ID-si və hesab diskriminantından ixrac edir. Onu operatordan etibarlı kanal vasitəsilə əldə edin: son nöqtənin öz cavabları onun etibar kökünü seçə bilməz. Təsdiqləyici identiklikləri və onların quruluş və konfiqurasiya barmaq izləri hələ də uyğun gəldikcə həmin ana şəbəkədə yeni yerləşdirmələr üçün profildən təkrar istifadə edin. Autentifikasiya olunmuş şəbəkə oxumaları üçün həmçinin seçilmiş təsdiqləyicilərin icazə siyahısına daxil etməli olduğu ayrıca operator etimadnaməsi lazımdır; onu sahib açarından ayrı saxlayın.

Planlaşdırmadan əvvəl ana şəbəkə operatoru seçilmiş təsdiqləyicilər üçün eyni açarlar və etibarlı sahiblik sübutları ilə `Committee` etimadnamələrini qeydiyyatdan keçirməli və aktivləşdirməlidir. Təkcə qlobal `Validator` etimadnamələri zolaq imzalamasına icazə vermir. Sahib hesabına həmçinin kataloqa yazmaq üçün məhz `CanSetParameters` icazəsi lazımdır. Planlaşdırma hər iki ilkin şərti yoxlayır.

```bash
iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace plan dpn.toml --trust ./parent-trust.json

iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace apply dpn.toml --trust ./parent-trust.json

iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace status dpn.toml --trust ./parent-trust.json
```

`plan` bütün dörd təsdiqləyicinin autentifikasiyasını edir, sahib icazələrini və maliyyələşdirməni yoxlayır, istifadə olunmamış zolaq ayırır, komitəni və dəqiq ləqəb qiymətlərini müəyyən edir və əməliyyat təqdim etmədən nəzərdən keçirilə bilən plan saxlayır. `apply` lazım olduqda planlaşdırır, sonra kataloq qeydiyyatını, sahiblik verilməsini və ödənişli ad sahəsi qeydiyyatını irəlilədir. `status` heç vaxt heç nə təqdim etmir; o, saxlanılan əməliyyatları təzə autentifikasiya olunmuş vəziyyətə qarşı yoxlayır. Heç bir müştəri konfiqurasiyası, əl ilə manifest və ya zolaq ID-si tələb olunmur.

Özəl jurnal `~/.iroha-dataspaces` altında saxlanılır; onu dəyişdirirsinizsə, hər əmrə eyni `--state` kataloqunu ötürün və bütün proses boyu onu qoruyun. Hər imzalanmış əməliyyat təqdim edilməzdən əvvəl saxlanılır. Vaxt aşımı və ya cavabın olmamasından sonra eyni əmri eyni tərif, etibar profili və vəziyyətlə yenidən işə salın: o, həmin əməliyyatın müşahidəsini davam etdirir və heç vaxt əvəzedici əməliyyat təqdim etmir. Hər çağırış bir ortaq `--timeout-ms` büdcəsindən istifadə edir (standart olaraq 180000 ms). Yoxlanılmış yekunluq sübutları hələ plan olmadan da saxlanılır və növbəti işə salmada lokal olaraq yenidən autentifikasiya edilir. Saxlanılmış plan eyni həll edilmiş proses girişlərini və etibar sabitləmələrini tələb edir; tərifin köçürülməsi və ya `owner_key`-in eyni açarı saxlayan başqa fayla yönəldilməsi bağlantını saxlayır. Planlaşdırma plan saxlanılmazdan əvvəl uğursuz olarsa, yalnız `max_fee`-ni düzəldin və `plan`-ı yenidən işə salın; yoxlanılmış sübutlar saxlanılır. Ad sahəsi qiymət təklifləri hər hansı mərhələ imzalanmazdan əvvəl bitərsə, `apply`-dan əvvəl `plan`-ı yenidən işə salın. Əvvəlki mərhələ imzalandıqdan sonra `apply` imzalanmamış ləqəb əməliyyatının son tarixini onun adlarını, sahibini, şərtlərini, siyasətini və dəqiq icarə haqqını saxlayaraq uzada bilər.

Zolaq kataloq əməliyyatının blok hündürlüyündən iki blok sonra aktivləşir. Kataloq, sahiblik və ad sahəsi əməliyyatları qlobal zəncirdən istifadə edir; tətbiq əməliyyatları isə zolağı aktiv olduqdan sonra yeni məlumat məkanını hədəfləyir. Yerləşdirmə yalnız təsdiqlənmiş kataloq və ad sahəsi vəziyyəti plana uyğun gəldikdə və hər seçilmiş təsdiqləyici gözlənilən aktiv zolaq nüsxəsini işlətdikdə tamamlanır. Təkcə kataloq qeydi işlək məlumat məkanı yaratmır. Dörd təsdiqləyicili məşq, tam reqressiya işi və ya sabit müddətli dözümlülük testi yerləşdirmə üçün ilkin şərt deyil, könüllü diaqnostikadır.

Prosesin identikliyi şəbəkədən, sahibdən və məlumat məkanının adından törədilir, buna görə başqa ana şəbəkədəki, məsələn, Minamoto-dakı məlumat məkanı öz tərifini, etibar profilini və prosesini tələb edir; Taira prosesi irəli çəkilə bilməz. Tam planlaşdırma və bərpa qaydaları üçün [yerləşdirmə müqaviləsinə](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_dataspace_deploy.md) baxın.

## Əlaqəli Səhifələr {#related-pages}

- [Iroha 3 Quraşdır](/az/get-started/install-iroha.md)
- [Iroha 3-i CLI vasitəsilə işlədin](/az/get-started/operate-iroha-via-cli.md)
- [Özəl məlumat məkanı üçün haqlara sponsorluq edin](/az/get-started/private-dataspace-fee-sponsor.md)
- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
- [blokçeyn başlanğıc istinadı](/az/reference/genesis.md)
