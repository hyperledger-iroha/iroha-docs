---
translation_locale: az
translation_source: /blockchain/governance.md
translation_source_hash: 551988642c78fe80b3a3043b161244e9d4433d05db5258d7a66195a315e93996
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# İdarəetmə və icra mühiti yeniləmələri {#governance-and-runtime-upgrades}

İdarəetmə Iroha şəbəkəsinin öz qaydalarını dəyişmə üsuludur: parametrlərini, yerləşdirilmiş müqavilələrini, validatorlarını və tranzaksiyaları icra edən icra mühiti təriflərini. Hər dəyişiklik reyestrin yoxladığı və qeydə aldığı adi imzalanmış tranzaksiyadır. Bu səhifə hər növ dəyişikliyi kimin edə biləcəyini, onu necə göndərməyi, izləməyi və ona necə hazırlaşmağı izah edir.

Iroha-da iki model var. Hansının tətbiq olunduğu imzalanmış genezis blokundakı konsensus rejimindən asılıdır:

| Şəbəkə | Kim qərar verir | Əsas vasitə |
| --- | --- | --- |
| Nominasiyalı steyk sübutu (NPoS), məsələn, SORA Nexus | SORA Parlamenti: təsadüfi seçilmiş vətəndaş qrupları | Tipli təkliflər və Parlament cəhdləri |
| İcazəli, məsələn, özünüzün yerləşdirdiyi şəbəkə | Genezisin etibar etdiyi hesablar | İcazə tokenləri, rollar və çoximzalı hesablar |

