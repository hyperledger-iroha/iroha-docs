---
translation_locale: fr
translation_source: /blockchain/payments.md
translation_source_hash: e601f22e36323789e03b7f7e92b442799c33102818b7c9c4af9a5075034277fe
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Paiements {#payments}

Iroha peut transférer des fonds en une seule étape atomique, prouver aux deux parties que le transfert a eu lieu et le rembourser plus tard en le rattachant au paiement d’origine. Cette page traite de l’instruction de paiement native, des reçus, des remboursements, des frais, des codes QR de paiement, du pont ISO 20022 et des portefeuilles hors ligne.

Choisissez l’outil adapté à la tâche :

| Vous voulez | Utilisez |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Transférer un actif une fois, sans facture à suivre | Une instruction [`Transfer`](/fr/blockchain/instructions.md) |
| Payer une facture exactement une fois et conserver un reçu | `SettleAtomic` avec un seul mouvement |
| Payer plusieurs personnes ou échanger des actifs, tout ou rien | `SettleAtomic` avec plusieurs mouvements |
| Retenir les fonds jusqu’à ce qu’une condition soit remplie | `SettleAtomic` avec un volet de séquestre, ou le [séquestre natif](/fr/blockchain/escrow.md) |
| Masquer les parties et les montants | Le [règlement privé atomique](/fr/get-started/atomic-private-settlement.md) |
| Connecter un système bancaire qui utilise ISO 20022 | Le [pont ISO 20022](#accept-iso-20022-messages) |
| Payer de téléphone à téléphone sans réseau | Les [portefeuilles hors ligne](#pay-offline), non qualifiés pour la production |

Les paiements `SettleAtomic` sont publics. Toute personne qui peut lire l’espace de données voit le payeur, le destinataire, l’actif, le montant et la référence commerciale.

## Payer avec SettleAtomic {#pay-with-settleatomic}

`SettleAtomic` est une instruction unique qui contient un ordre de paiement complet :

| Champ | Signification |
| ------------------- | -------------------------------------------------------------------------- |
| `network_id` | Le réseau qui doit exécuter le paiement |
| `settlement_id` | L’identité commerciale : un compte `owner` et une `reference` |
| `movements` | Jusqu’à 255 mouvements, chacun avec un solde source, un destinataire et un montant |
| `escrows` | Jusqu’à 16 montants à verrouiller jusqu’à ce que leurs conditions soient remplies |
| `expires_at_height` | La dernière hauteur de bloc à laquelle le paiement peut s’exécuter |
| `metadata` | Des données supplémentaires couvertes par la signature |

Un ordre doit comporter au moins un mouvement ou un séquestre. Le registre vérifie chaque volet avant de modifier un solde ; ils s’appliquent donc tous ou aucun ne s’applique. Trois règles en découlent :

- Chaque source doit pouvoir financer ses paiements avec le solde qu’elle avait avant l’ordre. Les fonds reçus dans le même ordre ne peuvent pas payer un autre mouvement.
- Chaque compte destinataire doit déjà exister.
- Les mouvements doivent être triés par source et par destinataire, sans doublon. Le constructeur JavaScript les trie pour vous.

Cet exemple JavaScript construit un paiement de 12,5 unités pour une facture :

```js
import { buildSettleAtomicInstruction } from '@iroha/iroha-js'

const instruction = buildSettleAtomicInstruction({
  networkId,
  settlementId: { owner: payerAccountId, reference: 'invoice-2041' },
  movements: [
    {
      sourceAssetHoldingId: `${assetDefinitionId}#${payerAccountId}`,
      recipient: shopAccountId,
      quantity: '12.5',
    },
  ],
  expiresAtHeight: currentHeight + 100,
})
```

### Donner une identité commerciale à chaque paiement {#give-each-payment-a-business-identity}

`settlement_id` désigne l’événement commercial, comme une facture ou une commande. Son `owner` doit être un compte qui paie dans cet ordre ; pour un paiement unique, c’est le payeur. Deux payeurs peuvent utiliser la même `reference` sans conflit.

Un paiement réussi consomme définitivement son identité. C’est ce qui rend une nouvelle tentative sûre :

- Si vous renvoyez le même paiement, le registre rejette la copie avec `AlreadySettled` et indique le bloc de l’original.
- Si vous réutilisez l’identité avec un montant, un destinataire ou une expiration différents, le paiement est rejeté avec `ConflictingIntent`.

Une copie rejetée ne déplace aucuns fonds. Pour un paiement composé d’un seul mouvement, sans séquestre et signé par le payeur, la copie n’entraîne pas non plus de frais.

Ne construisez pas la référence à partir du montant ou du destinataire. Une commande modifiée recevrait alors une nouvelle identité, et le client pourrait payer deux fois.

### Payer depuis plusieurs comptes {#pay-from-more-than-one-account}

Le signataire ne peut débiter que ses propres soldes. Tout autre payeur doit d’abord donner son accord en accordant au signataire une permission `CanExecuteSettlement`. Cette permission désigne le solde exact, l’identité du règlement et un hash de l’ordre complet. Si l’un des termes change, le hash change et la permission ne s’applique pas. Un payeur peut la révoquer tant que l’ordre n’est pas exécuté.

En JavaScript, `settleAtomicIntentHash` renvoie le hash à approuver.

### Verrouiller des fonds jusqu’à ce qu’une condition soit remplie {#lock-money-until-a-condition-is-met}

Un volet de séquestre débite une source et conserve le montant sous la garde du registre. Le bénéficiaire le reçoit lorsque les attestateurs désignés confirment les conditions. S’ils ne les confirment pas avant `expires_at_ms`, le registre rembourse la source. Le séquestre se comporte ensuite comme tout [séquestre conditionnel](/fr/blockchain/escrow.md).

## Obtenir et vérifier un reçu {#get-and-verify-a-receipt}

Un ordre réussi écrit un `SettlementReceipt` permanent avec les mouvements résolus, le hash de l’ordre et les séquestres qu’il a ouverts. Un ordre qui échoue n’en écrit aucun. Lisez un reçu avec la requête `FindSettlementReceiptById`. Le propriétaire indiqué dans l’identité du règlement peut le lire. Tout autre compte doit détenir `CanReadAccountData` pour ce compte, ou `CanReadAllLedgerData`.

La réponse à une requête n’est que le rapport d’un seul nœud. Avant d’expédier des marchandises ou de créditer un client, vérifiez vous-même le paiement. Les clients de paiement du SDK vérifient les certificats de bloc depuis votre genèse de confiance jusqu’au paiement, puis la transaction signée, son résultat et ses frais. Seule une vérification réussie renvoie un `VerifiedPaymentReceipt`.

`NativePaymentSession` gère ce processus en Rust, JavaScript pour Node.js, Swift, Kotlin et Java. Cette session fonctionne pour un seul mouvement d’un solde global, signé par son payeur. Elle tient un journal chiffré sur disque ; un plantage ne fait donc ni perdre ni répéter un paiement :

| Opération | Ce qu’elle fait |
| --------- | ---------------------------------------------------------------------------------------------- |
| `submit` | Recherche un succès antérieur. S’il n’y en a pas, elle signe et envoie au plus une nouvelle transaction |
| `resume` | Continue avec la transaction déjà signée. Elle n’en signe jamais de nouvelle |
| `recover` | Vérifie seulement le résultat. Elle ne signe et n’envoie rien |

Après une expiration du délai, appelez `resume` ou `recover`, et non un nouveau paiement. La CLI propose les mêmes opérations :

```bash
iroha --config client.toml --fee-payer authority app nexus payment submit \
  --intent payment.json --journals ./journals \
  --finality-key-file payment.key --signed-genesis genesis.nrt \
  --trust-pins pins.json --fee-asset "$FEE_ASSET" --max-fee 1
