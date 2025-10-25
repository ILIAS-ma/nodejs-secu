# Configuration Git - Repository Distant

## Commandes à exécuter pour configurer le repository GitHub :

```bash
git remote add origin https://github.com/ILIAS-ma/nodejs-secu.git
git branch -M main
git push -u origin main
```

## Étapes complètes :

1. **Initialiser Git** (si pas encore fait) :

```bash
git init
```

2. **Ajouter tous les fichiers** :

```bash
git add .
```

3. **Premier commit** :

```bash
git commit -m "Initial commit - API Security Project"
```

4. **Configurer le repository distant** :

```bash
git remote add origin https://github.com/ILIAS-ma/nodejs-secu.git
```

5. **Renommer la branche principale** :

```bash
git branch -M main
```

6. **Pousser vers GitHub** :

```bash
git push -u origin main
```

## Vérification :

Pour vérifier que tout est bien configuré :

```bash
git remote -v
git status
```
