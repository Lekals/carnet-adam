# Carnet d'Adam

Petite app web de suivi (biberons, tétées, couches, sommeil, soins, croissance), partagée entre Karim et Emy.

- Hébergement : GitHub Pages. Données : Firebase Firestore (offert, plan gratuit).
- Accès : lien secret `…/#k=CODE`. Le code est mémorisé sur le téléphone ; les données sont rangées sous `carnets/CODE/`.
- `config.js` contient la configuration Firebase (publique par nature) ; les règles Firestore sont dans `firestore.rules`.
- Hors ligne : `sw.js` copie toute l'app (y compris `config.js` et `vendor/`, Firebase 10.14.1) dès l'installation. Augmenter le numéro de `CACHE` à chaque mise à jour.
- Affichage : mode nuit de 20 h à 7 h, réglable par téléphone (bouton soleil/lune).
