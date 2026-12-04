# Fonctionnalité : Filtres Hiérarchiques Filière → Niveau → Semestre

## Date
30 novembre 2026

## Vue d'Ensemble

Ajout de filtres hiérarchiques en cascade dans la page **Modules & Éléments** permettant de filtrer les modules par :
1. **Filière** (Médecine Français, Médecine Anglais, Pharmacie, etc.)
2. **Niveau** (Première année, Deuxième année, etc.) - affiché seulement si une filière est sélectionnée
3. **Semestre** (S1, S2, etc.) - affiché selon la sélection de filière/niveau
4. **Nature** (MJ, CM, TRANSVERSAL, OPTIONNEL) - filtre indépendant existant

## Fonctionnement en Cascade

### Comportement des Filtres

```
┌─────────────────────────────────────────────────────────────┐
│  Étape 1 : Sélectionner une Filière                        │
├─────────────────────────────────────────────────────────────┤
│  [Toutes les filières ▼]                                   │
│  → Médecine Français                                        │
│  → Médecine Anglais                                         │
│  → Pharmacie                                                │
│  → Médecine Dentaire                                        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Étape 2 : Sélectionner un Niveau (optionnel)              │
├─────────────────────────────────────────────────────────────┤
│  [Tous les niveaux ▼] ← Apparaît après sélection filière   │
│  → Première année                                           │
│  → Deuxième année                                           │
│  → Troisième année                                          │
│  → ... (niveaux de la filière sélectionnée)                │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Étape 3 : Sélectionner un Semestre (optionnel)            │
├─────────────────────────────────────────────────────────────┤
│  [Tous les semestres ▼]                                     │
│  → S1 — Semestre 1                                          │
│  → S2 — Semestre 2                                          │
│  → ... (semestres du niveau ou de la filière)              │
└─────────────────────────────────────────────────────────────┘
```

### Règles de Cascade

1. **Filière seulement** :
   - Affiche tous les modules de la filière (tous niveaux, tous semestres)
   - Dropdown "Niveau" apparaît avec les niveaux de cette filière
   - Dropdown "Semestre" affiche tous les semestres de la filière

2. **Filière + Niveau** :
   - Affiche tous les modules du niveau (tous semestres)
   - Dropdown "Semestre" affiche uniquement les semestres de ce niveau

3. **Filière + Niveau + Semestre** :
   - Affiche uniquement les modules du semestre spécifique

4. **Réinitialisation en cascade** :
   - Changer la filière → réinitialise niveau ET semestre
   - Changer le niveau → réinitialise semestre
   - Changer le semestre → pas d'effet sur les autres

## Interface Utilisateur

### Barre de Filtres

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  🔍 Rechercher...  |  🔽 Toutes les filières  |  Nature  |  [Réinitialiser] │
└──────────────────────────────────────────────────────────────────────────────┘

Après sélection de Filière:
┌──────────────────────────────────────────────────────────────────────────────┐
│  🔍 Rechercher...  |  🔽 Médecine Français  |  🔽 Tous les niveaux  |       │
│                     |  Nature  |  [Réinitialiser]                            │
└──────────────────────────────────────────────────────────────────────────────┘

Après sélection de Filière + Niveau:
┌──────────────────────────────────────────────────────────────────────────────┐
│  🔍 Rechercher...  |  🔽 Médecine Français  |  🔽 Première année  |          │
│  🔽 Tous les semestres  |  Nature  |  [Réinitialiser]                        │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Bouton "Réinitialiser"

Le bouton "Réinitialiser" apparaît automatiquement dès qu'au moins un filtre est actif :
- Filière
- Niveau
- Semestre
- Nature
- Recherche

**Action** : Un clic réinitialise TOUS les filtres et la recherche en une fois.

## Exemples d'Usage

### Exemple 1 : Voir tous les modules de Médecine Français

```
1. Sélectionner "Médecine Français" dans le dropdown Filière
2. Laisser "Tous les niveaux" et "Tous les semestres"
```

**Résultat** : Affiche tous les modules des 7 années de Médecine Français (tous les semestres S1 à S14)

