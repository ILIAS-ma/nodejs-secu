# API Security Project

Ce projet implémente une API complète avec authentification JWT, gestion des rôles et permissions, intégration Shopify, et mesures de sécurité avancées.

## 🚀 Fonctionnalités

### Authentification & Sécurité

- ✅ Endpoint GET `/health` - Test de santé de l'API
- ✅ POST `/auth/register` - Inscription utilisateur
- ✅ POST `/auth/login` - Connexion avec JWT (expire en 1h)
- ✅ POST `/auth/change-password` - Changement de mot de passe (invalide tous les tokens)
- ✅ Limitation des tentatives de connexion (5 secondes)
- ✅ Middleware d'authentification JWT
- ✅ Système de rôles et permissions

### Gestion des Utilisateurs

- ✅ GET `/users/my-user` - Informations de l'utilisateur connecté
- ✅ GET `/users` - Liste de tous les utilisateurs (Admin seulement)

### Gestion des Produits Shopify

- ✅ POST `/products` - Créer un produit dans Shopify (Premium/Admin)
- ✅ GET `/products/my-products` - Mes produits
- ✅ GET `/products` - Tous les produits (Admin seulement)
- ✅ GET `/products/my-bestsellers` - Mes meilleures ventes (Premium seulement)

### Rôles et Permissions

- **ADMIN**: Toutes les permissions
- **USER**: Peut voir ses infos, pas de création de produits
- **BAN**: Aucune permission
- **PREMIUM**: Peut créer des produits et voir les meilleures ventes

## 🛠️ Installation

1. **Cloner le projet**

```bash
git clone <repository-url>
cd secu
```

2. **Installer les dépendances**

```bash
npm install
```

3. **Configurer l'environnement**

```bash
cp .env.example .env
```

Remplir le fichier `.env` avec vos configurations :

```env
# Supabase Configuration
SUPABASE_URL=your_supabase_url_here
SUPABASE_KEY=your_supabase_anon_key_here

# JWT Configuration
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES=1h

# Shopify Configuration
SHOPIFY_SHOP_DOMAIN=your-shop.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_shopify_access_token_here
SHOPIFY_API_VERSION=2023-10

# Server Configuration
PORT=3000
```

4. **Configurer Supabase**

- Créer un projet Supabase
- Exécuter le script `schema.sql` dans l'éditeur SQL de Supabase
- Récupérer l'URL et la clé anonyme

5. **Créer les utilisateurs par défaut**

```bash
node create-default-users.js
```

6. **Démarrer le serveur**

```bash
# Mode développement
npm run dev

# Mode production
npm start
```

## 📋 Tests avec Postman

1. **Importer la collection**

   - Ouvrir Postman
   - Importer le fichier `postman-collection.json`
   - Configurer la variable `baseUrl` sur `http://localhost:3000`

2. **Ordre de test recommandé**
   - Health Check
   - Register (créer un utilisateur)
   - Login (récupérer le token JWT)
   - My User (tester l'authentification)
   - Products (tester les permissions)

## 🔐 Sécurité Implémentée

### Authentification JWT

- Tokens avec expiration (1 heure)
- Versioning des tokens (invalidation lors du changement de mot de passe)
- Vérification de la validité des tokens à chaque requête

### Limitation des Tentatives

- Maximum 1 tentative de connexion toutes les 5 secondes par email
- Enregistrement des tentatives avec IP et timestamp

### Gestion des Rôles

- Système de permissions granulaire
- Middleware de vérification des permissions
- Rôles prédéfinis avec permissions spécifiques

### Validation des Données

- Validation des champs requis
- Hashage sécurisé des mots de passe (bcrypt)
- Protection contre les injections SQL (Supabase)

## 📊 Structure de la Base de Données

### Table `roles`

- `id`: Identifiant unique
- `name`: Nom du rôle (ADMIN, USER, BAN, PREMIUM)
- `can_post_products`: Permission de créer des produits
- `can_get_my_user`: Permission de voir ses infos
- `can_get_users`: Permission de voir tous les utilisateurs

### Table `users`

- `id`: Identifiant unique
- `name`: Nom de l'utilisateur
- `email`: Email (unique)
- `password_hash`: Mot de passe hashé
- `role_id`: Référence vers le rôle
- `token_version`: Version du token (pour invalidation)
- `created_at`: Date de création

### Table `products`

- `id`: Identifiant unique
- `shopify_id`: ID du produit dans Shopify
- `created_by`: Référence vers l'utilisateur créateur
- `sales_count`: Nombre de ventes
- `image_url`: URL de l'image
- `created_at`: Date de création

### Table `login_attempts`

- `id`: Identifiant unique
- `email`: Email de la tentative
- `ip_address`: Adresse IP
- `attempted_at`: Timestamp de la tentative

## 🧪 Scénarios de Test

### Test de Limitation des Tentatives

1. Faire plusieurs tentatives de connexion avec un mauvais mot de passe
2. Vérifier que la 2ème tentative est bloquée pendant 5 secondes

### Test d'Expiration des Tokens

1. Se connecter et récupérer un token
2. Changer le mot de passe
3. Essayer d'utiliser l'ancien token (doit échouer)

### Test des Permissions

1. Se connecter avec un utilisateur USER
2. Essayer d'accéder à `/users` (doit échouer)
3. Essayer de créer un produit (doit échouer)

## 🔧 Configuration Shopify

Pour utiliser les fonctionnalités Shopify :

1. Créer un compte Shopify Partner
2. Créer une boutique de développement
3. Générer un access token avec les permissions :
   - `write_products`
   - `read_products`
4. Configurer les variables d'environnement Shopify

## 📝 Endpoints API

### Authentification

- `GET /health` - Test de santé
- `POST /auth/register` - Inscription
- `POST /auth/login` - Connexion
- `POST /auth/change-password` - Changement de mot de passe

### Utilisateurs

- `GET /users/my-user` - Mes informations (Auth requis)
- `GET /users` - Tous les utilisateurs (Admin seulement)

### Produits

- `POST /products` - Créer un produit (Premium/Admin)
- `GET /products/my-products` - Mes produits (Auth requis)
- `GET /products` - Tous les produits (Admin seulement)
- `GET /products/my-bestsellers` - Mes meilleures ventes (Premium seulement)

## 🚨 Codes d'Erreur

- `200` - Succès
- `400` - Données invalides
- `401` - Non authentifié / Token invalide
- `403` - Permissions insuffisantes
- `429` - Trop de tentatives de connexion
- `500` - Erreur serveur

## 📚 Technologies Utilisées

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **Supabase** - Base de données PostgreSQL
- **JWT** - Authentification par tokens
- **bcryptjs** - Hashage des mots de passe
- **Shopify API** - Intégration e-commerce
- **Postman** - Tests d'API

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.
