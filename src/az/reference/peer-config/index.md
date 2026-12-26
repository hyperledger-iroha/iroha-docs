---
translation_locale: az
translation_source: /reference/peer-config/index.md
translation_source_hash: 006286e8cce6fd9b9088c92013c161e0a0d8967169829cad0f4f72abbbf80b1c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha-nın konfiqurasiyası {#configuring-iroha}

Lokal qovşaq konfiqurasiyası TOML fayllarında təyin edilir. O, [`SetParameter`](/az/blockchain/instructions.md#setparameter) təlimatları ilə dəyişdirilən zəncirdaxili konfiqurasiyadan fərqlidir. Real istismar davranışı konfiqurasiya faylında və ya zəncir parametrində ifadə olunmalıdır; mühit dəyişənləri xüsusiyyətləri açıb-söndürən vasitə deyil.

Bu səhifədə qovşaq faylının necə yazıldığı, bir neçə fayla necə bölündüyü və nəticənin necə yoxlandığı göstərilir. Giriş üçün [Qovşağın konfiqurasiyası](/az/guide/configure/overview.md) səhifəsinə baxın.

Konfiqurasiya faylının yolunu göstərmək üçün [`--config`](../iroha3d-cli#arg-config) CLI arqumentindən istifadə edin.

`kagami node init` işlək qovşaq faylı yazır. İşə yarayan ən kiçik fayl bütün qovşaqların paylaşdığı faylı genişləndirir və bir qovşağın dəyərlərini əlavə edir:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## Şablon {#template}

Hər parametrin ətraflı təsviri üçün [Parametrlər](./params.md) istinad səhifəsinə baxın.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Konfiqurasiya fayllarının birləşdirilməsi {#composing-configuration-files}

TOML konfiqurasiya fayllarında başqa TOML faylına və ya fayllarına işarə edən əlavə `extends` sahəsi var. O, bir yol və ya bir neçə yol ola bilər:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha `extends` sahəsində göstərilən bütün faylları rekursiv oxuyur və onları qatlara yığır; sonrakı qatlar əvvəlkiləri parametr səviyyəsində əvəz edir. Məsələn, `config.toml` oxunduqda:

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

Yaranan konfiqurasiyada `chain` `a.toml` faylından, `max_content_len` `b.toml` faylından, `torii.address` isə `config.toml` faylından (`b.toml` faylındakını əvəz edir) götürülür.

Bu qaydalar da tətbiq olunur:

- `extends` içindəki yol onu ehtiva edən faylın qovluğundan başlayır.
- Mühit dəyişəni bütün fayllardakı dəyəri əvəz edir.
- Siyahı bir dəyərdir. Sonrakı fayl bütün siyahını əvəz edir.
- Bir qovşaq faylı ən çoxu 64 fayl yükləyə bilər, dərinlik isə 32 səviyyəni keçə bilməz. Fayllar bir-birinə dairəvi istinad edə və simvolik keçid ola bilməz.

## Problemlərin həlli {#troubleshooting}

Faylı qovşağı işə salmadan yoxlayın. Əmr çatışmayan, yanlış və naməlum ayarları bildirir:

```bash
iroha3d --config config.toml --check-config
```

Konfiqurasiyanın necə oxunub təhlil edildiyini izləmək üçün [`--trace-config`](../iroha3d-cli#arg-trace-config) CLI bayrağını ötürün.
