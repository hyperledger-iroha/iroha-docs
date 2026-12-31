---
translation_locale: fr
translation_source: /get-started/using-iroha.md
translation_source_hash: abb5c1f8a927357f23c3430de14602a5aa526caa23c0f526f3b98d3480ae6549
translation_status: machine-validated
translation_engine: google-translate
---

# Utiliser Iroha {#using-iroha}

Iroha enregistre qui possède un actif et quels transferts ont réussi. Un portefeuille vous permet d'examiner les demandes et de les autoriser avec votre compte. Vous pouvez pratiquer ici sans créer de compte ni déplacer de fonds.

## Choisissez un réseau {#choose-a-network}

Utilisez Taira pour vous entraîner avec le test XOR. Minamoto utilise le vrai XOR. Chaque réseau a des soldes distinctes. Vérifiez le réseau dans les deux portefeuilles avant d'envoyer quoi que ce soit.

Dans un portefeuille prenant en charge Taira, créez un compte de test distinct. Si le portefeuille propose un service de distribution, utilisez-le pour demander des XOR de test. Vérifiez le réseau et le montant avant de signer. Attendez que le solde apparaisse.

[Réclamer des XOR de test · CLI](/fr/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Recevoir un paiement {#receive-a-payment}

Ouvrez le compte destinataire dans votre portefeuille et partagez son adresse publique I105. Copiez exactement l'adresse entière, y compris les lettres majuscules et les caractères japonais. Ne partagez jamais une clé privée ou une phrase de récupération.

Un alias est un nom lisible pour un compte. Demandez à l’expéditeur de comparer l’adresse résolue par son portefeuille avec la vôtre.

<AddressInspector />

Les couleurs séparent le préfixe du réseau, l'identifiant du compte et la somme de contrôle. Ce schéma montre uniquement les pièces. Utilisez votre portefeuille pour valider l'adresse et confirmer le destinataire séparément.

## Connectez un portefeuille et envoyez {#connect-a-wallet-and-send}

1. Ouvrez une application fiable. Vérifiez son nom et les autorisations demandées avant d'accepter une connexion.
2. Choisissez l'actif et le montant. Comparez l'adresse complète du destinataire et le réseau dans le portefeuille avec la destination prévue.
3. Vérifiez qui paie les frais et le montant maximum. Refusez toute demande inattendue. Approuver une connexion et approuver un paiement sont des décisions distinctes.
4. Approuvez une fois et enregistrez le hachage de la transaction. Déconnectez l'application lorsque vous avez terminé.

Des frais sont payés pour le traitement de la demande. Si vous envoyez 1 XOR et payez des frais de 0.01 XOR, vous dépensez 1.01 XOR et le destinataire reçoit 1 XOR.

## Pratiquer un transfert {#practice-a-transfer}

Choisissez un résultat et parcourez un transfert simulé d’un jeton de test. Les soldes et les frais sont des exemples. Aucune demande ne quitte cette page.

<PaymentPractice />

## Mon paiement est-il arrivé ? {#did-my-payment-arrive}

Recherchez le hachage d'origine sur le bon réseau. Vérifiez le résultat de la transaction et le solde de l'actif exact dans le compte récepteur. Si le portefeuille perd sa connexion, vérifiez ce même hachage avant de l'envoyer à nouveau.

[Vérifier une transaction test](/fr/get-started/explore.md#read-a-block)

[Obtenir de l'aide en cas d'échec de paiement](/fr/help/overview.md)

[Découvrez comment fonctionnent les comptes et les alias](/fr/blockchain/accounts.md)
