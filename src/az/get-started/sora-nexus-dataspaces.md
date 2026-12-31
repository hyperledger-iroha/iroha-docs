---
translation_locale: az
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Taira və Minamoto ilə SORA Nexus üzərində tətbiq hazırlamaq {#build-on-sora-3-taira-and-minamoto}

SORA Nexus Iroha 3 əsasında işləyir. Tətbiqinizi əvvəlcə Taira üzərində hazırlayın və sınaqdan keçirin. Eyni müştəri konfiqurasiyasını Minamoto şəbəkəsinə yalnız əsas şəbəkə üçün ayrıca açarlarınız, komissiya ödənişi üçün həqiqi XOR və istehsal mühitində fəaliyyət üçün təsdiqiniz olduqda köçürün.

Bu təlimat SORA Nexus-un iki açıq şəbəkəsi üçün Iroha müştərisinin necə konfiqurasiya edildiyini göstərir.

- Taira test şəbəkəsi: `https://taira.sora.org`
- Minamoto əsas şəbəkəsi: `https://minamoto.sora.org`

Taira-dan inteqrasiya testləri, faucet xidmətinin vəsaiti ilə test yazmaları və yerləşdirmə sınaqları üçün istifadə edin. Minamoto-dan isə yalnız real istismara hazır əsas şəbəkə fəaliyyəti üçün istifadə edin. Hər iki şəbəkə komissiyaları XOR ilə tutur:

- Taira ictimai faucet xidmətindən alınan test XOR-undan istifadə edir.
- Minamoto həqiqi XOR-dan istifadə edir. Minamoto üçün faucet xidməti yoxdur.

## Tərtibatçı üçün addımlar {#builder-path}

| Addım | Taira test şəbəkəsi | Minamoto əsas şəbəkəsi |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| Şəbəkə vəziyyətini oxumağa başlamaq | `/status` marşrutunu açarsız sorğulayın | `/status` marşrutunu açarsız sorğulayın |
|Bir məlumat məkanı seçin|Tətbiqinizə öz idarə olunan məlumat məkanı lazım olmadıqca ictimai `universal`-dən istifadə edin|Yalnız əsas şəbəkə təsdiqindən sonra eyni məlumat məkanından istifadə edin|
| Komissiya aktivini almaq | İctimai Taira faucet xidmətindən istifadə edin | Balansı doldurulmuş Minamoto hesabından və ya təsdiq edilmiş xəzinə axınından XOR alın |
| Yazma əməliyyatlarını sınamaq | Faucet xidmətindən alınan test XOR-undan istifadə edin | Test alətlərindən istifadə etməyin; yazma əməliyyatları həqiqi XOR xərcləyir |
| Növbəti mərhələyə keçirmək | Təkrar cəhd məntiqini, monitorinqi və imzalayanla işi saxlayın | Ayrı açarlardan, vəsaitdən və buraxılış nəzarətindən istifadə edin |

Praktik ardıcıllıq belədir:

1. Müştərini Taira üçün hazırlayın və açıq `universal` məlumat məkanından istifadə edin.
2. İmzalayan əlavə edin və onun balansını Taira faucet xidməti ilə doldurun.
3. Nasazlıqlar adi və müşahidə edilə bilən hala gələnə qədər tətbiq məntiqinizi Taira üzərində sınayın.
4. Minamoto üçün ayrıca imzalayan yaradın, onun balansını həqiqi XOR ilə doldurun və yalnız sınaqdan çıxmış eyni əməliyyatları əsas şəbəkəyə keçirin.

## Nümunələr toplusu ilə davam edin {#continue-with-the-cookbook}

Şəbəkəni seçmək, imzalayanı konfiqurasiya etmək və komissiyalar üçün vəsait təmin etmək məqsədilə bu bələdçidən istifadə edin. Sonra qurmaq istədiyiniz tətbiq davranışına uyğun nümunə ilə davam edin:

| Məqsəd | Nümunə |
| --- | --- |
| Taira-nı yoxlamaq və müştərini konfiqurasiya etmək | [Taira-ya qoşulma](/az/cookbook/connect-to-taira.md) |
| İlk yazma əməliyyatını göndərmək və nəticəsini yoxlamaq | [Tranzaksiyaların göndərilməsi və yoxlanması](/az/cookbook/submit-and-verify-transactions.md) |
| Dəyəri qeydiyyatdan keçirmək, emissiya etmək və köçürmək | [Əvəzolunan aktivlər](/az/cookbook/fungible-assets.md) |
| Tətbiqin süzülmüş vəziyyətini oxumaq | [Reyestr vəziyyətinin sorğulanması](/az/cookbook/query-ledger-state.md) |
| Təsdiqlənmiş dəyişikliklərə reaksiya vermək | [Hadisələrin axınla oxunması](/az/cookbook/stream-events.md) |

Nümunələr toplusu hər iş axınını dar çərçivədə saxlayır və Taira vəsaiti və ya SORA Nexus şəbəkəsi haqqında məlumat lazım olduqda bu səhifəyə istinad edir.

## 1. Nəyi qurduğunuzu anlayın {#_1-understand-what-you-are-setting-up}

SORA Nexus-da məlumat məkanı bir qurumun və ya tətbiqin vəziyyəti, səlahiyyəti, idarəetməsi, məxfilik və giriş siyasəti, habelə tətbiqləri üçün mühitdir. Zolaq məlumat məkanı üçün əməliyyat paketlərini marşrutlaşdırır, yayır və sertifikatlaşdırır. Məlumat məkanı kataloqu məlumat məkanlarını müəyyən edir. Zolaq kataloqu zolaqları ayrıca müəyyən edir: hər zolaq bir məlumat məkanına aiddir (onun `LaneConfig.dataspace_id` sahəsi), bir məlumat məkanının isə bir neçə zolağı ola bilər. `LaneId` və `DataSpaceId` fərqli identifikatorlardır. Qlobal zəncir `0` zolağını birbaşa sıralayır; digər aktiv ictimai zolaqlar qlobal zəncirin birləşdirdiyi və ortaq vəziyyətə qarşı icra etdiyi sıralanmış paketləri sertifikatlaşdırır. Öz imzalanmış genezisi, vəziyyəti, konsensus nüsxəsi və lokal yekunluğu olan müstəqil imzalanmış məlumat məkanı kökü ayrıca icra sərhədidir; təkcə kataloq qeydi və ya zolaq belə kök yaratmır. [Lüğətə](/az/reference/glossary.md#data-space) baxın.

Müştəri sadəcə `client.toml` faylını dəyişməklə yeni ictimai məlumat məkanı yaratmır. Müştəri quraşdırması iki iş görür:

1. müştərini düzgün Torii son nöqtəsinə yönəldir
2. şəbəkə ID-sini və imzalayan hesabı sabitləyir

Hesab ID-si domenə və ya məlumat məkanına bağlı deyil və `client.toml` faylında bunların heç biri üçün ayar yoxdur. Məlumat məkanını istifadə etdiyiniz adlarla seçirsiniz. Əksər tətbiqlər üçün ictimai `universal` məlumat məkanından başlayın. Domen adı `domain.dataspace` formasındadır, məsələn:

```text
wonderland.universal
```

Yeni təşkilati məlumat məkanı lazımdırsa, məlumat məkanı tərifini planlaşdırın və tətbiq edin. Aşağıdakı [Yeni məlumat məkanının yaradılması](#_8-provision-a-new-dataspace) bölməsinə baxın.

## 2. Açıq Torii son nöqtəsinin yoxlanması {#_2-check-the-public-torii-endpoint}

İmzalayanı konfiqurasiya etməzdən əvvəl hədəf son nöqtənin işlədiyini yoxlayın.

Taira üçün:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Minamoto üçün:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Qovşağın təqdim etdiyi məlumat məkanı və zolaq görünüşünü yoxlayın:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Əsas şəbəkə üçün eyni əmri `https://minamoto.sora.org/status` ünvanı ilə istifadə edin.

## Agentlər üçün Taira MCP {#taira-mcp-for-agents}

Taira həmçinin agentlərin icra mühitləri üçün Torii-nin daxilində olan Model Context Protocol (MCP) körpüsünü təqdim edir. Agentə əvvəlcə xüsusi Torii müştərisi qurmadan canlı test şəbəkəsi oxunuşları, skriptlə diaqnostika və ya ciddi nəzərdən keçirilən yazma sınaqları lazım olduqda ondan istifadə edin.

| Ayar | Dəyər |
| --- | --- |
| MCP son nöqtəsi | `https://taira.sora.org/v1/mcp` |
| Şəbəkənin kök ünvanı | `https://taira.sora.org` |
| Nəzərdə tutulan istifadə | Taira test şəbəkəsində oxunuşlar və faucet vəsaiti ilə yazma sınaqları |
| Protokol versiyası | `2026-07-28`, vəziyyət saxlamır; son nöqtə yalnız `POST` qəbul edir |
| Real istismar üçün qarşılığı | Minamoto `https://minamoto.sora.org/v1/mcp` ünvanından istifadə edir. Buraxılış nəzarətiniz yazma əməliyyatlarına razılıq verənə qədər onu ayrıca, yalnız oxunan qeyd kimi saxlayın |

İmza materialını əlavə etməzdən əvvəl körpünü yoxlayın:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

`404` cavabı bu yerləşdirmədə MCP dəstəyinin aktiv olmadığını bildirir.

Bu URL-i agentin icra mühitində istifadəçiyə aid lokal MCP serveri kimi konfiqurasiya edin. Agentin MCP konfiqurasiyasını, API tokenlərini, ötürülən autentifikasiya başlıqlarını, `authority` və ya `private_key` dəyərlərini bu sənəd repozitoriyasına və ya tətbiq repozitoriyasına kommit etməyin.

Taira ilə yaxşı işləyən agent promptu qaydaları:

- Alətləri çağırmazdan əvvəl onların siyahısını MCP serverindən alın və hər yeni iş axınından əvvəl siyahını yenidən alın. Server alətlərdəki dəyişikliklər barədə özü bildiriş göndərmir.
- Xam `torii.*` alətləri əvəzinə seçilmiş `iroha.*` alətlərinə üstünlük verin.
- Yalnız oxumaqla başlayın: yazma əməliyyatı təklif etməzdən əvvəl statusu, hesabları, aktivləri, ləqəbləri, blokları, idarəetmə vəziyyətini və tranzaksiya statusunu yoxlayın.
- Canlı test şəbəkəsini dəyişməzdən əvvəl insanın açıq göstərişini tələb edin. Əvvəlcədən imzalanmış tranzaksiya zərfləri üçün `iroha.transactions.submit_and_wait` alətindən istifadə edin ki, agent yalnız göndərməklə kifayətlənməyib nəticəni gözləsin.
- Agentin cavabında tranzaksiya heşlərini, yekun statusu və serverin yoxlama xətalarını ümumiləşdirin.

### Agentlərlə tərtibat iş axını {#development-workflow-with-agents}

Agentlərdən Iroha müştəriləri, tranzaksiya qurucuları, diaqnostika skriptləri və test şəbəkəsi üzrə istismar reqlamentləri hazırlayarkən köməkçi kimi istifadə edin. Agentin səlahiyyətini dar saxlayın: o, kodu yoxlaya, Taira vəziyyətini oxuya, dəyişiklik təklif edə və lokal testləri icra edə bilər, lakin insan dəqiq əməliyyata razılıq verənə qədər canlı şəbəkəni dəyişməməlidir.

Praktik iş axını belədir:

1. Agent kod yazmazdan əvvəl ondan müvafiq sənədləri, SDK kodunu, CLI əmrini və ya MCP alətinin sxemini yoxlamasını istəyin.
2. Agent əvvəlcə ən kiçik müştəri yolunu yazsın: status yoxlaması, hesabın tapılması, ləqəbin hədəfinin müəyyən edilməsi və ya balansın oxunması.
3. Tranzaksiya quran kodu yalnız oxuma çağırışları Taira ilə işlədikdən sonra əlavə edin.
4. Canlı şəbəkə testlərini yalnız açıq seçimlə, məsələn, `TAIRA_LIVE=1` ilə işə salın ki, adi modul testləri heç vaxt test şəbəkəsinin vəsaitini xərcləməsin və şəbəkənin əlçatanlığından asılı olmasın.
5. Agentdən hər hansı tranzaksiyanı göndərməzdən əvvəl şəbəkənin kök ünvanını, zənciri, səlahiyyətli hesabı, təlimatların xülasəsini, komissiya aktivini və gözlənilən vəziyyət dəyişikliyini bildirməsini tələb edin.
6. Yaradılmış kodu CI və ya əsas şəbəkə iş axınlarına keçirməzdən əvvəl məxfi dəyərlərlə işi, təkrar cəhd davranışını, idempotentliyi və rədd hallarının emalını yoxlayın.

Hazırlama üçün yalnız oxuyan faydalı MCP alətlərinə hesabın aktivlərinin tapılması, ləqəbin hədəfinin müəyyən edilməsi, blokun tapılması, tranzaksiyanın tapılması, tranzaksiya siyahıları və konveyer statusunun yoxlanması daxildir. Hər hansı imzalanmış məzmunu göndərməzdən əvvəl əminlik qazanmaq üçün onlardan istifadə edin.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### Agentlər vasitəsilə tranzaksiya iş axını {#transaction-workflow-through-agents}

MCP körpüsü imzalanmış Iroha tranzaksiyasını göndərə bilər, lakin adi tranzaksiya tələblərini aradan qaldırmır. Tranzaksiya üçün yenə də düzgün səlahiyyətli hesab, icazələr, komissiyanın ödənilmə üsulu, şəbəkə ID-si və imza lazımdır.

Xam Iroha tranzaksiyaları üçün əvvəlcə tranzaksiya zərfini SDK və ya CLI ilə qurub imzalayın, sonra agentə yalnız `body_base64` kimi kodlaşdırılmış kanonik imzalanmış tranzaksiya baytlarını verin. Agent zərfi `iroha.transactions.submit_and_wait` ilə göndərə və ya `iroha.transactions.submit` ilə göndərib `iroha.transactions.wait` ilə nəticəni gözləyə bilər.

Şəxsi açarları agentin promptuna yapışdırmayın. Agent tranzaksiya qurmalıdırsa, onu məxfi dəyərləri istifadəçinin iş mühitindən, sistemin açar anbarından, aparat imzalayanından və ya versiya nəzarətinin nəzərə almadığı test şəbəkəsi konfiqurasiya faylından yükləyən lokal koda yönəldin. Agent heç vaxt açar materialını Markdown-a, sınaq verilənlərinə, loqlara və ya kommitlərə yazmamalıdır.

Tranzaksiya göndərməzdən əvvəl agentə qısa tranzaksiya planı hazırlatdırın:

- `network`: Taira test şəbəkəsinin kök ünvanı və şəbəkə ID-si
- `authority`: imzalayan və komissiyaları ödəyən hesab
- `instructions`: qeydiyyat, emissiya, məhvetmə, köçürmə, metaməlumat, icazə və ya müqavilə çağırışı üzrə xülasə
- `fee asset`: Taira-da komissiya kimi tutulacaq aktiv
- `preflight reads`: artıq aparılmış hesab, aktiv balansı, icazə, ləqəb və ya blok yoxlamaları
- `expected result`: təsdiqdən sonra görünməli olan vəziyyət
- `idempotency`: eyni sorğu təkrarlandıqda nə baş verdiyi

Göndərdikdən sonra agent son statusu gözləməli, sonra vəziyyət dəyişikliyini oxuma sorğusu ilə yoxlamalıdır. Faydalı yekun hesabata bunlar daxildir:

- tranzaksiyanın heşi
- son status: `Applied`, `Rejected` və ya `Expired`
- mövcud olduqda blok və ya eksplorer təfərrüatı
- yoxlama oxunuşlarının nəticələri
- rədd mesajı və uğursuzluğun icazələrlə, komissiyalarla, yoxlama ilə, köhnəlmiş vəziyyətlə, yoxsa son nöqtənin əlçatanlığı ilə bağlı görünməsi

Qoruyucu şərtləri olan prompt nümunəsi:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

İmzalanmış zərf artıq hazır olduqda:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Taira MCP-yə ictimai test şəbəkəsinin idarəetmə interfeysi kimi yanaşın. Taira açarları, test XOR-u, faucet hesabları və test imzalayanları müvəqqətidir; onlar Minamoto açarlarından və real buraxılış iş axınlarından ayrı saxlanmalıdır.

## İndi sınaya biləcəyiniz sadə nümunələr {#toy-examples-you-can-try-now}

Başqa cür qeyd olunmayıbsa, bu nümunələr yalnız oxuyur. Onlar açar yaratmazdan əvvəl də işləyir və hər iki ictimai şəbəkədə təhlükəsiz icra edilə bilər.

Taira test şəbəkəsinin və Minamoto əsas şəbəkəsinin sağlamlığını müqayisə edin:

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

Hər Taira zolağını onun məlumat məkanı və görünürlüyü ilə birlikdə sadalayın:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Əsas şəbəkənin görünüşü lazım olduqda eyni əmri Minamoto üçün icra edin:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Panel, bot və ya yerləşdirmə yoxlaması üçün kiçik Node.js status yoxlayıcısı hazırlayın:

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

İlk sadə yazma nümunəsi Taira faucet xidmətinə müraciət olmalıdır. O, test XOR-undan istifadə edir və heç vaxt Minamoto-ya yönəldilməməlidir.

## 3. Taira müştəri konfiqurasiyasının yaradılması {#_3-create-a-taira-client-config}

Ən sürətli yol Musubi pulqabısıdır. O, açar yaradır, şəbəkə ID-sini Taira-dan oxuyur və hazır müştəri konfiqurasiyasını layihənizdən kənarda saxlayır:

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

Saxlanmış konfiqurasiyanı `iroha` müştərisinə ötürün:

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

Özünüzün idarə etdiyi konfiqurasiya faylı istəyirsinizsə, açar cütü yaradın:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

`taira.client.toml` faylını açar qovluğunun yanında yaradın:

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| Ayar | Mənası |
| --- | --- |
| `chain` | Taira zəncirinin ID-si |
| `network_id` | Taira genezis blokunun heşi; hər imza ona bağlıdır |
| `[account].profile` | Taira ünvan formatını seçir; onu nə zəncir ID-si, nə də host adı seçir |
| `public_key` | `public.key` faylının məzmunu |

Taira sıfırlandıqda şəbəkə ID-si dəyişir. Öz dəyərinizi şəbəkənin bildirdiyi dəyərlə və operatorun elanı ilə müqayisə edin:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Yalnız oxuyan yoxlamanı icra edin:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

Yazma testlərindən əvvəl ictimai Taira diaqnostikasını işə salın:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Tranzaksiya göndərməzdən əvvəl Taira hesabının balansını faucet xidməti ilə doldurun. Bax: [Taira-da test XOR-unun alınması](#_4-get-testnet-xor-on-taira).

Hesabın balansı doldurulduqdan sonra kiçik bir test tranzaksiyası göndərin:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

Əmr komissiyanı təxmin edir, imzalayır, göndərir və tranzaksiya tətbiq edilənə qədər gözləyir. Taira ortaq ictimai test şəbəkəsidir, ona görə də dolu tranzaksiya növbəsi tranzaksiyanı gecikdirə və ya rədd edə bilər. `taira doctor` növbənin dolduğunu bildirirsə, uğursuzluğu konfiqurasiya xətası hesab etməzdən əvvəl gözləyin. DNS, TLS və `status = "fail"` diaqnostikası növbə problemi deyil.

## SORA Nexus hesab ID-sinin yaradılması {#generate-a-sora-nexus-account-id}

SORA Nexus hesab ID-si kanonik I105 ünvanıdır. O, hesabın açıq açarının kommitmentini hədəf şəbəkənin prefiksi ilə birlikdə kodlaşdırır, ona görə də açarı açıqlamır. Eyni açıq açar Taira və Minamoto şəbəkələrində fərqli ID-lərə kodlaşdırılır və real istifadəçilər Minamoto üçün ayrıca açar cütü yaratmalıdır.

Hesaba nəzarət edəcək Ed25519 açar cütünü yaradın və ya yükləyin:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

Açıq açarı Taira hesab ID-sinə çevirin:

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

Minamoto açıq açarını əsas şəbəkənin prefiksi ilə çevirin:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

SORA Nexus API və ya CLI əmri kanonik hesab ID-si tələb etdikdə, məsələn balans sorğularında, ciddi hesab sahələrində və ya ləqəb bağlamalarında, alınmış hesab ID-sini istifadə edin. Uyğun şəxsi açarı müştəri konfiqurasiyasında saxlayın və `[account].profile = "taira"` və ya `[account].profile = "minamoto"` ilə eyni açıq şəbəkəni seçin.

ID-nin yaradılması özlüyündə zəncirdə balansı doldurulmuş hesab yaratmır. Taira-da faucet xidməti test şəbəkəsində yazma əməliyyatları üçün hesabı yarada və maliyyələşdirə bilər. Minamoto-da təsdiq edilmiş əsas şəbəkə ilkin qoşulma və ya xəzinə axınından istifadə edin.

### Açarların saxlanması və ehtiyat nüsxəsi {#key-storage-and-backup}

Hesab ID-si və açıq açar paylaşıla bilər. Onlara uyğun şəxsi açar, parol ifadəsi, ilkin dəyər (seed) və bərpa materialı məxfi saxlanmalıdır.

SORA Nexus hesabları üçün bu qaydalara əməl edin:

- Şəxsi açarları şifrələnmiş parol menecerində, aparatla qorunan açar anbarında və ya ayrıca imzalama xidmətində saxlayın. Açarları versiya nəzarətinə kommit etməyin, real istismar açarlarını komanda qabığının tarixçəsində, loqlarda, söhbətlərdə, dəstək müraciətlərində və ya şifrələnməmiş ehtiyat nüsxələrdə qoymayın.
- Hər seyf və ya real istismar imzalayanı üçün yüksək entropiyalı unikal parol ifadəsindən istifadə edin. Parol ifadələrini şifrələnmiş şəxsi açarla eyni faylda və ya eyni ehtiyat nüsxə dəstində deyil, parol menecerində və ya bölünmüş saxlama prosesində saxlayın.
- Taira və Minamoto açarlarını ayrı saxlayın. Taira açarlarına test şəbəkəsinin müvəqqəti materialı, Minamoto açarlarına isə real vəsait üzərində səlahiyyət kimi yanaşın.
- Şəxsi açarın, açıq açarın, hesab ID-sinin, hesab profilinin və imzalayanı bərpa etmək üçün lazım olan hesab bərpası və ya kastodi qeydlərinin ehtiyat nüsxəsini çıxarın. Şəbəkə konteksti olmayan şəxsi açardan bərpa zamanı asanlıqla səhv istifadə etmək olar.
- Real istismar imzalayanları üçün ən azı bir şifrələnmiş oflayn ehtiyat nüsxə və coğrafi cəhətdən ayrı yerdə ən azı bir şifrələnmiş ehtiyat nüsxə saxlayın. Ehtiyat nüsxəyə güvənməzdən əvvəl bərpanı yalnız oxuyan kiçik əməliyyatla sınayın.
- Şəxsi açar, parol ifadəsi, ehtiyat nüsxə daşıyıcısı və ya imzalama serveri ifşa olunmuş ola bilərsə, imzalayanın açarını rotasiya edin və ya imzalayanı əvəz edin.

Ətraflı məlumat üçün [Kriptoqrafik açarların saxlanması](/az/guide/security/storing-cryptographic-keys.md) və [Parol təhlükəsizliyi](/az/guide/security/password-security.md) səhifələrinə baxın.

## 4. Taira-da test XOR-unun alınması {#_4-get-testnet-xor-on-taira}

Taira faucet xidməti hesabınıza test XOR-u göndərir. Hesab mövcud deyilsə, onu yaradır və tranzaksiya komissiyalarını özü ödəyir.

Musubi pulqabısı ilə bir əmr hər şeyi edir:

```bash
musubi wallet fund
musubi wallet balance
```

Əmr yarımçıq kəsilərsə, jurnalın yolunu çap edir. İkinci sorğu göndərmək əvəzinə eyni sorğunu izləmək üçün həmin yolu `musubi wallet fund --resume <JOURNAL>` əmrinə ötürün.

`taira.client.toml` faylındakı hesabın balansını birbaşa doldurmaq üçün:

1. Faucet siyasətini oxuyun.
2. Tələbi hazırlayın və imzalayın. CLI faucet xidmətinin iş sübutu (proof-of-work) tapşırığını həll edir.
3. Tələbi göndərin və nəticəni gözləyin.

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

Siyasət vəsaiti kimin və nə qədər verdiyini göstərir. Tələb hazırlamazdan əvvəl vəsaiti verən hesabı şəbəkə operatorunun dərc etdiyi hesabla müqayisə edin. `account_faucet_disabled` kodlu `503` cavabı bu yerləşdirmədə faucet xidmətinin olmadığını bildirir.

Siyasət imzalanmamış kəşf məlumatıdır. Avtomatlaşdırma hər cavaba etibar etmək əvəzinə gözlədiyi səlahiyyət sahibini, aktiv tərifini və məbləği sabitləməlidir. `prepare` ötürdüyünüz qiymətlərdən fərqlənən hazırlanmış əməliyyatı rədd edir.

Jurnal qovluğu yeni olmalıdır. İmzalanmış tələb orada saxlanılır, ona görə də yarımçıq qalmış sorğu ikinci tələb olmadan davam edə bilir:

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

Tranzaksiya göndərməzdən əvvəl balansı yoxlayın:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

Tələb tətbiq olunub, lakin aktiv hələ görünmürsə, yazma göndərməzdən əvvəl gözləyin və oxumanı yenidən sınayın.

Faucet ictimai xidmətdir. Sorğu `502` qaytararsa və ya vaxt aşımına düşərsə, açarlarınızı və ya konfiqurasiyanı dəyişməzdən əvvəl gözləyin.

Faucet yalnız Taira test şəbəkəsinin vəsaiti üçündür. Minamoto axınlarında test XOR-undan, faucet hesablarından və ya Taira test imzalayanlarından istifadə etməyin.

## 5. Minamoto müştəri konfiqurasiyasının yaradılması {#_5-create-a-minamoto-client-config}

Minamoto-dan istifadə etməzdən əvvəl əsas şəbəkənin xidmət ünvanını operatorla dəqiqləşdirin və TLS sertifikatının host adına uyğun olduğunu yoxlayın.

Minamoto üçün ayrıca açar cütündən istifadə edin. Taira açarlarını əsas şəbəkədə təkrar istifadə etməyin.

`minamoto.client.toml` faylını yaradın:

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

Üst səviyyəli `chain` SORA Nexus əsas şəbəkəsinin zəncir ID-sidir. `[account].profile = "minamoto"` Minamoto I105 zəncir diskriminantını seçir; son nöqtənin host adı və zəncir ID-si onu dolayı yolla seçmir.

Şəbəkə ID-sini etibar etdiyiniz kanal vasitəsilə əsas şəbəkənin operatorlarından alın. Son nöqtə də onu `/v1/accounts/capabilities` marşrutunda bildirir, lakin həmin cavabdan yalnız müqayisə üçün istifadə edin: son nöqtə öz kimliyini özü sübut edə bilməz.

Minamoto açıq açarını əsas şəbəkənin prefiksi ilə kanonik I105 hesab ID-sinə çevirin:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

Hesab əsas şəbəkənin ilkin qoşulma və ya idarəetmə axını ilə hazırlanana və maliyyələşdirilənə qədər yalnız oxuma yoxlamalarını icra edin:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

Taira faucet əmrlərini Minamoto üçün icra etməyin.

## 6. Minamoto hesabının XOR ilə maliyyələşdirilməsi {#_6-fund-a-minamoto-account-with-xor}

Minamoto komissiyaları həqiqi XOR ilə ödənilir və Minamoto-nun ictimai faucet xidməti yoxdur. Konfiqurasiya edilmiş hesabı təsdiq edilmiş əsas şəbəkə ilkin qoşulması və ya xəzinə köçürməsi ilə maliyyələşdirin, yaxud balansı doldurulmuş mövcud Minamoto hesabından XOR alın.

Yazma əməliyyatı göndərməzdən əvvəl kanonik hesab ID-sini və maliyyələşdirməni yalnız oxuyan yoxlamalarla təsdiqləyin. Minamoto XOR vəsaitinə real vəsait kimi yanaşın: eyni əməliyyatı əvvəlcə Taira-da sınayın, ayrı real istismar açarları saxlayın və əsas şəbəkə tranzaksiyasının geri qaytarıla biləcəyini düşünməyin.

Taira XOR vəsaiti ilə Minamoto komissiyalarını ödəmək olmaz. Test şəbəkəsinin balansları və faucet vəsaiti Minamoto-ya keçmir.

## 7. Mövcud məlumat məkanı daxilində işləyin {#_7-work-inside-an-existing-dataspace}

Məlumat məkanında yerləşən reyestr obyektləri üçün tam müəyyənləşdirilmiş domen adlarından istifadə edin. Məsələn, açıq məlumat məkanındakı layihə domeni belə olmalıdır:

```text
apps.universal
```

Domen icarəyə götürülür. Balansı doldurulmuş hesab bir illik icarə haqqını və tranzaksiya komissiyalarını ödəməklə boş adı ala bilər. Musubi pulqabısı icarə haqqını hesablayır və domeni bir addımda qeydiyyatdan keçirir:

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

Göndərmədən imzalamaq üçün `--prepare` əlavə edin, sonra çap edilmiş jurnal yolunu `--submit` seçiminə ötürün.

Planı əvvəlcə fayl kimi nəzərdən keçirmək üçün domeni JSON niyyətində təsvir edin və `iroha` planlaşdırıcısından istifadə edin. Niyyətin sahələri [SNS qeydiyyatçısının API-si](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) səhifəsində təsvir olunur:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Planı bir dəqiqə ərzində tətbiq edin və ya yenidən yaradın. Plan öz şəbəkəsinə, səlahiyyətli hesabına və qurulduğu reyestr vəziyyətinə bağlıdır, ona görə də Taira planı Minamoto-da işləmir. `minamoto.client.toml` ilə əsas şəbəkə üçün ayrıca plan yaradın və ona razılıq verin.

Hesab ləqəbləri eyni məlumat məkanı sonluğundan istifadə edir:

```text
alice@apps.universal
alice@universal
```

Ciddi hesab sahələri yenə də kanonik I105 hesab ID-lərindən istifadə edir. Ləqəblərə kanonik hesab ID-lərini göstərən, insanın oxuya bildiyi bağlamalar kimi yanaşın.

## 8. Yeni məlumat məkanı qurun {#_8-provision-a-new-dataspace}

Yeni məlumat məkanı ana şəbəkəni dəyişir, ona görə də həm ana şəbəkənin operatoru, həm də məlumat məkanının sahibi iştirak edir. Məlumat məkanını kiçik TOML faylında təsvir edirsiniz, `iroha dataspace` əmrləri isə onu planlaşdırır, tətbiq edir və yoxlayır. Yeni məlumat məkanını ana şəbəkənin validatorları işlədir.

Yeni məlumat məkanı müştəri parametri deyil, öz ana şəbəkəsində təsdiqlənən kataloq dəyişikliyidir. Dəstəklənən əmr `iroha dataspace plan|apply|status` əmridir. O, ana şəbəkənin mövcud təsdiqləyiciləri üzərində özəl tətbiq üçün bir məlumat məkanını qeydiyyatdan keçirir. Bu icra mühiti imzalanmış genezis siyahısına uyğun dörd cari NPoS təsdiqləyicisi olan HTTPS ana şəbəkə tələb edir və sahibin təqdim etdiyi komitələri, SSH və ya kənar qovşaqlar vasitəsilə təminatı və `[monitor]` parametrlərini rədd edir. Ana şəbəkənin təsdiqləyiciləri yeni məlumat məkanının zolağındakı blokları sertifikatlaşdırır; qlobal zəncir həmin blokları istinadla birləşdirir və onların əməliyyatlarını ortaq vəziyyətə qarşı icra edir, buna görə məlumat məkanı müstəqil imzalanmış məlumat məkanı kökü deyil. Məhdud görünürlük Torii oxumalarını və qovşaqlararası yayımı filtrləyir, lakin hər ana şəbəkə təsdiqləyicisi və müşahidəçisi həmin zolağın məlumatlarını yenə də icra edir və saxlayır: məhdud məxfi demək deyil.

Bu iş axınının real istismar şəbəkələri üçün yararlılığı təsdiqlənməyib. Onu test şəbəkəsində sınayın.

### İlkin şərtlər {#prerequisites}

| Kim | Nə lazımdır |
| --- | --- |
| Ana şəbəkənin operatoru | steyk sübutundan istifadə edən və Torii-ni HTTPS üzərindən təqdim edən dörd validatorlu şəbəkə; validatorların hər biri üçün `Committee` etimadnamələri qeydiyyatdan keçirilib |
| Ana şəbəkənin operatoru | şəbəkəni və onun validatorlarını müəyyən edən, etibar etdiyiniz kanalla sizə göndərilən etibar profili faylı |
| Məlumat məkanının sahibi | məlumat məkanının qeydiyyatı üçün tələb olunan `CanSetParameters` icazəsi olan və balansı doldurulmuş hesab |
| Məlumat məkanının sahibi | validatorların autentifikasiyalı oxunuşlar üçün qəbul etdiyi operator açarı; bu, sahibin açarı deyil |

Əmrlərə həmçinin ictimai etibar profili lazımdır. Şəbəkə operatoru onu hər ana şəbəkə üçün `iroha dataspace export-profile` ilə imzalanmış genezisdən, genezisin açıq açarından, dörd təsdiqləyici qovşaq qeydindən və müstəqil seçilmiş şəbəkə ID-si, zəncir ID-si və hesab diskriminantından ixrac edir. Onu operatordan etibarlı kanal vasitəsilə əldə edin: son nöqtənin öz cavabları onun etibar kökünü seçə bilməz. Təsdiqləyici identiklikləri və onların quruluş və konfiqurasiya barmaq izləri hələ də uyğun gəldikcə həmin ana şəbəkədə yeni yerləşdirmələr üçün profildən təkrar istifadə edin. Autentifikasiya olunmuş şəbəkə oxumaları üçün həmçinin seçilmiş təsdiqləyicilərin icazə siyahısına daxil etməli olduğu ayrıca operator etimadnaməsi lazımdır; onu sahib açarından ayrı saxlayın.

### Məlumat məkanının təsviri {#describe-the-dataspace}

`dataspaces/payments.toml` faylını yaradın:

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` ödədiyiniz hər şeyi məhdudlaşdırır: adların icarəsini və bütün tranzaksiyaları. Sahibin açar faylını yalnız siz oxuya bilməlisiniz. Məlumat məkanı standart olaraq özəldir və adı bir illik icarəyə götürülür.

### Planlaşdırma, tətbiq və yoxlama {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` validatorları, icazələrinizi və vəsaitinizi yoxlayır. Sonra nəzərdən keçirmək üçün planı saxlayır. Tranzaksiya göndərmir.
- `apply` məlumat məkanını qeydiyyatdan keçirir, sahiblik hüququnu verir və adını icarəyə götürür.
- `status` nəticəni şəbəkədən oxuyur və heç vaxt tranzaksiya göndərmir.

Əmrlərə müştəri konfiqurasiyası verilmir. Onlar öz vəziyyətini `~/.iroha-dataspaces` qovluğunda saxlayır. Həmin qovluğu saxlayın: vaxt aşımından sonra eyni əmri yenidən icra edin və o, eyni əməliyyatı davam etdirəcək.

Prosesin identikliyi şəbəkədən, sahibdən və məlumat məkanının adından törədilir, buna görə başqa ana şəbəkədəki, məsələn, Minamoto-dakı məlumat məkanı öz tərifini, etibar profilini və prosesini tələb edir; Taira prosesi irəli çəkilə bilməz. Tam planlaşdırma və bərpa qaydaları üçün [yerləşdirmə müqaviləsinə](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) baxın.

`status` əmri `deployment_complete` üçün `true` göstərdikdə əməliyyat tamamlanmış olur. Bundan sonra yeni məlumat məkanı açıq kataloqda da görünür:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

[Məlumat məkanının yerləşdirilmə spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) etibar profilini, bərpanı və yoxlamanı ətraflı təsvir edir. Operatorlar hər zolağın öz manifestinin olub-olmadığını da yoxlaya bilər:

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## Əlaqəli səhifələr {#related-pages}

- [Iroha 3-ün quraşdırılması](/az/get-started/install-iroha.md)
- [Iroha 3-ün CLI ilə idarə edilməsi](/az/get-started/operate-iroha-via-cli.md)
- [Özəl məlumat məkanı üçün haqlara sponsorluq edin](/az/get-started/private-dataspace-fee-sponsor.md)
- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
- [Genezis üzrə istinad](/az/reference/genesis.md)
- [SORA Nexus texniki sənədi](/downloads/sora-nexus-whitepaper.pdf) (PDF, ingilis dilində)
