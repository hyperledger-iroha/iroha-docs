---
translation_locale: ar
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# إعدادات العميل {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

تستخدم Iroha CLI وعملاء SDK إعدادات TOML. ويتضمن المستودع القيم الافتراضية الحالية في `defaults/client.toml`؛ وتكتب الشبكات المحلية المولَّدة أيضًا ملف `client.toml` مطابقًا في مجلد مخرجاتها.

::: details قالب إعدادات العميل

<<< @/snippets/client.template.toml

:::

## بناء تكوين العميل {#build-a-client-configuration}

اختر شبكة وقم بتنزيل قالب البداية. استبدل العناصر النائبة على جهازك الخاص. تحقق من معرفات السلسلة والشبكة مع المشغل. احتفظ بالمفتاح الخاص في ملف منفصل.

<ClientTemplate />

## الحقول الأساسية {#core-fields}

تحدد إعدادات العميل في أدنى صورها السلسلة والشبكة ونقطة نهاية Torii والحساب الموقّع:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- يحدد `chain` السلسلة التي تنتمي إليها المعاملات المرسلة.
- يسمّي `network_id_file` الملف `genesis.expected_hash` الذي يكتبه Kagami بجانب كتلة التكوين الموقّعة. ولكتابة القيمة في الملف نفسه، استخدم `network_id = "hash:..."`. عيّن واحدًا منهما فقط. ويأتي معرّف الشبكة من كتلة التكوين، لذلك يميّز بين شبكتين تتشاركان معرّف سلسلة واحدًا.
- `network_id` هو هوية الشبكة المشتقة من التكوين الأولي التي يرتبط بها كل طلب موقّع. اضبط واحدًا بالضبط من `network_id` أو `network_id_file`؛ وتعلن العقدة القيمة عند `GET /v1/accounts/capabilities`.
- يشير `torii_url` إلى واجهة Torii HTTP API لدى النظير.
- يختار `[account].chain_discriminant` بادئة الشبكة في [عناوين الحسابات I105](/ar/reference/i105.md). وفي شبكة SORA عامة، يمكنك أن تكتب بدلًا منه `profile = "taira"` أو `profile = "minamoto"`.
- يوقّع `[account].public_key` ومفتاحه الخاص المعاملات. عيّن واحدًا فقط من `private_key_file` و`private_key`. ويجب أن يكون ملف المفتاح ملفًا عاديًا لا يستطيع قراءته إلا مالكه.

تُرفض المفاتيح المجهولة. وليس لمعرّف الحساب نطاق، لذلك لا يتضمن `[account]` الحقل `domain`.

يجب أن يكون الحساب موجودًا مسبقًا على السلسلة. وفي الشبكة المحلية الافتراضية، يتولى بيان genesis المضمّن ذلك.

## المصادقة الأساسية {#basic-authentication}

يضيف القسم الاختياري `[basic_auth]` ترويسة HTTP هي `Authorization` إلى طلبات العميل. ولا يفسّر نظراء Iroha بيانات الاعتماد هذه مباشرةً؛ استخدمها عندما يكون Torii خلف وكيل عكسي مثل Nginx.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## إعدادات المعاملة {#transaction-settings}

يُضبط سلوك المعاملات في القسم `[transaction]`:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` هي مدة صلاحية المعاملة بالميلي ثانية.
- تحدد `status_timeout_ms` المدة التي ينتظرها العميل لمعرفة حالة المعاملة.
- تطلب `nonce = true` من العميل إضافة قيمة nonce كي تنتج المعاملات المتكررة قيم تجزئة مختلفة.

القيم المعروضة هي القيم الافتراضية. ويجب ألا تقل `time_to_live_ms` عن 1000، ولا يمكن أن تكون `status_timeout_ms` أطول من `time_to_live_ms`.

لا تذكر الإعدادات من يدفع رسوم المعاملات. ومع CLI، اختر الدافع في كل أمر يرسل معاملة، مثل `--fee-payer authority`.

## التجاوز بمتغيرات البيئة {#environment-overrides}

تقرأ SDK وCLI هذه المتغيرات. والمتغير المعيّن يغلب الملف:

| المتغير | الحقل |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## إعدادات قائمة انتظار Connect {#connect-queue-settings}

تقرأ CLI الخاصة بـ `iroha` أيضًا قسمًا اختياريًا `[connect]` لحالة قائمة الانتظار المحلية:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

تستخدم CLI هذا المجلد لفحص تشخيصات قائمة انتظار [Iroha Connect](/ar/cookbook/wallet-connect.md) وتصديرها. والقيمة الافتراضية هي `~/.iroha/connect`. وهذا القسم خاص بـ CLI: فيجب على البرنامج الذي يحمّل الملف نفسه باستخدام Rust SDK أن يزيله أولًا.

## توليد الإعدادات {#generating-configurations}

للشبكات المحلية المؤقتة، يُفضَّل استخدام Kagami لأنه يكتب إعدادات Iroha 3 وكتلة التكوين والنصوص البرمجية وملف README متطابقة معًا:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

ابدأ النظراء باستخدام `bash ./localnet/start.sh`، ثم استخدم الملف المولّد `./localnet/client.toml` مع CLI:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

لشبكة من أجهزة منفصلة، يكتب `kagami network create` ملف `client.toml` لحساب المشغّل. راجع [مفاتيح نشر الشبكة](/ar/guide/configure/keys-for-network-deployment.md).
