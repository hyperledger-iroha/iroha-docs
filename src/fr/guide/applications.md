---
translation_locale: fr
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# Créer une application {#build-an-application}

Exécutez six petites applications avec Node.js 24. Chacune commence avec des données d'exemple locales et vérifie son résultat. Suivez ensuite les recettes liées pour remplacer les exemples de données par des opérations de grand livre. Commencez chaque exercice d’écriture sur un nouveau réseau local.

[Démarrer un réseau local](/fr/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">Téléchargez les exemples</a>

## Points de fidélité {#loyalty-points}

Exécutez le premier exemple dans le répertoire de téléchargement. Émettez 100 points, attribuez-en 25 à un client et échangez-en 10. L'émetteur conserve 75 et le client en détient 15. L'offre restante est de 90.

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[Enregistrez et créez un actif de points](/fr/cookbook/fungible-assets.md)

Utilisez un compte client distinct. Après l'attribution, laissez le client autoriser le rachat. Comparez les soldes et l’offre totale après la combustion. Vérifiez qui peut émettre des points avec un deuxième compte qui ne dispose pas de l'autorisation Mint.

[Accorder des autorisations limitées](/fr/cookbook/permissions-and-roles.md)

## Billets numériques {#digital-tickets}

Émettez un billet numéroté et transférez-le au client. À la porte, vérifiez le propriétaire actuel et enregistrez l'admission une fois. La deuxième analyse doit échouer.

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[Enregistrez et transférez un billet](/fr/cookbook/nfts.md)

Conservez la décision d’admission en une seule opération atomique. Sérialisez les analyses à une seule porte ou appliquez la règle dans un contrat pour plusieurs portes. Attendez l’admission enregistrée avant d’ouvrir le portail.

[Construire et tester un contrat](/fr/cookbook/smart-contracts.md)

## Marché {#marketplace}

Réservez 12 tokens pour une commande. Remettez-les au vendeur après la livraison ou restituez-les à l'acheteur en cas d'annulation. Essayez les deux succursales et vérifiez que le séquestre ne peut pas payer deux fois.

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[Ouvrir et inspecter un séquestre](/fr/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

Conservez la référence de la commande avec l'identifiant du séquestre. Après la libération, vérifiez l'état final et le solde du vendeur. Un remboursement après règlement est un paiement distinct lié au reçu original.

[Effectuer un remboursement](/fr/blockchain/payments.md)

## Approbations du Trésor {#treasury-approvals}

Créez trois signataires avec des poids de 1, 1 et 2. Exigez un total de 3. Les deux premiers ne peuvent pas autoriser un paiement seuls. Répéter une signature n’ajoute aucun poids.

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[Enregistrez une politique et approuvez une proposition](/fr/cookbook/multisig.md)

Financez la trésorerie, remplacez l’exemple d’instruction de métadonnées par un transfert et examinez le hachage exact de l’instruction avant approbation. Vérifiez le solde du destinataire une fois le seuil atteint.

## Paiement du portefeuille {#wallet-checkout}

Associez le portefeuille à une session de paiement. Afficher le montant et la destination. En cas de refus, la commande doit rester impayée. Une fois approuvé, stockez le hachage de la transaction avec la commande.

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[Connectez un navigateur et un portefeuille](/fr/cookbook/wallet-connect.md)

Essayez d'abord de refuser. Soumettez ensuite un paiement approuvé et comparez son reçu avec le montant et la destination demandés avant d'exécuter la commande.

## Moniteur de paiement {#payment-monitor}

Regardez deux paiements. Déconnectez-vous après le premier, rejouez un double et récupérez le second à partir des enregistrements stockés. Comptez une fois chaque paiement réussi.

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[Abonnez-vous aux événements en direct](/fr/cookbook/stream-events.md)

Ouvrez le flux avant de le soumettre. Conserver le dernier bloc traité et le hachage de transaction. Après vous être reconnecté, réconciliez chaque bloc manquant et ignorez les hachages en double. Confirmez le résultat avant de créditer une commande.

[Vérifier la transaction stockée](/fr/cookbook/submit-and-verify-transactions.md)
