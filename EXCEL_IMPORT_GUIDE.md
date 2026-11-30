# Guide d'Importation Excel - Modules & Éléments

## 📋 Vue d'ensemble

Votre application dispose maintenant d'une fonctionnalité complète d'importation Excel pour les **Modules & Éléments**. Cette fonctionnalité permet d'importer en masse des modules académiques et leurs éléments constitutifs à partir de fichiers Excel (.xlsx, .xls, .csv).

## ✅ Fonctionnalités Implémentées

### Backend (PHP/Laravel)
- ✅ Contrôleur `AcademicCatalogController` avec méthode `importModules()`
- ✅ Route POST `/academic-catalog/import-modules`
- ✅ Validation complète des données
- ✅ Support pour création et mise à jour (upsert)
- ✅ Gestion des transactions pour l'intégrité des données
- ✅ Support pour plusieurs éléments par module
- ✅ Mappage automatique des semestres par code

### Frontend (React/Inertia)
- ✅ Bouton "Importer Excel" dans la page Modules & Éléments
- ✅ Modal d'importation avec drag & drop
- ✅ Téléchargement de modèle Excel pré-rempli
- ✅ Prévisualisation des données avant importation
- ✅ Validation en temps réel avec messages d'erreur
- ✅ Statistiques d'importation détaillées
- ✅ Support mode sombre

## 🚀 Comment Utiliser

### 1. Accéder à la fonctionnalité
1. Connectez-vous à l'application
2. Allez sur **Modules & Éléments** dans le menu
3. Cliquez sur le bouton **"Importer Excel"** (icône verte)

### 2. Télécharger le modèle
1. Dans la modal qui s'ouvre, cliquez sur **"Télécharger le modèle (.xlsx)"**
2. Un fichier `modele_modules_elements.xlsx` sera téléchargé avec des exemples

### 3. Préparer vos données
Ouvrez le fichier téléchargé dans Excel et remplissez les colonnes :

#### Colonnes pour les Modules (Obligatoires)
- **code_module** : Code unique du module (max 20 caractères) - OBLIGATOIRE
- **nom_module** : Nom complet du module - OBLIGATOIRE
- **abreviation_module** : Abréviation (optionnel, utilisera code_module par défaut)
- **nature** : MJ (Module Majeur) ou CM (Module Complémentaire)
- **quadrimestre** : 1 ou 2
- **coefficient_module** : Coefficient du module (nombre décimal)
- **seuil_validation** : Note minimale pour valider (0-20)
- **credits_requis** : Nombre de crédits ECTS
- **description** : Description du module (optionnel)
- **code_semestre** : Code du semestre (ex: S1, S2, S3)

#### Colonnes pour les Éléments (Optionnels)
- **nom_element** : Nom de l'élément constitutif
- **type_element** : COURS, TD, TP ou STAGE
- **coefficient_element** : Coefficient de l'élément
- **seuil_element** : Seuil de validation (0-20)
- **est_obligatoire** : oui/non, true/false, 1/0

### 4. Format du fichier Excel

#### Exemple 1 : Module simple sans éléments
| code_module | nom_module | abreviation_module | nature | quadrimestre | coefficient_module | seuil_validation | credits_requis | code_semestre |
|-------------|------------|-------------------|--------|--------------|-------------------|------------------|----------------|---------------|
| MATH-1 | Mathématiques I | MATH1 | MJ | 1 | 2.0 | 10.0 | 6 | S1 |

#### Exemple 2 : Module avec plusieurs éléments
| code_module | nom_module | nature | quadrimestre | coefficient_module | code_semestre | nom_element | type_element | coefficient_element |
|-------------|------------|--------|--------------|-------------------|---------------|-------------|--------------|-------------------|
| PHYS-1 | Physique Générale | MJ | 1 | 2.5 | S1 | Cours Physique | COURS | 0.6 |
| PHYS-1 | Physique Générale | MJ | 1 | 2.5 | S1 | TP Physique | TP | 0.4 |

**Note importante** : Répétez les informations du module sur chaque ligne pour chaque élément.

### 5. Importer le fichier
1. Glissez-déposez votre fichier Excel dans la zone prévue, ou cliquez pour parcourir
2. L'application va automatiquement :
   - Lire et valider les données
   - Afficher une prévisualisation
   - Montrer les erreurs éventuelles
3. Vérifiez les statistiques affichées :
   - Nombre de lignes
   - Nombre de modules uniques
   - Nombre d'éléments
   - Nombre d'erreurs
4. Choisissez le mode d'importation :
   - **Mettre à jour si existe** : Met à jour les modules existants
   - **Ignorer les existants** : Ne crée que les nouveaux modules
5. Cliquez sur **"Importer X lignes"**

### 6. Vérifier le résultat
Un message de succès apparaîtra avec le détail :
- X module(s) créé(s)
- X module(s) mis à jour
- X élément(s) créé(s)
- X élément(s) mis à jour

## 🎯 Fonctionnalités Avancées

### Semestre par défaut
Vous pouvez sélectionner un semestre par défaut dans la modal. Il sera utilisé pour tous les modules qui n'ont pas de colonne `code_semestre` renseignée.

