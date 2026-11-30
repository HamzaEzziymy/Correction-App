# Guide d'Exportation Excel - Modules & Éléments

## 📤 Vue d'ensemble

La fonctionnalité d'export Excel vous permet d'exporter vos modules et éléments avec **personnalisation complète** :
- ✅ Choisir les colonnes à exporter
- ✅ Définir l'ordre des colonnes
- ✅ Sélectionner le mode d'export (modules + éléments, modules seuls, éléments seuls)
- ✅ Filtrer les données avant export

## 🎯 Fonctionnalités Principales

### 1. Sélection des Colonnes
Choisissez exactement quelles informations vous souhaitez exporter parmi **19 champs disponibles** :

#### 📦 Module (9 champs)
- **Code Module** - Identifiant unique du module
- **Nom Module** - Nom complet du module
- **Abréviation Module** - Sigle ou abréviation
- **Nature** - MJ (Module Majeur) ou CM (Module Complémentaire)
- **Quadrimestre** - 1 ou 2
- **Coefficient Module** - Poids du module
- **Seuil Validation Module** - Note minimale requise
- **Crédits Requis** - Nombre de crédits ECTS
- **Description Module** - Description détaillée

#### 📅 Semestre (2 champs)
- **Code Semestre** - Ex: S1, S2, S3
- **Nom Semestre** - Nom complet du semestre

#### 📊 Niveau (2 champs)
- **Code Niveau** - Code du niveau académique
- **Nom Niveau** - Nom du niveau (L1, L2, etc.)

#### 🎓 Filière (2 champs)
- **Nom Filière** - Nom de la filière
- **Code Filière** - Code de la filière

#### 🧩 Élément (5 champs)
- **Nom Élément** - Nom de l'élément constitutif
- **Type Élément** - COURS, TD, TP, STAGE
- **Coefficient Élément** - Poids de l'élément
- **Seuil Validation Élément** - Note minimale
- **Est Obligatoire** - Oui/Non

### 2. Organisation des Colonnes
Réorganisez l'ordre des colonnes selon vos besoins :
- 🔼 Bouton "Haut" - Déplacer la colonne vers le haut
- 🔽 Bouton "Bas" - Déplacer la colonne vers le bas
- ❌ Bouton "Retirer" - Supprimer la colonne de l'export

### 3. Modes d'Export

#### Mode 1 : Modules avec éléments (Par défaut)
Exporte une ligne par élément, avec les informations du module répétées sur chaque ligne.

**Exemple** :
```
| Code Module | Nom Module | Nom Élément | Type Élément | Coefficient Élément |
|-------------|------------|-------------|--------------|-------------------|
| MATH-1      | Maths      | Cours       | COURS        | 0.6               |
| MATH-1      | Maths      | TD          | TD           | 0.4               |
| PHYS-1      | Physique   | TP          | TP           | 1.0               |
```

**Option** : Inclure les modules sans éléments (ajoute une ligne pour les modules qui n'ont pas d'éléments)

#### Mode 2 : Modules uniquement
Exporte une ligne par module, sans les éléments.

**Exemple** :
```
| Code Module | Nom Module | Nature | Quadrimestre | Coefficient Module | Code Semestre |
|-------------|------------|--------|--------------|-------------------|---------------|
| MATH-1      | Maths      | MJ     | 1            | 2.0               | S1            |
| PHYS-1      | Physique   | MJ     | 1            | 2.5               | S1            |
```

#### Mode 3 : Éléments uniquement
Exporte une ligne par élément, en incluant les informations du module parent.

**Exemple** :
```
| Code Module | Nom Élément | Type Élément | Coefficient Élément | Code Semestre |
|-------------|-------------|--------------|-------------------|---------------|
| MATH-1      | Cours       | COURS        | 0.6               | S1            |
| MATH-1      | TD          | TD           | 0.4               | S1            |
| PHYS-1      | TP          | TP           | 1.0               | S1            |
```

## 🚀 Comment Utiliser

### Étape 1 : Accéder à l'export
1. Allez dans **Modules & Éléments**
2. Cliquez sur le bouton **"Exporter"** (icône bleue avec flèche vers le bas)

### Étape 2 : Personnaliser les colonnes

#### Panel Gauche - Champs Disponibles
- Parcourez les champs organisés par catégorie (Module, Semestre, Niveau, Filière, Élément)
- **Cliquez sur un champ** pour l'ajouter/retirer de l'export
- **Cliquez sur une catégorie** pour sélectionner/désélectionner tous les champs de la catégorie
- Icône 👁️ = Champ sélectionné
- Icône 👁️‍🗨️ = Champ non sélectionné