### Exemple 2 : Voir les modules de Première année en Pharmacie

```
1. Sélectionner "Pharmacie" dans le dropdown Filière
2. Sélectionner "Première année" dans le dropdown Niveau qui apparaît
3. Laisser "Tous les semestres"
```

**Résultat** : Affiche tous les modules de S1 et S2 de Pharmacie

### Exemple 3 : Voir les modules du S3 de Médecine Anglais

```
1. Sélectionner "Médecine Anglais"
2. Sélectionner "Deuxième année"
3. Sélectionner "S3 — Semestre 3"
```

**Résultat** : Affiche uniquement les modules du S3 de Deuxième année de Médecine Anglais

### Exemple 4 : Modules obligatoires de toute la filière

```
1. Sélectionner "Médecine Dentaire"
2. Sélectionner "MJ" dans le filtre Nature
```

**Résultat** : Tous les modules majeurs (MJ) de Médecine Dentaire, tous niveaux confondus

## Détails Techniques

### Fichier Modifié
`resources/js/Pages/ModulesElements/Index.jsx`

### État du Composant

```javascript
const [filiereFilter, setFiliereFilter] = useState('');
const [niveauFilter, setNiveauFilter] = useState('');
const [semestreFilter, setSemestreFilter] = useState('');
const [natureFilter, setNatureFilter] = useState('');
```

### Logique de Filtrage

```javascript
// 1. Calculer les niveaux disponibles selon la filière
const availableNiveaux = useMemo(() => {
    if (!filiereFilter) return [];
    const filiere = filieres.find(f => String(f.id_filiere) === filiereFilter);
    return filiere?.niveaux ?? [];
}, [filieres, filiereFilter]);

// 2. Calculer les semestres disponibles selon niveau/filière
const availableSemestres = useMemo(() => {
    if (niveauFilter) {
        // Semestres du niveau spécifique
        const niveau = availableNiveaux.find(n => String(n.id_niveau) === niveauFilter);
        return niveau?.semestres ?? [];
    } else if (filiereFilter) {
        // Tous les semestres de la filière
        return availableNiveaux.flatMap(n => n.semestres ?? []);
    } else {
        // Tous les semestres
        return semestres;
    }
}, [niveauFilter, availableNiveaux, filiereFilter, semestres]);

// 3. Filtrer les modules
const filteredModules = useMemo(() => {
    return modules.filter((m) => {
        // Filtre par semestre
        if (semestreFilter && String(m.id_semestre ?? '') !== semestreFilter) {
            return false;
        }
        
        // Filtre par niveau (si pas de semestre spécifique)
        if (!semestreFilter && niveauFilter) {
            const moduleNiveauId = m.semestre?.id_niveau;
            if (String(moduleNiveauId ?? '') !== niveauFilter) {
                return false;
            }
        }
        
        // Filtre par filière (si pas de niveau/semestre spécifique)
        if (!semestreFilter && !niveauFilter && filiereFilter) {
            const moduleFiliereId = m.semestre?.niveau?.id_filiere;
            if (String(moduleFiliereId ?? '') !== filiereFilter) {
                return false;
            }
        }
        
        // Autres filtres...
        return true;
    });
}, [modules, filiereFilter, niveauFilter, semestreFilter, natureFilter, searchQ]);
```

### Gestionnaires de Cascade

```javascript
// Reset en cascade lors du changement de filière
const handleFiliereChange = (value) => {
    setFiliereFilter(value);
    setNiveauFilter('');   // Clear niveau
    setSemestreFilter(''); // Clear semestre
};

// Reset en cascade lors du changement de niveau
const handleNiveauChange = (value) => {
    setNiveauFilter(value);
    setSemestreFilter(''); // Clear semestre
};
```

## Avantages

### Pour les Utilisateurs

✅ **Navigation intuitive** : Filtre logique par hiérarchie académique
✅ **Découverte progressive** : Les options apparaissent selon le contexte
✅ **Flexibilité** : Filtrer à n'importe quel niveau (filière, niveau, ou semestre)
✅ **Réinitialisation rapide** : Un bouton pour tout effacer
✅ **Combinaison** : Les filtres peuvent être combinés avec recherche et nature