### Alias de colonnes
Le système reconnaît plusieurs variantes de noms de colonnes :
- `code_module`, `code`, `codemodule`, `module_code`
- `nom_module`, `nommodule`, `module`, `nom_du_module`
- `coefficient`, `coeff`, `coefficient_module`
- Etc.

Cela permet d'utiliser vos propres fichiers Excel existants sans avoir à renommer toutes les colonnes.

### Validation automatique
Le système valide automatiquement :
- ✅ Codes module uniques et non vides
- ✅ Noms de module non vides
- ✅ Quadrimestre = 1 ou 2
- ✅ Coefficients > 0
- ✅ Seuils entre 0 et 20
- ✅ Types d'élément valides (COURS, TD, TP, STAGE)
- ✅ Codes semestre existants dans la base de données

### Formats supportés
- **Excel moderne** : .xlsx
- **Excel ancien** : .xls
- **CSV** : .csv (séparateur virgule)

## 🔧 Architecture Technique

### Backend - Route et Méthode
```php
POST /academic-catalog/import-modules
Méthode: AcademicCatalogController@importModules
```

### Validation Laravel
```php
'rows' => ['required', 'array', 'min:1'],
'rows.*.code_module' => ['required', 'string', 'max:20'],
'rows.*.nom_module' => ['required', 'string', 'max:100'],
// ... etc
```

### Logique d'import
1. Validation des données
2. Résolution des semestres par code ou ID
3. Transaction database
4. Création/Mise à jour des modules
5. Création/Mise à jour des éléments
6. Statistiques de retour

### Frontend - Composants
- **Page** : `resources/js/Pages/ModulesElements/Index.jsx`
- **Modal** : `resources/js/Components/ExcelImportModal.jsx`
- **Librairie** : `xlsx` (npm package)

### Données passées
```javascript
{
  filieres: [], // Avec niveaux et semestres
  modules: [],
  semestres: [],
  success: ''
}
```

## 🐛 Résolution des Problèmes

### Le bouton "Importer Excel" n'apparaît pas
- Vérifiez que vous êtes bien connecté
- Vérifiez que vous êtes sur la page `/modules-elements`
- Effacez le cache du navigateur

### Erreur "semestre introuvable"
- Vérifiez que le code_semestre existe dans Structure Académique
- Ou sélectionnez un semestre par défaut dans la modal

### Erreur "code_module existe déjà"
- Choisissez le mode "Mettre à jour si existe"
- Ou modifiez le code_module pour le rendre unique

### L'import échoue silencieusement
- Ouvrez la console du navigateur (F12)
- Vérifiez les logs Laravel dans `storage/logs`
- Vérifiez la connexion à la base de données

## 📝 Exemple Complet

Voici un fichier Excel complet avec 2 modules et leurs éléments :

```csv
code_module,nom_module,abreviation_module,nature,quadrimestre,coefficient_module,seuil_validation,credits_requis,code_semestre,nom_element,type_element,coefficient_element,seuil_element,est_obligatoire
ANAT-1,Anatomie Générale,ANAT1,MJ,1,2.0,10.0,6,S1,Cours Anatomie,COURS,0.7,10.0,oui
ANAT-1,Anatomie Générale,ANAT1,MJ,1,2.0,10.0,6,S1,TP Dissection,TP,0.3,10.0,oui
BIOCH-1,Biochimie Structurale,BIOCH,CM,1,1.5,10.0,4,S1,TD Biochimie,TD,1.0,10.0,oui
```

## 🎨 Captures d'écran conceptuelles

### 1. Bouton d'import
- Situé en haut à droite de la page Modules & Éléments
- Icône Excel verte avec texte "Importer Excel"

### 2. Modal d'importation
- En-tête avec icône Excel
- Sélection du semestre par défaut
- Bouton de téléchargement du modèle
- Zone drag & drop pour le fichier
- Tableau de prévisualisation
- Statistiques en temps réel
- Boutons Annuler / Importer

### 3. Résultats
- Message de succès en vert
- Détail des opérations effectuées
- Liste des modules mise à jour automatiquement

## 🔐 Sécurité

- ✅ Authentification requise
- ✅ Validation côté serveur
- ✅ Transactions database
- ✅ Protection CSRF (Laravel)
- ✅ Validation des types de fichiers
- ✅ Limitation de taille (configurée dans php.ini)

## 📊 Performance

- Importation par lot (bulk insert optimisé)
- Transaction unique pour l'intégrité
- Validation avant insertion
- Pas de limite théorique de lignes (limitée par PHP memory_limit)

## 🔄 Mises à jour futures possibles

- [ ] Export Excel des modules existants
- [ ] Import avec validation asynchrone pour gros fichiers
- [ ] Support d'autres formats (JSON, CSV avec autres séparateurs)
- [ ] Historique des imports
- [ ] Rollback d'import
- [ ] Templates multiples selon les filières

## 📞 Support

Pour toute question ou problème :
1. Vérifiez ce guide
2. Consultez les logs Laravel : `storage/logs/laravel.log`
3. Vérifiez la console du navigateur (F12)

---

**Version** : 1.0  
**Date** : Novembre 2026  
**Auteur** : Développement Correction-App
