# 🏥 Seeder Filières Médicales

## 📋 Vue d'Ensemble

Le **MedicalFilieresSeeder** crée automatiquement la structure académique complète pour 4 filières médicales avec 7 années d'études et 2 semestres par année.

---

## 🎯 Données Créées

### Filières (4)

| Code | Nom Filière | Description |
|------|------------|-------------|
| 1 | Médecine Français | Cursus médical en français |
| 2 | Médecine Anglais | Cursus médical en anglais |
| 3 | Pharmacie | Cursus pharmaceutique |
| 4 | Médecine Dentaire | Cursus dentaire |

---

### Structure par Filière

Chaque filière contient :
- **7 Niveaux** (années d'études)
- **14 Semestres** (2 par année)
- **420 Crédits ECTS** (60 par année)

---

## 📊 Structure Détaillée

### Niveaux (7 par filière)

| Niveau | Code | Nom | Crédits |
|--------|------|-----|---------|
| 1 | N1 | Première année | 60 ECTS |
| 2 | N2 | Deuxième année | 60 ECTS |
| 3 | N3 | Troisième année | 60 ECTS |
| 4 | N4 | Quatrième année | 60 ECTS |
| 5 | N5 | Cinquième année | 60 ECTS |
| 6 | N6 | Sixième année | 60 ECTS |
| 7 | N7 | Septième année | 60 ECTS |

---

### Semestres (14 par filière)

| Année | Semestre 1 | Semestre 2 | Crédits/Semestre |
|-------|------------|------------|------------------|
| 1ère année | S1 | S2 | 30 ECTS |
| 2ème année | S3 | S4 | 30 ECTS |
| 3ème année | S5 | S6 | 30 ECTS |
| 4ème année | S7 | S8 | 30 ECTS |
| 5ème année | S9 | S10 | 30 ECTS |
| 6ème année | S11 | S12 | 30 ECTS |
| 7ème année | S13 | S14 | 30 ECTS |

---

## 🚀 Utilisation

### Exécuter le Seeder

#### Option 1 : Seeder spécifique
```bash
php artisan db:seed --class=MedicalFilieresSeeder
```

#### Option 2 : Tous les seeders
```bash
php artisan db:seed
```

---

### Réinitialiser et Re-seeder

```bash
# ATTENTION : Efface toutes les données !
php artisan migrate:fresh --seed
```

---

## 📈 Résultats Attendus

Après exécution du seeder :

```
✅ 4 Filières créées
✅ 28 Niveaux créés (4 × 7)
✅ 56 Semestres créés (4 × 7 × 2)
✅ Total : 88 enregistrements
```

---

## 🔍 Vérification

### Via l'Application

1. Allez dans **Structure Académique**
2. Vérifiez les 4 filières
3. Expandez pour voir les niveaux
4. Expandez pour voir les semestres

### Via Tinker

```bash
php artisan tinker
```

```php
// Compter les filières
Filiere::count();  // Devrait retourner 4

// Compter les niveaux
Niveau::count();   // Devrait retourner 28

// Compter les semestres
Semestre::count(); // Devrait retourner 56

// Voir une filière avec sa structure
Filiere::with('niveaux.semestres')->first();
```

### Via SQL

```sql
-- Compter tout
SELECT 
    (SELECT COUNT(*) FROM Filieres) as filieres,
    (SELECT COUNT(*) FROM Niveaux) as niveaux,
    (SELECT COUNT(*) FROM Semestres) as semestres;

-- Voir la structure d'une filière
SELECT 
    f.nom_filiere,
    n.nom_niveau,
    s.code_semestre,
    s.nom_semestre
FROM Filieres f
JOIN Niveaux n ON f.id_filiere = n.id_filiere
JOIN Semestres s ON n.id_niveau = s.id_niveau
WHERE f.nom_filiere = 'Médecine Français'
ORDER BY n.semestre, s.code_semestre;
```

---

## 🛠️ Personnalisation

### Modifier les Crédits

Éditez `MedicalFilieresSeeder.php` :

```php
// Pour modifier crédits par année
'credits_requis' => 60,  // Changez ici

// Pour modifier crédits par semestre
'credits_requis' => 30,  // Changez ici
```

---

### Ajouter des Filières

Ajoutez dans le tableau `$filieres` :

```php
$filieres = [
    ['nom' => 'Médecine Français', 'code' => 1],
    ['nom' => 'Médecine Anglais', 'code' => 2],
    ['nom' => 'Pharmacie', 'code' => 3],
    ['nom' => 'Médecine Dentaire', 'code' => 4],
    ['nom' => 'Votre Nouvelle Filière', 'code' => 5], // ← Ajouter ici
];
```

---

### Modifier le Nombre d'Années

Pour 5 années au lieu de 7 :

```php
$annees = [
    1 => 'Première année',
    2 => 'Deuxième année',
    3 => 'Troisième année',
    4 => 'Quatrième année',
    5 => 'Cinquième année',
    // Supprimer les lignes suivantes
];
```

---

## 📝 Structure Générée

### Exemple : Médecine Français

```
Médecine Français (Code: 1)
│
├── Première année (N1) - 60 ECTS
│   ├── S1 - Semestre 1 (30 ECTS)
│   └── S2 - Semestre 2 (30 ECTS)
│
├── Deuxième année (N2) - 60 ECTS
│   ├── S3 - Semestre 3 (30 ECTS)
│   └── S4 - Semestre 4 (30 ECTS)
│
├── Troisième année (N3) - 60 ECTS
│   ├── S5 - Semestre 5 (30 ECTS)
│   └── S6 - Semestre 6 (30 ECTS)
│
├── Quatrième année (N4) - 60 ECTS
│   ├── S7 - Semestre 7 (30 ECTS)
│   └── S8 - Semestre 8 (30 ECTS)
│
├── Cinquième année (N5) - 60 ECTS
│   ├── S9 - Semestre 9 (30 ECTS)
│   └── S10 - Semestre 10 (30 ECTS)
│
├── Sixième année (N6) - 60 ECTS
│   ├── S11 - Semestre 11 (30 ECTS)
│   └── S12 - Semestre 12 (30 ECTS)
│
└── Septième année (N7) - 60 ECTS
    ├── S13 - Semestre 13 (30 ECTS)
    └── S14 - Semestre 14 (30 ECTS)
```

---

## 🔄 Transactions

Le seeder utilise des **transactions database** :
- ✅ Tout est créé ou rien
- ✅ Pas de données partielles en cas d'erreur
- ✅ Rollback automatique si problème

---

## ⚠️ Avertissements

### Données Existantes

Le seeder **crée de nouvelles données** mais ne vérifie pas les doublons.

**Si vous l'exécutez 2 fois** :
- ❌ Erreur de clé unique sur `code_filiere`
- ❌ Les données seront dupliquées

**Solution** : Utilisez `migrate:fresh --seed` pour réinitialiser.

---

### Production

**Ne PAS exécuter en production** sans backup :

```bash
# 1. Backup d'abord
mysqldump -u user -p database > backup.sql

# 2. Ensuite seeder
php artisan db:seed --class=MedicalFilieresSeeder
```

---

## 📊 Statistiques

### Données Créées

```
4 Filières
├── 28 Niveaux (4 × 7)
└── 56 Semestres (4 × 7 × 2)

Total : 88 enregistrements
Temps : ~2-3 secondes
```

---

## 🎓 Cas d'Usage

### 1. Nouvelle Installation
```bash
php artisan migrate
php artisan db:seed --class=MedicalFilieresSeeder
```

### 2. Développement
```bash
# Reset complet
php artisan migrate:fresh
php artisan db:seed --class=MedicalFilieresSeeder
```

### 3. Test
```bash
# Environnement test
php artisan migrate --env=testing
php artisan db:seed --class=MedicalFilieresSeeder --env=testing
```

---

## 🔧 Troubleshooting

### Erreur : Clé dupliquée
```
Duplicate entry '1' for key 'code_filiere'
```

**Solution** : Les données existent déjà
```bash
# Option 1 : Reset complet
php artisan migrate:fresh --seed

# Option 2 : Supprimer manuellement
# Supprimer via l'interface ou SQL
```

---

### Erreur : Foreign key constraint
```
Cannot add or update a child row: a foreign key constraint fails
```

**Solution** : Problème relationnel
```bash
# Vérifier les migrations
php artisan migrate:status

# Réexécuter si nécessaire
php artisan migrate
```

---

## 📁 Fichier Seeder

**Localisation** : `database/seeders/MedicalFilieresSeeder.php`

**Appelé par** : `database/seeders/DatabaseSeeder.php`

---

## ✅ Checklist Post-Seeding

Après avoir exécuté le seeder :

- [ ] Vérifier dans Structure Académique
- [ ] Compter les filières (devrait être 4)
- [ ] Vérifier qu'une filière a 7 niveaux
- [ ] Vérifier qu'un niveau a 2 semestres
- [ ] Tester l'import de modules (utiliser S1-S14)
- [ ] Tester l'export avec filtres

---

## 🎯 Prochaines Étapes

Après ce seeder, vous pouvez :

1. **Créer des modules** via l'interface
2. **Importer des modules** via Excel
3. **Associer des modules** aux semestres S1-S14
4. **Exporter la structure** pour documentation

---

## 📞 Support

### Modifier le Seeder
Éditez : `database/seeders/MedicalFilieresSeeder.php`

### Réexécuter
```bash
# Après modifications
php artisan db:seed --class=MedicalFilieresSeeder
```

### Vérifier les Données
```bash
php artisan tinker

# Puis dans tinker :
Filiere::with('niveaux.semestres')->get()
```

---

## 🎉 Résultat

Après exécution, votre base de données contient une **structure académique complète** prête à recevoir les modules et éléments !

```
✅ Structure académique créée
✅ 4 Filières médicales
✅ 7 Années par filière
✅ 2 Semestres par année
✅ 56 Semestres au total
✅ Prêt pour modules !
```

---

**Créé** : 30 Novembre 2026  
**Version** : 1.0.0  
**Statut** : ✅ Opérationnel
