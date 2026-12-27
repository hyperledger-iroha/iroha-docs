---
translation_locale: my
translation_source: /blockchain/ram-lfe.md
translation_source_hash: 66436bfdcdfea9bcd52834436dc8b6abe9812549583e6bfca06cbe73d5f75d35
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# RAM-LFE {#ram-lfe}

RAM-LFE သည် Random-Access Machine Laconic Function Evaluation ကိုဆိုလိုသည်။ Iroha တွင်၎င်းသည် အများပြည်သူ၏မူဝါဒများကချိတ်ဆက်ထားသောပရိုဂရမ်များအတွက် ယေဘုယျလျှို့ဝှက်လုပ်ဆောင်ချက်လွှာဖြစ်သော်လည်း ၀ င်ရောက်ရှိမှုများကိုကမ္ဘာနိုင်ငံသို့မရေးသားသင့်ပါ။ ၎င်းကို SORA Nexus ကိုယ်ပိုင်ဖုန်း (သို့) အီးမေးလ်ရှာဖွေရေးလို ID စီးဆင်းမှုများမှ အသုံးပြုပြီး စက်ပရိုဖိုင် တစ်ခုက app ကို မျက်နှာမူတဲ့ လမ်းကြောင်းများကို enable လုပ်တဲ့အခါမှာ ယေဘုယျ Torii ပရိုဂရမ် အကူအညီအဖြစ်လည်း ထုတ်ဖော်နိုင်သည်။

ကွင်းဆက်က မူဝါဒ cryptographic commitment value နဲ့ protocol result verification record ကို သိုလှောင်ထားတယ်။ resolver (သို့) Torii software အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင်က ပုန်းကွယ်နေတဲ့ ပရိုဂရမ်က ခွင့်ပြုထားတဲ့ ထုတ်ကုန်ကိုသာ ပြန်ပေးပြီး စာရင်းသွင်းထားတဲ့ မူဝါဒနဲ့ အပြန်အလှန် စစ်ဆေးနိုင်တဲ့ ဖောက်သည်တွေ၊ ထောက်ပံ့ရေး ကိရိယာတွေ (သို့) blockchain ledger ညွှန်ကြားချက်တွေကို မှတ်ပုံတင်တဲ့ ရလဒ်မှတ်တမ်းတစ်ခု ချိတ်ဆက်ပါတယ်။

## အမည်ပေးခြင်း {#naming}

နာမည်ခွဲခြားချက်က အရေးပါပါတယ်။

|သက်တမ်း |အဓိပ္ပါယ်|
| --- | --- |
|`ram_lfe` |ပြင်ပ hidden function abstraction: program policies, cryptographic commitment values, execution protocol result records နဲ့ protocol result verification mode တို့ကို အသုံးပြုပါ။ |
|`BFV` |Brakerski/Fan-Vercauteren ကို encrypted input RAM-LFE backends တွေနဲ့ အသုံးပြုတဲ့ homomorphic encryption scheme ပါ။ |
|`ram_fhe_profile` |Programmed encrypted execution machine အတွက် BFV သီးသန့် metadata ပါ။ ဒါက RAM-LFE ရဲ့ ဒုတိယအမည်မဟုတ်ဘူး။ |

ဒေတာပုံစံမှာ `RamLfeProgramPolicy` နှင့် `RamLfeExecutionReceipt` ရှိသည် RAM-LFE အမျိုးအစားတွေပေါ့။ BFV parameters များ၊ encrypted text data containers တွေနဲ့ hidden RAM-FHE ပရိုဂရမ်ပရိုဖိုင်ဟာ မူဝါဒတစ်ခုမှာ အသုံးပြုတဲ့ encrypted-executing backend ကိုပါ ပါဝင်ပါတယ်။

## မှတ်တမ်းတင်ချက်များ {#what-it-records}

RAM-LFE အစီအစဉ် မူဝါဒကို ကမ္ဘာအနှံ့မှာ `program_id` က မှတ်ပုံတင်ထားပြီး မူဝါဒမှာ အောက်ပါအချက်တွေ ပါဝင်ပါတယ်။

- မူဝါဒကို တက်ကြွ၊ ပိတ်ပင် (သို့) အခြားနည်းဖြင့် ပြောင်းလဲနိုင်သော ပိုင်ရှင်စာရင်း
- ဖောက်သည်များအား ကြော်ငြာထားသော backend
- `signed` သို့မဟုတ် `proof` ဖြစ်သော ပရိုဂရမ် ရလဒ် မှတ်တမ်း စစ်ဆေးမှု ပုံစံ
- ပုန်းနေတဲ့ အစီအစဉ် metadata နဲ့ evaluator လျှို့ဝှက်ချက်အတွက် cryptographic commitment value ကို
- လက်မှတ်ရေးထိုးထားတဲ့ ပရိုတိုကောလ် ရလဒ် မှတ်တမ်းများအတွက် Resolver အများသုံးသော့
- BFV ပမာဏများနှင့် `ram_fhe_profile` ကဲ့သို့သော ရွေးချယ်စရာ အများပြည်သူ လျှို့ဝှက်သွင်းမှု metadata များ။
- `active` တံဆိပ်တစ်ခုက မူဝါဒက အစီရင်ခံစာ ရလဒ် မှတ်တမ်းသစ်တွေ ထုတ်ပေးနိုင်မလားဆိုတာ ထိန်းချုပ်တယ်။

ပုန်းကွယ်သော လျှို့ဝှက်ချက်၊ ရှင်းလင်းစာသားအမှတ်တံဆိပ်တန်ဖိုးနှင့် ပုန်းကွယ်သည့်ပရိုဂရမ်ကိုယ်ခန္ဓာသည်ကမ္ဘာအခြေအနေတွင် သိမ်းထားခြင်းမရှိပါ။ ဖောက်သည်များသည် cryptographic commitment တန်ဖိုးများ, opaque cryptographic hashes, protocol result record cryptographic Hashes, ciphertexts တို့ကိုကုသသင့်သည်။ ပြီးတော့ ပရိုဂရမ်အတွက် cryptographic digests တွေကို opaque protocol values အဖြစ် လုပ်ပေးတယ်။

## နောက်ခံသတင်းများ {#backends}

လက်ရှိ RAM-LFE ထောက်ပံ့မှုက backend identifiers သုံးခုကို ဗဟိုပြုထားတာပါ။

|Backend |အသုံးပြုခြင်း |
| --- | --- |
|`hkdf-sha3-512-prf-v1` |ကတိပြုချက်ချမှတ်ထားသော PRF အကဲဖြတ်မှု။ |
|`bfv-affine-sha3-256-v1` |BFV ထောက်ပံ့ထားတဲ့ လျှို့ဝှက် အချိတ်အနှီး အကဲဖြတ်မှု ကုဒ်သွင်းထားတဲ့ မှတ်သားစရာ slot တွေမှာ။|
|`bfv-programmed-sha3-256-v1` |BFV ကိုထောက်ပံ့ထားတဲ့ ပရိုဂရမ်လုပ်တဲ့ အကောင်အထည်ဖော်မှုဟာ ကုဒ်သွင်းထားတဲ့ မှတ်ပုံတင်တွေနဲ့ မော်ရီ အကောင်အ ထည်ဖော်မှုလမ်းကြောင်းတွေပေါ်မှာပါ။ |

BFV backend ကို ပရိုဂရမ်ပြုလုပ်ထားသည်မှာ ID မူဝါဒများအတွက် အရေးကြီးသော ခေတ်မီလမ်းကြောင်းဖြစ်သည်။ ၎င်းက Wallet များကို ပုံမှန်ဝင်ရောက်မှုများကို ဒေသတွင်းတွင် ကုဒ်သွင်းခွင့်ပေးပြီး Resolver ကို အကဲဖြတ်နိုင်စေသည်။ Transaction ထဲမှာ public identifier ကိုမမြင်ဘဲနဲ့ output cryptographic hash ကို မှတ်ပုံတင်ထားတဲ့ program policy နဲ့ ချိတ်ဆက်တဲ့ protocol result record ကိုပြန်ပေးပါတယ်။

