# Contrainte Étudiant par Module

## 📋 Règle de Gestion

**Un étudiant peut apparaître plusieurs fois dans la table Étudiants, MAIS seulement une fois par module.**

### Exemples

#### ✅ VALIDE: Même étudiant dans différents modules

```
id | nom    | prenom | code_anonymat | id_module | Module
---|--------|--------|---------------|-----------|------------------
1  | ALAMI  | SARA   | 101           | 17        | Biologie
2  | ALAMI  | SARA   | 101           | 25        | Chimie
3  | ALAMI  | SARA   | 101           | 33        | Mathématiques
```
✅ **Autorisé** - Même code anonymat 101, mais dans 3 modules différents

#### ❌ INVALIDE: Même étudiant deux fois dans le même module

```
id | nom    | prenom | code_anonymat | id_module | Module
---|--------|--------|---------------|-----------|------------------
1  | ALAMI  | SARA   | 101           | 17        | Biologie
2  | ALAMI  | SARA   | 101           | 17        | Biologie  ← ERREUR
```
❌ **Refusé** - Code anonymat 101 existe déjà dans le module 17

---

## 🔧 Contrainte Technique

### Contrainte Unique Composite

```sql
UNIQUE KEY `etudiants_module_anonymat_unique` (`id_module`, `code_anonymat`)
```

Cette contrainte garantit qu'une combinaison `(id_module, code_anonymat)` est unique dans toute la table.

### Comportement

| Situation | id_module | code_anonymat | Résultat |
|-----------|-----------|---------------|----------|
| Nouveau   | 17        | 101           | ✅ Créé  |
| Doublon même module | 17 | 101    | ❌ Erreur: "Existe déjà dans ce module" |
| Autre module | 25     | 101           | ✅ Créé (nouveau record) |
| Mise à jour | 17      | 101           | ✅ Mis à jour (record existant) |

---

## 📊 Cas d'Usage

### Cas 1: Étudiant suit plusieurs modules

**Situation**: SARA ALAMI suit 5 modules différents au semestre 1

**Solution**: 5 enregistrements dans la table, un par module

```
CNE        | nom   | prenom | code_anonymat | id_module | note
-----------|-------|--------|---------------|-----------|------
J132231036 | ALAMI | SARA   | 101          | 17        | 15/20
J132231036 | ALAMI | SARA   | 101          | 18        | 14/20
J132231036 | ALAMI | SARA   | 101          | 19        | 16/20
J132231036 | ALAMI | SARA   | 101          | 20        | 13/20
J132231036 | ALAMI | SARA   | 101          | 21        | 17/20
```

**Avantages**:
- Chaque ligne = une inscription à un module
- Notes séparées par module
- Facile de calculer la moyenne par module ou globale

### Cas 2: Import Excel pour un module

**Fichier Excel**: Liste de 100 étudiants pour le module "Biologie" (id: 17)

```excel
nom    | prenom  | code_anonymat | note | note_max
-------|---------|---------------|------|----------
ALAMI  | SARA    | 101          | 15   | 20
BENNANI| OMAR    | 102          | 14   | 20
...
```

**Comportement de l'import**:
1. Première importation → 100 étudiants créés dans le module 17
2. Réimportation (avec notes mises à jour) → 100 étudiants MIS À JOUR dans le module 17
3. Import dans un autre module (id: 25) avec les MÊMES codes → 100 nouveaux étudiants créés dans le module 25

### Cas 3: Étudiant redouble un module

**Situation**: SARA ALAMI redouble "Biologie" (même module) l'année suivante

**Solutions possibles**:

#### Option A: Mise à jour de l'enregistrement existant
```
# Garder le même code_anonymat et id_module
# → L'import mettra à jour les notes
```

#### Option B: Nouveau code anonymat pour l'année suivante
```
# Utiliser un nouveau code pour différencier les années
Année 1: code_anonymat = 101
Année 2: code_anonymat = 101-R  (R pour redoublant)
```

---

## 🎯 Comportement de l'Import Excel

### Import avec Mise à Jour Automatique (Upsert)

Le système détecte automatiquement si un étudiant existe déjà:

```php
Clé de recherche: (id_module + code_anonymat)

SI existe:
  → Mettre à jour l'enregistrement existant
SINON:
  → Créer un nouvel enregistrement
```

### Exemples Concrets

#### Exemple 1: Premier Import

**Fichier Excel**:
```
nom    | prenom | code_anonymat | id_module | note
-------|--------|---------------|-----------|------
ALAMI  | SARA   | 101          | 17        | 15
BENNANI| OMAR   | 102          | 17        | 14
```

**Résultat**: 
```
✅ 2 étudiant(s) créé(s)
```

#### Exemple 2: Réimport du Même Module (Mise à Jour des Notes)

**Fichier Excel** (mêmes étudiants, notes modifiées):
```
nom    | prenom | code_anonymat | id_module | note
-------|--------|---------------|-----------|------
ALAMI  | SARA   | 101          | 17        | 16  ← Note changée
BENNANI| OMAR   | 102          | 17        | 15  ← Note changée
```

**Résultat**:
```
✅ 2 étudiant(s) mis à jour
```

#### Exemple 3: Import dans un Nouveau Module

**Fichier Excel** (mêmes étudiants, nouveau module):
```
nom    | prenom | code_anonymat | id_module | note
-------|--------|---------------|-----------|------
ALAMI  | SARA   | 101          | 25        | 17  ← Nouveau module
BENNANI| OMAR   | 102          | 25        | 16  ← Nouveau module
```

