# Correction : Seeders Idempotents

## Date
30 novembre 2026

## Problème
Lors de l'exécution de `php artisan db:seed` plusieurs fois, des erreurs de contrainte d'unicité se produisaient :
1. `Duplicate entry 'test@example.com' for key 'users_email_unique'`
2. `Duplicate entry '1' for key 'filieres_code_filiere_unique'`

## Cause
Les seeders utilisaient `create()` qui tente toujours d'insérer de nouveaux enregistrements, même s'ils existent déjà dans la base de données.

## Solution Implémentée

### 1. DatabaseSeeder.php
**Avant** :
```php
User::factory()->create([
    'name' => 'Test User',
    'email' => 'test@example.com',
]);
```

**Après** :
```php
// Créer un utilisateur de test (seulement s'il n'existe pas déjà)
User::firstOrCreate(
    ['email' => 'test@example.com'],
    [
        'name' => 'Test User',
        'password' => bcrypt('password'),
    ]
);
```

### 2. MedicalFilieresSeeder.php

Remplacé tous les `create()` par `firstOrCreate()` pour :
- **Filières** : Clé unique = `code_filiere`
- **Niveaux** : Clé unique = combinaison de `id_filiere` + `code_niveau`
- **Semestres** : Clé unique = combinaison de `id_niveau` + `code_semestre`

**Exemple de changement** :
```php
// Avant
$filiere = Filiere::create([
    'nom_filiere' => $filiereData['nom'],
    'code_filiere' => $filiereData['code'],
]);

// Après
$filiere = Filiere::firstOrCreate(
    ['code_filiere' => $filiereData['code']],
    ['nom_filiere' => $filiereData['nom']]
);

$action = $filiere->wasRecentlyCreated ? 'créée' : 'existante';
$this->command->info("✓ Filière {$action} : {$filiere->nom_filiere}");
```

## Avantages

### Idempotence
✅ Les seeders peuvent être exécutés plusieurs fois sans erreur
✅ Les enregistrements existants ne sont pas dupliqués
✅ Facilite le développement et les tests

### Feedback Amélioré
✅ Messages indiquant si l'enregistrement est "créé" ou "existant"
✅ Meilleure visibilité sur ce qui se passe lors de l'exécution

### Sécurité
✅ Évite les erreurs de contrainte d'unicité
✅ Préserve les données existantes

## Méthode `firstOrCreate()`

### Syntaxe
```php
Model::firstOrCreate(
    ['champ_unique' => 'valeur'],  // Critères de recherche
    ['autre_champ' => 'valeur']    // Valeurs si création nécessaire
);
```

### Comportement
1. Cherche un enregistrement correspondant aux critères (1er paramètre)
2. Si trouvé → retourne l'enregistrement existant
3. Si non trouvé → crée un nouvel enregistrement avec tous les champs (1er + 2ème paramètres)

### Propriété `wasRecentlyCreated`
- `true` si l'enregistrement vient d'être créé
- `false` si l'enregistrement existait déjà

## Résultat de Test

### Première Exécution
```
✓ Filière créée : Médecine Français
  ✓ Niveau créé : Première année
    ✓ Semestre créé : S1
    ✓ Semestre créé : S2
...
```

### Exécutions Suivantes
```
✓ Filière existante : Médecine Français
  ✓ Niveau existant : Première année
    ✓ Semestre existant : S1
    ✓ Semestre existant : S2
...
```

## Fichiers Modifiés

1. **database/seeders/DatabaseSeeder.php**
   - Utilisateur de test avec `firstOrCreate()`

2. **database/seeders/MedicalFilieresSeeder.php**
   - Toutes les créations utilisent `firstOrCreate()`
   - Feedback amélioré (créé/existant)

## Commandes de Test

```bash
# Exécuter les seeders
php artisan db:seed

# Exécuter uniquement le seeder médical
php artisan db:seed --class=MedicalFilieresSeeder

# Réinitialiser et re-seeder (attention : supprime les données)
php artisan migrate:fresh --seed
```

## Notes Importantes

⚠️ **Attention** : `firstOrCreate()` ne met PAS à jour les enregistrements existants
- Si vous voulez mettre à jour → utilisez `updateOrCreate()` à la place

✅ **Bonnes Pratiques** :
- Toujours utiliser `firstOrCreate()` ou `updateOrCreate()` dans les seeders
- Définir clairement les champs uniques dans le premier paramètre
- Utiliser `wasRecentlyCreated` pour un feedback précis

## Alternative : updateOrCreate()

Si vous voulez mettre à jour les enregistrements existants :

```php
Model::updateOrCreate(
    ['champ_unique' => 'valeur'],      // Critères de recherche
    [
        'champ1' => 'nouvelle_valeur', // Valeurs à créer/mettre à jour
        'champ2' => 'nouvelle_valeur',
    ]
);
```

**Différence** :
- `firstOrCreate()` → ne modifie pas l'existant
- `updateOrCreate()` → met à jour l'existant avec les nouvelles valeurs