Parlamentə yalnız NPoS konsensusunun yaratdığı təsadüfilik mənbəyi lazımdır. İcazəli şəbəkə Parlament cəhdini yaratmaq istəyəndə onu rədd edir. Öz icazəli şəbəkənizi işlədirsinizsə, [İcazəli şəbəkənin idarə edilməsi](#governing-a-permissioned-network) bölməsindən başlayın.

::: warning Buraxılış statusu

Bu səhifədəki Parlament prosesi reallaşdırılıb və test şəbəkəsində sınana bilər. Onun gizli səsverməsinin real əsas şəbəkədə məcburi qərarlar üçün yararlılığı təsdiqlənməyib və bu buraxılışda dəstəklənən heç bir Parlament səsverməsi müqavilənin yerləşdirilməsinə razılıq verə bilməz.

:::

## SORA Parlamenti {#sora-parliament}

SORA Parlamenti püşkatma ilə qərar verir: nümayəndələr seçmək əvəzinə reyestr hər qərar üçün təsadüfi qaydada kiçik vətəndaş qruplarını müəyyən edir. Bir neçə orqan təklifə sabit ardıcıllıqla baxır. Sonra jüri gizli səs verir. Jüri razılıq verərsə, reyestr məhz təklif edilmiş dəyişikliyi tətbiq edir. Heç kim qüvvəyə mindirmə üçün ayrıca tranzaksiya imzalamır.

### Vətəndaşlar {#citizens}

Vətəndaş idarəetmə aktivini girov qoymuş hesabdır. Yalnız vətəndaşlar Parlament orqanına düşə bilər və əksər təkliflərin müəllifi girov qoymuş vətəndaş olmalıdır.

- `RegisterCitizen { owner, amount }` sahibin vəsaitini girov qoyur. Sahib imzalamalı və məbləğ `gov.citizenship_bond_amount` dəyərinə çatmalıdır. Sonrakı çağırış girovu artıra bilər, lakin azalda bilməz.
- `UnregisterCitizen` girovu qaytarır və vətəndaşlığa xitam verir. Aktiv cəhd və ya səsvermə hələ həmin vətəndaşa ehtiyac duyursa, reyestr bunu rədd edir.

Daha böyük girov seçilmək şansını artırmır və səsə əlavə çəki vermir. Siyahıda ən çoxu 65,536 vətəndaş ola bilər.

### Təkliflər {#proposals}

Hər təklif bu növlərdən birinə aiddir. Ona hansı orqanların baxmalı olduğunu növ müəyyən edir.

| Təklif | Nəyi dəyişir | Kim göndərə bilər |
| --- | --- | --- |
| Müqavilənin yerləşdirilməsi | Dəqiq müqavilə artefaktını yerləşdirir | Həmin müqavilə ünvanı üçün `CanProposeContractDeployment` icazəsi olan hesab |
| Müqavilənin həyat dövrü | İdarəetmə ilə təsdiqlənən müqaviləni aktivləşdirir, deaktiv edir və ya köçürür | Müqavilənin sahibi və ya müqavilə Parlamentə məxsus olduqda, yaxud Parlament həvalə edilmiş nəzarətə malik olduqda girov qoymuş vətəndaş |
| Müqavilənin fövqəladə dayandırılması | Müqaviləni 1-dən 3,600 bloka qədər dayandırır | Girov qoymuş vətəndaş |
| İcra mühiti yeniləməsi | [İcra mühiti dəyişikliklər dəstini](#live-runtime-upgrades) planlaşdırır və ya ləğv edir | `CanProposeRuntimeChangeSet` icazəsi olan hesab |
| SCCP marşrutu | Zəncirlərarası marşrutu dəyişir | Girov qoymuş vətəndaş və ya `CanProposeSccpRouteGovernance` icazəsi olan hesab |
| Yoxlama komissiyası siyasəti | Şəbəkənin ödəniş komissiyası cədvəlini təyin edir | Girov qoymuş vətəndaş |
| Yoxlama komissiyası ödənişi | Toplanmış komissiyaların validatorların mükafatına necə çevrildiyini təyin edir | Girov qoymuş vətəndaş |
| SoraFS provayderi | Saxlama provayderinin səlahiyyətini dəyişir | Girov qoymuş vətəndaş |
| Qlobal məlumat triggeri | Bütün şəbəkəni əhatə edən məlumat triggeri üçün icazə verir | Girov qoymuş vətəndaş |

Fövqəladə dayandırma həm də sonrakı təhlil tələb edir: bu, dayandırmanı bağlayan növbəti müqavilə həyat dövrü əməliyyatıdır.

Reyestr Musubi paket reyestrinin dəyişiklikləri üçün də təklif növü müəyyən edir. Bu buraxılışda heç bir təlimat belə təklif göndərmir.

### Orqanlar {#bodies}

JSON etiketi CLI və Torii-nin istifadə etdiyi addır.

| Orqan | JSON etiketi | Nə edir | Standart ölçü |
| --- | --- | --- | --- |
| Qaydalar komitəsi | `rules-committee` | Təklifi qaydalar toplusu ilə yoxlayır | 50 |
| Gündəlik şurası | `agenda-council` | Qəbul edilmiş təklifləri cədvələ salır | 150 |
| Maraqlar qrupu | `interest-panel` | Mövzunun mahiyyətinə baxır | 12 |
| Baxış qrupu | `review-panel` | Müxtəlif sahələr üzrə təsirlərə baxır | 150 |
| Koordinasiya şurası | `coordination-council` | Baxış qeydlərini uzlaşdırır | 150 |
| Pul siyasəti komitəsi | `mpc-committee` | Pul təsirlərinə baxır | 50 |
| Maliyyə bazarları qurumu | `fma-committee` | Bazar təsirlərinə və zəncirlərarası təsirlərə baxır | 50 |
| Nəzarət komitəsi | `oversight-committee` | Son müddətləri izləyir və məsələni yuxarı səviyyəyə qaldırır | 50 |
| Siyasət jürisi | `policy-jury` | Təklif üzrə səs verir | 500 |
| Təsdiq jürisi | `confirmation-jury` | İlk nəticədə fərq az olduqda yenidən səs verir | 1,000 |

Ölçülər minimum deyil, hədəfdir. Uyğun vətəndaşlar daha az olduqda orqan da kiçik olur. Gizli səsvermənin ayrı-ayrı səsləri gizlədə bilməsi üçün jüriyə ən azı üç uyğun vətəndaş lazımdır.

Hər təklif bütün orqanlardan keçmir:

| Təklifin növü | Orqanlar, ardıcıllıqla |
| --- | --- |
| Müqavilənin yerləşdirilməsi, həyat dövrü və ya fövqəladə dayandırılması | Qaydalar, Gündəlik, Maraqlar, Baxış, Nəzarət, Siyasət jürisi |
| İcra mühiti yeniləməsi, Musubi, SoraFS provayderi və ya qlobal məlumat triggeri | Qaydalar, Gündəlik, Maraqlar, Baxış, Koordinasiya, Nəzarət, Siyasət jürisi |
| SCCP marşrutu | Qaydalar, Gündəlik, Maraqlar, Baxış, Koordinasiya, FMA, Nəzarət, Siyasət jürisi |
| Yoxlama komissiyası siyasəti və ya ödənişi | Qaydalar, Gündəlik, Maraqlar, Baxış, Koordinasiya, MPC, FMA, Nəzarət, Siyasət jürisi |

### Təklif necə qanuna çevrilir {#how-a-proposal-becomes-law}

<FlowScene name="governance">

1. Müəllif tipli təklif göndərir.
2. Təsadüfilik mənbəyinin impulsu bütün orqanların üzvlərini eyni anda müəyyən edir.
3. Baxış orqanları təklifi sabit ardıcıllıqla araşdırır.
4. Siyasət jürisi gizli səs verir.
5. Reyestr nəticəni sertifikatlaşdırır və sabit gecikmədən sonra dəyişikliyi tətbiq edir.

</FlowScene>

İdarəetmə cəhdi təklifin öz orqanlarından bir dəfə keçməsidir. O, bu mərhələlərdən keçir:

1. **Təklif.** Müəllif tipli təklifi göndərir. Reyestr onun identifikatorunu məzmunundan törədir, ona görə də eyni təklifin identifikatoru həmişə eynidir.
2. **Cəhdin yaradılması.** `CanManageParliament` icazəsi olan hesab `CreateParliamentGovernanceAttemptV1` göndərir. Reyestr risk səviyyəsini, orqanların siyahısını və təklifin dəyişdirməyi nəzərdə tutduğu vəziyyəti müəyyən edir.
3. **Namizədlərin dondurulması.** Reyestr bütün uyğun vətəndaşları qeydə alır və təsadüfilik mənbəyinin gələcək bir impulsuna bağlanır. Gecikmə ən azı `gov.parliament_sortition_pulse_delay_blocks` (standart olaraq 4) qədərdir, ona görə də siyahı dondurulanda püşkün nəticəsini heç kim bilmir.
4. **Püşk.** Həmin impuls təsdiqləndikdə bir püşk bütün tələb olunan orqanların üzvlərini və ehtiyat üzvlərini eyni anda seçir.
5. **Dəvət.** Seçilmiş hər vətəndaş `gov.parliament_invitation_phase_blocks` (standart olaraq 3,600) ərzində dəvəti qəbul edir və ya ondan imtina edir. Boş yerləri ehtiyat üzvlər tutur. Üzv siyahısı formalaşdırıla bilməzsə, idarəçi yeni püşk istəyə bilər.
6. **Müzakirə.** Hər baxış orqanı tanışlıq, dəlillər, suallar, cavablar, müzakirə və yekun düşünmə mərhələlərindən keçir. İlkin yerlərinin üçdə ikisini tutan üzvlər eyni nəticəni dəstəklədikdə orqan razılıq verir.
7. **Səsvermə.** Siyasət jürisi [gizli səsvermədə](#private-jury-ballots) səs verir. Səslərin fərqi çox az olan nəticə başqa vətəndaşlardan püşklə seçilmiş Təsdiq jürisinə göndərilir.
8. **Sertifikatlaşdırma.** Reyestr qeydə alınmış qərarlardan idarəetmə sertifikatı qurur.
9. **Qüvvəyə mindirmə.** Sertifikatlaşdırmadan dəqiq `gov.min_enactment_delay` blok sonra (standart olaraq 20) reyestr dəyişikliyi həmin blokun tranzaksiyalarını icra etməzdən əvvəl tətbiq edir.

Yekun status aşağıdakılardan biri olur:

| Status | Mənası |
| --- | --- |
| `Enacted` | Dəyişiklik tətbiq edilib |
| `Rejected` | Orqan və ya jüri təklifə razılıq verməyib |
| `Superseded` | Başqa dəyişiklik təklifin gözlədiyi vəziyyəti əvəz edib |
| `ExecutionFailed` | Dəyişiklik tətbiq edilə bilməyib və heç bir qismən təsir qalmayıb |

Rədd edilmiş cəhd onun təklifini silmir. Yeni cəhd növbəti cəhd nömrəsindən istifadə edir və ən çoxu 16 təkrar cəhd mümkündür.

### Qərar qaydaları {#decision-rules}

- **Baxış orqanlarına** uyğun gələn `ceil(2 × seats / 3)` dəstək lazımdır. İştirak etməmək bu sayı azaltmır.
- **Jürilərə** ilkin yerlərin ən azı üçdə ikisindən səs bülleteni lazımdır. Bitərəf səslər həmin kvorumda sayılır. Lehinə səslər əleyhinə səslərdən çox olduqda təklif qəbul edilir.
- **Az fərqli nəticələr** Təsdiq jürisinə göndərilir. Lehinə və əleyhinə səslərin fərqi bu səslərin cəminin 5%-dən az olduqda nəticə az fərqli sayılır.
- **Fövqəladə təkliflərə** təkcə bülletenlərin çoxluğu yox, Siyasət jürisinin bütün yerlərinin üçdə ikisindən lehinə səs lazımdır.

Məsələn, 9 yerlik Siyasət jürisinə 6 bülleten lazımdır. 4 lehinə, 2 əleyhinə və 1 bitərəf səslə təklif qəbul edilir. 3 lehinə, 3 əleyhinə və 1 bitərəf səslə isə qəbul edilmir.

### Jürinin gizli səsverməsi {#private-jury-ballots}

Jüri üzvləri vaxta bağlı anonim səsvermə protokolu ilə səs verir:

1. Yerini tutmuş jüri üzvləri səsvermə açarlarını qeydiyyatdan keçirir.
2. Reyestr hələ iştirak edə bilən jüri üzvlərinin toplusunu dondurur.
3. Hər jüri üzvü maskalanmış səsi onun yalnız bir seçimi kodlaşdırdığını göstərən sübutla birlikdə göndərir. Maska seçimi gizlədir.
4. Dondurulmuş blok hündürlüyündə validatorlar hədd imzasını dərc edir. O, yalnız lehinə, əleyhinə və bitərəf səslərin cəmini açır.

Səsvermə hər jüri üzvünün necə səs verdiyini gizlədir. Kimin iştirak etdiyini gizlətmir və dəqiq cəmlər açıqdır. O, jüri üzvünün öz səsini başqasına sübut etməsinə də mane ola bilmir, ona görə də səslərin satın alınmasından və ya məcburetmədən qorumur. Tələb olunan təsadüfilik impulsu dərc hündürlüyündə gəlməzsə və ya səsverməni tamamlayan jüri üzvləri həddindən artıq az olarsa, səsvermə nəticəsiz başa çatır və yenidən keçirilə bilər.

### Cəhdin izlənməsi və ona cavab {#follow-and-act-on-an-attempt}

Cəhdi və ya təklifi CLI ilə oxuyun:

```bash
iroha app gov parliament get-attempt --governance-attempt-id <attempt-id>
iroha app gov proposal get --id <proposal-id>
```

Püşklə seçilmiş vətəndaş öz hesabından cavab verir:

```bash
# Accept or decline an invitation.
iroha app gov parliament respond-invitation \
  --governance-attempt-id <attempt-id> \
  --election-attempt-id <election-id> \
  --body policy-jury \
  --decision accept

# Endorse a reviewing body's result.
iroha app gov parliament endorse \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --result-root <result-root>

# Record that you cannot take part.
iroha app gov parliament record-absence \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --election-attempt-id <election-id>
```

`CanManageParliament` icazəsi olan hesab idarəetmə təlimatlarını qurmaq üçün `draft-attempt` və `draft-transition` əmrlərindən istifadə edir. Qəbul edilmiş üzv siyahısının bağlanması və ya bitmiş son müddətin bildirilməsi kimi bir çox keçidlər üçün icazə lazım deyil. Onları hər kəs göndərə bilər, çünki nəticəni reyestr özü törədir.

Torii eyni məlumatı təqdim edir:

| Marşrut | İstifadəsi |
| --- | --- |
| `GET /v1/gov/capabilities` | Konfiqurasiya edilmiş orqan ölçüləri, dəstəklənən təklif növləri və səsvermə ayarları |
| `GET /v1/gov/proposals/{id}` | Bir təklif |
| `GET /v1/gov/parliament/attempts/{id}` | Bir cəhd və onun təsdiqlənmiş vəziyyəti |
| `POST /v1/gov/citizens/draft` | İmzalanmamış vətəndaşlıq təlimatı |
| `POST /v1/gov/parliament/attempts/draft` | Cəhd yaradan imzalanmamış təlimat |
| `POST /v1/gov/parliament/transitions/draft` | İmzalanmamış keçid təlimatı |

Bu marşrutlar hesabın imzaladığı sorğu tələb edir. Qaralama marşrutları imzalamağınız üçün təlimatlar qaytarır. Onlar heç nə göndərmir.

İdarəetmə həmçinin `ProposalSubmitted`, `ParliamentAttemptCreated`, `ParliamentLifecycleTransitionApplied`, `ProposalEnacted`, `ProposalRejected`, `CitizenRegistered` və `CitizenRevoked` daxil olmaqla [məlumat hadisələri](/az/blockchain/events.md) yaradır.

### Qorunan ad məkanları {#protected-namespaces}

`gov_protected_namespaces` xüsusi parametri yalnız Parlamentin yerləşdirmə apara biləcəyi müqavilə ünvanlarını sadalayır. Yazı aşağıdakılardan biri olur:

- bütün ünvanları qoruyan `*`
- dəqiq müqavilə ünvanı
- məlumat məkanının onluq identifikatoru ilə `dataspace:<id>`
- məlumat məkanının ləqəbi, məsələn, `universal`

```bash
iroha app gov protected get
iroha app gov protected set --namespaces <entry>
iroha app gov protected clear
```

::: danger Əvvəlcə yerləşdirilmiş müqavilələri yoxlayın

Ünvanın qorunması orada artıq yerləşdirilmiş müqaviləyə birbaşa çağırışları da dayandırır; qüvvəyə mindirilmiş təklifin onun cari kodunu göstərdiyi hal istisnadır. Bu buraxılışda dəstəklənən heç bir səsvermə yerləşdirməyə razılıq verə bilmir, ona görə də siyahını dəyişənə qədər heç kim qorunan ünvanda yerləşdirmə apara bilməz.

:::

### İdarəetmə ayarları {#governance-settings}

Parlament ayarları qovşaq konfiqurasiyasının `[gov]` bölməsindədir və konsensus konfiqurasiyasının bir hissəsidir, ona görə də bütün validatorlar eyni dəyərlərdən istifadə etməlidir. Standart dəyərlərə bunlar daxildir:

| Ayar | Standart dəyər | Mənası |
| --- | --- | --- |
| `citizenship_bond_amount` | `150` | Vətəndaşlıq girovunun minimumu |
| `min_enactment_delay` | `20` | Sertifikatlaşdırma ilə qüvvəyə mindirmə arasındakı bloklar |
| `parliament_alternate_size` | `21` | Hər orqan üçün seçilən ehtiyat üzvlər |
| `parliament_sortition_pulse_delay_blocks` | `4` | Püşkdən əvvəlki minimum gözləmə |
| `parliament_invitation_phase_blocks` | `3600` | Dəvətə cavab vermək üçün vaxt |
| `parliament_public_finding_phase_blocks` | `3600` | Baxış orqanının nəticəsini dəstəkləmək üçün vaxt |

Taira test şəbəkəsi bunların çoxunu dəyişir. Məsələn, orada vətəndaşlıq girovu 1,000,000, Siyasət jürisi 9, Təsdiq jürisi isə 7 nəfərdir.

## İdarəetmə ilə təsdiqlənən parametrlər {#governed-parameters}

Zəncirdaxili parametrlər blok limitlərini, tranzaksiya limitlərini, icra limitlərini, komissiyaları, steykinqi və Parlamentin özünü idarə edir. `CanSetParameters` icazəsi olan hesab onları `SetParameter` təlimatı ilə dəyişir.

```bash
# Read every on-chain parameter.
iroha ledger parameter list all

# Set one parameter from JSON on standard input.
iroha ledger parameter set < parameter.json
```

Şəbəkəni iki qayda qoruyur:

- **Konsensus parametrləri sonradan qüvvəyə minir.** `h` hündürlüyündə göndərilən dəyərlərin əksəriyyəti `h + 2` hündürlüyündən tətbiq olunur, beləliklə validatorlar onlardan istifadə etməzdən əvvəl razılığa gəlir. Blok ritmi və epoxanın uzunluğu genezisdə sabitlənir.
- **Bəzi parametrlər qorunur.** Yoxlama komissiyası siyasətini yalnız Parlamentin qüvvəyə mindirdiyi təklif dəyişə bilər. `SetParameter` onu hətta `CanSetParameters` icazəsi olan hesabdan da rədd edir.

Genezisin təyin etdiyi parametrlər üçün [Genezis üzrə istinad](/az/reference/genesis.md) səhifəsinə baxın.

## Fasiləsiz icra mühiti yeniləmələri {#live-runtime-upgrades}

İcra mühiti tranzaksiyaları icra edən təriflər toplusudur: təlimatlar, sorğular, icazələr, müqavilələrin sistem çağırışları və yaddaş quruluşları. Təriflərin ilk seçimini genezis təsdiqləyir. Fasiləsiz yeniləmə zənciri dayandırmadan və yenisini başlatmadan həmin seçimi razılaşdırılmış blok hündürlüyündə dəyişir.

Yeni təriflər qovşağın buraxılışı ilə gəlir, lakin fəaliyyətsiz qalır. Onları dəyişikliklər dəsti aktivləşdirir. Bu, iki addımı ayırır: operatorlar proqram təminatını özlərinə uyğun vaxtda quraşdırır, davranışın nə vaxt dəyişəcəyinə isə şəbəkə qərar verir.

### Dəyişikliklər dəstinin mərhələləri {#stages-of-a-change-set}

<FlowScene name="runtimeUpgrade">

1. Parlament dəyişikliklər dəstinə razılıq verir və reyestr onu müəyyən hündürlüyə planlaşdırır.
2. Operatorlar yeni tərifləri ehtiva edən qovşaq buraxılışını quraşdırır. Təriflər fəaliyyətsiz qalır.
3. Validatorların hər biri öz buraxılışının dəyişikliyi dəstəklədiyini imzalayır.
4. Reyestr dəyişikliyi blokun əvvəlində aktivləşdirir. Dəstək pəncərəsi bitəndə hər hansı validatorun imzası çatmırsa, dəyişiklik qüvvədən düşür.

</FlowScene>

1. **Qaralama.** Qovşaq dəyişikliklər dəstinin qaralamasını öz buraxılışındakı əlavələrdən və şəbəkənin cari seçimindən hazırlayır.
2. **Təklif.** `CanProposeRuntimeChangeSet` icazəsi olan hesab onu Parlamentə göndərir.
3. **Planlaşdırma.** Parlament təklifi qüvvəyə mindirəndə reyestr dəyişikliklər dəstini gələcək hündürlük üçün `Scheduled` kimi qeydə alır. Şəbəkədə bildiriş müddətini təyin edən təsdiqlənmiş `runtime_upgrade_policy_v1` parametri olmalıdır. Standart bildiriş müddəti ən azı 3,600 blok və 14 gün, nəyisə söndürən dəyişiklik üçün isə 30 gündür.
4. **Attestasiya.** Validatorların hər biri dəyişikliyi dəstəkləyən buraxılışı quraşdırır və attestasiyanı imzalayır.
5. **Aktivləşmə və ya qüvvədən düşmə.** Planlaşdırılmış hündürlükdən başlayaraq komitədəki bütün validatorlar attestasiya verən kimi reyestr dəyişikliklər dəstini blokun əvvəlində aktivləşdirir. Bu, dəstək pəncərəsi ərzində (standart olaraq 10,800 blok) baş verməzsə, dəyişikliklər dəsti qüvvədən düşür və heç nə dəyişmir.

Dəyişikliklər dəsti `Activated`, `Lapsed` və ya `Cancelled` ilə başa çatır. O, hələ planlaşdırılmış vəziyyətdə olduqda Parlament onu ləğv edə bilər.

Buraxılışı aktivləşdirilmiş tərifi dəstəkləməyən qovşaq blokları səhv icra etmək əvəzinə dayanır. Davam etmək üçün onu dəstəkləyən buraxılışı quraşdırın və qovşağı yenidən işə salın.

### Operator əmrləri {#operator-commands}

Bu əmrlər qovşağın vəziyyətini operator açarı ilə oxuyur. Açar seçimini `ops` sözündən əvvəl yazın:

```bash
# Show the current selection, the committee, and every change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade list

# Check whether this node's release supports the current and next selection.
iroha --operator-private-key-file <absolute-path> ops runtime release

# Sign this validator's support for a scheduled change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade attest \
  --id <change-set-id>
```

Təklif hazırlamaq üçün dəyişikliklər dəstinin qaralamasını hazırlayın, sonra onu göndərin:

```bash
iroha --operator-private-key-file <absolute-path> ops runtime upgrade draft \
  --addition <module> \
  --effective-height <height> \
  --qualification <evidence-digest-hex>

iroha ops runtime upgrade propose --file change-set.json
```

`iroha ops runtime upgrade cancel --id <change-set-id>` planlaşdırılmış dəyişikliklər dəstinin geri götürülməsini təklif edir. Şəbəkədə təsdiqlənmiş mənşə siyasəti varsa, etibarlı buraxılış imzalayanlarının imzalarını `iroha ops runtime upgrade endorse` ilə toplayın və hər birini `--endorsement` seçimi ilə `propose` əmrinə ötürün.

### Fövqəladə məhdudlaşdırma {#emergency-containment}

İcra mühitinin tərifi təhlükəlidirsə, fövqəladə hallar qrupu tam yeniləməni gözləmədən onu məhdudlaşdıra bilər. Qrup həddi ən azı üçdə iki olan təsdiqlənmiş üzv siyahısıdır. Hər üzv eyni məhdudlaşdırma sorğusunu imzalayır və kifayət qədər yeni imza olduqda reyestr sorğunu qəbul edir.

Məhdudlaşdırmanın öz hüdudları var. O, idarəetmə və ya parametr təlimatlarına yönələ bilməz və dəyişikliklər dəsti onu daimi etmədikdə hər məhdudiyyət öz müddətinin sonunda bitir. Qeydə alınmış məhdudlaşdırmaları görmək üçün `iroha ops runtime contain list` əmrindən istifadə edin.

## İcazəli şəbəkənin idarə edilməsi {#governing-a-permissioned-network}

İcazəli şəbəkədə təsadüfilik mənbəyi yoxdur, ona görə də o, Parlamenti işlədə bilmir. O, yuxarıda təsvir edilən və Parlamentin razılıq verdiyi dəyişikliklər dəstlərini də planlaşdıra bilmir. Bunun əvəzinə genezis inzibati icazələri seçdiyiniz hesablara verir.

| Tapşırıq | İcazə | Təlimat və ya əmr |
| --- | --- | --- |
| Zəncirdaxili parametrləri dəyişmək | `CanSetParameters` | `SetParameter`, `iroha ledger parameter set` |
| Qovşaq əlavə etmək və ya çıxarmaq | `CanManagePeers` | `RegisterPeerWithPop`, `Unregister<Peer>`, `iroha ledger peer` |
| Validatorların açarlarını idarə etmək | `CanManageConsensusKeys` | Konsensus açarı təlimatları |
| Rolları idarə etmək | `CanManageRoles` | `Register<Role>`, `Grant`, `Revoke` |
| İcraçını əvəz etmək | `CanUpgradeExecutor` | `Upgrade`, `iroha ops executor upgrade` |

Yaxşı ilkin dizayn üç hissədən ibarətdir:

1. **Bir neçə imzalayanı olan idarəetmə hesabı yaradın.** [Çoximzalı hesabda](/az/cookbook/multisig.md) hər hansı dəyişiklik qüvvəyə minməzdən əvvəl razılıqların sayı həddə çatmalıdır. Onda heç bir şəxs şəbəkəni təkbaşına dəyişə bilməz.
2. **İnzibati icazələri genezisdə həmin hesaba verin.** Onları tətbiq və ya operator hesablarına verməyin.
3. **Zəncirdənkənar proses barədə razılığa gəlin.** Kimin təklif etdiyini, kimin baxdığını və iştirakçıların etiraz üçün nə qədər vaxtı olduğunu müəyyən edin. Qərarın istinadını tranzaksiya metaməlumatında qeyd edin.

Məsələn, beş bankdan ibarət konsorsium hər bankdan bir imzalayanı və dörd razılıq həddi olan çoximzalı hesab yarada bilər. Altıncı validatoru qəbul etmək üçün bir bank qovşağın qeydiyyatını təklif edir, digər üçü isə razılıq verir.

Eyni icra mühiti seçimini icra edən yeni qovşaq buraxılışına keçmək üçün icra fayllarını validatorlarda bir-bir əvəz edin. Bundan əvvəl yeni buraxılışla `iroha3d --check-replay` əmrini qovşaq yaddaşının dayandırılmış nüsxəsi üzərində icra edin. O, buraxılışın mövcud zəncirinizi eyni şəkildə təkrar yaratdığını təsdiqləyir.

Hansı təlimatlara icazə verildiyinə [icraçı](/az/blockchain/permissions.md) qərar verir. Onu `Upgrade` ilə əvəz etmək bütün şəbəkədə avtorizasiyanı dəyişir, ona görə də `CanUpgradeExecutor` icazəsini genezis açarı qədər ciddi qoruyun.

## Ayrıca referendumlar {#standalone-referenda}

Torii və CLI Parlamentdən kənar referendumları da dəstəkləyir, məsələn, `iroha app gov vote` və `iroha app gov referendum get`. Səs verənlər idarəetmə aktivini müəyyən sayda blok üçün kilidləyir və daha uzun kilid daha çox çəki verir. Ayrıca referendum məsləhət xarakterlidir: onun nəticəsi tipli təklifə razılıq verə və ya idarəetmə sertifikatı yarada bilməz. Daxili icraçı referendum açan təlimata icazə vermir, ona görə də bu əmrlər yalnız öz icraçısı buna icazə verən şəbəkədə faydalıdır.

## Əlaqəli mövzular {#related-topics}

- [Validatorlar və steykinq](/az/blockchain/staking.md)
- [Konsensus](/az/blockchain/consensus.md)
- [İcazələr](/az/blockchain/permissions.md)
- [İcazə tokenləri](/az/reference/permissions.md)
- [İdarəetmə API-sinin spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/governance_api.md)
- [İcra mühitinin yenilənməsi spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/runtime_upgrades.md)