## သင်္ချာ {#math}

ဤအပိုင်းသည် လက်ရှိ RAM-LFE ကုဒ်ကအသုံးပြုသော အကောင်အထည်ဖော်မှုအဆင့် အက္ခရာကိုဖော်ပြသည်။ ဒါဟာလုံခြုံရေးသက်သေမဟုတ်ပေ။ မူဝါဒများ၊ ပရိုတိုကုတ်ရလဒ်မှတ်တမ်းများနှင့်ဖောက်သည်များသည် သဘောတူညီရန်လိုအပ်သည့် သတ်မှတ်ချက်စာရင်းတင်ခြင်းနှင့်ကုဒ်သွင်းထားသောတန်ဖိုးသတ်မှတ်ခြင်းပုံစံဖြစ်သည်။

### မှတ်ချက်တင်ခြင်း {#notation}

ခွင့်ပြုပါ။

- \(H(m)\) သည် Iroha `Hash::new(m)` ဖြစ်သည်။ `m` အပေါ် Blake2b-32 ဖြင့် တွက်ပြီး နောက်ဆုံးဘိုက်၏ အနိမ့်ဆုံးဘစ်ကို `1` သတ်မှတ်သည်။
- \(N(x)\) ဆိုသည်မှာ `x` ၏ တစ်ခုတည်းသော ပရိုတိုကုတ်စံညွှန်း Norito ကုဒ်ဖြစ်ရမည်။
- \(a \parallel b\) byte-string concatenation ကိုဆိုလိုပါတယ်။
- \(\operatorname{le64}(i)\) ဟာ လက်မှတ်မထိုးတဲ့ တစ်လုံးလုံးရဲ့ ၈ ဘိုက် အနည်းဆုံး အင်ဒီန်း ကုဒ်ဖြစ်ဖို့ပါ။
- \(s\) ပြင်ပကမ္ဘာနိုင်ငံမှာ ထိန်းသိမ်းထားတဲ့ လျှို့ဝှက်ချက် ဖြေရှင်းသူဖြစ်ဖို့။
- \(P\) ပြည်သူ့မူဝါဒ ပမာဏများ ဖြစ်စေရန်။
- \(A\) နှင့် ဆက်စပ်သော အချက်အလက်များကို တောင်းဆိုပါ။
- \(x\) ပုံမှန် input bytes သို့မဟုတ် backend ကိုအမှီပြုပြီး Norito ကုဒ်သွင်းထားတဲ့ encrypted-input data container တစ်ခုဖြစ်မယ်။

RAM-LFE သည်ဒိုမင်ခွဲခြားသော cryptographic hash များကိုအသုံးပြုသည်။ အောက်ပါ ပုံသေနည်းများသည်ဒိုမိုင်းများကိုရည်ရွယ်ချက်အရအမည်ပေးထားပြီး ၎င်းတို့၏လက်ရှိ byte string များမှာ:

|သင်္ကေတ |Domain string ကို|
| --- | --- |
|\(D_{\mathrm{policy}}\) |`iroha.ram_lfe.policy.hkdf_sha3_512_prf.v1` |
|\(D_{\mathrm{secret}}\) |`iroha.ram_lfe.policy_secret.hkdf_sha3_512_prf.v1` |
|\(D_{\mathrm{salt}}\) |`iroha.ram_lfe.hkdf_salt.hkdf_sha3_512_prf.v1` |
|\(D_{\mathrm{hkdf\_opaque}}\) |`iroha.ram_lfe.opaque_info.hkdf_sha3_512_prf.v1` |
|\(D_{\mathrm{hkdf\_receipt}}\) |`iroha.ram_lfe.receipt_info.hkdf_sha3_512_prf.v1` |
|\(D_{\mathrm{opaque}}\) |`iroha.ram_lfe.opaque_hash.hkdf_sha3_512_prf.v1` |
|\(D_{\mathrm{receipt}}\) |`iroha.ram_lfe.receipt_hash.hkdf_sha3_512_prf.v1` |
|\(D_{\mathrm{affine\_circuit}}\) |`iroha.ram_lfe.bfv_affine.circuit.v1` |
|\(D_{\mathrm{affine\_opaque}}\) |`iroha.ram_lfe.bfv_affine.opaque_hash.v1` |
|\(D_{\mathrm{affine\_receipt}}\) |`iroha.ram_lfe.bfv_affine.receipt_hash.v1` |
|\(D_{\mathrm{program\_memory}}\) |`iroha.ram_lfe.bfv_program.memory.v1` |
|\(D_{\mathrm{program\_opaque}}\) |`iroha.ram_lfe.bfv_program.opaque_hash.v1` |
|\(D_{\mathrm{program\_receipt}}\) |`iroha.ram_lfe.bfv_program.receipt_hash.v1` |
|\(D_{\mathrm{program\_digest}}\) |`iroha.ram_lfe.bfv_program.digest.v1` |
|\(D_{\mathrm{output}}\) |`iroha.ram_lfe.output_hash.v1` |
|\(D_{\mathrm{id\_opaque}}\) |`iroha.ram_lfe.identifier.opaque_hash.v1` |
|\(D_{\mathrm{id\_receipt}}\) |`iroha.ram_lfe.identifier.receipt_hash.v1` |
|\(D_{\mathrm{bfv\_keygen}}\) |`iroha.crypto.fhe.bfv.keygen.v1` |
|\(D_{\mathrm{bfv\_encrypt}}\) |`iroha.crypto.fhe.bfv.encrypt.v1` |
|\(D_{\mathrm{id\_keygen}}\) |`iroha.crypto.fhe.bfv.identifier.keygen.v1` |
|\(D_{\mathrm{id\_slot}}\) |`iroha.crypto.fhe.bfv.identifier.slot.v1` |

### မူဝါဒဆိုင်ရာ cryptographic commitment တန်ဖိုး {#policy-commitment}

မူဝါဒ cryptographic commitment value သည် အများပြည်သူ၏ parameters များနှင့် hidden resolver လျှို့ဝှက်ချက်များကို backend တစ်ခုသို့ ချိတ်ဆက်ပေးသည်။ ပထမဦးဆုံးအားဖြင့်, လျှို့ဝ secret ကို cryptographically သီးခြားချိတ်ဆက်ထားသည်:

$$
C_s = H(D_{\mathrm{secret}} \parallel s)
$$

အဲဒီနောက်မှာ မူဝါဒရဲ့ အပြည့်အစုံကို ကုဒ်သွင်းလိုက်ပါတယ်။

$$
T_{\mathrm{policy}} = N(\mathrm{backend}, P, C_s)
$$

ပြီးတော့ ထုတ်ဝေထားတဲ့ မူဝါဒရဲ့ cryptographic hash ကတော့:

$$
\mathrm{policy\_hash} =
H(D_{\mathrm{policy}} \parallel T_{\mathrm{policy}})
$$

ချိတ်ဆက်ထားသော `PolicyCommitment` သည်:

$$
(\mathrm{backend}, \mathrm{policy\_hash}, P)
$$

အဆင့်သတ်မှတ်ခြင်းသည် ဆော့ဝဲလုပ်ဆောင်မှု ပတ်ဝန်းကျင် လျှို့ဝှက်ချက်မှ အလားတူတန်ဖိုးကိုပြန်လည်တွက်ချက်သည်။ ပြန်လည်တွက်ထားတဲ့ cryptographic hash ကွဲပြားပါက, အဆင့်သတ်မှတ်မှုက cryptographic commitment value မညီမျှမှုကြောင့် ကျရှုံးသွားသည်။

### HKDF-SHA3-512 နောက်ခံစနစ် {#hkdf-sha3-512-backend}

`hkdf-sha3-512-prf-v1` အတွက်ထွက်ပေါက်သည် ပုံမှန်ဝင်ရောက်မှုတစ်ခုတည်းဖြစ်သော်လည်း opaque identifier နှင့် protocol ရလဒ်မှတ်တမ်း cryptographic hash များသည် လျှို့ဝှက်ချိတ်ဆက်ထားသော PRF ထွက်ပေါက်များဖြစ်သည်။

