# Readora — Online Bookstore (React)

Projet de boutique de livres en ligne (e-commerce) : livres physiques (livraison) et eBooks (achat puis lecture en ligne).
Stack : React 18, React Router 6, CSS pur, données locales (aucun backend), build avec Vite.

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # génère le dossier dist/
```

## Compte de démonstration

- Email : `demo@readora.com`
- Mot de passe : `readora123`

Vous pouvez aussi créer un compte depuis la page d'inscription (les comptes sont conservés dans le localStorage du navigateur).

## Pages et routes

| Page | Route |
|---|---|
| Accueil | `/` |
| Catalogue (recherche, filtres, tri) | `/catalogue` |
| Détail d'un livre | `/books/:id` |
| Lecteur eBook | `/read/:id` |
| Panier | `/cart` |
| Paiement + confirmation de commande (protégée) | `/checkout` |
| Ma bibliothèque : mes eBooks, mes commandes, favoris (protégée) | `/library` |
| Connexion / Inscription | `/login`, `/register` |

## Structure

```
src/
  App.jsx, main.jsx, styles.css
  context/AppContext.jsx   état global : utilisateur, favoris, panier, commandes, stock, progression de lecture
  data/books.js, users.js  données fictives
  components/              Navbar, Footer, BookCard, BookCover, SearchBar, Toast, ProtectedRoute...
  pages/                   Home, Catalogue, BookDetails, Cart, Checkout, Reader, MyLibrary, Auth
```

## Règles métier

- Prix en dirhams (DH). Certains livres ont un ancien prix (`oldPrice`) et affichent un pourcentage de réduction.
- Livres physiques : un stock (`stock`). On ne peut pas ajouter plus d'exemplaires que le stock restant (« Out of stock » si 0, par exemple « Nineteen Eighty-Four »).
- eBooks : achat à l'unité (1 exemplaire par commande). Sans achat, le lecteur n'affiche que la première page (aperçu gratuit) ; après l'achat, le livre complet est lisible et la progression est sauvegardée.
- Livraison : 30 DH, gratuite à partir de 300 DH de livres physiques. Aucun frais pour une commande d'eBooks uniquement.
- Le panier fonctionne sans compte ; la commande (checkout) demande une connexion.
- Paiement simulé : carte bancaire (validation du format uniquement, rien n'est enregistré) ou paiement à la livraison (livres physiques seulement).
- Une commande validée vide le panier, réduit le stock et apparaît dans « My Library » > « My orders ».
- Favoris : connexion requise.

## Remarques

- Les couvertures sont générées en CSS/SVG (couleurs et motifs définis dans `data/books.js`).
- Les textes du lecteur sont des extraits originaux (résumés de lecture), pas le texte intégral des œuvres. Remplacez le champ `reading` d'un livre par le texte de votre choix (ex. domaine public sur Project Gutenberg).
- Les informations de publication et les notes sont indicatives (données d'exemple).
- Le stock et les commandes sont conservés dans le localStorage du navigateur (aucun backend). Pour repartir de zéro, vider le localStorage du site.
- Déploiement : `vercel.json` et `public/_redirects` sont fournis pour le routage côté client (Vercel / Netlify).
