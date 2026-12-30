---
translation_locale: fr
translation_source: /get-started/explore.md
translation_source_hash: 5bd2a84b2c92ede793b818a5c673c2c15a99201f2070f3dee7c28a63efe9b85c
translation_status: machine-validated
translation_engine: google-translate
---

# Explorez Taira {#explore-taira}

Inspectez le réseau de test public depuis votre navigateur. Commencez par l’exemple hors ligne ou demandez un instantané au Taira. Vous n’avez besoin d’aucun portefeuille, jeton ou installation.

## Lire un bloc {#read-a-block}

La hauteur compte les blocs. La file d'attente compte les transactions en attente d'entrer dans un bloc. Un réseau inactif peut rester à la même hauteur.

`peers` — Le nombre d'autres nœuds connectés à ce nœud.

<TairaExplorer />

## Lire un reçu {#read-a-receipt}

Faites correspondre le hachage sur le reçu avec le hachage de votre portefeuille. Le numéro de bloc vous indique où la transaction a été enregistrée. Un bloc peut contenir des transactions rejetées, alors vérifiez également le résultat individuel.

- `authority` — Le compte qui a autorisé la transaction.
- `status` — Le résultat enregistré dans le bloc. Comparez les deux transactions dans le bloc d'exemple. Une seule a réussi.

La recherche envoie uniquement un hachage de transaction public au Taira. Ne saisissez jamais de clé privée. Si un reçu est manquant, vérifiez le réseau et vérifiez à nouveau le même hachage plus tard.

## Essayez-le vous-même {#try-it-yourself}

[Pratiquer un paiement par portefeuille](/fr/get-started/using-iroha.md)

[Lire les données publiques avec du code](/fr/cookbook/query-ledger-state.md)

[Créer et financer un compte test](/fr/cookbook/connect-to-taira.md)
