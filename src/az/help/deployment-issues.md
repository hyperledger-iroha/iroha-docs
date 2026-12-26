---
translation_locale: az
translation_source: /help/deployment-issues.md
translation_source_hash: 9c1610a0553c1cad685fb76c34afe7dc8f5446d7a0afceaec0d7be1e26af620d
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Yerləşdirmə problemlərinin həlli {#troubleshooting-deployment-issues}

Bu bölmə Iroha 3 yerləşdirmələrindəki problemlərin həlli üzrə məsləhətlər verir. Qarşılaşdığınız problem burada təsvir edilməyibsə, bizimlə [Telegram](https://t.me/hyperledgeriroha) vasitəsilə əlaqə saxlayın.

## Yaradılmış artefaktlarla başlayın {#start-with-generated-artifacts}

Lokal və test yerləşdirmələri üçün əl ilə yazılmış qovşaq faylları əvəzinə Kagami-nin yaratdığı artefaktlara üstünlük verin:

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
```

Yaradılmış qovluqda qovşaq konfiqurasiyaları, genezis materialı, işə salma skriptləri və Iroha 3 yığma xətti üçün README faylı olur. Ayrı maşınlardakı validatorlar üçün `kagami node init` və `kagami network create` əmrlərindən istifadə edin. Bax: [Şəbəkənin yerləşdirilməsi üçün açarlar](/az/guide/configure/keys-for-network-deployment.md).

## Qovşaq işə düşmür {#peer-does-not-start}

Əvvəlcə qovşaq proqramına konfiqurasiyanı yoxlatdırın. O, birinci problemi bildirir və qovşağı işə salmır:

```bash
cargo run -p irohad --bin iroha3d -- --config ./config.toml --check-config
```

Sonra bunları yoxlayın:

- `iroha3d --config <path>` qovşağın öz TOML faylını göstərir.
- qovşaq konfiqurasiyasındakı `public_key` dəyəri `<data_dir>/secrets/validator.key` faylındakı şəxsi açara aiddir.
- `<data_dir>/secrets/` qovluğundakı faylları yalnız `iroha3d` proqramını işlədən istifadəçi oxuya bilir.
- `genesis.public_key` genezis tranzaksiyasını imzalamaq üçün istifadə olunan açara uyğundur, `genesis.expected_hash_file` isə onunla birlikdə yaradılmış heş faylını göstərir.
- validatorların qovşaq kimlikləri BLS-Normal və ya ML-DSA-65 açarlarından istifadə edir, `trusted_peers_pop` isə validatorların hər biri üçün sahiblik sübutu yazısını ehtiva edir. Müşahidəçinin yazısı olmur.
- konfiqurasiyada naməlum açar yoxdur.
- Torii və P2P portlarını artıq başqa proses tutmayıb.
- Kura yaddaşının qovluğu eyni zəncirə aiddir və başqa şəbəkə profilindən kopyalanmayıb.

Qovşaq proqramı birdən çox TOML qatı oxuyursa, konfiqurasiyanın izlənməsindən istifadə edin:

```bash
cargo run -p irohad --bin iroha3d -- --config ./config.toml --trace-config
```

## Yeni şəbəkə blok yaratmır {#new-network-creates-no-blocks}

Qovşaqlar qoşulur, lakin blok hündürlüyü 1-də qalırsa, loqlarda `this validator key has no safety record for this chain` mətnini axtarın. Yeni şəbəkənin ilk işə salınmasında bütün validatorlar bir dəfə `--sumeragi-assert-fresh-key` ilə işə salınmalıdır:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Kagami-nin yaratdığı işə salma skripti və Compose faylı bu seçimi sizin yerinizə ötürür.

Verilənlərini itirmiş validatorlar üçün bu seçimdən heç vaxt istifadə etməyin. Belə validatorlar işləyən qovşaqlar onların açarını yenidən qeyd edənə qədər heç nə imzalamır. `kagami localnet generate` ilə yaradılmış dəstdə validatoru bir dəfə bu şəkildə işə salmaq üçün boş `nodes/peerN/state/sumeragi-reanchor` faylını yaradın.

## Docker və Compose {#docker-and-compose}

Əmr sətri arqumentləri və konfiqurasiya faylları işçi nüsxədəki koda uyğun olsun deyə Compose faylını Kagami lokal şəbəkəsinin cari çıxışından yaradın:

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Compose yerləşdirməsi işə düşür, sonra isə dayanıb qalırsa, qovşaq proqramının loqlarında bunları axtarın:

- uyğun gəlməyən `chain`
- fərqli genezis tranzaksiyasından və ya manifestindən istifadə edən qovşaq
- yalnız konteyner şəbəkəsinin daxilində işləyən elan edilmiş P2P ünvanları
- genezis yenidən yaradıldıqdan sonra köhnə qovşaq vəziyyətinin təkrar istifadəsi

Yaradılmış Compose faylı lokal şəbəkə dəstindən hər qovşağın `nodes/peerN` qovluğunu qoşur. Yeni genezisi sınaqdan keçirərkən konteynerləri dayandırın, bütün dəsti silin və həm dəsti, həm də Compose faylını yenidən yaradın. Qovşaq köhnə blok yaddaşından yeni genezislə istifadə edə bilməz.

## Kubernetes {#kubernetes}

Kubernetes üçün validatorların hər birinə vəziyyət saxlayan infrastruktur kimi yanaşın:

- hər qovşağa sabit kimlik açarı və sabit daimi disk həcmi verin. Eyni validatorun açarı ilə heç vaxt iki pod işlətməyin
- digər qovşaqların klasterin daxilindən tapa bildiyi P2P ünvanlarını açın
- konfiqurasiya və genezis fayllarını yayım üçün dəyişməz konfiqurasiya kimi qoşun
- genezis və topologiya dəyişikliklərinin hamısını config-map-in avtomatik yenilənməsi kimi deyil, düşünülmüş şəkildə tətbiq edin

Pod dəfələrlə yenidən işə düşürsə, poddakı yaradılmış konfiqurasiyanı gözlənilən [`peer.template.toml`](/az/reference/peer-config/index.md#template) ilə müqayisə edin və qovşağın köhnə Kura məlumatlarını təkrar icra edib-etmədiyini yoxlayın.

## Sora profili {#sora-profile}

SoraFS-i, xüsusi zolaqları və ya çoxzolaqlı marşrutlaşdırmanı aktivləşdirən özəl və ya lokal Iroha 3 yerləşdirmələri standart qovşaq proqramını Sora profili aktiv olmaqla işə salmalıdır. `--sora` olmadan qovşaq proqramı belə konfiqurasiya ilə işə düşmür:

```bash
cargo run -p irohad --bin iroha3d -- --config ./config.toml --sora
```

Eyni şəbəkənin bütün validatorlarında eyni profildən ardıcıl istifadə edin. `--sora` seçimini `profile` açarı olan qovşaq faylı ilə birlikdə işlətməyin. Bu açar artıq tam daxili profili seçir.

Taira-nın ictimai validatorları Taira-nın dəqiq zəncir, üzv siyahısı, söndürülmüş daxili SoraFS yaddaşı və icra zamanı imzalayan profilini məcburi yoxlayan xüsusi işəsalma proqramından istifadə edir. Hazırlanmış Taira konfiqurasiyasını işə salmazdan əvvəl yoxlayın:

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Taira-nın ictimai validatorunu ümumi `iroha3d` ilə işə salmayın; məcburi yoxlanan profil üçün [`iroha3d` CLI](/az/reference/iroha3d-cli.md) istinad səhifəsinə baxın.