တောင်းဆိုချက်စာရင်းက-

$$
T_{\mathrm{req}} =
N(\mathrm{policy\_hash}, P, A, x)
$$

HKDF ဆားတန်ဖိုးနှင့် ကျပန်းသဏ္ဌာန်တူ သော့တို့မှာ အောက်ပါအတိုင်းဖြစ်သည်။

$$
\mathrm{salt} = D_{\mathrm{salt}} \parallel \mathrm{policy\_hash}
$$

$$
\mathrm{PRK} = \operatorname{HKDF\text{-}Extract}_{\mathrm{SHA3\text{-}512}}
(\mathrm{salt}, s)
$$

opaque ပစ္စည်းကို ကျယ်ပြန့်ပြီး hashed:

$$
m_o =
\operatorname{HKDF\text{-}Expand}_{\mathrm{SHA3\text{-}512}}
(\mathrm{PRK}, D_{\mathrm{hkdf\_opaque}} \parallel T_{\mathrm{req}}, 32)
$$

$$
\mathrm{opaque\_id} =
H(D_{\mathrm{opaque}} \parallel m_o)
$$

protocol ရလဒ် မှတ်တမ်းတင်မှု ပစ္စည်းက opaque id ကို ထပ်ပြီး ချိတ်ဆက်ပေးပါတယ်။

$$
m_r =
\operatorname{HKDF\text{-}Expand}_{\mathrm{SHA3\text{-}512}}
(\mathrm{PRK},
D_{\mathrm{hkdf\_receipt}} \parallel T_{\mathrm{req}}
\parallel \mathrm{opaque\_id}, 32)
$$

$$
\mathrm{receipt\_hash} =
H(D_{\mathrm{receipt}} \parallel m_r \parallel \mathrm{opaque\_id})
$$

Backend ကပြန်လာတယ်

$$
(\mathrm{output}, \mathrm{opaque\_id}, \mathrm{receipt\_hash})
= (x, \mathrm{opaque\_id}, \mathrm{receipt\_hash})
$$

### BFV ထုံးစံ {#bfv-primer}

BFV သည် ကျော့ကွင်းအခြေခံ homomorphic encryption scheme တစ်ခုဖြစ်သည်။ "homomorphic" ဆိုသည်မှာ ပရိုဂရမ်တစ်ခုသည် encrypted values များကိုထည့်သွင်းနိုင်ပြီး မြှောက်နိုင်ခြင်းဖြစ်ပြီး decryption ပြီးနောက် plaintext တန်ဖိုးများပေါ်တွင် additions နှင့် multiplications များကိုလုပ်ခဲ့ပါကတူညီသော ရလဒ်ကိုရရှိနိုင်သည်။

RAM-LFE အတွက်တော့ BFV ကို encrypted input mechanism အဖြစ် အသုံးပြုပါတယ်။

1. ငွေကြေးအိတ်ဟာ ဖုန်းနံပါတ် (သို့) အီးမေးလ်လိပ်စာလို ပုဂ္ဂလိကတန်ဖိုးကို ပုံမှန်ဖြစ်စေတယ်။
2. ပိုက်ဆံအိတ်က ဘိုင်က်တွေကို အလုံးစုံပေါက်လေးတွေအဖြစ် ပြောင်းပေးတယ်။
3. နေရာတစ်ခုစီကို အမည်ဖြေရှင်းပေးသူ၏ BFV အများသုံးသော့ဖြင့် စာဝှက်သည်။
4. Resolver ဆော့ဖ်ဝဲ အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင်က ဒီကုဒ်စာသားတွေအပေါ် ပုန်းကွယ်နေတဲ့ အစီအစဉ်ကို အကဲဖြတ်တယ်။
5. ဆော့ဖ်ဝဲ အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင်က ပုန်းကွယ်နေတဲ့ အစီအစဉ်ထုတ်ကုန်နဲ့ လက်မှတ်တွေကိုသာ ဖြေရှင်းပေးတယ် (သို့) Protocol ရလဒ် မှတ်တမ်းတစ်ခု သက်သေပြတယ်။

BFV အမွတ္ (၁၀) ကို ေျဖရွင္းရန္ လိုအပ္ပါက အိုင်ဒီတီဖိုင်ဘိုက်များနှင့် အသေးစား modular computations များထက် floating point model inference ကို။ Iroha current ကို BFV အသုံးပြုမှု, သွယ်ဝှက် slot တစ်ခုစီကို scalar တန်ဖိုး module ကိုဆောင်ထားသည် \(t\), Cyphertext itself lives modulo a much larger integer ကို \(q\). အကြားက ကွာဟချက် \(q\) နှင့် \(t\) encryption နဲ့ homomorphic operations တွေက ဖန်တီးတဲ့ ဆူညံသံအတွက် decryption room ပေးတယ်။

BFV ကုဒ်စာသားမှာ polynomial အစိတ်အပိုင်း နှစ်ခုရှိပါတယ်။

$$
c=(c_0,c_1)
$$

လျှို့ဝှက်သော့က နောက်ထပ် polynomial \(s_k\) ပါ။ decryption က အောက်ပါ အစိတ်အပိုင်းတွေကို ပေါင်းစပ်ပေးပါတယ်။

$$
v = c_0 + c_1s_k
$$

\(v\) သည် scaleed plaintext နှင့် နီးစပ်သည်။ Rounding က plaintext ကိုက်ညီမှု modulo \(t\) ကိုပြန်လည်ရရှိစေသည်။ အသုံးဝင်သော ဂုဏ်သတ္တိက ciphertext လုပ်ဆောင်ချက်များသည်ဤဖွဲ့စည်းမှုကို ထိန်းသိမ်းထားခြင်းဖြစ်သည်။

|ရိုးရှင်းတဲ့ လုပ်ဆောင်ချက် |ကုဒ်စာသား လုပ်ဆောင်ချက် |
| --- | --- |
|\(m+n\) |ကုဒ်စာသား အစိတ်အပိုင်းတွေ ထည့်ပါ။ |
|\(m+\alpha\) |\(c_0\) ကို scale လုပ်ထားတဲ့ plaintext ကိန်းသေကို ထည့်ပါ။ |
|\(\alpha m\) |စာလုံးဝှက်စာသား အစိတ်အပိုင်း နှစ်ခုစလုံးကို \(\alpha\) နဲ့ scale လုပ်ပါ။ |
|\(mn\) |ciphertext polynomials တွေကို မြှောက်ပြီး ပြန်ချဲ့လိုက်၊ နောက်ပြန်တန်းတင်လိုက်|

မြှောက်ခြင်းသည် စျေးကြီးသော လုပ်ငန်းစဉ်ဖြစ်သည်။ နှစ်ခုပါဝင်သော ကုဒ်စာသားများ၏ ထုတ်ကုန်တစ်ခုက သဘာဝအတိုင်း \(1\), \(s_k\) နှင့် \(s_k^2\) ဖြင့် decrypts လုပ်သည့် သုံးခုပါဝင်သောကုဒ်စာသားကို ဖန်တီးသည်။ Relinearization သည် \(s_k^2\) စာလုံးကို ပုံမှန် ၂ ဖွဲ့သော ကုဒ်စာသားအဖြစ် ပြန်လည်ထည့်ရန် ထုတ်ဝေထားသည့် အကဲဖြတ်ချက် သော့ကို အသုံးပြုသည်။ ထိုနည်းဖြင့် နောက်ပိုင်းတွင် ထပ်ပေါင်းခြင်းများနှင့် မြှင့်တင်မှုများကို တူညီသော ကုဒ် စာသားပုံစံဖြင့် ထိန်းသိမ်းနိုင်သည်။

