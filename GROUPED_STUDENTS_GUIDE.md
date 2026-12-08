# Guide: Affichage Groupé des Étudiants par Module

## 🎯 Nouvelles Fonctionnalités

La page "Gestion des Étudiants" a été complètement repensée avec trois améliorations majeures:

### 1. **Groupement par Module** (Expandable/Collapsible)
- Les étudiants sont maintenant **groupés par module**
- Chaque groupe peut être **ouvert/fermé individuellement**
- Boutons **"Tout ouvrir" / "Tout fermer"** pour contrôler tous les groupes

### 2. **Filtres Niveau & Semestre**
- Nouveau filtre **Niveau** pour filtrer par année d'étude
- Nouveau filtre **Semestre** (S1, S2, S3, S4, etc.)
- Les filtres sont **cascades**: le semestre se filtre selon le niveau sélectionné

### 3. **Compteurs Dynamiques**
- Affichage du **nombre de modules** visibles
- Affichage du **nombre total d'étudiants** après filtres
- Badge avec le **nombre d'étudiants par module**

---

## 📊 Interface Mise à Jour

### Barre de Contrôle

```
┌─────────────────────────────────────────────────────────┐
│ 3 module(s) • 85 étudiant(s)                           │
│                        [Tout ouvrir] | [Tout fermer]   │
└─────────────────────────────────────────────────────────┘
```

### Groupe de Module (Fermé)

```
▶ BIO-101-S214  Biologie cellulaire                     [25]
  Pharmacie › Première Année › Semestre 1
```

### Groupe de Module (Ouvert)

```
▼ BIO-101-S214  Biologie cellulaire                     [25]
  Pharmacie › Première Année › Semestre 1
  
  ┌────────────────────────────────────────────────────────┐
  │ CNE        │ Nom & Prénom    │ Note    │ Actions     │
  ├────────────┼─────────────────┼─────────┼─────────────┤
  │ J132231036 │ ALAMI SARA      │ 15/20   │ ✏️ 🗑️      │
  │ S136361844 │ BENNANI OMAR    │ 14/20   │ ✏️ 🗑️      │
  │ N143107682 │ CHAKIR HIND     │ 16/20   │ ✏️ 🗑️      │
  └────────────────────────────────────────────────────────┘
```

---

## 🔧 Utilisation des Nouveaux Filtres

### Filtre par Niveau

1. **Cliquez sur "Filtres"** (en haut du tableau)
2. **Sélectionnez un niveau** dans le dropdown
   - Exemple: "Première Année", "Deuxième Année", etc.
3. Les étudiants sont **filtrés automatiquement**

**Effet**:
- Affiche uniquement les modules de ce niveau
- Met à jour la liste des semestres disponibles
- Réinitialise le filtre semestre

### Filtre par Semestre

1. **Sélectionnez d'abord un niveau** (optionnel mais recommandé)
2. **Sélectionnez un semestre** dans le dropdown
   - Exemple: "Semestre 1", "Semestre 2", etc.
3. Les étudiants sont **filtrés automatiquement**

**Effet**:
- Affiche uniquement les modules de ce semestre
- Si un niveau est sélectionné, montre seulement les semestres de ce niveau

### Combinaison de Filtres

Vous pouvez combiner plusieurs filtres:

```
Filière globale: Pharmacie
+ Niveau: Première Année
+ Semestre: Semestre 1
+ Recherche: "ALAMI"
```

**Résultat**: Affiche uniquement les étudiants ALAMI en Pharmacie, Première Année, Semestre 1

---

## 🎨 Comportement des Groupes

### Ouvrir un Groupe

**Méthode 1**: Cliquer sur la ligne du module
```
▶ BIO-101-S214  Biologie cellulaire  [25]
  ↓ (clic sur toute la ligne)
▼ BIO-101-S214  Biologie cellulaire  [25]
  ├─ ALAMI SARA
  ├─ BENNANI OMAR
  └─ ...
```

**Méthode 2**: Utiliser "Tout ouvrir"
- Ouvre **tous les modules visibles** sur la page actuelle
- Utile pour avoir une vue d'ensemble rapide

### Fermer un Groupe

**Méthode 1**: Re-cliquer sur la ligne du module
```
▼ BIO-101-S214  Biologie cellulaire  [25]
  ↓ (re-clic)
▶ BIO-101-S214  Biologie cellulaire  [25]
```

**Méthode 2**: Utiliser "Tout fermer"
- Ferme **tous les modules** (sur toutes les pages)
- Utile pour réinitialiser la vue

---

## 📄 Pagination

### Comportement

- La pagination s'applique aux **groupes de modules**, pas aux étudiants individuels
- Chaque page affiche jusqu'à **10 modules**
- Le nombre d'étudiants par module n'est **pas limité**

### Exemple

```
Page 1: Modules 1-10
  ▶ Module 1: 25 étudiants
  ▶ Module 2: 30 étudiants
  ...
  ▶ Module 10: 15 étudiants

Page 2: Modules 11-20
  ▶ Module 11: 20 étudiants
  ...
```

### Navigation

- **◀ Précédent**: Page précédente
- **1 2 3 4 5**: Numéros de page (max 5 affichés)
- **Suivant ▶**: Page suivante
- **« | »**: Première/Dernière page

---

## 💡 Cas d'Usage

### Cas 1: Voir tous les étudiants d'un module spécifique

1. Effacez tous les filtres
2. Cherchez le module dans la liste
3. Cliquez sur le module pour l'ouvrir
4. Tous les étudiants du module sont affichés

### Cas 2: Comparer les notes entre modules du même semestre

