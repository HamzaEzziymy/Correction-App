# 📤 Guide Rapide : Export Excel Personnalisé

## En 4 Étapes Simples

### 1️⃣ Ouvrir l'Export
1. Allez dans **Modules & Éléments**
2. Cliquez sur **"Exporter"** (bouton bleu)

### 2️⃣ Choisir les Colonnes

#### À gauche : Champs Disponibles
- 📦 **Module** : Infos du module
- 📅 **Semestre** : Infos du semestre
- 📊 **Niveau** : Infos du niveau
- 🎓 **Filière** : Infos de la filière
- 🧩 **Élément** : Infos des éléments

**Comment faire ?**
- Cliquez sur un champ pour l'ajouter ✅
- Cliquez sur une catégorie pour tout sélectionner
- Re-cliquez pour retirer ❌

#### À droite : Ordre des Colonnes
- Utilisez ⬆️ pour monter
- Utilisez ⬇️ pour descendre
- Cliquez ❌ pour retirer

### 3️⃣ Choisir le Mode

```
┌─────────────────────────────────────────┐
│ ● Modules avec éléments                 │  ← Recommandé (tout exporter)
│ ○ Modules uniquement                    │  ← Vue synthétique
│ ○ Éléments uniquement                   │  ← Détail des éléments
└─────────────────────────────────────────┘
```

**Option** : ☑️ Inclure les modules sans éléments

### 4️⃣ Exporter
Cliquez sur **"Exporter X ligne(s)"** 🎉

## 📊 Les 3 Modes Expliqués

### Mode 1 : Modules avec éléments
**Résultat** : Une ligne par élément

```
Code    | Module  | Élément | Type
MATH-1  | Maths   | Cours   | COURS
MATH-1  | Maths   | TD      | TD
PHYS-1  | Physique| TP      | TP
```

**Utilisez pour** : Export complet, documentation

---

### Mode 2 : Modules uniquement
**Résultat** : Une ligne par module

```
Code    | Module   | Nature | Coeff
MATH-1  | Maths    | MJ     | 2.0
PHYS-1  | Physique | MJ     | 2.5
```

**Utilisez pour** : Vue d'ensemble, reporting

---

### Mode 3 : Éléments uniquement
**Résultat** : Une ligne par élément (sans modules vides)

```
Code    | Élément | Type  | Coeff
MATH-1  | Cours   | COURS | 0.6
MATH-1  | TD      | TD    | 0.4
PHYS-1  | TP      | TP    | 1.0
```

**Utilisez pour** : Analyse des éléments, planning

## 🎯 Colonnes Utiles par Usage

### Pour le Directeur 👔
```
✅ Code Module
✅ Nom Module
✅ Nature
✅ Coefficient Module
✅ Crédits Requis
✅ Code Semestre
✅ Nom Filière
```

### Pour la Planification 📅
```
✅ Code Module
✅ Nom Module
✅ Code Semestre
✅ Nom Élément
✅ Type Élément
```

### Pour les Charges d'Enseignement ⏱️
```
✅ Code Module
✅ Nom Élément
✅ Type Élément
✅ Coefficient Élément
```

### Pour Documentation Complète 📚
```
✅ Tout cocher !
```

## 💡 Astuces Pro

### Astuce 1 : Exporter une filière
1. Sur la page, filtrez par **Semestre** (ex: S1)
2. Cliquez **Exporter**
3. Ajoutez la colonne **Nom Filière**
4. ✅ Seuls les modules filtrés seront exportés !

### Astuce 2 : Réorganisation rapide
1. Sélectionnez une **catégorie entière** (clic sur le nom)
2. Réorganisez après dans le panneau droit

### Astuce 3 : Export + Modification + Import
```
1. Exporter → fichier Excel
2. Modifier dans Excel
3. Importer (mode "Mettre à jour")
4. ✅ Modifications appliquées en masse !
```