BFV သည်လည်း "leveled" ဖြစ်သည် - ကုဒ်သွင်းထားသော လုပ်ဆောင်ချက်တိုင်းမှာ ဆူညံမှု ဘတ်ဂျက်တစ်ချို့ကို စားသုံးသည်။ ဤလုပ်ဆောင်မှုက ဒီဘတ်ဂျက်ကို အသစ်ပြန်လည်ဆန်းသစ်ဖို့ ciphertexts ကို bootstrap မလုပ်ပါ။ ဒီအစား, RAM-LFE ကသေးငယ်တဲ့ `ram_fhe_profile` ကိုထုတ်ဝေပြီးသတ်မှတ်ထားတဲ့ ပုန်းကွယ်သောပရိုဂရမ်ပုံစံတစ်ခုသာလက်ခံသည်။ အဆိုပါ parameters set ၏ supported depth အတွင်းတွင်အကဲဖြတ်မှုကိုထိန်းသိမ်းထားသည်။ လက်ရှိပရိုဂရမ်ပြုလုပ်ထားသော profile သည် fixed register count, fixed memory-lane count နှင့် programmed step တစ်ခုလျှင် အများဆုံး ciphertext-ciphertext မြှောက်ခြင်းများကိုခွင့်ပြုပါသည်။

RAM-LFE ဒီဇိုင်းမှာ BFV သည်ပရော်ဖက်ရှင်နယ် blockchain လက်ဂျာဒေတာများမှ client input ကိုဖုံးကွယ်ထားပြီး ငွေပေးချေမှု (သို့မဟုတ်) လမ်းကြောင်းအကျိုးစီးပွားကိုသာမြင်သော လေ့လာသူများထံမှပါ။ ဆိုလိုတာကကွင်းဆက်သည် အလိုလိုကုဒ်သွင်းထားတဲ့ အစီအစဉ်များကို ကိုယ်တိုင်လုပ်ဆောင်တာမဟုတ်ဘူး။ Torii resolver ဆော့ဖ်ဝဲ အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင်သည် BFV လျှို့ဝှက်ပစ္စည်းကို ပိုင်ဆိုင်နေဆဲဖြစ်ပြီး၊ ဖွဲ့စည်းထားသော ပုန်းကွယ်သော အစီအစဉ်ကို အကဲဖြတ်ပြီး ခွင့်ပြုချက်ရှိ output ကို dekrypt လုပ်ပြီး ရလဒ်ကို သက်သေပြသည်။ blockchain ledger ကနောက်မှာ on-chain မူဝါဒ cryptographic commitment တန်ဖိုးနဲ့အထောက်အထားကိုစစ်ဆေးပြီး အများပြည်သူ key (သို့မဟုတ်) proof metadata ကိုဖြေရှင်းတယ်။

Identifier အသုံးပြုမှု ကိစ္စက ရည်ရွယ်ချက်အရ ရိုးရှင်းတဲ့ ကိုယ်စားပြုချက်ကို ရွေးချယ်တယ်။ ပုံမှန်လုပ်ထားတဲ့ string ကို အောက်ပါအတိုင်း ကုဒ်သွင်းထားတာပါ။

```text
[length, byte_0, byte_1, ..., byte_n, 0, 0, ...]
```

အစိတ်အပိုင်းတိုင်းကို ၎င်း၏ ကိုယ်ပိုင် BFV scalar ciphertext အဖြစ် encrypt လုပ်ထားသည်။ ထိုပုံစံက normalization နှင့် data container validation ကို explicit လုပ်ပေးပြီး wallet များကို တည်ဆောက်နိုင်စေပါသည်။ သမားရိုးကျ parameters မှ encrypted request များကို, နှင့် Resolver ကိုတည်ငြိမ်သော protocol ရလဒ်မှတ်တမ်း transcript ကိုညီမျှ encrypt input တွေကို canonicalize လုပ်ခွင့်ပေးသည်။

### BFV လက်စွပ်ပုံစံ {#bfv-ring-model}

BFV backends တွေမှာ negacyclic polynomial ring ကို သုံးပါတယ်။

$$
R_q = \mathbb{Z}_q[X] / (X^n + 1)
$$

ပြီးတော့ ရိုးရှင်းတဲ့ စာသားကြိုး:

$$
R_t = \mathbb{Z}_t[X] / (X^n + 1)
$$

ဘယ်နေရာမှာ:

- \(n\) သည် `polynomial_degree` ဖြစ်သည်၊ စွမ်းအား ၂
- \(q\) သည် `ciphertext_modulus` ဖြစ်သည်။
- \(t\) သည် `plaintext_modulus` ဖြစ်သည်။
- \(q > t\) နှင့် \(t \mid q\)
- \(\Delta = q/t\)
- \(B = 2^{\mathrm{decomposition\_base\_log}}\)

Plaintext ကော်ဖစ်ကိန်း vectors တွေကို ကော်ဖိတ်ကိန်းတစ်ခုစီကို scale လုပ်ပြီး ကုဒ်သွင်းပေးပါတယ်။

$$
\operatorname{EncPlain}(m)_i = \Delta m_i \bmod q
$$

decryption center-lifts ကို coefficient တစ်ခုစီကို:

$$
v = c_0 + c_1 s_k \in R_q
$$

နောက်ပြီး \(R_t\) သို့ ပြန်လည်ထည့်သွင်းပါ

$$
\operatorname{Dec}(c)_i =
\left\lfloor \frac{t \cdot \operatorname{center}_q(v_i)}{q}
\right\rceil \bmod t
$$

ဒီမှာ \(s_k\) အဲဒါက BFV လျှို့ဝှက်သော့ polynomial အပြင်ဘက်မဟုတ်ဘဲ RAM-LFE resolver လျှို့ဝှက်ချက် \(s\).

### BFV အဓိကမျိုးဆက် {#bfv-key-generation}

စာဝှက်ထားသော အမှတ်အသားထည့်သွင်းချက်အတွက် အမည်ဖြေရှင်းပေးသူ၏ လျှို့ဝှက်တန်ဖိုးနှင့် တွဲဖက်ဒေတာ တူညီလျှင် BFV သော့ဖန်တီးရန် ဒေတာလည်း တူညီသည်။

$$
\sigma_{\mathrm{id}} =
H(D_{\mathrm{id\_keygen}} \parallel A \parallel s)
$$

BFV RNG ကို အောက်ပါအတိုင်း မျိုးစေ့စိုက်ပါ။

$$
\operatorname{ChaCha20Rng}(H(D_{\mathrm{bfv\_keygen}} \parallel \sigma_{\mathrm{id}}))
$$

အဓိက generator နမူနာများ:

- \(s_k \in \{-1,0,1\}^n\) ကို Modulo \(q\) အဖြစ် တင်ပြထားသည်။
- \(a \leftarrow R_q\) တစ်ပုံစံတည်း
- \(e \in \{-1,0,1\}^n\)

အများသုံး သော့က-

$$
\mathrm{pk}=(b,a),\qquad b = -a s_k - e \pmod q
$$

\(R_q\) ထဲက ကြိုးထုတ်ကုန်အဖြစ် \(s_k^2\) ကို ပြန်လည်ချိတ်ဆက်ရန်။ အခြေခံ-\(B\) ဂဏန်းတိုင်းအတွက် \(j\) အတွက်၊ အသေးစားဖြန့်ဝေမှုမှ နမူနာ \(a_j\) ကို တစ်ပုံစံတည်းနဲ့ \(e_j\) ကို ထုတ်ယူပြီးနောက် ဖော်ပြပါ:

$$
\mathrm{rlk}_j=(b_j,a_j),\qquad
b_j = -a_j s_k - e_j + B^j s_k^2 \pmod q
$$

ပြည်သူလူထု BFV မူဝါဒ metadata ပါရှိသည် \((n,q,t,B)\), အများသုံး သော့၊ `max_input_bytes`. နိုင်ငံတကာ BFV လျှို့ဝှက် key နဲ့ မျဉ်းဖြောင့်ပုံစံ ပြန်ပြောင်းရန် သော့ တွေကို Resolver software execution environment ထဲမှာ ထားပါ။

### BFV ကုဒ်သွင်းခြင်းနှင့် လုပ်ဆောင်ချက်များ {#bfv-encryption-and-operations}