1. Filtrez par **Niveau** et **Semestre**
2. Cliquez sur **"Tout ouvrir"**
3. Faites défiler pour voir tous les modules et leurs étudiants

### Cas 3: Trouver un étudiant spécifique

1. Utilisez la **barre de recherche** (CNE, nom, prénom)
2. Les groupes affichent seulement les modules contenant cet étudiant
3. Ouvrez le module pertinent pour voir l'étudiant

### Cas 4: Mise à jour des notes pour un module entier

1. Filtrez pour trouver le module
2. Ouvrez le groupe
3. Utilisez **"Importer Excel"** avec le même `id_module`
4. Les notes seront mises à jour pour tous les étudiants du module

---

## 🎯 Affichage des Informations

### En-tête de Module

Chaque groupe affiche:
- **Flèche** (▶/▼): État ouvert/fermé
- **Code module**: En gras, couleur teal (ex: BIO-101-S214)
- **Nom module**: Titre principal (ex: Biologie cellulaire)
- **Hiérarchie**: Filière › Niveau › Semestre (en petit texte gris)
- **Badge**: Nombre d'étudiants dans le module (ex: [25])

### Ligne Étudiant

Chaque étudiant affiche:
- **CNE**: Code National de l'Étudiant
- **Nom & Prénom**: Nom complet
- **Code Grille**: Code de grille d'évaluation
- **Anonymat**: Code d'anonymat unique par module
- **Note**: Note brute + note normalisée /20 (avec couleur vert/rouge)
- **Actions**: Boutons Modifier (✏️) et Supprimer (🗑️)

---

## 🔄 Interactions Rapides

### Clavier

- **Espace**: Ouvrir/Fermer le module survolé (si focus)
- **Entrée**: Ouvrir/Fermer le module survolé
- **Tab**: Naviguer entre les modules

### Souris

- **Clic sur ligne module**: Ouvrir/Fermer
- **Hover sur ligne étudiant**: Afficher les boutons d'action
- **Clic sur actions**: Modifier ou supprimer l'étudiant

---

## 📊 Statistiques Visibles

### Cartes en Haut de Page

Toujours visibles, mises à jour selon les filtres:
- **Total**: Nombre d'étudiants visibles
- **Avec notes**: Étudiants ayant une note
- **Moyenne /20**: Moyenne générale des notes
- **Admis ≥10**: Nombre d'étudiants admis

### Barre de Contrôle

Au-dessus du tableau:
- **X module(s)**: Nombre de modules visibles après filtres
- **Y étudiant(s)**: Nombre total d'étudiants après filtres

### Badge par Module

Sur chaque ligne de module:
- **[N]**: Nombre d'étudiants dans CE module

---

## ⚙️ Paramètres par Défaut

| Paramètre | Valeur |
|-----------|--------|
| Modules par page | 10 |
| État initial | Tous fermés |
| Tri modules | Alphabétique (par nom) |
| Tri étudiants | Alphabétique (nom puis prénom) |

---

## 🎓 Avantages de l'Affichage Groupé

### 1. **Organisation Claire**
- Vue structurée par module
- Hiérarchie Filière > Niveau > Semestre > Module visible
- Facile de naviguer entre modules

### 2. **Performance Améliorée**
- Affichage progressif (seulement les modules ouverts)
- Pagination sur les modules (pas sur tous les étudiants)
- Chargement rapide même avec beaucoup de données

### 3. **Flexibilité**
- Ouvrir seulement les modules qui vous intéressent
- Comparer facilement entre modules (Tout ouvrir)
- Filtrer par niveau/semestre pour cibler votre recherche

### 4. **Contexte Visible**
- Le module est toujours visible au-dessus des étudiants
- Pas besoin de colonne "Module" répétée pour chaque étudiant
- Information hiérarchique complète (Filière › Niveau › Semestre)

---

## 🔍 Exemples de Filtres

### Exemple 1: Tous les S1

```
Filtre Semestre: Semestre 1
Résultat: Affiche tous les modules de S1 (toutes filières, tous niveaux)
```

### Exemple 2: Première Année Pharmacie

```
Filtre Filière (global): Pharmacie
Filtre Niveau: Première Année
Résultat: Affiche tous les modules de 1ère année Pharmacie (S1 + S2)
```

### Exemple 3: S2 de Première Année

```
Filtre Niveau: Première Année
Filtre Semestre: Semestre 2
Résultat: Affiche uniquement les modules de S2 de 1ère année
```

### Exemple 4: Recherche dans un Semestre

```
Filtre Semestre: Semestre 1
Recherche: "ALAMI"
Résultat: Affiche les modules de S1 contenant un étudiant ALAMI
```

---

## ✅ Résumé

| Fonctionnalité | Description | Avantage |
|----------------|-------------|----------|
| **Groupement par module** | Les étudiants sont organisés par module | Meilleure organisation |
| **Expandable/Collapsible** | Ouvrir/fermer chaque module individuellement | Vue personnalisable |
| **Tout ouvrir/fermer** | Contrôler tous les groupes en un clic | Navigation rapide |
| **Filtre Niveau** | Filtrer par année d'étude | Ciblage précis |
| **Filtre Semestre** | Filtrer par semestre académique | Recherche affinée |
| **Compteurs dynamiques** | Modules et étudiants visibles | Information claire |
| **Pagination sur modules** | 10 modules par page | Performance optimale |
| **Hiérarchie visible** | Filière › Niveau › Semestre affichée | Contexte complet |

La nouvelle interface facilite grandement la gestion des étudiants, surtout quand ils sont inscrits dans plusieurs modules!