#### Panel Droit - Ordre d'Export
- Visualisez l'ordre des colonnes dans votre fichier Excel
- Utilisez les flèches ⬆️ ⬇️ pour réorganiser
- Cliquez sur ❌ pour retirer une colonne
- Le numéro indique la position de la colonne

### Étape 3 : Choisir le mode d'export
En bas du modal, sélectionnez :
- **Modules avec éléments** - Export complet (recommandé)
- **Modules uniquement** - Pour une vue synthétique
- **Éléments uniquement** - Pour analyser les éléments

### Étape 4 : Options supplémentaires
Si mode "Modules avec éléments" :
- ☑️ Cochez "Inclure les modules sans éléments" pour exporter également les modules qui n'ont pas d'éléments

### Étape 5 : Exporter
1. Vérifiez le nombre de lignes à exporter (affiché en bas)
2. Cliquez sur **"Exporter X ligne(s)"**
3. Le fichier `export_modules_YYYY-MM-DD.xlsx` sera téléchargé

## 💡 Cas d'Usage

### Export pour analyse complète
**Colonnes** : Toutes sélectionnées  
**Mode** : Modules avec éléments  
**Usage** : Analyse complète, documentation, archivage

### Export pour tableau de bord
**Colonnes** : Code Module, Nom Module, Nature, Coefficient Module, Code Semestre  
**Mode** : Modules uniquement  
**Usage** : Vue d'ensemble, reporting management

### Export pour planification
**Colonnes** : Nom Module, Nom Élément, Type Élément, Code Semestre  
**Mode** : Modules avec éléments  
**Usage** : Planification des enseignements, répartition des salles

### Export pour calcul de charges
**Colonnes** : Code Module, Nom Élément, Type Élément, Coefficient Élément  
**Mode** : Éléments uniquement  
**Usage** : Calcul des heures d'enseignement, attribution aux enseignants

### Export par filière
1. Utilisez les filtres de la page (semestre, nature)
2. Ouvrez le modal d'export
3. Seuls les modules filtrés seront exportés

## 🎨 Interface

### Panneau Gauche (Champs Disponibles)
```
┌─────────────────────────────────┐
│ CHAMPS DISPONIBLES              │
├─────────────────────────────────┤
│ 📦 Module                       │
│   □ Code Module                 │
│   □ Nom Module                  │
│   □ Abréviation Module          │
│   ...                           │
│                                 │
│ 📅 Semestre                     │
│   □ Code Semestre               │
│   □ Nom Semestre                │
│                                 │
│ 🧩 Élément                      │
│   □ Nom Élément                 │
│   □ Type Élément                │
│   ...                           │
└─────────────────────────────────┘
```

### Panneau Droit (Ordre d'Export)
```
┌─────────────────────────────────┐
│ ORDRE D'EXPORT        5 colonnes│
├─────────────────────────────────┤
│ ⬆️⬇️  [1] Code Module        ❌ │
│ ⬆️⬇️  [2] Nom Module         ❌ │
│ ⬆️⬇️  [3] Nature             ❌ │
│ ⬆️⬇️  [4] Coefficient Module ❌ │
│ ⬆️⬇️  [5] Code Semestre      ❌ │
└─────────────────────────────────┘
```

## 🔧 Fonctionnalités Avancées

### Prévisualisation du nombre de lignes
Le modal affiche en temps réel :
- Nombre de modules concernés
- Nombre de lignes qui seront exportées

### Combinaison avec les filtres
Vous pouvez combiner l'export avec les filtres de la page :
1. Appliquez vos filtres (semestre, nature, recherche)
2. Ouvrez le modal d'export
3. Seuls les modules filtrés seront exportés

**Exemple** : 
- Filtrer par "Semestre S1"
- Exporter uniquement les modules de S1

### Réutilisation de configuration
À chaque ouverture du modal, les colonnes sélectionnées par défaut sont :
- Code Module
- Nom Module
- Abréviation Module
- Nature
- Quadrimestre
- Coefficient Module
- Seuil Validation Module
- Code Semestre
- Nom Élément
- Type Élément
- Coefficient Élément

Vous pouvez les modifier à chaque export.

## 📊 Format du Fichier Excel

### Nom du fichier
`export_modules_2026-11-30.xlsx`  
(Format : export_modules_AAAA-MM-JJ)

### Structure
- **1 feuille** : "Modules_Elements"
- **En-têtes** : Première ligne avec les noms de colonnes
- **Données** : À partir de la ligne 2
- **Format** : .xlsx (compatible Excel, LibreOffice, Google Sheets)

### Exemple de sortie
```excel
Code Module | Nom Module | Nature | Coefficient Module | Nom Élément | Type Élément
MATH-1      | Maths I    | MJ     | 2.0                | Cours       | COURS
MATH-1      | Maths I    | MJ     | 2.0                | TD          | TD
PHYS-1      | Physique   | MJ     | 2.5                | TP          | TP
```