```

La [référence de la CLI](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/README.md#native-payments) décrit les fichiers d’entrée ainsi que le `workflow-id` et les commandes `resume`, `recover` et `credit`.

### Créditer un client une seule fois {#credit-a-customer-once}

Une banque ou une boutique qui reçoit des paiements pour de nombreux clients peut transmettre un reçu vérifié à `PaymentInbox`. Ce composant stocke un seul crédit par identité de paiement, même si le même élément de preuve arrive plusieurs fois ou si le service redémarre. Considérez cet enregistrement stocké comme le crédit. N’augmentez pas en plus un solde séparé.

## Rembourser un paiement {#refund-a-payment}

Le bénéficiaire du paiement signe un remboursement. C’est un nouveau paiement `SettleAtomic` en sens inverse, lié à l’original par ses métadonnées :

| Type | Clé de métadonnées | Montant |
| ------- | ------------------------------- | ------------------------------------------------------- |
| Total | `native_payment_full_return` | La totalité du montant d’origine |
| Partiel | `native_payment_partial_return` | Moins que l’original, avec un numéro de partie que vous attribuez |

Le registre suit la part du paiement d’origine qui peut encore être restituée. Le total des remboursements liés ne peut jamais dépasser ce paiement, même lorsque plusieurs arrivent dans un même bloc. Chaque remboursement reçoit son propre reçu, et le reçu d’origine ne change pas.

Seul un paiement d’un unique solde global, signé directement par le payeur, peut avoir des remboursements liés. Les lots, les séquestres et les paiements issus de contrats intelligents ne le peuvent pas. Un transfert normal vers le payeur fonctionne, mais le registre ne le lie pas à l’original.

JavaScript, Swift, Kotlin et Java construisent des remboursements totaux avec `fullReturn`. Le SDK Rust construit les deux types, avec `NativePaymentFullReturnRequest` et `NativePaymentPartialReturnRequest`.

## Payer les frais {#pay-the-fees}

Un réseau peut facturer des frais pour chaque transaction. Le signataire indique qui paie et le montant maximal qui peut être facturé :

1. Envoyez la transaction non signée à `POST /v1/fees/quote`. Le nœud renvoie les frais de chaque prélèvement.
2. Copiez le devis dans la transaction sous forme de montants maximaux signés. Le registre ne facture jamais plus que ce que vous avez signé.
3. Signez et soumettez. Les frais réels apparaissent dans le résultat de la transaction.

Le payeur est soit le signataire, soit un sponsor. Un sponsor approvisionne un coffre avec un budget et des règles, et les utilisateurs inscrits ne paient alors aucuns frais. Voir [Sponsoriser les frais d’un espace de données privé](/fr/get-started/private-dataspace-fee-sponsor.md).

Un réseau peut aussi facturer des frais de validation distincts sur les paiements effectués dans un actif de détail donné. Le [Parlement SORA](/fr/blockchain/governance.md) doit d’abord promulguer la politique correspondante. Cette politique fixe le nombre de paiements gratuits par mois pour chaque portefeuille inscrit, le prix de chaque paiement supplémentaire et des frais de tenue mensuels qui dépendent du solde moyen. Obtenez les frais exacts avec `POST /v1/validation-fee/quote`.

## Demander un paiement avec un code QR {#request-a-payment-with-a-qr-code}

Un code QR de demande de paiement contient le destinataire, le réseau et, au choix, un actif, un montant et une courte description. Les SDK Rust, JavaScript, Kotlin et Swift lisent et écrivent le même format. En JavaScript, les fonctions sont `encodePaymentQrV1` et `decodePaymentQrV1`.

Une demande n’est pas signée. Elle ne prouve rien sur l’identité de son auteur. Le portefeuille doit vérifier que le réseau correspond au sien, présenter à l’utilisateur le destinataire, l’actif, le montant et les frais, et traiter la description comme un texte non fiable.

## Accepter des messages ISO 20022 {#accept-iso-20022-messages}

ISO 20022 est le format de message que les banques utilisent pour les paiements. Un nœud peut exécuter un pont qui convertit deux de ces messages en paiements natifs :

| Message | Signification | Résultat dans le registre |
| ---------- | ----------------------------------------------- | ----------------------- |
| `pacs.008` | Virement de client entre banques | Un `SettleAtomic` |
| `pacs.009` | Virement entre institutions financières | Un `SettleAtomic` |
| Autres | Statut, retour, annulation, titres, garanties | Enregistrés, aucuns fonds ne sont déplacés |

Le pont est désactivé par défaut. Activez-le sous `[torii.iso_bridge]`. L’opérateur associe les IBAN à des comptes et les devises à des actifs, fixe un montant maximal par devise et répertorie les institutions participantes avec leurs clés de signature. Des profils intégrés vérifient les messages selon les règles de `generic-iso20022`, `swift-cbpr-plus`, `fedwire-funds`, `sepa-sct-inst` ou `securities-csd`.

Trois points sont les plus importants en pratique :

- **Accepté ne veut pas dire payé.** Le pont répond `202 Accepted` lorsqu’il a stocké le message. Interrogez régulièrement le message jusqu’à ce que sa transaction soit finalisée, et vérifiez le reçu avant de créditer qui que ce soit.
- **Le pont ne peut pas prélever de fonds sans consentement.** Il signe avec son propre compte. Si le débiteur est un autre compte, celui-ci doit d’abord accorder `CanExecuteSettlement` pour cet ordre exact.
- **Un retour `pacs.004` n’est qu’un signalement.** Il ne rembourse pas le payeur. Envoyez aussi un remboursement lié.

Un profil valide des messages. Il ne connecte pas le nœud à Swift, à Fedwire ni à SEPA. Voir la [référence ISO 20022](/fr/reference/torii-endpoints.md#iso-20022-bridge) pour les routes et les champs obligatoires.

## Régler des échanges {#settle-trades}

Ces instructions règlent ensemble les deux côtés d’un échange. Chacune exige le consentement exact de tous les comptes qu’elle débite :

| Échange | Instruction | CLI |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| Livraison contre paiement | `DvpIsi` | `iroha app settlement dvp` |
| Paiement contre paiement | `PvpIsi` | `iroha app settlement pvp` |
| Change de devises au taux d’un oracle | `SettleFxCorridor` | `iroha app settlement settle-fx-corridor` |
| Pension livrée | `RepoIsi`, `ReverseRepoIsi` | `iroha app repo` |
| Coupons et remboursement d’obligations | `RegisterBond`, `RecordBondCashflow` et autres | Aucune |

Un change de devises passe par un corridor : une politique soumise à la gouvernance qui désigne les deux actifs, le flux de taux, le propriétaire de la réserve et les limites par paiement et par période. Un compte doit détenir `CanSetFxCorridorPolicy` pour en modifier un.

Les spécifications des [pensions livrées](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/repo_ops.md) et des [obligations](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/bond_ops.md) en donnent les règles complètes.

## Payer hors ligne {#pay-offline}

Kagemusha est un protocole de portefeuille qui permet de payer de téléphone à téléphone sans réseau. Il fonctionne comme de l’argent liquide que l’on retire d’un compte.

::: warning
Kagemusha est mis en œuvre dans le nœud et dans les SDK Kotlin et Swift, mais il n’est pas qualifié pour la production. Le processus complet doit encore être qualifié avec de vraies preuves sur des téléphones physiques, et la revue indépendante de son système de preuve n’est pas terminée. Ne chargez pas de valeur réelle.
:::

<FlowScene name="offlinePayment">

1. Le payeur charge de la valeur depuis un compte pendant qu’il est en ligne.
2. Le téléphone du destinataire affiche une demande de paiement.
3. Le téléphone du payeur renvoie un paiement accompagné d’une preuve. Le téléphone du destinataire la vérifie sans réseau.
4. Le destinataire se connecte plus tard et décharge la valeur sur un compte.

</FlowScene>

1. **Inscription.** Pendant qu’il est en ligne, le téléphone crée une clé de paiement dans son matériel sécurisé. L’émetteur vérifie l’attestation matérielle du fabricant et signe un justificatif pour le portefeuille. Un opérateur active ce service avec `torii.kagemusha_enrollment`.
2. **Chargement.** Le registre transfère le montant du compte vers une réserve et écrit un reçu de chargement. Le portefeuille peut alors dépenser ce montant hors ligne.
3. **Paiement.** Le téléphone du destinataire crée une demande pour ce payeur et ce montant. Le payeur l’approuve, et son téléphone renvoie un paiement avec une preuve à divulgation nulle de connaissance attestant que la valeur provient de chargements authentiques et n’a pas déjà été dépensée. Le téléphone du destinataire vérifie lui-même la preuve et répond par un reçu de crédit. Aucun serveur n’intervient.
4. **Déchargement.** Tout détenteur peut se connecter et reconvertir la valeur en solde de compte. La réserve paie chaque déchargement une seule fois.

La valeur reçue peut être de nouveau dépensée hors ligne une fois que le téléphone a terminé une étape de preuve locale. Le nombre de transmissions successives n’est pas limité.

Tenez compte des limites suivantes :

- **Un paiement est définitif lorsque le téléphone du payeur le valide.** Il n’y a ni annulation, ni expiration, ni remboursement. Si la connexion est interrompue, le payeur peut seulement renvoyer le même paiement au même destinataire.
- **La sécurité dépend du téléphone.** La protection contre la double dépense suppose un système d’exploitation du fabricant qui n’a été ni rooté ni débridé (jailbreak), avec un matériel sécurisé en état de marche. L’attestation est vérifiée lors de l’inscription. Elle ne protège pas un téléphone compromis par la suite.
- **Chaque actif a d’abord besoin d’un compte de réserve.** Ce compte s’enregistre lui-même comme réserve et doit détenir `CanManageKagemushaWallet` pour l’actif. L’enregistrement est permanent.

Les chargements et les déchargements sont des enregistrements ordinaires du registre : le compte, l’actif et le montant sont publics. Un paiement entre téléphones n’est pas envoyé au registre, mais il n’est pas anonyme. Les téléphones échangent des ID de portefeuille et un hash de chaque ID de compte ; chaque partie peut donc reconnaître un compte qu’elle connaît déjà.

### Transférer des données entre téléphones {#move-data-between-phones}

Les téléphones peuvent échanger ces messages par code QR, par NFC ou par une connexion de proximité. Petal Stream est un moyen supplémentaire : un code animé de pétales de cerisier qu’un écran affiche et que la caméra d’un autre téléphone lit. La caméra peut commencer à n’importe quelle image et en sauter, car le flux envoie en permanence des données de réparation. Aucune réponse du destinataire n’est nécessaire.

Petal Stream transporte toute petite charge utile, jusqu’à 65 536 octets avec les réglages par défaut du récepteur. Il ne contrôle que les erreurs de transmission. Il ne chiffre pas et ne signe pas ; toute personne qui filme l’écran peut donc lire la charge utile.

Les bibliothèques Rust, Kotlin, Swift, JavaScript, Python et C# le prennent en charge. Essayez-le avec la CLI :

```bash
iroha offline petal encode --input message.bin --output ./frames
iroha offline petal simulate --help
```

## Pages connexes {#related-pages}

- [Séquestre natif d’actifs](/fr/blockchain/escrow.md)
- [Règlement privé atomique](/fr/get-started/atomic-private-settlement.md)
- [Interopérabilité](/fr/blockchain/interoperability.md)
- [Surveillance de la fraude](/fr/guide/security/fraud-monitoring.md)
- [Spécification du règlement natif](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/native_atomic_settlement.md)
- [Spécification des codes QR de paiement](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/payment_qr.md)
- [Spécification de Petal Stream](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/petal_stream.md)
