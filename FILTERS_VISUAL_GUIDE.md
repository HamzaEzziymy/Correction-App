# Guide Visuel : Filtres Hiérarchiques

## Interface Utilisateur - États des Filtres

### État 1 : Vue Initiale (Aucun Filtre)

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Modules & Éléments                                      [Exporter] [Impor-│
│  Hiérarchie Modules → Éléments constitutifs                  ter] [+Nouveau]│
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  🔍 Rechercher...  │  🔽 Toutes les filières ▼  │  Toutes natures ▼      │
│                                                                             │
│  [Tout développer]  [Tout réduire]                                         │
├────────────────────────────────────────────────────────────────────────────┤
│  MODULE 1                                                                   │
│  MODULE 2                                                                   │
│  MODULE 3                                                                   │
│  ...                                                                        │
└────────────────────────────────────────────────────────────────────────────┘
```

**Visible** :
- Recherche
- Filtre Filière (toutes)
- Filtre Nature (toutes)

**Caché** :
- Filtre Niveau (apparaît après sélection filière)
- Filtre Semestre (apparaît après sélection filière)
- Bouton Réinitialiser (apparaît après activation d'un filtre)

---

### État 2 : Filière Sélectionnée

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Modules & Éléments                                      [Exporter] [Impor-│
│  Hiérarchie Modules → Éléments constitutifs                  ter] [+Nouveau]│
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  🔍 Rechercher...  │  🔽 Médecine Français ▼  │  🔽 Tous les niveaux ▼   │
│  🔽 Tous les semestres ▼  │  Toutes natures ▼  │  [Réinitialiser]        │
│                                                                             │
│  [Tout développer]  [Tout réduire]                                         │
├────────────────────────────────────────────────────────────────────────────┤
│  MODULE ANATOMIE - S1 - Première année - Médecine Français                 │
│  MODULE BIOPHYSIQUE - S2 - Première année - Médecine Français              │
│  MODULE CHIMIE - S3 - Deuxième année - Médecine Français                   │
│  ...                                                                        │
└────────────────────────────────────────────────────────────────────────────┘
```

**Visible** :
- Filtre Filière (sélectionnée: "Médecine Français")
- Filtre Niveau (nouveau, avec niveaux de Médecine Français)
- Filtre Semestre (nouveau, avec tous les semestres de Médecine Français)
- Filtre Nature
- **Bouton Réinitialiser** (nouveau)

**Résultat** : Affiche seulement les modules de Médecine Français

---

### État 3 : Filière + Niveau Sélectionnés

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Modules & Éléments                                      [Exporter] [Impor-│
│  Hiérarchie Modules → Éléments constitutifs                  ter] [+Nouveau]│
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  🔍 Rechercher...  │  🔽 Médecine Français ▼  │  🔽 Première année ▼     │
│  🔽 Tous les semestres ▼  │  Toutes natures ▼  │  [Réinitialiser]        │
│                                                                             │
│  [Tout développer]  [Tout réduire]                                         │
├────────────────────────────────────────────────────────────────────────────┤
│  MODULE ANATOMIE - S1 - Première année                                      │
│  MODULE BIOPHYSIQUE - S1 - Première année                                   │
│  MODULE CHIMIE - S2 - Première année                                        │
│  MODULE HISTOLOGIE - S2 - Première année                                    │
│  ...                                                                        │
└────────────────────────────────────────────────────────────────────────────┘
```

**Visible** :
- Filière: "Médecine Français"
- Niveau: "Première année"
- Semestre: "Tous les semestres" (mais seulement S1 et S2 disponibles)
- Filtre Nature
- Bouton Réinitialiser

**Résultat** : Affiche seulement les modules de Première année en Médecine Français (S1 + S2)

---

### État 4 : Filière + Niveau + Semestre Sélectionnés (Plus Spécifique)

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Modules & Éléments                                      [Exporter] [Impor-│
│  Hiérarchie Modules → Éléments constitutifs                  ter] [+Nouveau]│
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  🔍 Rechercher...  │  🔽 Pharmacie ▼  │  🔽 Troisième année ▼             │
│  🔽 S5 — Semestre 5 ▼  │  Toutes natures ▼  │  [Réinitialiser]           │
│                                                                             │
│  [Tout développer]  [Tout réduire]                                         │
├────────────────────────────────────────────────────────────────────────────┤
│  MODULE PHARMACOLOGIE CLINIQUE - S5                                         │
│  MODULE TOXICOLOGIE - S5                                                    │
│  MODULE GALÉNIQUE - S5                                                      │
│  ...                                                                        │
└────────────────────────────────────────────────────────────────────────────┘
```