Plaintext polynomial \(m\) ကို encrypt လုပ်ဖို့ အကောင်အထည်ဖော်မှု မျိုးစေ့က နောက်ထပ် ChaCha20 RNG တစ်ခုကို:

$$
H(D_{\mathrm{bfv\_encrypt}} \parallel \mathrm{seed})
$$

\(u,e_1,e_2 \in \{-1,0,1\}^n\) ကို နမူနာယူပြီး တွက်ချက်တယ်။

$$
c_0 = b u + e_1 + \operatorname{EncPlain}(m) \pmod q
$$

$$
c_1 = a u + e_2 \pmod q
$$

စာလုံးပေါင်းက \(c=(c_0,c_1)\) ပါ။

ဟိုမိုမော်ဖစ် ပေါင်းထည့်ခြင်းသည် အစိတ်အပိုင်းဆိုင်ရာ အသိပညာရှိသည်:

$$
c+d=(c_0+d_0,\ c_1+d_1)\pmod q
$$

ကိန်းမြှောက်ဖော် သုညနေရာတွင် မူရင်းကိန်းတန်ဖိုး \(\alpha\) ကို ပေါင်းထည့်ပါက \(c_0\) သာ ပြောင်းလဲသည်။

$$
c+\alpha = (c_0 + \Delta\alpha,\ c_1)\pmod q
$$

Plaintext scalar \(\alpha\) ဖြင့် မြှောက်ခြင်းအားဖြင့် အစိတ်အပိုင်း နှစ်ခုစလုံးကို ကျယ်ပြန့်စေသည်-

$$
\alpha c = (\alpha c_0,\ \alpha c_1)\pmod q
$$

\(c=(c_0,c_1)\) နှင့် \(d=(d_0,d_1)\) စာလုံးနှစ်ခုအတွက်၊ စာလုံးပေါင်းမြှောက်ခြင်းသည် ပထမဦးဆုံးအားဖြင့် အရွယ်အစား သုံးခုရှိစာလုံးပေါင်းကို တွက်ချက်ပြီး ကော်ဖိုင်နန်းတစ်ခုစီကို \(t/q\) ဖြင့် ပြန်လည်ကျယ်ပြန့်စေသည်။

$$
\tilde c_0 = \left\lfloor \frac{t(c_0 d_0)}{q} \right\rceil \bmod q
$$

$$
\tilde c_1 =
\left\lfloor \frac{t(c_0 d_1 + c_1 d_0)}{q} \right\rceil \bmod q
$$

$$
\tilde c_2 = \left\lfloor \frac{t(c_1 d_1)}{q} \right\rceil \bmod q
$$

အထက်ပါထုတ်ကုန်အားလုံးသည် \(R_q\) တွင်နေဂါသကလစ်ကြိုးထုတ်ကုန်များဖြစ်ပါသည်။ ထို့နောက် \(\tilde c_2\) ကိုအခြေခံ-\(B\) များစွာကိန်းများအဖြစ်ခွဲခြားသည်။

$$
\tilde c_2 = \sum_j B^j u_j
$$

နောက်ပြီး ပြန်လည်ချိတ်ဆက်ထားပါတယ်

$$
c'_0 = \tilde c_0 + \sum_j u_j b_j \pmod q
$$

$$
c'_1 = \tilde c_1 + \sum_j u_j a_j \pmod q
$$

ရလဒ်က နှစ်ခုပါဝင်တဲ့ BFV ကုဒ်စာပေပါ။

### Identifier Ciphertext ဒေတာအိုး {#identifier-ciphertext-envelope}

ID input byte string ကို:

$$
x=(x_0,\ldots,x_{\ell-1})
$$

scalar slots တွေမှာ ကုဒ်သွင်းထားပါတယ်

$$
m_0 = \ell
$$

$$
m_{i+1}=x_i,\qquad 0 \le i < \ell
$$

`max_input_bytes + 1` အထိရှိပြီး ကျန်တဲ့ slot တွေအားလုံးဟာ သုညပါ။ scalar slot တစ်ခုစီကို coefficient-zero plaintext polynomial \([m_i]\) အဖြစ် encrypt လုပ်ထားတာပါ။

$$
\sigma_i =
H(D_{\mathrm{id\_slot}} \parallel \mathrm{seed} \parallel \operatorname{le64}(i))
$$

ကုဒ်သွင်းထားတဲ့ ID အချက်အလက် ကွန်တိန်နာက-

$$
(\operatorname{BFV.Enc}_{\mathrm{pk}}([m_0];\sigma_0),\ldots,
\operatorname{BFV.Enc}_{\mathrm{pk}}([m_M];\sigma_M))
$$

\(M=\mathrm{max\_input\_bytes}\) ရှိသည်။

### BFV အဖိုင်း နောက်ခံစနစ် {#bfv-affine-backend}

`bfv-affine-sha3-256-v1` အတွက်တော့ ဆော့ဝဲ အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင်က ပထမဦးဆုံး BFV အဓိကပစ္စည်းကို \(s\) နဲ့ \(A\) တို့ကနေ ထုတ်ယူပါတယ်။ ရယူထားတဲ့ အများပြည်သူ ပမာဏတွေဟာ လိပ်စာပေါ်မှာ လျှို့ဝှက်ချက်နဲ့ ချိတ်ဆက်ထားတဲ့ အများပြည်သူပမာဏတွေနဲ့ အတိအကျ ကိုက်ညီဖို့လိုတယ်။

ချောမွေ့တဲ့ ပတ်လမ်းမျိုးစေ့က-

$$
\sigma_{\mathrm{affine}} =
H(D_{\mathrm{affine\_circuit}} \parallel s
\parallel \mathrm{policy\_hash} \parallel A)
$$

ဒီမျိုးစေ့ကနေ ဆော့ဝဲ အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင် နမူနာများ, modulo \(t\), 32-တန်း affine circuit ကို:

$$
y_j = b_j + \sum_i w_{j,i} m_i \pmod t,
\qquad 0 \le j < 32
$$

ဘယ်မှာ \(m_i\) Homeomorphically ဆိုရင် စာလုံးပေါင်းတွေအပေါ် တူညီတဲ့တန်ဖိုးကို တွက်ချက်တယ်။

$$
C_j = b_j + \sum_i w_{j,i} C_i
$$

Resolver က \(C_j\) တစ်ခုစီကို decrypt လုပ်ပေးပြီး နောက်ဆက်တွဲ plaintext ကိုက်ညီချက်အားလုံးကို သုညဖြစ်ဖို့ တောင်းဆိုကာ coefficient-zero တန်ဖိုးတွေကို byte အဖြစ်ပြောင်းပေးပြီး form တွေမှာ:

$$
O=(y_0,\ldots,y_{31})
$$

အဲဒီနောက်မှာ

$$
\mathrm{opaque\_id} =
H(D_{\mathrm{affine\_opaque}}
\parallel \mathrm{policy\_hash} \parallel O)
$$

$$
\mathrm{receipt\_hash} =
H(D_{\mathrm{affine\_receipt}}
\parallel \mathrm{policy\_hash} \parallel O
\parallel \mathrm{opaque\_id})
$$

### BFV ပရိုဂရမ်လုပ်ထားတဲ့ Backend {#bfv-programmed-backend}

`bfv-programmed-sha3-256-v1` အတွက် အများပြည်သူသတ်မှတ်ချက်များမှာ BFV မှတ်သားရေးကုဒ်သွင်းခြင်းသတ်မှတ်ချက်တွေနဲ့ လျှို့ဝှက်ပရိုဂရမ်အတွက် cryptographic digest value ကို ထည့်သွင်းထားတယ်။

$$
\mathrm{program\_digest}
= H(D_{\mathrm{program\_digest}} \parallel N(\mathrm{program}))
$$

လက်ရှိ RAM-FHE ပရိုဖိုင်သည်:

|ကွင်း |တန်ဖိုး |
| --- | --- |
|`profile_version` | `1` |
|`register_count` | `4` |
|`memory_lane_count` | `32` |
|`ciphertext_mul_per_step` | `1` |
|`encrypted_input_mode` |`resolver_canonicalized_envelope_v1` |
|`min_ciphertext_modulus` | \(2^{52}\) |