## 🎯 Astuces & Bonnes Pratiques

### Pour un export rapide
1. Utilisez la configuration par défaut
2. Sélectionnez le mode adapté
3. Exportez !

### Pour un export personnalisé
1. Désélectionnez d'abord les champs non nécessaires par catégorie
2. Ajoutez uniquement ce dont vous avez besoin
3. Réorganisez selon votre préférence
4. Exportez

### Pour exporter par filière
1. Filtrez par semestre sur la page principale
2. Ouvrez l'export
3. Ajoutez les colonnes Filière pour identification

### Pour analyser les coefficients
1. Sélectionnez : Module, Élément, Coefficients
2. Mode : Modules avec éléments
3. Analysez la répartition dans Excel

## ⚠️ Points d'Attention

### Modules sans éléments
Par défaut, en mode "Modules avec éléments", les modules sans éléments ne sont **pas exportés**.  
➡️ Cochez "Inclure les modules sans éléments" pour les inclure.

### Nombre de lignes
Le mode "Modules avec éléments" peut générer **beaucoup de lignes** si vous avez de nombreux éléments par module.  
➡️ Vérifiez le nombre de lignes affiché avant d'exporter.

### Filtres actifs
L'export respecte **les filtres actifs** sur la page.  
➡️ Si vous avez filtré par semestre, seuls ces modules seront exportés.

### Colonnes vides
Si vous sélectionnez des champs qui n'ont pas de valeur (ex: Description Module vide), la colonne apparaîtra vide dans Excel.  
➡️ C'est normal, vous pouvez remplir ces données plus tard.

## 🔄 Workflow Complet : Export → Modification → Import

### 1. Exporter les données actuelles
```
Modules & Éléments → Exporter → Sélectionner colonnes → Télécharger
```

### 2. Modifier dans Excel
```
Ouvrir fichier → Modifier données → Enregistrer
```

### 3. Réimporter
```
Modules & Éléments → Importer → Choisir fichier → Mode "Mettre à jour" → Importer
```

**Résultat** : Vos modifications sont appliquées en masse !

## 📝 Exemples Concrets

### Exemple 1 : Export pour le directeur des études
**Objectif** : Vue synthétique des modules  
**Colonnes** :
- Code Module
- Nom Module
- Nature
- Coefficient Module
- Crédits Requis
- Code Semestre
- Nom Filière

**Mode** : Modules uniquement

### Exemple 2 : Export pour le service de planification
**Objectif** : Planifier les séances  
**Colonnes** :
- Code Module
- Nom Module
- Code Semestre
- Nom Élément
- Type Élément

**Mode** : Modules avec éléments

### Exemple 3 : Export pour calcul de charges
**Objectif** : Calculer les heures d'enseignement  
**Colonnes** :
- Code Module
- Nom Élément
- Type Élément
- Coefficient Élément

**Mode** : Éléments uniquement

## 🆘 Résolution de Problèmes

### Le bouton "Exporter" ne répond pas
- Vérifiez que vous avez des modules à exporter
- Rafraîchissez la page

### L'export contient 0 lignes
- Vérifiez vos filtres actifs
- En mode "Modules avec éléments", assurez-vous que vos modules ont des éléments OU cochez "Inclure les modules sans éléments"

### Le fichier ne se télécharge pas
- Vérifiez que les pop-ups ne sont pas bloquées
- Essayez avec un autre navigateur
- Vérifiez l'espace disque disponible

### Les colonnes ne s'affichent pas dans l'ordre
- Vérifiez l'ordre dans le panneau droit du modal
- Utilisez les flèches pour réorganiser

### Le fichier Excel est vide
- Assurez-vous d'avoir sélectionné au moins une colonne
- Vérifiez que vous avez des données correspondant au mode sélectionné

## 💻 Architecture Technique

### Frontend
- **Composant** : `resources/js/Components/ExcelExportModal.jsx`
- **Librairie** : `xlsx` (npm package)
- **Génération** : Côté client (navigateur)

### Avantages de l'export côté client
- ✅ Aucune charge serveur
- ✅ Instantané
- ✅ Pas de limite de taille (mémoire navigateur uniquement)
- ✅ Respect des filtres en temps réel

### Données exportées
- Utilise les modules déjà chargés dans la page
- Respecte les filtres actifs (semestre, nature, recherche)
- Suit la hiérarchie Module → Semestre → Niveau → Filière → Éléments

---

**Version** : 1.0  
**Date** : Novembre 2026  
**Besoin d'aide ?** Consultez les autres guides ou contactez le support technique
