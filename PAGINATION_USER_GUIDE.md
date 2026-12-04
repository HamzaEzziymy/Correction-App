# Guide Utilisateur - Pagination

## Vue d'ensemble
La pagination permet de naviguer facilement à travers de grandes listes de données en affichant **10 éléments par page**.

## Localisation
La pagination apparaît en **bas des tableaux** sur les pages:
- 📚 **Gestion des Étudiants**
- 📖 **Modules & Éléments**

## Apparence

### Layout complet
```
┌────────────────────────────────────────────────────────────┐
│                      TABLEAU DE DONNÉES                     │
│  [Étudiant 1]                                              │
│  [Étudiant 2]                                              │
│  ...                                                        │
│  [Étudiant 10]                                             │
├────────────────────────────────────────────────────────────┤
│ Affichage de 1 à 10 sur 72 résultats    [<] [1] [2] ... [>]│
└────────────────────────────────────────────────────────────┘
```

### Contrôles de pagination
```
[<]  [1]  [2]  [3]  [4]  [5]  ...  [8]  [>]
 │    │    │    └─ Pages             │    │
 │    └─ Page actuelle (en bleu)     │    │
 └─ Page précédente                  └─ Page suivante
```

## Utilisation

### Navigation de base

#### Aller à la page suivante
1. Cliquez sur le bouton **[>]** (flèche droite)
2. Ou cliquez sur le numéro de page suivant

#### Aller à la page précédente
1. Cliquez sur le bouton **[<]** (flèche gauche)
2. Ou cliquez sur le numéro de page précédent

#### Aller à une page spécifique
- Cliquez directement sur le **numéro de page** souhaité

### Navigation rapide

#### Aller à la première page
- Cliquez sur **[1]** (toujours visible si vous n'êtes pas sur la première page)

#### Aller à la dernière page
- Cliquez sur le dernier numéro (par exemple **[8]**)

### Points de suspension (...)
Indiquent qu'il y a des pages cachées entre deux numéros.

**Exemple:**
```
[1] ... [4] [5] [6] ... [10]
     ↑               ↑
  Pages 2-3      Pages 7-9
```

## Compteur d'éléments

### Format
```
Affichage de X à Y sur Z résultats
```

### Exemples
- Page 1: **"Affichage de 1 à 10 sur 72 résultats"**
- Page 2: **"Affichage de 11 à 20 sur 72 résultats"**
- Page 8 (dernière, partielle): **"Affichage de 71 à 72 sur 72 résultats"**

## Comportement avec les filtres

### Réinitialisation automatique
La pagination **retourne automatiquement à la page 1** quand vous:
- 🔍 Effectuez une recherche
- 🎓 Changez le filtre de filière
- 📚 Changez le filtre de niveau
- 📅 Changez le filtre de semestre
- 🏷️ Changez le filtre de nature
- ❌ Effacez tous les filtres

### Exemple de workflow
```
1. Vous êtes sur la page 3 (étudiants 21-30)
2. Vous tapez "Marie" dans la recherche
3. → La pagination retourne à la page 1
4. → Affiche les 10 premiers résultats pour "Marie"
```

## États visuels

### Page active (actuelle)
- **Fond bleu-vert (teal)**
- **Texte blanc**
- **Non cliquable** (déjà dessus)

### Pages disponibles
- **Fond blanc**
- **Texte gris**
- **Cliquables**
- **Survol**: Fond légèrement gris

### Boutons désactivés
- **Page 1**: Bouton [<] grisé et non cliquable
- **Dernière page**: Bouton [>] grisé et non cliquable

## Visibilité de la pagination

### Quand la pagination apparaît
✅ Plus de 10 éléments dans la liste

### Quand la pagination est cachée
❌ 10 éléments ou moins dans la liste  
❌ Aucun résultat (liste vide)  
❌ Tous les résultats tiennent sur une page  

## Exemples pratiques

### Cas 1: Navigation standard
```
Situation: 72 étudiants, vous êtes sur la page 1

Action: Cliquer sur [2]
Résultat: Affiche les étudiants 11-20

Action: Cliquer sur [>]
Résultat: Passe à la page 3, affiche les étudiants 21-30
```

### Cas 2: Recherche avec pagination
```
Situation: 72 étudiants, vous êtes sur la page 5

Action: Taper "Ahmed" dans la recherche
Résultat: 
  - Retour à la page 1
  - Affiche les 10 premiers "Ahmed"
  - Total ajusté (ex: "sur 15 résultats")
```

### Cas 3: Dernière page partielle
```
Situation: 72 étudiants total

Page 7: Affiche étudiants 61-70 (10 étudiants)
Page 8: Affiche étudiants 71-72 (2 étudiants seulement)

Compteur sur page 8: "Affichage de 71 à 72 sur 72 résultats"
```

## Page Étudiants vs Modules & Éléments

| Caractéristique | Étudiants | Modules & Éléments |
|-----------------|-----------|-------------------|
| Pagination | ✅ 10 par page | ✅ 10 par page |
| Réinitialise sur recherche | ✅ Oui | ✅ Oui |
| Réinitialise sur filtre | ✅ Oui | ✅ Oui |
| Expand all | N/A | Sur page courante uniquement |

### Note sur Modules & Éléments
Le bouton **"Tout développer"** ne développe que les modules de la **page courante** (10 modules max), pas tous les modules de toutes les pages.

## Mode sombre

La pagination s'adapte automatiquement au mode sombre:
- **Fond**: Gris foncé au lieu de blanc
- **Texte**: Blanc/gris clair
- **Page active**: Même bleu-vert (teal)
- **Bordures**: Gris foncé

## Responsive (Mobile)

Sur petits écrans:
- **Compteur**: Centré en haut
- **Contrôles**: Centrés en bas
- **Layout**: Empilé verticalement

## Raccourcis clavier
Actuellement non disponibles. Navigation uniquement par clic.

## Dépannage

### La pagination ne s'affiche pas
✓ Vérifiez qu'il y a plus de 10 éléments  
✓ Vérifiez que les filtres ne réduisent pas la liste à ≤ 10 éléments  

### Je ne vois pas tous les numéros de page
C'est normal ! Seuls 5 numéros sont visibles à la fois. Utilisez les points de suspension (...) et les boutons de navigation.

### Le compteur affiche des nombres incorrects
Actualisez la page (F5). Si le problème persiste, contactez le support.

### La page ne change pas quand je clique
Vérifiez que vous ne cliquez pas sur la page **déjà active** (fond teal).

---

**Astuce** 💡: Pour voir tous les éléments d'un coup, vous pouvez ajuster le nombre d'éléments par page dans le code (fonctionnalité future).