**Visible** :
- Filière: "Pharmacie"
- Niveau: "Troisième année"
- Semestre: "S5 — Semestre 5"
- Filtre Nature
- Bouton Réinitialiser

**Résultat** : Affiche UNIQUEMENT les modules du S5 de Troisième année de Pharmacie

---

### État 5 : Avec Filtre Nature en Plus

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Modules & Éléments                                      [Exporter] [Impor-│
│  Hiérarchie Modules → Éléments constitutifs                  ter] [+Nouveau]│
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  🔍 Rechercher...  │  🔽 Médecine Dentaire ▼  │  🔽 Tous les niveaux ▼   │
│  🔽 Tous les semestres ▼  │  MJ ▼  │  [Réinitialiser]                     │
│                                                                             │
│  [Tout développer]  [Tout réduire]                                         │
├────────────────────────────────────────────────────────────────────────────┤
│  MODULE ANATOMIE DENTAIRE - S1 - MJ                                         │
│  MODULE PROTHÈSE - S5 - MJ                                                  │
│  MODULE CHIRURGIE BUCCALE - S9 - MJ                                         │
│  ...                                                                        │
└────────────────────────────────────────────────────────────────────────────┘
```

**Visible** :
- Filière: "Médecine Dentaire"
- Niveau: "Tous les niveaux"
- Semestre: "Tous les semestres"
- Nature: "MJ" (Majeur)
- Bouton Réinitialiser

**Résultat** : Affiche tous les modules **Majeurs (MJ)** de Médecine Dentaire, tous niveaux et semestres confondus

---

### État 6 : Avec Recherche + Filtres

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Modules & Éléments                                      [Exporter] [Impor-│
│  Hiérarchie Modules → Éléments constitutifs                  ter] [+Nouveau]│
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  🔍 "anatomie"  │  🔽 Médecine Français ▼  │  🔽 Tous les niveaux ▼      │
│  🔽 Tous les semestres ▼  │  Toutes natures ▼  │  [Réinitialiser]        │
│                                                                             │
│  [Tout développer]  [Tout réduire]                                         │
├────────────────────────────────────────────────────────────────────────────┤
│  MODULE ANATOMIE GÉNÉRALE - S1 - Première année                             │
│  MODULE ANATOMIE SYSTÉMATIQUE - S3 - Deuxième année                         │
│  MODULE ANATOMIE TOPOGRAPHIQUE - S5 - Troisième année                       │
│  ...                                                                        │
└────────────────────────────────────────────────────────────────────────────┘
```

**Visible** :
- Recherche: "anatomie"
- Filière: "Médecine Français"
- Tous les autres filtres
- Bouton Réinitialiser

**Résultat** : Affiche seulement les modules de Médecine Français dont le nom contient "anatomie"

---

## Flux de Cascade - Schéma Interactif

```
┌────────────────────────────────────┐
│   DÉMARRAGE                        │
│   Aucun filtre actif               │
└────────────────┬───────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────────┐
│  ACTION : Sélectionner "Médecine Français"                 │
├────────────────────────────────────────────────────────────┤
│  RÉSULTAT :                                                │
│  ✅ Filière = "Médecine Français"                          │
│  ✅ Dropdown Niveau apparaît (7 niveaux disponibles)       │
│  ✅ Dropdown Semestre apparaît (14 semestres S1-S14)       │
│  ✅ Bouton Réinitialiser apparaît                          │
│  📊 Affiche : Tous les modules de Médecine Français        │
└────────────────┬───────────────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────────┐
│  ACTION : Sélectionner "Troisième année"                   │
├────────────────────────────────────────────────────────────┤
│  RÉSULTAT :                                                │
│  ✅ Niveau = "Troisième année"                             │
│  ✅ Dropdown Semestre se restreint (S5, S6 seulement)      │
│  📊 Affiche : Modules de Troisième année (S5 + S6)         │
└────────────────┬───────────────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────────┐
│  ACTION : Sélectionner "S5 — Semestre 5"                   │
├────────────────────────────────────────────────────────────┤
│  RÉSULTAT :                                                │
│  ✅ Semestre = "S5"                                        │
│  📊 Affiche : Modules du S5 uniquement                     │
└────────────────┬───────────────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────────┐
│  ACTION : Changer filière vers "Pharmacie"                 │
├────────────────────────────────────────────────────────────┤
│  RÉSULTAT :                                                │
│  ✅ Filière = "Pharmacie"                                  │
│  ⚠️  Niveau = "" (réinitialisé !)                          │
│  ⚠️  Semestre = "" (réinitialisé !)                        │
│  ✅ Nouveaux niveaux de Pharmacie dans dropdown            │
│  ✅ Nouveaux semestres de Pharmacie dans dropdown          │
│  📊 Affiche : Tous les modules de Pharmacie                │
└────────────────────────────────────────────────────────────┘
```