**Résultat**:
```
✅ 2 étudiant(s) créé(s)
```

**Base de données maintenant**:
```
id | nom     | prenom | code_anonymat | id_module | note
---|---------|--------|---------------|-----------|------
1  | ALAMI   | SARA   | 101          | 17        | 16
2  | BENNANI | OMAR   | 102          | 17        | 15
3  | ALAMI   | SARA   | 101          | 25        | 17  ← Nouveau
4  | BENNANI | OMAR   | 102          | 25        | 16  ← Nouveau
```

#### Exemple 4: Import Mixte

**Fichier Excel**:
```
nom      | prenom | code_anonymat | id_module | note
---------|--------|---------------|-----------|------
ALAMI    | SARA   | 101          | 17        | 18  ← Existe: Mise à jour
BENNANI  | OMAR   | 102          | 17        | 16  ← Existe: Mise à jour
CHAKIR   | HIND   | 103          | 17        | 15  ← Nouveau: Création
```

**Résultat**:
```
✅ 1 étudiant(s) créé(s), 2 étudiant(s) mis à jour
```

---

## ⚠️ Messages d'Erreur

### Erreur 1: Doublon dans le Même Module

**Cause**: Tentative de créer deux enregistrements avec le même `(id_module, code_anonymat)`

**Message**:
```
Erreur: Étudiant ALAMI SARA (code: 101) existe déjà dans le module 17
```

**Solution**: 
- Vérifier que vous ne dupliquez pas les lignes dans votre Excel
- Si vous voulez mettre à jour, réimportez avec les mêmes codes

### Erreur 2: Module Non Spécifié

**Cause**: Le champ `id_module` est vide

**Message**:
```
Erreur: Le champ id_module est requis
```

**Solution**:
- Remplir la colonne `id_module` dans Excel
- OU sélectionner un module par défaut dans l'interface d'import

---

## 📈 Statistiques et Rapports

### Compter les Étudiants Uniques

Pour savoir combien d'étudiants distincts (par CNE):
```sql
SELECT COUNT(DISTINCT CNE) FROM Etudiants;
```

### Compter les Inscriptions Totales

Pour savoir combien d'inscriptions module-étudiant:
```sql
SELECT COUNT(*) FROM Etudiants;
```

### Étudiants par Module

```sql
SELECT 
  Modules.nom_module,
  COUNT(*) as nb_etudiants
FROM Etudiants
JOIN Modules ON Etudiants.id_module = Modules.id_module
GROUP BY Modules.nom_module;
```

### Modules par Étudiant

```sql
SELECT 
  CNE,
  nom,
  prenom,
  COUNT(*) as nb_modules
FROM Etudiants
GROUP BY CNE, nom, prenom
HAVING nb_modules > 1;
```

---

## 🔄 Migration Appliquée

### Changement de Contrainte

**Avant**:
```sql
UNIQUE KEY `etudiants_code_anonymat_unique` (`code_anonymat`)
```
❌ Un code anonymat ne peut exister qu'une seule fois dans toute la table

**Après**:
```sql
UNIQUE KEY `etudiants_module_anonymat_unique` (`id_module`, `code_anonymat`)
```
✅ Un code anonymat peut exister plusieurs fois, mais pas dans le même module

### Commande de Migration

```bash
php artisan migrate
```

Cette migration a été exécutée avec succès le 2026-12-04.

---

## 💡 Bonnes Pratiques

### 1. Codes Anonymat Cohérents

**Recommandation**: Utilisez le même code anonymat pour un étudiant dans tous ses modules

```
✅ BIEN:
Module 17: SARA ALAMI → code 101
Module 25: SARA ALAMI → code 101
Module 33: SARA ALAMI → code 101

❌ À ÉVITER:
Module 17: SARA ALAMI → code 101
Module 25: SARA ALAMI → code 205  ← Code différent
Module 33: SARA ALAMI → code 350  ← Code différent
```

**Avantage**: Facilite l'identification de l'étudiant à travers tous les modules

### 2. Import par Module

**Recommandation**: Importez un fichier Excel par module

```
fichier_bio_s1.xlsx    → Module Biologie
fichier_chimie_s1.xlsx → Module Chimie
fichier_math_s1.xlsx   → Module Mathématiques
```

**Avantage**: 
- Meilleure organisation
- Moins de risque d'erreur
- Plus facile de mettre à jour les notes d'un seul module

### 3. Convention de Nommage

Pour gérer les redoublants ou années différentes:

```
Année 2024: code_anonymat = "101"
Année 2025 (redoublement): code_anonymat = "101-R" ou "2025-101"
```

---

## 🎓 Résumé

| Concept | Explication |
|---------|-------------|
| **Règle** | Un étudiant peut être dans plusieurs modules, mais une seule fois par module |
| **Contrainte** | UNIQUE (`id_module`, `code_anonymat`) |
| **Import nouveau** | Crée un nouvel enregistrement |
| **Import existant** | Met à jour l'enregistrement existant |
| **Même code, autre module** | Crée un nouvel enregistrement (autorisé) |
| **Même code, même module** | Erreur ou mise à jour selon le contexte |

La nouvelle contrainte permet une gestion flexible des étudiants tout en évitant les doublons incohérents!
