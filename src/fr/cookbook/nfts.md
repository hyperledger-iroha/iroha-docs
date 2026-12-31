---
translation_locale: fr
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## Résultat {#outcome}

Examinez l’état des NFT sur Taira, puis enregistrez, mettez à jour, transférez et interrogez un NFT unique sur un réseau local généré. La procédure utilise un ID de NFT pleinement qualifié `name$domain.dataspace` et des ID I105 canoniques pour les propriétaires.

## Prérequis {#prerequisites}

- `curl`, `jq` et les binaires actuels `iroha`, `kagami` et `musubi`.
- Un accès en lecture seule à Taira.
- Pour les écritures, un réseau local généré avec [Lancer Iroha](/fr/get-started/launch-iroha.md), avec `./localnet/client.toml` et Torii sur `http://127.0.0.1:8080`.

## Étapes {#steps}

### 1. Examiner la collection publique de Taira {#_1-inspect-the-public-taira-collection}

Une page vide est une lecture réussie : elle signifie que la page demandée ne contient pas de NFT visibles.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

Les NFT sont des enregistrements uniques, et non des soldes numériques. Ils ont un ID, un seul propriétaire et une table associative compacte de valeurs JSON. La collection appelle cette table `metadata` ; l’enregistrement NFT et la CLI `iroha` l’appellent `content`.

### 2. Préparer les ID des propriétaires locaux {#_2-prepare-local-owner-ids}

Un NFT appartient à un domaine, et le propriétaire du domaine peut y enregistrer des NFT. Obtenez un domaine pour le compte client local :

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Dérivez l’ID de compte du client sans exposer sa clé privée, puis créez un second compte qui recevra le NFT :

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

Si vous avez déjà exécuté une autre recette sur ce réseau, ignorez les commandes `musubi`, `kagami` et `account register`, et définissez seulement les variables.

Le séparateur `$` fait partie de la forme textuelle du NFT. Conservez le suffixe complet de domaine et d’espace de données `docs.universal`.

### 3. Enregistrer le NFT avec son contenu initial {#_3-register-the-nft-with-initial-content}

La CLI lit l’objet JSON initial sur l’entrée standard. L’autorité actuelle devient le propriétaire.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Mettre à jour la table associative du contenu {#_4-update-the-content-map}

Les valeurs de métadonnées sont du JSON. Définir une clé insère ou remplace cette seule entrée ; cela ne remplace pas l’enregistrement NFT entier.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Transférer la propriété {#_5-transfer-ownership}

Fournissez les deux ID de compte I105 canoniques. Un alias doit être résolu avant d’être utilisé comme `--from` ou `--to`.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Limite des permissions

Les mêmes commandes fonctionnent sur Taira avec `taira.client.toml` et un domaine que votre compte y détient à bail. Un compte qui n’est pas propriétaire du domaine ou du NFT a besoin d’une permission exacte : `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` ou `CanModifyNftMetadata`.

:::

### 6. Utiliser des NFT dans un contrat {#_6-use-nfts-in-a-contract}

Pour les flux de travail où le contrat est propriétaire, Kotodama expose des appels d’hôte typés pour les NFT. Cet exemple enregistre un NFT, le transfère, met à jour son contenu et le supprime :

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

Les deux ID de compte fixes sont des valeurs de test. Ce ne sont pas les `CURRENT_OWNER` et `NEW_OWNER` du parcours avec la CLI. Pour un contrat d’application, recevez les comptes en arguments, puis compilez, testez, déployez et appelez le contrat en suivant [Contrats intelligents](./smart-contracts.md). Un contrat agit avec son propre compte du registre ; ce compte doit donc avoir un droit sur le domaine et le NFT.

## Vérifier {#verify}

Lisez directement le NFT et vérifiez que son propriétaire a changé tandis que son contenu lui est resté attaché :

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Pour trouver tous les NFT qu’un compte possède, filtrez la collection :

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Dépannage {#troubleshooting}

- Écrivez toujours la forme complète `name$domain.dataspace` d’un ID de NFT. Dans un shell, placez-le entre guillemets simples afin que `$` ne soit pas développé.
- Un nouvel enregistrement du même ID de NFT est rejeté. Utilisez un nouveau réseau local ou choisissez un nouvel ID stable pour un enregistrement distinct.
- Les métadonnées fournies sur l’entrée standard doivent être du JSON valide. Une chaîne du shell sans guillemets JSON n’est pas une valeur de métadonnées.
- Un transfert signé par un compte autre que le propriétaire actuel nécessite la propriété du domaine du NFT ou un octroi exact de `CanTransferNft` ; modifier `--from` ne change pas le signataire cryptographique.
- Le transfert ne modifie que `owned_by`. Les mises à jour de métadonnées et le désenregistrement restent du ressort du propriétaire du domaine ou d'un compte détenant `CanModifyNftMetadata` ou `CanUnregisterNft` pour ce NFT ; le nouveau propriétaire peut le transférer à son tour.
- Taira peut renvoyer une collection NFT vide. Ne considérez pas `items: []` comme la preuve que les instructions NFT sont indisponibles.

## Sources et documentation connexe {#source-and-related-docs}

- [Tests d’intégration NFT au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Tests des appels d’hôte NFT de Kotodama au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Données de test exactes du cycle de vie NFT en Kotodama au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Tests des exemples de documentation Kotodama au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/fr/blockchain/nfts.md)
- [Métadonnées](/fr/blockchain/metadata.md)
- [Instructions](/fr/blockchain/instructions.md)
- [Jetons de permission](/fr/reference/permissions.md)