### Pour l'Expérience

✅ **Pas de confusion** : Seules les options valides sont affichées
✅ **Visibilité** : Les filtres actifs sont clairement visibles
✅ **Performance** : Filtrage côté client, réponse instantanée
✅ **Responsive** : S'adapte aux petits écrans avec wrap automatique

## Comportements Spéciaux

### Affichage Conditionnel

1. **Dropdown Niveau** : Visible seulement si une filière est sélectionnée
2. **Dropdown Semestre** : 
   - Si aucune filière : affiche tous les semestres
   - Si filière seulement : affiche tous les semestres de la filière
   - Si filière + niveau : affiche seulement les semestres du niveau

### Icône de Filtre

L'icône 🔽 (FaFilter) apparaît uniquement sur le premier dropdown (Filière) pour indiquer le début de la chaîne de filtrage.

### État Vide

Si aucun module ne correspond aux critères, le message s'adapte :
- **Sans filtre** : "Aucun module enregistré pour le moment."
- **Avec filtre(s)** : "Aucun module ne correspond à vos critères."

## Données Requises

### Relations Eloquent Nécessaires

Le contrôleur doit fournir les données avec les relations suivantes :

```php
$filieres = Filiere::query()
    ->with([
        'niveaux' => function ($q) {
            $q->orderBy('semestre')->orderBy('nom_niveau')
                ->with([
                    'semestres' => fn ($sq) => $sq->orderBy('code_semestre'),
                ]);
        }
    ])
    ->orderBy('nom_filiere')
    ->get();

$modules = Module::query()
    ->with([
        'elements' => fn ($q) => $q->orderBy('nom_element'),
        'semestre.niveau.filiere',
    ])
    ->orderBy('code_module')
    ->get();
```

✅ **Déjà implémenté** dans `AcademicCatalogController::modulesElements()`

## Tests Manuels

### Checklist de Tests

- [ ] Sélectionner une filière → le dropdown niveau apparaît
- [ ] Sélectionner un niveau → les semestres sont filtrés
- [ ] Changer la filière → niveau et semestre sont réinitialisés
- [ ] Changer le niveau → semestre est réinitialisé
- [ ] Bouton "Réinitialiser" → tous les filtres sont effacés
- [ ] Combiner avec recherche → fonctionne ensemble
- [ ] Combiner avec filtre nature → fonctionne ensemble
- [ ] Responsive sur mobile → les dropdowns s'empilent correctement
- [ ] Mode sombre → tous les styles fonctionnent

## Compatibilité

✅ **Navigateurs** : Tous les navigateurs modernes (HTML5 select standard)
✅ **Mobile** : Responsive, dropdowns natifs du système
✅ **Performance** : Filtrage client-side, instantané
✅ **Accessibilité** : Labels ARIA, keyboard navigation

## Améliorations Futures Possibles

### Option 1 : Compteurs
Afficher le nombre de modules pour chaque option :
```
Médecine Français (45 modules)
Première année (8 modules)
S1 — Semestre 1 (4 modules)
```

### Option 2 : Multi-sélection
Permettre de sélectionner plusieurs filières/niveaux à la fois.

### Option 3 : URL State
Sauvegarder les filtres dans l'URL pour partage de liens :
```
/modules-elements?filiere=1&niveau=2&semestre=3
```

### Option 4 : Mémoire de Filtres
Se souvenir des derniers filtres utilisés (localStorage).

## Résumé

**Fonctionnalité** : Filtres hiérarchiques en cascade Filière → Niveau → Semestre
**Comportement** : Progressive disclosure avec reset automatique en cascade
**UX** : Intuitive, flexible, avec bouton de réinitialisation
**Performance** : Instantanée (filtrage côté client)
**Compatibilité** : 100% compatible, pas de dépendances externes

Cette fonctionnalité améliore significativement la navigation et la découverte des modules dans le système académique.
