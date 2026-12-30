---
translation_locale: az
translation_source: /guide/security/vpn.md
translation_source_hash: 10d5236f3c1b252f5b90347791580363e4fae1e5d306fc2aacdfffdf8cf94e9e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Virtual özəl şəbəkələr {#virtual-private-networks}

<abbr title="Virtual Private Network">VPN</abbr> Iroha xidmətlərinə kimin çata biləcəyini məhdudlaşdıran şəbəkə nəzarəti vasitəsidir. O, validatorların, tətbiq serverlərinin və operatorların açıq internet marşrutları əvəzinə özəl ünvanlar üzərindən əlaqə saxlamalı olduğu özəl və konsorsium yerləşdirmələrində ən faydalıdır.

VPN Iroha qovşaq açarlarını, hesab açarlarını, icazələri, şəbəkə ekranı qaydalarını, monitorinqi və ya açarların təhlükəsiz saxlanmasını əvəz etmir. Ona yerləşdirmə sərhədinin bir qatı kimi yanaşın: VPN şəbəkənin əlçatanlığını daraldır, Iroha konfiqurasiyası və idarəetmə isə hansı qovşaqların və hesabların etibarlı olduğunu müəyyən edir.

## VPN-dən nə vaxt istifadə etməli {#when-to-use-a-vpn}

VPN-dən bu hallarda istifadə edin:

- validatorları fərqli təşkilatlar idarə edir və ya onlar fərqli hostinq mühitlərində işləyir
- Torii yalnız tətbiq serverləri, operatorlar və ya etibarlı müştərilər üçün əlçatan olmalıdır
- metrikalar, loqlar, SSH və ya digər inzibati son nöqtələr operatorun özəl şəbəkəsində qalmalıdır
- test və ya hazırlıq şəbəkəsi açıq son nöqtələri ifşa etmədən real istismardakı giriş nəzarətinə bənzəməlidir

VPN hər yerləşdirmə üçün mütləq deyil. İctimai şəbəkələr Torii-ni qəsdən açıq şlüz, yük balanslaşdırıcısı və ya əks proksi vasitəsilə təqdim edə bilər. Hətta bu halda da validatorların qovşaqlararası trafikini və inzibati son nöqtələri mümkün olduqda məhdudlaşdırılmış şəbəkədə saxlayın.

::: tip

Brauzer VPN-i yalnız həmin brauzerin trafikini qoruyur. `iroha3d`, CLI, SDK, SSH, metrika və ya ehtiyat nüsxə trafiki eyni özəl şəbəkə üzərindən yönləndirilmirsə, o, bu trafiki qorumur.

:::

## Yerləşdirmə modeli {#deployment-pattern}

Validatorların özəl qarşılıqlı şəbəkəsi üçün hər validatora sabit VPN ünvanı və ya özəl DNS adı verin. Hər qovşağı yaradanda VPN ünvanını ötürün:

```bash
kagami node init --dir ./node \
  --public-address 10.20.0.11:1337 --api-address 10.20.0.11:8080
```

Sonra `kagami network create` bütün VPN ünvanlarını ortaq `network.toml` faylına yazır:

```toml
trusted_peers = [
  "PUBLIC_KEY_1@10.20.0.11:1337",
  "PUBLIC_KEY_2@10.20.0.12:1337",
  "PUBLIC_KEY_3@10.20.0.13:1337",
  "PUBLIC_KEY_4@10.20.0.14:1337",
]
```

Hər qovşağın öz `config.toml` faylında qovşaqlararası bağlantıları dinləyən ünvanı da VPN ünvanına bağlayın. `kagami node init` onu bütün interfeyslərə, yəni `0.0.0.0` ünvanına bağlayır:

```toml
[network]
address = "10.20.0.11:1337"
public_address = "10.20.0.11:1337"

[torii]
address = "10.20.0.11:8080"
```

`network.address` və `network.public_address` sahələrində cari qovşağa təyin edilmiş ünvandan istifadə edin. `trusted_peers` siyahısındakı ünvanlar hər qovşağın VPN marşrut cədvəlindən əlçatan olmalıdır.

Müştəri və CLI konfiqurasiyaları VPN vasitəsilə və ya nəzarət olunan daxili şlüz vasitəsilə əlçatan olan Torii son nöqtəsini göstərməlidir:

```toml
torii_url = "http://10.20.0.11:8080"
```

Torii VPN-dən kənarda da əlçatan olmalıdırsa, onu TLS, autentifikasiya, sorğu tezliyinin məhdudlaşdırılması və loqlama təmin edən əks proksi və ya yük balanslaşdırıcısının arxasında yerləşdirin. Qovşaqlararası portları və ya inzibati son nöqtələri birbaşa internetə açmayın.

## Şəbəkə ekranı qaydaları {#firewall-rules}

VPN olduqda belə, server və bulud şəbəkə ekranı qaydalarından istifadə edin:

| Xidmət | Tövsiyə olunan giriş |
| --- | --- |
| Qovşaqlararası port | Yalnız digər validatorların VPN ünvanları |
| Torii | Tətbiq serverləri, operatorlar və ya etibarlı müştərilərin VPN aralıqları |
| Metrikalar və sağlamlıq yoxlamaları | Operator şəbəkəsindəki monitorinq sistemləri |
| SSH və inzibatçılıq | Bastion serveri, imtiyazlı operatorların VPN aralığı və ya fövqəladə giriş proseduru |
| Ehtiyat nüsxələr və yaddaşın replikasiyası | Özəl şəbəkədəki ehtiyat nüsxə sistemləri |

Standart olaraq qadağan edən qaydaları yoxlamaq geniş icazə qaydalarını yoxlamaqdan asandır. Şəbəkəyə yeni qovşaq qoşulanda əvvəlcə VPN üzvlüyünü və şəbəkə ekranının icazə siyahısını yeniləyin, sonra qovşağı işə salın.

## İstismar yoxlama siyahısı {#operational-checklist}

- WireGuard, IPsec və ya təşkilatın təsdiqlədiyi idarə olunan özəl şəbəkə kimi auditdən keçmiş və fəal dəstəklənən VPN həllini seçin.
- Hər server və operator üçün unikal VPN giriş məlumatlarından istifadə edin. VPN açarlarını validatorlar arasında paylaşmayın.
- VPN giriş məlumatlarını Iroha şəxsi açarlarından və genezisin imzalama materialından ayrı saxlayın.
- VPN gecikməsini, paket itkisini, yenidən qoşulmaları və marşrut dəyişikliklərini izləyin. Konsensus uzunmüddətli şəbəkə qeyri-sabitliyinə həssasdır.
- Faktiki MTU dəyərini sınaqdan keçirin. Paketlərin fraqmentləşməsi arabir baş verən qovşaq və ya Torii nasazlığı kimi görünə bilər.
- Hansı VPN aralıqlarının qovşaqlararası, Torii, metrika, SSH və ehtiyat nüsxə son nöqtələrinə çata biləcəyini sənədləşdirin.
- Server, operator hesabı və ya təşkilat şəbəkədən çıxdıqda VPN giriş məlumatlarını rotasiya edin.
- Tək bir VPN şlüzünü validatorlar arasında yeganə marşrut etməyin. Real istismar şəbəkələri üçün ehtiyat şlüzlər və ya sahələrarası marşrutlar planlaşdırın.
- VPN nasazlıqlarını insidentlərə cavab təlimlərinə daxil edin ki, operatorlar şəbəkənin parçalanmasını Iroha prosesinin nasazlığından nə vaxt ayırmalı olduqlarını bilsinlər.

## Əlaqəli səhifələr {#related-pages}

- [Təhlükəsizlik prinsipləri](/az/guide/security/security-principles.md)
- [İstismar təhlükəsizliyi](/az/guide/security/operational-security.md)
- [Şəbəkənin yerləşdirilməsi üçün açarlar](/az/guide/configure/keys-for-network-deployment.md)
- [Qovşaqların idarə edilməsi](/az/guide/configure/peer-management.md)
- [Qovşaq konfiqurasiyası üzrə istinad](/az/reference/peer-config/index.md)
