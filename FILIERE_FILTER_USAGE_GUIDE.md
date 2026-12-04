# Guide d'utilisation - Filtre Global par Filière 🎓

## Vue d'ensemble
Le filtre global par filière vous permet de filtrer toutes les données de l'application par une seule filière. Ce filtre est persistant et s'applique à toutes les pages.

## Localisation
Le filtre se trouve dans la **barre supérieure**, à gauche du bouton de mode sombre/clair.

```
┌─────────────────────────────────────────────────────────┐
│  [🎓 Toutes les filières ▼]  [🌙]  [👤]                │
│  ↑                                                       │
│  Filtre global ici                                      │
└─────────────────────────────────────────────────────────┘
```

## Utilisation

### Ouvrir le filtre
Cliquez sur le bouton **[🎓 Toutes les filières]** pour ouvrir le menu déroulant.

### Sélectionner une filière
Dans le menu qui s'ouvre :
- **Toutes les filières** : Affiche toutes les données (aucun filtre)
- **[Code] Nom de filière** : Filtre par cette filière spécifique

### Effacer le filtre
Deux méthodes :
1. Cliquez sur le **X** dans le bouton actif : `[🎓 MDSI X]`
2. Sélectionnez **Toutes les filières** dans le menu

## Indication visuelle

### Aucun filtre actif
```
Bouton : Fond blanc/gris
Texte : "Toutes les filières"
Style : Neutre
```

### Filtre actif
```
Bouton : Fond turquoise (teal)
Texte : Nom de la filière sélectionnée (ex: "MDSI")
Bouton X : Visible pour effacer rapidement
Style : Mise en évidence
```

### Dans le menu
```
✓ Toutes les filières    ← Point vert si actif
─────────────────────
  [1]  MDSI              ← Point vert si actif
  [2]  GCISA
  [3]  GC-BACHELORS
  [4]  PARAMEDICAL
```

## Impact sur les pages

### 📚 Structure Académique
- **Filière sélectionnée** : Affiche uniquement cette filière avec ses niveaux et semestres
- **Toutes** : Affiche toutes les filières
- **KPI** : Les compteurs (Filières, Niveaux, Semestres) s'adaptent automatiquement

### 📖 Modules & Éléments
- **Filière sélectionnée** : Le filtre global s'applique automatiquement - pas besoin de sélecteur de filière dans la page
- Les filtres en cascade (Niveau → Semestre) se réinitialisent automatiquement quand le filtre global change
- Les modules affichés appartiennent uniquement à la filière filtrée
- **Note** : Le sélecteur de filière a été retiré de cette page car le filtre global le remplace

### 👨‍🎓 Étudiants
- **Filière sélectionnée** : Le sélecteur de module montre uniquement les modules de cette filière
- La liste des étudiants affiche uniquement ceux inscrits dans des modules de la filière
- Les statistiques (Total, Avec notes, Moyenne, Admis) se calculent sur les étudiants filtrés

## Persistance
⚠️ **Important** : Votre choix de filière est **sauvegardé localement** dans votre navigateur.
- Persiste entre les sessions
- Reste actif même après fermeture du navigateur
- Reste actif lors de la navigation entre les pages

Pour réinitialiser, cliquez sur le **X** ou sélectionnez **Toutes les filières**.

## Cas d'usage

### Scénario 1 : Travailler sur une seule filière
```
1. Ouvrir le filtre → Sélectionner "MDSI"
2. Naviguer vers Structure Académique → Voir uniquement MDSI
3. Naviguer vers Modules & Éléments → Modules MDSI uniquement
4. Naviguer vers Étudiants → Étudiants MDSI uniquement
5. Terminer → Cliquer sur X pour réinitialiser
```

### Scénario 2 : Travailler avec filtres en cascade (Modules & Éléments)
```
1. Ouvrir le filtre global → Sélectionner "MDSI"
2. Naviguer vers Modules & Éléments
3. Les filtres Niveau et Semestre montrent uniquement les options de MDSI
4. Sélectionner un Niveau → Le filtre Semestre s'adapte
5. Sélectionner un Semestre → Voir uniquement les modules de ce semestre
6. Changer le filtre global → Les filtres Niveau et Semestre se réinitialisent
```

### Scénario 3 : Comparaison rapide
```
1. Sélectionner "GCISA" → Noter les statistiques
2. Sélectionner "MDSI" → Comparer les statistiques
3. Sélectionner "Toutes les filières" → Vue globale
```

### Scénario 4 : Préparation d'export
```
1. Sélectionner la filière ciblée (ex: "PARAMEDICAL")
2. Aller sur Étudiants
3. Les données affichées et exportées concernent uniquement PARAMEDICAL
```

## Notes techniques

### Hiérarchie des filtres
Sur la page **Modules & Éléments**, la hiérarchie est maintenant :
```
Filtre Global (topbar) → Niveau (page) → Semestre (page)
```
Le sélecteur de filière local a été retiré car le filtre global le remplace.

### Synchronisation automatique
- Le filtre global est la source unique de vérité pour la filière sélectionnée
- Les pages s'adaptent automatiquement quand vous changez le filtre global
- Exemple : Sur Modules & Éléments, le filtre global contrôle quels niveaux et semestres sont disponibles

### Réinitialisation en cascade
- Changer le filtre global réinitialise les filtres dépendants (Niveau, Semestre)
- Exemple : Passer de MDSI à GCISA réinitialise automatiquement les sélecteurs Niveau et Semestre

### Données vides
Si une page affiche "Aucune donnée" après filtrage, c'est normal :
- Soit la filière n'a pas de données dans cette section
- Soit vous devez créer des données pour cette filière

## Raccourcis clavier
- **Tab** : Naviguer vers le bouton filtre
- **Entrée/Espace** : Ouvrir/fermer le menu
- **↑/↓** : Naviguer dans les options (après ouverture)
- **Échap** : Fermer le menu
- **X** (focus sur bouton clear) → **Entrée** : Effacer le filtre

## Dépannage

### Le filtre ne s'applique pas ?
✓ Vérifiez que le bouton est bien en couleur turquoise (filtre actif)
✓ Actualisez la page (F5)
✓ Vérifiez que la filière a des données

### Le filtre reste actif alors que je veux tout voir ?
✓ Cliquez sur le **X** dans le bouton
✓ Ou sélectionnez **Toutes les filières** dans le menu

### Impossible de voir certaines données ?
✓ Désactivez le filtre global pour voir toutes les données
✓ Vérifiez si les données appartiennent à la filière filtrée

---

**Conseil** 💡 : Pensez à vérifier l'état du filtre global si vous ne voyez pas les données attendues !