### Astuce 4 : Colonnes par défaut
Au démarrage, les colonnes essentielles sont déjà sélectionnées :
- Infos modules principales
- Code semestre
- Infos éléments principales

**Vous pouvez** : Ajouter ou retirer selon vos besoins

## ⚠️ Attention à...

### Modules sans éléments
En mode "Modules avec éléments", les modules sans éléments sont **ignorés** par défaut.

**Solution** : ☑️ Cochez "Inclure les modules sans éléments"

### Filtres actifs
L'export respecte vos filtres !
- Filtre par semestre → Export ce semestre uniquement
- Recherche active → Export résultats de recherche

### Nombre de lignes
Vérifiez le compteur en bas :
```
30 module(s) • ~87 ligne(s) à exporter
```

## 🔄 Exemple Complet

### Situation : Exporter les modules de S1 pour analyse

**Étape 1** : Filtrer
- Sur la page, sélectionnez "S1" dans le filtre semestre

**Étape 2** : Ouvrir l'export
- Cliquez "Exporter"

**Étape 3** : Personnaliser
- Gauche : Sélectionnez vos colonnes
  - ✅ Code Module
  - ✅ Nom Module  
  - ✅ Nature
  - ✅ Coefficient Module
  - ✅ Code Semestre
  - ✅ Nom Élément
  - ✅ Type Élément
  - ✅ Coefficient Élément
- Droite : Réorganisez si besoin

**Étape 4** : Exporter
- Mode : "Modules avec éléments"
- ☑️ Inclure les modules sans éléments
- Cliquez "Exporter 45 ligne(s)"

**Résultat** : Fichier `export_modules_2026-11-30.xlsx` téléchargé ✅

## 📱 Interface Visuelle

```
┌─────────────────────────────────────────────────────────┐
│  📤 Exporter vers Excel                            ✖️    │
├──────────────────────┬──────────────────────────────────┤
│                      │                                  │
│  CHAMPS DISPONIBLES  │     ORDRE D'EXPORT               │
│                      │                                  │
│  📦 Module          │     5 colonnes                   │
│    □ Code Module    │                                  │
│    □ Nom Module     │     ⬆️⬇️ [1] Code Module     ❌  │
│    □ Nature         │     ⬆️⬇️ [2] Nom Module      ❌  │
│    ...              │     ⬆️⬇️ [3] Nature          ❌  │
│                      │     ...                          │
│  🧩 Élément         │                                  │
│    □ Nom Élément    │                                  │
│    □ Type Élément   │                                  │
│                      │                                  │
├──────────────────────┴──────────────────────────────────┤
│  Mode d'export:                                         │
│  ● Modules avec éléments  ○ Modules  ○ Éléments       │
│  ☑️ Inclure les modules sans éléments                  │
│                                                         │
│  30 modules • ~87 lignes      [Annuler] [Exporter]    │
└─────────────────────────────────────────────────────────┘
```

## ❓ Questions Fréquentes

**Q : Puis-je exporter uniquement certains modules ?**  
R : Oui ! Utilisez les filtres de la page avant d'ouvrir l'export.

**Q : Le fichier sera dans quel format ?**  
R : .xlsx (Excel moderne), compatible avec Excel, LibreOffice, Google Sheets.

**Q : Combien de lignes maximum ?**  
R : Pas de limite technique. Cela dépend de votre navigateur.

**Q : L'ordre des colonnes est important ?**  
R : Seulement pour votre confort de lecture. Réorganisez comme vous voulez !

**Q : Puis-je sauvegarder ma configuration ?**  
R : Actuellement non, mais les colonnes par défaut couvrent la plupart des besoins.

**Q : Comment exporter toutes les filières séparément ?**  
R : 
1. Filtrez par semestre d'une filière
2. Exportez
3. Répétez pour les autres semestres

---

**🎉 C'est tout !** Vous êtes prêt à exporter vos données !

**Besoin de plus de détails ?** → `EXCEL_EXPORT_GUIDE.md`