---

## Scénarios d'Usage Réels

### Scénario 1 : Coordonnateur de Première Année

**Besoin** : "Je veux voir tous les modules de première année, toutes filières confondues"

**Solution** : Pas possible directement avec les filtres hiérarchiques actuels
**Workaround** : Utiliser la recherche "première" ou filtrer filière par filière

### Scénario 2 : Responsable de Pharmacie

**Besoin** : "Je veux voir tous les modules de Pharmacie pour révision"

**Actions** :
1. Sélectionner "Pharmacie" dans Filière
2. Laisser "Tous les niveaux" et "Tous les semestres"

**Résultat** : ✅ Vue complète de tous les modules de Pharmacie (56 semestres × X modules)

### Scénario 3 : Enseignant de S3

**Besoin** : "Je veux voir uniquement mes modules du S3 en Médecine Français"

**Actions** :
1. Sélectionner "Médecine Français"
2. Sélectionner "Deuxième année"
3. Sélectionner "S3 — Semestre 3"

**Résultat** : ✅ Vue précise des modules du S3

### Scénario 4 : Responsable Pédagogique

**Besoin** : "Je veux identifier tous les modules optionnels de Médecine Dentaire"

**Actions** :
1. Sélectionner "Médecine Dentaire"
2. Laisser tous niveaux/semestres
3. Sélectionner "OPTIONNEL" dans Nature

**Résultat** : ✅ Liste de tous les modules optionnels, tous niveaux confondus

### Scénario 5 : Assistant Administratif

**Besoin** : "Je dois trouver rapidement le module 'BIOPHYS' peu importe où il est"

**Actions** :
1. Taper "BIOPHYS" dans la recherche
2. Ne pas utiliser les filtres

**Résultat** : ✅ Trouve le module instantanément

---

## Responsive Design - Mobile

### Vue Mobile (< 640px)

```
┌──────────────────────────────┐
│  Modules & Éléments          │
├──────────────────────────────┤
│                              │
│  🔍 Rechercher...            │
│                              │
│  🔽 Toutes les filières ▼   │
│                              │
│  Toutes natures ▼            │
│                              │
│  [Tout développer] [Réduire] │
│                              │
├──────────────────────────────┤
│  MODULE 1                    │
│  MODULE 2                    │
│  ...                         │
└──────────────────────────────┘
```

**Comportement** :
- Les filtres s'empilent verticalement
- Pleine largeur pour chaque filtre
- Dropdowns natifs du système mobile
- Bouton "Réinitialiser" sur sa propre ligne

---

## États d'Erreur et Edge Cases

### Cas 1 : Aucun Module Trouvé

```
┌────────────────────────────────────────────────────┐
│  Filtres : Pharmacie > Première année > S1 > MJ    │
├────────────────────────────────────────────────────┤
│                                                     │
│              📚 (icône)                            │
│                                                     │
│     Aucun module ne correspond à vos critères.     │
│                                                     │
└────────────────────────────────────────────────────┘
```

### Cas 2 : Base de Données Vide

```
┌────────────────────────────────────────────────────┐
│  Aucun filtre actif                                │
├────────────────────────────────────────────────────┤
│                                                     │
│              📚 (icône)                            │
│                                                     │
│     Aucun module enregistré pour le moment.        │
│                                                     │
│        [+ Créer le premier module]                 │
│                                                     │
└────────────────────────────────────────────────────┘
```

---

## Résumé Visuel

| État | Filtres Visibles | Bouton Reset | Résultat |
|------|------------------|--------------|----------|
| Initial | Filière, Nature | ❌ Non | Tous les modules |
| Filière | Filière, Niveau, Semestre, Nature | ✅ Oui | Modules de la filière |
| Filière+Niveau | Filière, Niveau, Semestre (réduit), Nature | ✅ Oui | Modules du niveau |
| Filière+Niveau+Semestre | Tous | ✅ Oui | Modules du semestre |
| Avec Recherche | Tous + Recherche active | ✅ Oui | Résultats combinés |

Cette interface progressive permet une navigation intuitive de large (toutes les filières) à précis (un semestre spécifique).
