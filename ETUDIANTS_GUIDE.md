# Guide de Gestion des Étudiants

## Vue d'ensemble

Le module de gestion des étudiants permet de gérer les informations des étudiants, leurs notes, et d'ajouter des champs personnalisés selon vos besoins.

## Structure de la Base de Données

### Table: `Etudiants`

| Champ | Type | Description |
|-------|------|-------------|
| `id_etudiant` | BIGINT (PK) | Identifiant unique de l'étudiant |
| `id_module` | BIGINT (FK) | Référence au module (Modules.id_module) |
| `CNE` | VARCHAR(50) | Code National de l'Étudiant |
| `nom` | VARCHAR(100) | Nom de famille (obligatoire) |
| `prenom` | VARCHAR(100) | Prénom (obligatoire) |
| `code_grille` | VARCHAR(50) | Code de grille d'évaluation |
| `code_anonymat` | VARCHAR(50) | Code d'anonymat (unique) |
| `note` | DECIMAL(5,2) | Note obtenue |
| `note_max` | DECIMAL(5,2) | Note maximale (note sur N) |
| `custom_fields` | JSON | Champs personnalisés dynamiques |
| `created_at` | TIMESTAMP | Date de création |
| `updated_at` | TIMESTAMP | Date de dernière modification |

### Relations

- **Module**: Un étudiant appartient à un module (relation BelongsTo)
- Le module peut avoir plusieurs étudiants (relation HasMany)

### Indexes

- Index sur `CNE` pour recherche rapide
- Index sur `code_anonymat` pour recherche rapide
- Index composite sur `id_module` et `CNE` pour requêtes filtrées
- Contrainte unique sur `code_anonymat`

## Fonctionnalités

### 1. Liste des Étudiants

**Route**: `/etudiants`

**Caractéristiques**:
- Affichage tabulaire de tous les étudiants
- Statistiques en temps réel:
  - Nombre total d'étudiants
  - Nombre d'étudiants avec notes
  - Moyenne générale sur 20
  - Nombre d'étudiants admis (note ≥ 10/20)
- Recherche par:
  - CNE
  - Nom
  - Prénom
  - Code d'anonymat
  - Code de grille
- Filtrage par module
- Export des données

### 2. Créer un Étudiant

**Champs obligatoires**:
- Nom
- Prénom

**Champs optionnels**:
- Module (sélection depuis la liste)
- CNE
- Code de grille
- Code d'anonymat (doit être unique)
- Note (note obtenue)
- Note maximale (note sur N)
- Champs personnalisés (nombre illimité)

### 3. Modifier un Étudiant

- Tous les champs peuvent être modifiés
- Les champs personnalisés peuvent être ajoutés ou supprimés
- Le code d'anonymat doit rester unique

### 4. Supprimer un Étudiant

- Confirmation requise avant suppression
- Action irréversible

### 5. Champs Personnalisés (Custom Fields)

Les champs personnalisés permettent d'ajouter des informations supplémentaires selon vos besoins sans modifier la structure de la base de données.

**Exemples de champs personnalisés**:
- Téléphone
- Email
- Adresse
- Date de naissance
- Nationalité
- Numéro d'inscription
- Groupe de TD/TP
- etc.

**Stockage**: Les champs personnalisés sont stockés au format JSON dans la colonne `custom_fields`.

**Avantages**:
- Flexibilité totale
- Pas besoin de migration pour ajouter de nouveaux champs
- Chaque étudiant peut avoir des champs différents

## Calculs Automatiques

### Note sur 20 (Normalisée)

La note sur 20 est calculée automatiquement:

```
note_over_20 = (note / note_max) × 20
```

**Exemple**: 
- Note: 15.5 / 20 → Note sur 20: 15.5
- Note: 7.75 / 10 → Note sur 20: 15.5
- Note: 31 / 40 → Note sur 20: 15.5

### Pourcentage

Le pourcentage est également disponible:

```
note_percentage = (note / note_max) × 100
```

### Statut d'Admission

Un étudiant est considéré comme admis si sa note normalisée sur 20 est ≥ 10.

## Routes API

### GET `/etudiants`
Liste tous les étudiants avec filtres optionnels.

**Query Parameters**:
- `module`: ID du module pour filtrer
- `search`: Terme de recherche

**Response**: Page Inertia avec données `etudiants`, `modules`, `filters`

### POST `/etudiants`
Crée un nouvel étudiant.

**Body**:
```json
{
  "id_module": 1,
  "CNE": "K1234567",
  "nom": "ALAMI",
  "prenom": "Mohammed",
  "code_grille": "GR-2024-001",
  "code_anonymat": "ANON-001",
  "note": 15.5,
  "note_max": 20,
  "custom_fields": {
    "email": "m.alami@email.com",
    "telephone": "0612345678",
    "groupe": "TP1"
  }
}
```

### PUT `/etudiants/{id}`
Met à jour un étudiant existant.

