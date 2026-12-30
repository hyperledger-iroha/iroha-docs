---
translation_locale: uz
translation_source: /reference/genesis.md
translation_source_hash: 05bed3791b963e6f4c0cf2968e34cabc5a52d7c8b9d8b63d7c1fb303e9f59953
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Genezis ma’lumotnomasi {#genesis-reference}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Joriy Iroha 3 ish jarayonida `genesis.json` manifesti tarmoq ishga tushganda qo‘llanadigan birinchi tranzaksiyalar va parametrlarni tavsiflaydi.

Tugunlarga tarqatiladigan imzolangan artefakt — `kagami genesis sign` hosil qiladigan, Norito formatida kodlangan `.nrt` fayli.

Bu sahifada manifest maydonlari sanab o‘tiladi hamda genezis blokini qo‘lda yaratish, imzolash va tarqatish ko‘rsatiladi. Ishlab chiqish tarmog‘i uchun `kagami localnet up` bularning hammasini siz uchun bajaradi. Alohida mashinalardagi validatorlar uchun [genezis qo‘llanmasida](/uz/guide/configure/genesis.md) tavsiflanganidek `kagami node init` va `kagami network create` dan foydalaning.

## Asosiy maydonlar {#main-fields}

Genezis manifesti quyidagilarni belgilashi mumkin:

- `chain` — zanjir identifikatori
- `chain_discriminant` — manifestdagi hisob identifikatorlarining [I105 tarmoq prefiksi](/uz/reference/i105.md)
- `executor` — ijrochini yangilash baytkodining ixtiyoriy yo‘li
- `ivm_dir` — triggerlar va yangilashlar ishlatadigan IVM kutubxonalari
- `consensus_mode` — tarmoq ishlatadigan konsensus rejimi: `Permissioned` yoki `Npos`
- `wire_protocol_version` — konsensus protokoli versiyasi, qiymati `1`
- `consensus_fingerprint` — konsensus parametrlarining ixtiyoriy barmoq izi
- `sumeragi_context` — har bir tugunda bir xil bo‘lishi shart bo‘lgan konsensus sozlamalari, masalan, ma’lumotlar mavjudligi joylashuvi va siyosat xeshlari
- `transactions` — tartiblangan parametr o‘zgarishlari, ko‘rsatmalar, triggerlar va topologiya
- `crypto_admission_policy` — hisoblar foydalanishi mumkin bo‘lgan imzolash algoritmlari; bu maydon majburiy

`transactions` ichida topologiya yozuvlari tugun identifikatorlarini PoPs isbotlari bilan juftlaydi:

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

PoP, ya’ni kalitga egalik isboti, tugunda uning validator identifikatoriga tegishli maxfiy kalit borligini ko‘rsatadi. Manifestni tahrirlayotganda u bo‘lmasligi mumkin, ammo imzolashdan oldin mavjud bo‘lishi shart. Topologiyada aynan `3f + 1` ta, ya’ni 4 dan 31 gacha validator bo‘lishi kerak.

## Manifest yaratish {#generate-a-manifest}

Kagami yordamida shablon yarating:

```bash
# List the --allowed-signing values in this order:
# ed25519, secp256k1, bls_normal, bls_small, ml-dsa
kagami genesis generate \
  --chain-id <CHAIN_ID> \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

Siyosatdagi har bir algoritm uchun `--allowed-signing` ni takrorlang. Kagami siz ko‘rsatmagan hech narsani qo‘shmaydi. Ma’lum tarmoqning zanjir identifikatori, blok vaqti va konsensus rejimini tanlash uchun `--profile` bilan `iroha3-dev`, `iroha3-taira` yoki `iroha3-nexus` dan foydalaning.

Ochiq SORA Nexus ma’lumotlar makoni uchun kutilgan konsensus rejimi `npos`. Boshqa Iroha 3 o‘rnatmalari maqsad profiliga qarab ruxsatli rejim yoki NPoSdan foydalanishi mumkin.

## Manifestni imzolash {#sign-the-manifest}

JSON faylini tahrirlab, tekshirgandan keyin uni joylashtirsa bo‘ladigan `.nrt` blokiga imzolang:

```bash
kagami genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` joylashtirishga tayyor imzolangan blokni yaratish uchun genezis kalit juftini egasi ushlab turadigan, bitta havolali oddiy fayldagi maxfiy kalitdan hosil qiladi. Uning e’lon qilingan genezis ochiq kalitiga mos kelishini talab qilish uchun `--expected-public-key` ni bering. Fayl bitta kanonik maxfiy kalit multixeshini va undan keyin yangi qator belgisini o‘z ichiga olishi shart; Kagami ramziy havolalarni va `0600` dan boshqa rejimlarni rad etadi. Xom maxfiy kalitlar buyruq satrida qabul qilinmaydi. Natija — tugunlar o‘z konfiguratsiyasidan murojaat qilishi kerak bo‘lgan fayl.

`genesis.expected_hash` faylida tarmoq identifikatori, ya’ni imzolangan genezis blokining tekshirilgan xeshi bor. Uni tugun operatorlari va mijoz foydalanuvchilariga ular ishonadigan kanal orqali yuboring. U har biriga genezis bloki mo‘ljallangan tarmoqqa tegishli ekanini tasdiqlash imkonini beradi.

## `iroha3d` ni sozlash {#configure-iroha3d}

Fon xizmatiga imzolangan genezis blokini ko‘rsating:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

Tugunda imzolangan fayl bo‘lsa ham, kutilgan xesh majburiydir. `expected_hash_file` yoki `expected_hash` dan birini belgilang. Mijozlar xuddi shu fayldan `network_id_file` sifatida foydalanadi.

## Tegishli vositalar {#related-tools}

| Buyruq | Vazifasi |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | Manifestni tekshirish va yaroqsiz identifikatorlarni bildirish |
| `kagami genesis validate-prepared` | Manifest, imzolangan blok, imzolovchi va tarmoq identifikatori bir-biriga tegishli ekanini tekshirish |
| `kagami genesis normalize` | Manifestni yoyish va yakuniy tartiblangan tranzaksiyalarni ko‘rsatish |
| `kagami genesis embed-pop` | Manifestga kalitga egalik isbotlarini qo‘shish |
| `kagami genesis materialize` | Manba shablonini NPoS validatorlari steykka qo‘yadigan aktiv bilan to‘ldirish |
| `kagami verify` | Manifestni nomlangan profil bo‘yicha tekshirish |
| `kagami localnet generate` | Imzolangan genezisi bor to‘liq mahalliy to‘plamni yaratish |
| `cargo xtask kagami-profiles` | Nomlangan profillar to‘plamlarini yaratish |

Generator implementatsiyasi va buyruq tafsilotlari uchun [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md) hujjatiga qarang.
