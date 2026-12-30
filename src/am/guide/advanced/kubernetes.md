---
translation_locale: am
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Irohaን በKubernetes ላይ ማስኬድ {#run-iroha-on-kubernetes}

ይህ መመሪያ አራት አረጋጋጮች ያሉትን አውታረ መረብ በKubernetes ላይ እንዴት እንደሚያስኬዱ ያሳያል። እያንዳንዱ አረጋጋጭ የራሱ StatefulSet፣ የማከማቻ ክፍል፣ ቁልፎችና በአውታረ መረቡ ላይ የሚታወቅበት ስም አለው።

የሚያስፈልጉዎት፦

- ቋሚ የማከማቻ ክፍሎችን የሚያቀርብ StorageClass ያለው ክላስተር
- በራስዎ ኮምፒውተር ላይ `kubectl` እንዲሁም የ`kagami` እና የ`iroha` ሁለትዮሽ ፋይሎች
- ከ`kagami` ጋር በአንድ ግንባታ የተሠራውን `iroha3d` የያዘ የኮንቴይነር ምስል። ምስሉን በሃሽ ውጤቱ (digest) ይጥቀሱ። እንዲህ ካደረጉ መለያ ምልክቱ (tag) ወደ ሌላ ምስል ቢዛወር አረጋጋጩ አይቀየርም

Irohaን ለመሞከር ብቻ ከፈለጉ [የአካባቢ አውታረ መረብ](/am/get-started/launch-iroha.md) ይጠቀሙ። ክላስተር አያስፈልገውም።

## በKubernetes ላይ የሚለየው ምንድን ነው {#what-is-different-on-kubernetes}

አረጋጋጭ የሁኔታ ውሂብ የማያቆይ አገልግሎት አይደለም። የሚከተሉት ደንቦች ከታች ያሉት ማኒፌስቶች ለምን እንዲህ እንደተዘጋጁ ያብራራሉ፦

| ደንብ | ምክንያት |
| --- | --- |
| ለእያንዳንዱ አረጋጋጭ አንድ የፖድ ቅጂ (replica) ብቻ ያለው አንድ StatefulSet | እያንዳንዱ አረጋጋጭ የራሱ ቁልፍ አለው። StatefulSet የመጀመሪያው ፖድ ሳይወገድ ሁለተኛ ፖድ ፈጽሞ አያስነሳም |
| የአንድን አረጋጋጭ የፖድ ቅጂዎች ፈጽሞ ከአንድ በላይ አያድርጉ | አንድ ቁልፍ ያላቸው ሁለት ፖዶች በሁለት የሚጋጩ ድምፆች ላይ ሊፈርሙ ይችላሉ |
| ምላሽ በማይሰጥ የክላስተር ኖድ ላይ ያለን ፖድ ፈጽሞ በግዳጅ አይሰርዙ | የቀድሞው ፖድ በዚያው ቁልፍ አሁንም እየሠራ ሊሆን ይችላል |
| ከማስነሳትዎ በፊት ፋይሎቹን ወደ ማከማቻ ክፍሉ ይቅዱ | Kubernetes የSecrets እና የConfigMaps ፋይሎችን ከፋይል ሥርዓቱ ጋር የሚያገናኘው እንደ ምሳሌያዊ አገናኞች ነው። `iroha3d` ምሳሌያዊ አገናኝ የሆነ የኖድ ፋይል ወይም የግል ቁልፍ አይቀበልም |
| `fsGroup` አያዋቅሩ | አንድ የተጠቃሚዎች ቡድን በማከማቻ ክፍሉ ላይ እንዲጽፍ ያስችላል። `iroha3d` እንዲህ ባለ ማውጫ ውስጥ ያለን የግል ቁልፍ አይቀበልም |
| ገና ዝግጁ ያልሆኑ ፖዶችን አድራሻዎችም ያሳውቁ | አንዳንዶቹ እየተነሱ ወይም ሌሎቹን ለመድረስ እየተከታተሉ ሳለም እንኳ አረጋጋጮቹ እርስ በርስ መገናኘት መቻል አለባቸው |

የፖድ ቅጂዎችን መጨመር አውታረ መረቡን አያፈጥነውም። የአረጋጋጮችን ብዛት ለመቀየር አዲስ አውታረ መረብ፣ በNPoS አውታረ መረብ ውስጥ ደግሞ ምርጫ ያስፈልጋል። [የአቻዎች አስተዳደር](/am/guide/configure/peer-management.md) ይመልከቱ።

## 1. ቁልፎቹንና የጀነሲስ ብሎኩን ይፍጠሩ {#_1-create-the-keys-and-genesis}

እነዚህን ትእዛዞች በራስዎ ኮምፒውተር ላይ ያስኪዱ። የአንድ አረጋጋጭ ይፋዊ አድራሻ Service ሲፈጠርለት የሚኖረው የDNS ስም ነው። Torii ከሌሎች ፖዶች የሚመጡ ግንኙነቶችን መቀበል ስላለበት በሁሉም የአውታረ መረብ በይነገጾች ላይ ያዳምጣል፦

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

እያንዳንዱ ትእዛዝ ይፋዊ እሴቶችን ብቻ የያዘ የ`validator:` መስመር ያሳያል። ከአራቱ መስመሮች አውታረ መረቡን ይፍጠሩ፦

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

የአውታረ መረቡን ፋይሎች ከእያንዳንዱ ኖድ የራሱ ፋይል ጎን ያስቀምጡና ውጤቱን ይፈትሹ። ለፍተሻው በአንድ ግንባታ የተሠራው `iroha3d` በኮምፒውተርዎ ላይ ያስፈልጋል፦

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

በተጨባጭ ሥራ ላይ እያንዳንዱ ድርጅት `kagami node init` ራሱ ያስኬዳል፣ የሚልከውም የራሱን የ`validator:` መስመር ብቻ ነው። በዚህ መንገድ ቁልፎቹ ከራሱ ክላስተር ፈጽሞ አይወጡም።

## 2. ፋይሎቹን ወደ ክላስተሩ ያስገቡ {#_2-load-the-files-into-the-cluster}

ለእያንዳንዱ አረጋጋጭ አንድ Secret፣ ለይፋዊ ፋይሎቹም አንድ ConfigMap ይፍጠሩ። የ`load_files` ተግባር ነባር ConfigMap ጭምር ስለሚተካ ከለውጥ በኋላ እንደገና ሊጠሩት ይችላሉ፦

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

የSecret ሚስጥራዊነት ከክላስተርዎ ሚስጥራዊነት አይበልጥም። ውሂብ በማከማቻ ላይ እንዲመሰጠር ያድርጉ። በስም ክልሉ ውስጥ Secret ማንበብና ትእዛዞችን ማስኬድ የሚችሉትን ሰዎች ይገድቡ። ለጠንካራ ጥበቃ እነዚያኑ ፋይሎች የሚስጥር ማስተዳደሪያ ሥርዓት (secret manager) እንዲያቀርብ ያድርጉ።

የ`nodes` እና የ`network` ማውጫዎች የግል ቁልፎችን ይይዛሉ። ቁልፎቹ በ`network/client.toml` እና በ`network/secrets` ውስጥም አሉ። ማውጫዎቹን በስሪት ቁጥጥር ሥርዓት ውስጥ አያካትቱ። ወደ ክላስተሩ የሚያስገቡት ከላይ ያሉትን ፋይሎች ብቻ ይሁን።

:::

## 3. የማስነሻ ስክሪፕቶቹን ይጨምሩ {#_3-add-the-start-scripts}

`prepare.sh` ከኖዱ በፊት ይሠራል። ፋይሎቹን `iroha3d` ከሚፈልገው ባለቤትና የፋይል ፈቃድ (mode) ጋር ወደ ማከማቻ ክፍሉ ይቀዳል። `start.sh` ኖዱን ያስነሳል።

ይህን ፋይል በ`scripts.yaml` ስም ያስቀምጡ፦

<<< @/public/examples/kubernetes/scripts.yaml

ስክሪፕቶቹ የመጀመሪያውን ማስነሳት በጥንቃቄ ያከናውናሉ። አዲስ አረጋጋጭ ቁልፉ ከዚህ በፊት ለምንም ፊርማ እንዳልዋለ ማሳወቅ አለበት። የማከማቻ ክፍሉን ያጣ አረጋጋጭ ግን ይህን ማሳወቅ የለበትም፣ ምክንያቱም በቁልፉ ከዚህ በፊት ድምፆች ተፈርመው ሊሆን ይችላል። ስክሪፕቶቹ ልዩነቱን ማየት አይችሉም። ስለዚህ ባዶ የማከማቻ ክፍል ያለው ፖድ እርስዎ እስኪወስኑ ድረስ ይጠብቃል።

## 4. አረጋጋጮቹን ይጨምሩ {#_4-add-the-validators}

ይህን ፋይል በ`validator.yaml` ስም ያስቀምጡ። ፋይሉ ለአንድ አረጋጋጭ የሚያገለግል አብነት ነው፦

<<< @/public/examples/kubernetes/validator.yaml

`prepare` እንደ root የሚሠራው የፋይሎቹን ባለቤትነት ለኖዱ ተጠቃሚ መስጠት የሚችለው root ብቻ ስለሆነ ነው። ኖዱ ራሱ ያለ ተጨማሪ ሥልጣን እንደ ተጠቃሚ 1001 ይሠራል። የPod Security ደረጃ `restricted` የሚያስገድድ የስም ክልል ይህን የዝግጅት ኮንቴይነር (init container) አይቀበልም። የ`baseline` ደረጃን ይጠቀሙ።

ስክሪፕቶቹንና አራቱንም አረጋጋጮች በክላስተሩ ላይ ያሰማሩ፦

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. አውታረ መረቡን ለመጀመሪያ ጊዜ ያስነሱ {#_5-start-the-network-for-the-first-time}

አሁን ሁሉም ፖዶች በ`prepare` ኮንቴይነር ውስጥ እየጠበቁ ነው፦

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

ይህ አዲስ አውታረ መረብ ስለሆነ እስካሁን በየትኛውም ቁልፍ የተፈረመ ነገር የለም። ለእያንዳንዱ አረጋጋጭ የመጀመሪያ ማስነሻ ቶከን ይፍጠሩ፦

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

የማስነሻ ስክሪፕቱ ቶከኑን አንድ ጊዜ ብቻ ተጠቅሞ ይሰርዘዋል። ሁሉም አረጋጋጮች ዝግጁ እስኪሆኑ ድረስ ይጠብቁ፦

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. አውታረ መረቡን ይፈትሹ {#_6-check-the-network}

የአንዱን አረጋጋጭ የTorii ወደብ ወደ ኮምፒውተርዎ ያስተላልፉ፦

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

በሌላ ተርሚናል የአረጋጋጩን ሁኔታ ያንብቡ፦

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

`peers` `3` እስኪሆን ድረስ ትእዛዙን ይደጋግሙ። ያኔ ይህ አረጋጋጭ ከሌሎቹ ሦስቱ ጋር ተገናኝቷል ማለት ነው። ግንኙነቶቹ ጥቂት ሰከንዶች ሊወስዱ ይችላሉ። ከዚያ `kagami network create` በፈጠረው ደንበኛ የመጀመሪያውን ግብይት ይላኩ፦

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## የሁኔታ ፍተሻዎች (probe) {#probes}

| ፍተሻ | ዱካ | ትርጉም |
| --- | --- | --- |
| መነሳት (startup)፣ በሥራ ላይ መሆን (liveness) | `/livez` | ሂደቱ ምላሽ ይሰጣል። ስለ ስምምነት ሂደቱ ምንም አይገልጽም |
| ዝግጁነት (readiness) | `/readyz` | የኖዱ የራሱ የስምምነት ሂደት እየሠራ ነው። ካልሆነ `503` ብሎ ይመልሳል፣ የኖዱ የክንውን መዝገብም ምክንያቱን ያሳያል |

`/readyz` በሥራ ላይ መሆንን ለመፈተሽ (liveness probe) አይጠቀሙበት። እየተነሳ ያለ ወይም ሌሎቹን ለመድረስ እየተከታተለ ያለ ኖድ ለተወሰነ ጊዜ ዝግጁ አይሆንም። በዚያን ጊዜ Kubernetes ኖዱን ሳይጨርስ ዳግም ያስነሳዋል።

`Ready` ማለት አውታረ መረቡ ወደፊት እየገፋ ነው ማለት አይደለም። ከአራቱ አረጋጋጮች ሁለቱ ከቆሙ ሌሎቹ ሁለቱ አሁንም `Ready` ብለው ይመልሳሉ፣ ነገር ግን ምንም ግብይት አይተገበርም። በ`/status` ውስጥ ያለውን `blocks`ም ይከታተሉ።

## ለመተግበሪያዎች መዳረሻ መስጠት {#give-applications-access}

ከሕዝብ የሚመጣን የውሂብ ፍሰት ወደ አረጋጋጮቹ አይላኩ። ለዚህ አንድ ወይም ከአንድ በላይ ታዛቢዎችን ያስኪዱ፦

1. የታዛቢውን ፋይሎች በ`kagami node init` ይፍጠሩ፣ የአውታረ መረቡንም ፋይሎች ከላይ እንደተገለጸው ይቅዱ።
2. በ`config.toml` ፋይሉ `[sumeragi]` ሰንጠረዥ ውስጥ `role = "observer"` ያስገቡና አረጋጋጮቹ እንዲቀበሉት ያድርጉ። [ታዛቢ መጨመር](/am/guide/configure/peer-management.md#add-an-observer) ሁለቱንም ያብራራል።
3. ለአረጋጋጭ የሚፈጠሩትን ዓይነት አካላት ይፍጠሩ። ታዛቢ ፈጽሞ ድምፅ ስለማይሰጥ በ`sumeragi-first-boot` ፋንታ የ`sumeragi-reanchor` ቶከን ይፍጠሩ።
4. TLS የሚጠቀም Ingress ወይም የሥራ ጫና አከፋፋይ (load balancer) ወደ ታዛቢው ወደብ 8080 እንዲያመራ ያድርጉ።

ወደብ 1337 በኖዶቹ መካከል ብቻ እንዲፈቀድ ያድርጉ። ይህን [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) ሊያስከብር ይችላል።

## በተለያዩ ክላስተሮች ውስጥ ያሉ አረጋጋጮች {#validators-in-different-clusters}

በ`.svc.cluster.local` የሚያበቃ ስም የሚሠራው በአንድ ክላስተር ውስጥ ብቻ ነው። አረጋጋጮቹ በተለያዩ ክላስተሮች ውስጥ ካሉ ለእያንዳንዳቸው ለወደብ 1337 የማይለዋወጥ ይፋዊ ስም ወይም አድራሻ ይስጡ። ለምሳሌ የ`LoadBalancer` ዓይነት Service መጠቀም ይችላሉ። አውታረ መረቡን ከመፍጠርዎ በፊት ያንን ስም በ`--public-address` ውስጥ ይጠቀሙ።

## በሥራ ላይ ያለን አውታረ መረብ መቀየር {#change-a-running-network}

በአንድ ጊዜ በአንድ አረጋጋጭ ላይ ብቻ ይሥሩ። አራት አረጋጋጮች ያሉት አውታረ መረብ አንዱ ቢቆምም አገልግሎቱን ይቀጥላል፣ ሁለቱ ከቆሙ ግን አይቀጥልም። አንድ ሰው ፖዶችን ከክላስተር ኖድ ሲያስለቅቅ (drain) በ`scripts.yaml` ውስጥ ያለው PodDisruptionBudget ጭምር ይጠብቅዎታል።

**ቅንብር ለመቀየር።** ፋይሉን ያርትዑ፣ ይፈትሹት፣ ConfigMap ይተኩና ፖዱን ዳግም ያስነሱ፦

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**`iroha3d` ለማሻሻል።** መጀመሪያ አዲሱ ግንባታ ሰንሰለቱን እንደገና ሲያስፈጽም ተመሳሳይ ውጤት እንደሚሰጥ ይፈትሹ። [ከማሻሻልዎ በፊት ፋይሎችዎን መፈተሽ](/am/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade) የሚለውን ይከተሉ። ከዚያ አዲሱን ምስል በአንድ StatefulSet ላይ ያስቀምጡ። ፖዱ ዝግጁ እስኪሆንና የብሎክ ከፍታው ከሌሎቹ ጋር እስኪመሳሰል ድረስ ይጠብቁ። ከዚያ በኋላ ወደ ቀጣዩ ይለፉ።

በሥራ ላይ ያለን አውታረ መረብ የጀነሲስ ፋይሎች ወይም ቁልፎች **አይቀይሩ**። ሌላ የጀነሲስ ብሎክ ያለው አረጋጋጭ የሌላ አውታረ መረብ አካል ነው።

## የማከማቻ ክፍል ሲጠፋ ወይም ከቅጂ ሲመለስ {#when-a-volume-is-lost-or-restored}

የማከማቻ ክፍሉ ባዶ ከሆነ ፖዱ በ`prepare` ውስጥ እንደገና ይጠብቃል። አሁን የ`sumeragi-first-boot` ቶከን አይፍጠሩ። በዚያ ቁልፍ ከዚህ በፊት ድምፆች ተፈርመዋል።

- **የማከማቻ ክፍሉ ከጠፋ።** ቁልፉን ከማረጋገጫ መሠረቱ ጋር እንደገና የማሰሪያ (re-anchor) ቶከን ይፍጠሩ። ኖዱ ሰንሰለቱን ያወርዳል፣ በሥራ ላይ ያሉት አረጋጋጮች ቁልፉን እንደገና እስኪመዘግቡ ድረስም በምንም ነገር ላይ አይፈርምም፦

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **የማከማቻ ክፍሉን የሁኔታ ቅጂ መልሰው ከጫኑ።** ቅጂው የቆዩ የደህንነት መዛግብትን ሊይዝ ይችላል። ቅጂውን መልሰው ከጫኑ በኋላ ለመጀመሪያ ጊዜ ከማስነሳትዎ በፊት ማከማቻው ከቅጂ መመለሱን የሚያሳውቀውን ቶከን ይፍጠሩ፦

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  ፖዱ ውሳኔ የሚጠብቀው መዛግብቱ ከሌሉ ብቻ ነው። ቅጂውን መልሰው ከመጫንዎ በፊት የStatefulSet ፖዶችን ብዛት ወደ ዜሮ ዝቅ ያድርጉ። ለዚህ ማስነሳት በ`validator.yaml` ውስጥ `WAIT_FOR_DECISION` ወደ `always` ያዋቅሩ።

ከአራቱ አረጋጋጮች በአንድ ጊዜ ቢበዛ አንዱን ብቻ ይጠግኑ። [አረጋጋጭን መመለስ](/am/guide/best-practices/operations.md#validator-recovery) ይመልከቱ።

## ችግሮችን መፍታት {#troubleshooting}

| የሚያዩት | የሚፈትሹት |
| --- | --- |
| ፖዱ በ`Init:0/1` ላይ ይቆያል | የ`prepare` ኮንቴይነርን የክንውን መዝገብ ያንብቡ። ፖዱ ስለ መጀመሪያው ማስነሳት የእርስዎን ውሳኔ እየጠበቀ ነው |
| የክንውን መዝገቡ ሌሎች ተጠቃሚዎች በአንድ ማውጫ ውስጥ መጻፍ እንደሚችሉ ይገልጻል | `fsGroup` ከፖዱ ያስወግዱ |
| የክንውን መዝገቡ አንድ ፋይል ምሳሌያዊ አገናኝ እንደሆነ ይገልጻል | ኖዱ ከፋይል ሥርዓቱ ጋር የተገናኘን Secret ወይም ConfigMap በቀጥታ እያነበበ ነው። `prepare.sh` እንደሚያደርገው መጀመሪያ ፋይሉን ይቅዱ |
| አንድ ፖድ ይሠራል፣ ግን ፈጽሞ ዝግጁ አይሆንም | የክንውን መዝገቡን ያንብቡ። መዝገቡ ምክንያቱን ያሳያል |
| `peers` ከ`3` በታች ሆኖ ይቆያል | የእያንዳንዱ Service የDNS ስም ወደ አድራሻ መተርጎሙን፣ ወደብ 1337 በፖዶቹ መካከል ክፍት መሆኑንና `genesis.expected_hash` በሁሉም አረጋጋጮች ላይ አንድ ዓይነት መሆኑን ይፈትሹ |
| አንድ አረጋጋጭ ዝግጁ ነው፣ ግን ድምፅ አይሰጥም | የመጀመሪያ ማስነሻ ቶከን የለውም ወይም ውሂቡን አጥቷል። [አረጋጋጭን መመለስ](/am/guide/best-practices/operations.md#validator-recovery) ይመልከቱ |

## ተዛማጅ ገጾች {#related-pages}

- [የአቻዎች አስተዳደር](/am/guide/configure/peer-management.md)
- [በቀጥታ በኮምፒውተር ላይ ማስኬድ](/am/guide/advanced/running-iroha-on-bare-metal.md)
- [አፈጻጸምና መለኪያዎች](/am/guide/advanced/metrics.md)
- [`iroha3d` CLI](/am/reference/iroha3d-cli.md)
