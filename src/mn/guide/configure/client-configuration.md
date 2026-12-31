---
translation_locale: mn
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Клиентийн тохиргоо {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

Iroha CLI болон SDK клиентүүд TOML тохиргоо ашигладаг. Репозитор одоогийн анхдагч тохиргоог `defaults/client.toml`-д агуулдаг; үүсгэсэн дотоод сүлжээ гаралтын хавтсандаа тохирох `client.toml`-ийг мөн бичдэг.

::: details Клиентийн тохиргооны загвар

<<< @/snippets/client.template.toml

:::

## Үйлчлүүлэгчийн тохиргоог бий болгох {#build-a-client-configuration}

Сүлжээ сонгоод эхлэх загварыг татаж авна уу. Орлуулагчийг өөрийн машин дээр солих. Оператороос сүлжээ болон сүлжээний таниулбаруудыг баталгаажуулна уу. Хувийн түлхүүрийг тусдаа файлд хадгал.

<ClientTemplate />

## Үндсэн талбарууд {#core-fields}

Клиентийн тохиргоо хамгийн багадаа гинж, сүлжээ, Torii төгсгөлийн цэг, гарын үсэг зурах дансыг тодорхойлно:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` илгээсэн гүйлгээний харьяалагдах гинжийг сонгоно.
- `network_id_file` нь Kagami-ийн гарын үсэгтэй генезисийн хажууд бичдэг `genesis.expected_hash` файлыг нэрлэнэ. Утгыг файл дотор нь шууд бичих бол `network_id = "hash:..."` ашиглана уу. Хоёрын яг нэгийг нь тохируулна уу. Сүлжээний ID генезис блокоос гардаг тул ижил гинжний ID-тай хоёр сүлжээг ялгана.
- `network_id` нь эхлэл төлөвөөс үүссэн, гарын үсэгтэй хүсэлт бүр холбогдох сүлжээний таних тэмдэг юм. `network_id` эсвэл `network_id_file`-ийн яг нэгийг тохируулна; зангилаа утгыг `GET /v1/accounts/capabilities` дээр зарлана.
- `torii_url` пирийн Torii HTTP API-г заана.
- `[account].chain_discriminant` нь [I105 дансны хаягийн](/mn/reference/i105.md) сүлжээний угтварыг сонгоно. Нийтийн SORA сүлжээнд оронд нь `profile = "taira"` эсвэл `profile = "minamoto"` гэж бичиж болно.
- `[account].public_key` ба түүний хувийн түлхүүрээр гүйлгээнд гарын үсэг зурна. `private_key_file` ба `private_key`-ийн яг нэгийг нь тохируулна уу. Түлхүүрийн файл нь зөвхөн эзэмшигч нь уншиж чадах ердийн файл байх ёстой.

Үл мэдэгдэх түлхүүрээс татгалзана. Дансны ID домэйнгүй тул `[account]`-д `domain` талбар байхгүй.

Данс гинжин дээр аль хэдийн байх ёстой. Анхдагч дотоод сүлжээнд үүнийг багцад орсон генезисийн манифест хариуцдаг.

## Энгийн танилт {#basic-authentication}

Заавал биш `[basic_auth]` хэсэг клиентийн хүсэлтэд HTTP `Authorization` толгой нэмнэ. Iroha пирүүд эдгээр танилтын мэдээллийг шууд тайлбарладаггүй; Torii нь Nginx зэрэг урвуу проксийн ард байвал үүнийг ашиглана уу.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Гүйлгээний тохиргоо {#transaction-settings}

Гүйлгээний зан төлөвийг `[transaction]` хэсгээр тохируулна:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` нь гүйлгээний хүчинтэй хугацаа (миллисекундээр).
- `status_timeout_ms` клиент гүйлгээний статусыг хэр удаан хүлээхийг удирдана.
- `nonce = true` нь клиентээс нонс оруулахыг хүсдэг тул давтсан гүйлгээ өөр өөр хэштэй болно.

Үзүүлсэн утгууд нь анхдагч утга юм. `time_to_live_ms` дор хаяж 1000 байх ёстой бөгөөд `status_timeout_ms` нь `time_to_live_ms`-ээс урт байж болохгүй.

Тохиргоо нь гүйлгээний хураамжийг хэн төлөхийг заадаггүй. CLI-д гүйлгээ илгээдэг команд бүр дээр төлөгчийг сонгоно уу, жишээ нь `--fee-payer authority`.

## Орчны хувьсагчаар дарж тохируулах {#environment-overrides}

SDK ба CLI эдгээр хувьсагчийг уншина. Тохируулсан хувьсагч файлаас давуу үйлчилнэ:

| Хувьсагч | Талбар |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect дарааллын тохиргоо {#connect-queue-settings}

`iroha` CLI мөн дотоод дарааллын төлөвт зориулсан, заавал биш `[connect]` хэсгийг уншина:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI энэ хавтсыг [Iroha Connect](/mn/cookbook/wallet-connect.md)-ийн дарааллын оношилгоог шалгах, экспортлоход ашигладаг. Анхдагч нь `~/.iroha/connect`. Энэ хэсэг CLI-д хамаардаг: ижил файлыг Rust SDK-аар ачаалдаг программ эхлээд түүнийг хасах ёстой.

## Тохиргоо үүсгэх {#generating-configurations}

Түр зуурын дотоод сүлжээнд Kagami-г эрхэмлэнэ үү, учир нь энэ нь тохирсон Iroha 3 тохиргоо, генезис, скрипт, README бичдэг:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Пирүүдийг `bash ./localnet/start.sh`-аар эхлүүлээд, үүсгэсэн `./localnet/client.toml`-ийг CLI-тай ашиглана уу:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Тусдаа машинуудаас бүрдсэн сүлжээнд `kagami network create` операторын дансанд зориулж `client.toml` бичнэ. [Сүлжээ байршуулах түлхүүрүүд](/mn/guide/configure/keys-for-network-deployment.md) хуудсыг үзнэ үү.
