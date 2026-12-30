---
translation_locale: az
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Kod parçaları {#code-snippets}

Yaradılmış kod parçaları nümunələrin onları yaradan Iroha reviziyasındakı kod, konfiqurasiya və sxemlərlə əlaqəsini saxlayır.

## Iroha artefaktlarının yenilənməsi {#refreshing-iroha-artifacts}

Iroha-dan alınan kod parçaları repozitoriyada saxlanılır ki, saytın adi yığmaları şəbəkəyə giriş və ya yanaşı yerləşən repozitoriya tələb etməsin. Onları ayrıca əmrlə yeniləyin:

```bash
pnpm refresh:iroha --source /path/to/iroha
```

Repozitoriyadakı `etc/refresh-iroha.ts` iş axını mənbə kodunun təmiz işçi nüsxəsini `provenance/iroha.json` ilə yoxlayır, `/src/snippets` qovluğunu və Torii OpenAPI anlıq görüntüsünü yenidən yaradır və SHA-256 heşlərini yeniləyir. Məzmun və mənşə dəyişikliklərini birlikdə nəzərdən keçirin. Asılılıqların adi quraşdırılması və VitePress yığmaları dəyişə bilən budaqdan heç nə yükləmədən repozitoriyadakı fayllardan istifadə edir.

## Kod parçalarının daxil edilməsi {#including-snippets}

Yaradılmış və ya lokal mənbə kodunu daxil etmək üçün [VitePress kod parçası sintaksisindən](https://vitepress.dev/guide/markdown#import-code-snippets) istifadə edin:

```md
<<< @/snippets/client.template.toml
```

Adlandırılmış kod bölgəsini onun adını sona əlavə etməklə daxil etmək olar:

```md
<<< @/example_code/lorem.rs#ipsum
```

Əl ilə yazılmış nümunələri kiçik saxlayın. Açıq interfeyslər, konfiqurasiya şablonları, yaradılmış sxemlər və əmr çıxışları üçün yenilənmiş mənbə artefaktlarına üstünlük verin.