Torii သို့တင်သွင်းသော plaintext input ကို BFV data container တစ်ခုတည်းထဲတွင် executing မတိုင်မီ encrypt လုပ်ထားသည်။ server-side encryption အတွက် deterministic seed ကတော့:

$$
H(
\texttt{"iroha.ram\_lfe.execute.plaintext\_bfv.v1"}
\parallel N(\mathrm{program\_id}) \parallel x
)
$$

ပြင်ပမှပေးသွင်းသော encrypted input များအတွက်, resolver သည် identifier data container ကို decrypt လုပ်ပြီး executing မလုပ်မီမှာ deterministic data container သို့ ပြန်လည် encrypt လုပ်သည်။ ထို canonicalization က protocol ရလဒ် မှတ်တမ်း cryptographic hashes ကို semantically တူညီသော BFV ciphertext တွေတွင် တည်ငြိမ်စေသည်။

ပထမဦးဆုံး encrypted memory execution paths တွေကို အောက်ပါကနေ ရယူထားပါတယ်

$$
\sigma_{\mathrm{mem}} =
H(D_{\mathrm{program\_memory}} \parallel s
\parallel \mathrm{policy\_hash} \parallel A
\parallel \operatorname{le64}(0))
$$

စီမံခန့်ခွဲမှုလမ်းကြောင်း (၃၂) တစ်ခုစီအတွက် Software Execution Environment နမူနာများ \(r_j \in [0,t)\) a ကို သိုလှောင်တယ်။ BFV encrypt text ကို encrypt လုပ်ခြင်း \(r_j\). အဲဒီနောက်မှာ ပုန်းကွယ်နေတဲ့ ပရိုဂရမ်က ကုဒ်သွင်းထားတဲ့ မှတ်ပုံတင်များနဲ့ ကုဒ်သွင်းထားသော မှတ်ဉာဏ်ကို အကောင်အထည်ဖော်ပါတယ်။

|ညွှန်ကြားချက်|အက္ခရာ |
| --- | --- |
|`LoadInput(dst, i)` |\(R_{\mathrm{dst}} \leftarrow C_i\) |
|`LoadState(dst, j)` |\(R_{\mathrm{dst}} \leftarrow S_j\) |
|`StoreState(j, src)` |\(S_j \leftarrow R_{\mathrm{src}}\) |
|`LoadConst(dst, a)` |\(R_{\mathrm{dst}} \leftarrow \operatorname{Enc}(a)\) |
|`Add(dst, a, b)` |\(R_{\mathrm{dst}} \leftarrow R_a + R_b\) |
|`AddPlain(dst, src, a)` |\(R_{\mathrm{dst}} \leftarrow R_{\mathrm{src}} + a\) |
|`SubPlain(dst, src, a)` |\(R_{\mathrm{dst}} \leftarrow R_{\mathrm{src}} - a\) |
|`MulPlain(dst, src, a)` |\(R_{\mathrm{dst}} \leftarrow aR_{\mathrm{src}}\) |
|`Mul(dst, a, b)` |\(R_{\mathrm{dst}} \leftarrow R_aR_b\), ပြီးရင် ပြန်တန်းတင်လိုက်ပါ။|
|`SelectEqZero(dst, cond, z, nz)` |\(R_{\mathrm{cond}}\) ကို decrypt လုပ်ပါ။ သုညရှိရင် \(R_z\) ကိုရွေးပါ၊ မဟုတ်ရင်တော့ \(R_{nz}\). |
|`Output(src)` |\(R_{\mathrm{src}}\) ကို output register စာရင်းထဲ ထည့်သွင်းပါ။ |

ညွှန်ကြားချက်အစဉ် ပြီးဆုံးလျှင် အမည်ဖြေရှင်းပေးသူက ရလဒ်မှတ်ပုံတင်အကွက်တစ်ခုစီ၏ စာဝှက်ကို ဖြေပြီး အညွှန်းသုညရှိ ကိန်းမြှောက်ဖော်ကို ဘိုက်တစ်ခုအဖြစ် ပြောင်းသည်။ ထို့နောက် ထိုဘိုက်များကို အစဉ်လိုက် ဆက်သည်။

$$
O = \operatorname{bytes}(\operatorname{Dec}(R_{o_0})_0,\ldots,
\operatorname{Dec}(R_{o_k})_0)
$$

ယေဘုယျ ပရိုဂရမ်ပြု backend cryptographic hash များမှာ:

$$
\mathrm{opaque\_hash} =
H(D_{\mathrm{program\_opaque}}
\parallel \mathrm{policy\_hash} \parallel O)
$$

$$
\mathrm{receipt\_hash}_{\mathrm{program}} =
H(D_{\mathrm{program\_receipt}}
\parallel \mathrm{policy\_hash} \parallel O
\parallel \mathrm{opaque\_hash})
$$

ပုံသေ အမှတ်အသားညွှန်ကြားချက် အစဉ် မှာ input slot ၆၄ ခုရှိပါတယ်။ slot တစ်ခုစီအတွက် \(i\) input slot ကို load လုပ်ပြီး memory execution lane \(i \bmod 32\) ကို loads လုပ်ပြီး add လုပ်ပြီး result ကို output လုပ်ပေးပါတယ်။

$$
R_0 \leftarrow C_i,\qquad
R_1 \leftarrow S_{i\bmod 32},\qquad
R_2 \leftarrow R_0 + R_1,\qquad
\operatorname{Output}(R_2)
$$

### Output cryptographic hashs နှင့် protocol ရလဒ် မှတ်တမ်းများ {#output-hashes-and-receipts}

အထွေထွေ RAM-LFE အကောင်အထည်ဖော်မှု ပရိုတိုကော ရလဒ် မှတ်တမ်းသည် raw output ကိုလက်မှတ်မထိုးဘဲ output cryptographic hash ကိုလက်မှတ်ထိုးသည်။

$$
\mathrm{output\_hash} =
H(D_{\mathrm{output}} \parallel O)
$$

Torii RAM-LFE အကောင်အထည်ဖော်ရေးပရိုဂရမ် ရလဒ်မှတ်တမ်းများအတွက်၊ ဆက်စပ်သောဒေတာသည် single protocol-standard program identifier bytes ဖြစ်ပါသည်။

$$
A = N(\mathrm{program\_id})
$$

$$
\mathrm{associated\_data\_hash}=H(A)
$$

လက်မှတ်ထိုးထားတဲ့ ပရိုတိုကောလ် ရလဒ် မှတ်တမ်း အသုံးဝင်မှု ဝန်ဆောင်မှုက-

$$
R =
(\mathrm{program\_id},
\mathrm{program\_digest},
\mathrm{backend},
\mathrm{verification\_mode},
\mathrm{output\_hash},
\mathrm{associated\_data\_hash},
\mathrm{executed\_at\_ms},
\mathrm{expires\_at\_ms})
$$

`signed` mode အတွက်:

$$
\mathrm{attestation} =
\operatorname{Sign}_{\mathrm{resolver}}(N(R))
$$

စစ်ဆေးခြင်းသည် `resolver_public_key` ဖြင့် လက်မှတ်ကိုစစ်ဆေးပြီး ဤညီမျှမှုအားလုံးမှာ မပါက ပရိုတိုကောလစ် ရလဒ် မှတ်တမ်းကို ငြင်းပယ်သည်-

$$
R.\mathrm{program\_id} = \mathrm{policy.program\_id}
$$

$$
R.\mathrm{backend} = \mathrm{policy.backend}
$$

$$
R.\mathrm{verification\_mode} = \mathrm{policy.verification\_mode}
$$

$$
R.\mathrm{program\_digest} =
\mathrm{policy.public\_parameters.hidden\_program\_digest}
$$

$$
R.\mathrm{associated\_data\_hash} =
H(N(\mathrm{policy.program\_id}))
$$

ခေါ်သုံးသူက `output_hex` ပေးထားလျှင် စစ်ဆေးသူက အောက်ပါတို့ကိုပါ စစ်ဆေးသည်။

