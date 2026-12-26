---
translation_locale: az
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Problemlərin həlli {#troubleshooting}

Bu bölmə Iroha ilə işləyərkən problemlə qarşılaşdıqda sizə kömək etmək üçündür. Nəsə səhv gedərsə, əvvəlcə [açarları yoxlayın](#check-the-keys). Bu kömək etməzsə, hər mərhələ üçün problemlərin həlli göstərişlərinə baxın:

- [Quraşdırma problemləri](./installation-issues.md)
- [Konfiqurasiya problemləri](./configuration-issues.md)
- [Yerləşdirmə problemləri](./deployment-issues.md)
- [İnteqrasiya problemləri](./integration-issues.md)

Qarşılaşdığınız problem burada təsvir edilməyibsə, bizimlə [Telegram](https://t.me/hyperledgeriroha) vasitəsilə əlaqə saxlayın.

## Açarları yoxlayın {#check-the-keys}

Problemlərin çoxu açarların uyğun gəlməməsindən yaranır. Buna görə bu qaydaya əməl etməyi tövsiyə edirik: **Nəsə səhv gedərsə, əvvəlcə açarları yoxlayın**.

Qısa izah: qovşaqların açarları etibarlı qovşaqlar massivindəki açarlara uyğun gəlmədikdə yaranan xəta mesajlarını bir-birindən ayırmaq mümkün deyil, çünki bu, qovşaqların açıq açarını aşkar edərdi. Daha yüksək səviyyəli nasazlıqları araşdırmazdan əvvəl hər qovşaqda bu dəyərləri müqayisə edin:

- [`public_key`](/az/reference/peer-config/params.md#param-public-key) və qovşağın `secrets/validator.key` faylındakı açar
- [`trusted_peers`](/az/reference/peer-config/params.md#param-trusted-peers)
- validatorların hər biri üçün sahiblik sübutu ehtiva etməli olan [`trusted_peers_pop`](/az/reference/peer-config/params.md#param-trusted-peers-pop)

`iroha3d --config <file> --check-config` əmri `public_key` dəyərinə uyğun gəlməyən şəxsi açarı bildirir.

Şübhəniz varsa, [yeni açar cütü yaradın](/az/guide/security/generating-cryptographic-keys.md).