**Body**: Même structure que POST

### DELETE `/etudiants/{id}`
Supprime un étudiant.

### POST `/etudiants/bulk-import`
Import en masse d'étudiants.

**Body**:
```json
{
  "students": [
    { /* étudiant 1 */ },
    { /* étudiant 2 */ },
    ...
  ]
}
```

### GET `/etudiants/export`
Exporte les étudiants (avec filtres optionnels).

**Query Parameters**:
- `module`: ID du module pour filtrer

**Response**: JSON des étudiants

## Composants Frontend

### Pages

**`resources/js/Pages/Etudiants/Index.jsx`**
- Page principale de liste des étudiants
- Gestion des filtres et recherche
- Statistiques
- Actions CRUD

### Composants

**`resources/js/Components/EtudiantModal.jsx`**
- Modal pour créer/modifier un étudiant
- Formulaire avec validation
- Gestion des champs personnalisés

**`resources/js/Components/DeleteConfirmModal.jsx`**
- Modal de confirmation de suppression
- Réutilisable pour d'autres entités

## Modèle Backend

**`app/Models/Etudiant.php`**

**Attributs calculés**:
- `note_percentage`: Pourcentage de la note
- `note_over_20`: Note normalisée sur 20

**Relations**:
- `module()`: Relation BelongsTo avec Module

**Casts**:
- `custom_fields`: Converti automatiquement en array PHP

## Contrôleur

**`app/Http/Controllers/EtudiantController.php`**

**Méthodes**:
- `index()`: Liste avec filtres et recherche
- `store()`: Création avec validation
- `update()`: Mise à jour avec validation
- `destroy()`: Suppression
- `bulkImport()`: Import en masse
- `export()`: Export des données

## Validation

### Création et Mise à Jour

```php
'id_module' => 'nullable|exists:Modules,id_module',
'CNE' => 'nullable|string|max:50',
'nom' => 'required|string|max:100',
'prenom' => 'required|string|max:100',
'code_grille' => 'nullable|string|max:50',
'code_anonymat' => 'nullable|string|max:50|unique:Etudiants',
'note' => 'nullable|numeric|min:0|max:999.99',
'note_max' => 'nullable|numeric|min:0|max:999.99',
'custom_fields' => 'nullable|array',
```

## Utilisation

### Ajouter un Étudiant

1. Accéder à `/etudiants`
2. Cliquer sur "Nouvel étudiant"
3. Remplir les informations obligatoires (Nom, Prénom)
4. Optionnel: Sélectionner un module
5. Optionnel: Ajouter des champs personnalisés
6. Cliquer sur "Créer"

### Ajouter des Champs Personnalisés

1. Dans le modal de création/modification
2. Section "Champs Personnalisés"
3. Entrer le nom du champ (ex: "Email")
4. Entrer la valeur (ex: "etudiant@email.com")
5. Cliquer sur "Ajouter"
6. Répéter pour d'autres champs

### Filtrer par Module

1. Cliquer sur "Filtres"
2. Sélectionner un module dans le menu déroulant
3. Cliquer sur "Appliquer les filtres"

### Rechercher un Étudiant

1. Utiliser la barre de recherche en haut
2. Taper le CNE, nom, prénom, code d'anonymat ou code de grille
3. Appuyer sur Entrée ou cliquer sur "Appliquer"

### Exporter les Données

1. Optionnel: Appliquer des filtres
2. Cliquer sur "Exporter"
3. Les données filtrées seront exportées

## Prochaines Améliorations Possibles

1. **Import Excel/CSV**: Import en masse depuis fichier
2. **Export Excel**: Export formaté avec styles
3. **Statistiques avancées**: Graphiques de distribution des notes
4. **Historique des notes**: Suivi des modifications de notes
5. **Envoi d'emails**: Notification automatique aux étudiants
6. **Impression de relevés**: Génération PDF de relevés de notes
7. **Gestion des absences**: Suivi des présences
8. **Photos des étudiants**: Upload et affichage de photos

## Support et Maintenance

- **Migration**: `database/migrations/2026_12_04_000000_create_etudiants_table.php`
- **Routes**: Définies dans `routes/web.php` sous le préfixe `/etudiants`
- **Permissions**: Actuellement accessible à tous les utilisateurs authentifiés
- **Soft Deletes**: Non implémenté (suppression définitive)

## Sécurité

- Validation des entrées
- Protection CSRF automatique (Laravel)
- Authentification requise pour toutes les routes
- Code d'anonymat unique garanti par contrainte base de données
- Échappement automatique des données dans les vues (React/Inertia)

## Performance

- Indexes sur les champs de recherche fréquents
- Eager loading des relations (module, semestre, filière)
- Pagination possible pour grandes listes (à implémenter si nécessaire)
- JSON pour champs dynamiques (évite les migrations fréquentes)

---

**Version**: 1.0  
**Dernière mise à jour**: 4 Décembre 2026