$$
H(D_{\mathrm{output}} \parallel \operatorname{bytes}(\mathrm{output\_hex}))
= R.\mathrm{output\_hash}
$$

`proof` mode အတွက် သက်သေခံချက်မှာ လက်မှတ်အစား အထောက်အထား အချက်အလက် ကွန်တိန်နာ ပါပါတယ်။ စစ်ဆေးချက်က အထောက်အထား backend, circuit id, public-input schema တွေကို စစ်ဆေးတယ်။ cryptographic hash၊ verifying-key cryptographic Hash နဲ့ exposed public instances တို့ဟာ proof verifier metadata နဲ့ encoded receipt-payload cryptographic hashtag တွေနဲ့ ကိုက်ညီပါတယ်။

$$
h_R = H(N(R)) = (h_0,\ldots,h_{31})
$$

မျှော်မှန်းထားသော အများပြည်သူ instance များမှာ element တစ်ခုပါတဲ့ column လေးခုဖြစ်ပါတယ် Column \(j\) မှာ bytes \(h_{8j}\ldots h_{8j+7}\) ပါပြီး နောက်မှာ zero byte ၂၄ ခုရှိပါတယ်

$$
\mathrm{instance}_j =
h_{8j}\parallel\cdots\parallel h_{8j+7}\parallel 0^{24},
\qquad 0 \le j < 4
$$

### Identifier ပရိုဂျက်ခြင်း {#identifier-projection}

Identifier Resolution သည် user-facing opaque account identifier အဖြစ် generic backend `opaque_hash` ကို အသုံးပြုခြင်းမရှိပါ။ ၎င်းသည် RAM-LFE output cryptographic hash ကို identifier-specific domains များမှတစ်ဆင့် ပရိုဂျက်လုပ်သည်။

$$
\mathrm{opaque\_id}_{\mathrm{id}} =
H(D_{\mathrm{id\_opaque}}
\parallel N(\mathrm{program\_id})
\parallel \mathrm{output\_hash})
$$

$$
\mathrm{receipt\_hash}_{\mathrm{id}} =
H(D_{\mathrm{id\_receipt}}
\parallel N(\mathrm{program\_id})
\parallel \mathrm{output\_hash}
\parallel \mathrm{opaque\_id}_{\mathrm{id}})
$$

`IdentifierResolutionReceipt` သည် ပိုမြင့်မားသော အသုံးဝင်ဝန်ပိုးကို လက်မှတ်ထိုးသည်-

$$
I =
(\mathrm{policy\_id},
R,
\mathrm{opaque\_id}_{\mathrm{id}},
\mathrm{receipt\_hash}_{\mathrm{id}},
\mathrm{uaid},
\mathrm{account\_id})
$$

လက်မှတ်ရေးထိုးထားတဲ့ Identifier Protocol ရလဒ် မှတ်တမ်းများအတွက်-

$$
\mathrm{attestation} =
\operatorname{Sign}_{\mathrm{resolver}}(N(I))
$$

`ClaimIdentifier` သည် လက်မှတ် (သို့) အထောက်အထားသည် သက်ရောက်မှုရှိသည့်အခါသာ ပရိုဂရမ် ရလဒ် မှတ်တမ်းကိုလက်ခံသည်၊ ထည့်သွင်းထားသော RAM-LFE အကောင်အထည်ဖော်မှု အသုံးဝင်ဝန်ဆောင်မှုသည် ရည်ညွှန်းသော အစီအစဉ်မူဝါဒနှင့် ကိုက်ညီပြီး `uaid` နှင့် `account_id` တို့သည် တောင်းဆိုနေသော ချုပ်ကိုင်မှုဖြစ်သည်။

## အကောင်အထည်ဖော်မှု စီးဆင်းမှု {#execution-flow}

အထွေထွေ RAM-LFE အကောင်အထည်ဖော်မှုမှာ အောက်ပါပုံစံရှိသည်-

1. အုပ်ချုပ်မှု (သို့) လုပ်ငန်းရှင် မှတ်ပုံတင် `RamLfeProgramPolicy`
2. ပိုင်ရှင်က မူဝါဒကို တက်ကြွစေတယ်။
3. ဖောက်သည်က Torii မှ အများပြည်သူရေးရာ metadata ကိုဖတ်တယ်။
4. Client က Resolver ကို input form တစ်ခုကို အတိအကျတင်ပေးတယ်၊ plaintext `input_hex` ဒါမှမဟုတ် encrypted BFV input data container ပါ။
5. ဆော့ဖ်ဝဲ အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင်က ပုန်းနေတဲ့ပရိုဂရမ်ကို အကဲဖြတ်ပြီး ပြန်ပို့တယ်။ `output_hex`, `output_hash`, `opaque_hash`, `receipt_hash`, နှင့် a `RamLfeExecutionReceipt`.
6. Client သို့မဟုတ် backend က ထုတ်ဝေထားတဲ့ မူဝါဒကို နှိုင်းယှဉ်ပြီး ပရိုတိုကောလ် ရလဒ် မှတ်တမ်းကို စစ်ဆေးပြီး ပြန်လည်ပေးပို့ထားသော `output_hex` cryptographic hash ကို ပရိုတိုကိုလ် ရလဒ်မှတ်တမ်းရဲ့ `output_hash` သို့ စစ်ဆေးတယ်။
7. `ClaimIdentifier` လို အဆင့်မြင့် ညွှန်ကြားချက်တစ်ခုမှာ မူရင်း input ကို ထည့်သွင်းမယ့်အစား သက်သေခံထားတဲ့ protocol ရလဒ် မှတ်တမ်းကို ထည့်သွင်းနိုင်တာပါ။

```mermaid
flowchart LR
    client["Wallet or application"] --> policy["Read program policy"]
    policy --> input["Normalize and optionally encrypt input"]
    input --> torii["Torii RAM-LFE runtime"]
    torii --> eval["Hidden evaluator"]
    eval --> receipt["Output and execution receipt"]
    receipt --> verify["Client or ledger verifies receipt"]
    verify --> claim["Use receipt in higher-level flow"]
```

## မှတ်သားရေး မူဝါဒများ {#identifier-policies}

Identifier မူဝါဒများသည် RAM-LFE ကို တိကျစွာ အသုံးပြုခြင်းဖြစ်သည်။ ၎င်းတို့သည် ယေဘုယျပရိုဂရမ်မူဝါဒ၏အထက်တွင် စီးပွားရေးနာမည်နေရာနှင့် ပုံမှန်သတ်မှတ်မှုစည်းမျဉ်းကို ထည့်သွင်းသည်။

```text
RegisterRamLfeProgramPolicy(
  program_id = "phone_team",
  owner = "<POLICY_OWNER>",
  backend = "bfv-programmed-sha3-256-v1",
  verification_mode = "signed",
  commitment = "<HIDDEN_PROGRAM_POLICY_COMMITMENT>",
  resolver_public_key = "<RESOLVER_PUBLIC_KEY>"
)
ActivateRamLfeProgramPolicy(program_id = "phone_team")

RegisterIdentifierPolicy(
  id = "phone#team",
  owner = "<POLICY_OWNER>",
  normalization = "PhoneE164",
  program_id = "phone_team",
  note = "Private phone registration for team dataspace"
)
ActivateIdentifierPolicy(policy_id = "phone#team")
```

Identifier layer က RAM-LFE protocol result record ကို အသုံးပြုပြီး bind လုပ်ပါတယ်။

- `policy_id`
- လျှို့ဝှက် လုပ်ဆောင်ချက်ဖြင့် ရယူထားသော မရှင်းလင်းတဲ့ မှတ်သားစရာ
- အချိုးသတ်ချက် `receipt_hash`
- ငွေစာရင်း UAID
- Single Protocol Standard `account_id`
- အထွေထွေ RAM-LFE အကောင်အထည်ဖော်မှု အသုံးဝင်လစာ

User-facing onboarding အတွက် Account aliases ကို Private Identifier တွေနဲ့ သီးခြားထားပါ။ Aliases တွေဟာ အများပြည်သူအမည်တွေပါ၊ ဖုန်းနံပါတ်တွေ၊ အီးမေးလ်လိပ်စာတွေနဲ့ အလားတူ တန်ဖိုးတွေဟာ ID မူဝါဒတွေနဲ့ ပရိုတိုကော ရလဒ် မှတ်တမ်းတွေကို ဖြတ်သန်းရမယ်။

## Torii လမ်းကြောင်းများ {#torii-routes}

App ကို ဦးတည်တဲ့ လမ်းကြောင်းမိသားစုကို ဖွင့်ထားတဲ့အခါ Torii က RAM-LFE နဲ့ Identifier Assistant တွေကို ဖော်ပြပါတယ်။

|လမ်းကြောင်း |ရည်ရွယ်ချက်|
| --- | --- |
|`GET /v1/ram-lfe/program-policies` |RAM-LFE ပရိုဂရမ် မူဝါဒများနှင့် အများပြည်သူ အကောင်အထည်ဖော်မှု မီတာဒေတာများကို ပြသပါ။ |
|`POST /v1/ram-lfe/programs/{program_id}/execute` |`input_hex` သို့မဟုတ် `encrypted_input` မှ program တစ်ခုကို run လုပ်ပြီး output cryptographic hash များနှင့် stateless protocol ရလဒ်မှတ်တမ်းကိုပြန်ပို့ပါ။ |
|`POST /v1/ram-lfe/receipts/verify` |`RamLfeExecutionReceipt` ကို ထုတ်ပြန်ထားတဲ့ မူဝါဒနဲ့ စစ်ဆေးပြီး ရွေးချယ်စရာအနေနဲ့ `output_hex` နဲ့ `output_hash` ကို နှိုင်းယှဉ်ပါ။ |
|`GET /v1/identifier-policies` |Identifier မူဝါဒများ၊ Normalization Mode များ၊ Resolver Key များနှင့် Encrypted Input Metadata များကို စာရင်းပေးပါ။ |
|`POST /v1/accounts/{account_id}/identifiers/claim-receipt` |`ClaimIdentifier` ထဲမှာ အသုံးပြုသူ ထည့်သွင်းနိုင်မယ့် ပရိုတိုကော ရလဒ်မှတ်တမ်းကို ထုတ်ပေးပါ။ |
|`POST /v1/identifiers/resolve` |Active Claim ရှိပါက ချိတ်ဆက်ထားသောစာရင်းသို့ Normalized Identifier input ကို ဖြေရှင်းပါ။ |
|`GET /v1/identifiers/receipts/{receipt_hash}` |စာရင်းစစ်ခြင်းနှင့် ထောက်ပံ့ရေး ကိရိယာများအတွက် cryptographic hash ကို မှတ်တမ်းတင်ရန် protocol ရလဒ်များဖြင့် persisted identifier claim ကိုရှာပါ။ |

`/openapi.json` စာရွက်စာတမ်းကို ဒီလမ်းကြောင်းတွေကို မဆောက်ခင် အမြဲ စစ်ဆေးပါ။ ရရှိနိုင်မှုက စက်ဆော့ဖ်ဝဲ တည်ဆောက်ပုံ နဲ့ ကွန်ရက်ပရိုဖိုင် ကို မူတည်ပါတယ်။

## Node ဆော့ဝဲ အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင် {#node-runtime}

Torii ၏ လုပ်ငန်းစဉ်အတွင်းရှိ RAM-LFE ဆော့ဖ်ဝဲ အကောင်အထည်ဖော်ရေး ပတ်ဝန်းကျင်ကို `torii.ram_lfe.programs[*]` အောက်တွင် ဖွဲ့စည်းထားပြီး အဓိကသော့အဖြစ် သတ်မှတ်ထားသည်မှာ `program_id`. ဖွဲ့စည်းထားတဲ့ ပရိုဂရမ်တိုင်းသည် on-chain မူဝါဒဆိုင်ရာ cryptographic commitment တန်ဖိုးနှင့် ကိုက်ညီရမည်ဖြစ်ပြီး software အကောင်အ ထည်ဖော်မှု ပတ်ဝန်းကျင်အတွက် လိုအပ်သော ပစ္စည်းများကို အဆင့်သတ်မှတ်ရန်နှင့် သက်သေခံရန်လိုအပ်သည်။ protocol ရလဒ်မှတ်တမ်းများ။ Identifier လမ်းကြောင်းများက software execution ပတ်ဝန်းကျင်ကိုပဲ ပြန်လည်အသုံးပြုကြပြီး သီးခြား အမှတ်အသားဖြေရှင်းပေးသူ၏ ပြင်ဆင်ချက် မျက်နှာပြင်တစ်ခု လိုအပ်ခြင်းမရှိပါ။

ကွင်းဆက်ပေါ်က မူဝါဒကို မှတ်ပုံတင်ခြင်းသည် ၎င်းဘာသာ မလုံလောက်ပါ။ ရည်မှန်းချက် node သည် လမ်းကြောင်းမိသားစုကိုလည်းဖေါ်ပြရမည်ဖြစ်ပြီး လုပ်ဆောင်ရန်မျှော်လင့်ထားသော အစီအစဉ်များအတွက် software စီမံခန့်ခွဲမှု ပတ်ဝန်းကျင်နှင့် ကိုက်ညီသည့် ပစ္စည်းတစ်ခုရှိရမည်။

## စီမံခန့်ခွဲရေး စောင့်ရှောက်ရေး ရထားများ {#operational-guardrails}

- မူဝါဒတွေ မလုပ်ဆောင်တာကို မှတ်ပုံတင်ပါ၊ အများပြည်သူရဲ့ metadata တွေကို စစ်ဆေးပြီး ဒါတွေကို တက်ကြွစေပါ။
- အကဲဖြတ်သူ လျှို့ဝှက်ချက်တွေကို ဖုံးကွယ်ထားပါ၊ Resolver လက်မှတ်ရေးထိုးတဲ့ သော့တွေ၊ BFV စာရွက်စာတမ်းတွေ၊ မှတ်ပုံတင်တွေ၊ ငွေကြေးလွှဲပြောင်းမှုတွေနဲ့ ဖောက်သည်စုတွေထဲက လျှို့ဝှက်ပစ္စည်းတွေပါ။
- Account aliases, transaction metadata, events (သို့) world-state fields များတွင် raw identifiers ကို မထည့်ပါနဲ့။
- SDK က စစ်ဆေးသူကို ဖေါ်ပြတဲ့အခါ အဆင့်မြင့် ညွှန်ကြားချက်တွေ မတင်ခင် စာရင်းအင်းရဲ့ ရလဒ်မှတ်တမ်းတွေကို စစ်ဆေးပါ။
- သက်တမ်းကုန်ဆုံးတဲ့ ကွင်းတွေကို အသုံးပြုပါ၊ ရှေးဟောင်း ပရိုတိုကောလာရလဒ် မှတ်တမ်းတွေဟာ ထာဝရ မတည်ငြိမ်သင့်ပါ။
- ပရိုဂရမ် (သို့) ID မူဝါဒသစ်တစ်ခုကို မှတ်ပုံတင်ခြင်း၊ ဖောက်သည်များကို ရွှေ့ပြောင်းခြင်းနှင့် မူဝါဒဟောင်းကို ဖျက်သိမ်းခြင်းဖြင့် ရှေ့ပြေးမူဝါဒ ရလဒ်မှတ်တမ်းအသစ်များ စီးဆင်းနေသည့်အခါ လည်ပါ။

## ဆက်စပ်သော အကြောင်းအရာများ {#related-topics}

- [ပုဂ္ဂလိက ဒေတာနေရာအတွက် ထောက်ပံ့မှု အခွန်များ](/my/get-started/private-dataspace-fee-sponsor.md#_4-register-phone-and-email-privately-with-fhe)
- [Torii API အဆုံးသတ်မှတ်ချက်များ](/my/reference/torii-endpoints.md#app-and-sora-route-families)
- [အမည်မသိ ငွေပေးချေမှု](/my/blockchain/anonymous-transactions.md)
