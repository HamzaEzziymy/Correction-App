# ⚡ Démarrage Rapide - Import/Export Excel

## 🎯 En 30 Secondes

### Import = Ajouter des données
### Export = Extraire des données

```
        Votre Excel                    Application
             ↓                              ↓
      📥 IMPORTER                    📤 EXPORTER
             ↓                              ↓
        Application                    Votre Excel
```

---

## 📥 IMPORT - Mode Express

### Étape 1 : Télécharger le Modèle
```
Page Modules & Éléments → Bouton "Importer" → "Télécharger le modèle"
```
📄 Fichier téléchargé : `modele_modules_elements.xlsx`

### Étape 2 : Remplir le Fichier
```excel
code_module | nom_module | nature | coefficient_module | code_semestre
MATH-1      | Maths      | MJ     | 2.0                | S1
PHYS-1      | Physique   | MJ     | 2.5                | S1
```

### Étape 3 : Importer
```
Glisser-déposer le fichier → Vérifier → Cliquer "Importer"
```

**✅ C'est fait !** Vos modules sont créés.

---

## 📤 EXPORT - Mode Express

### Étape 1 : Ouvrir l'Export
```
Page Modules & Éléments → Bouton "Exporter"
```

### Étape 2 : Choisir Rapidement
```
Configuration par défaut = Déjà sélectionnée ✅
Mode "Modules avec éléments" = Déjà sélectionné ✅
```

### Étape 3 : Exporter
```
Cliquer "Exporter X ligne(s)"
```

**✅ C'est fait !** Votre fichier Excel est téléchargé.

---

## 🎯 Les 3 Actions les Plus Courantes

### Action 1️⃣ : Créer des modules en masse

```
📥 IMPORT
1. Préparer Excel avec liste des modules
2. Remplir : code, nom, nature, coefficient, semestre
3. Importer
```

**Exemple Excel** :
```
MATH-1 | Mathématiques I    | MJ | 2.0 | S1
PHYS-1 | Physique Générale  | MJ | 2.5 | S1
CHIM-1 | Chimie Organique   | MJ | 2.0 | S1
```

---

### Action 2️⃣ : Mettre à jour les coefficients

```
📤 EXPORT → ✏️ MODIFIER → 📥 IMPORT

1. Exporter (tout ou filtré)
2. Modifier coefficients dans Excel
3. Importer avec mode "Mettre à jour"
```

**Modifier uniquement** :
- Colonnes `coefficient_module`
- Colonnes `coefficient_element`

---

### Action 3️⃣ : Extraire pour analyse

```
📤 EXPORT PERSONNALISÉ

1. Ouvrir Export
2. Sélectionner colonnes nécessaires :
   ☑️ Code Module
   ☑️ Nom Module
   ☑️ Coefficient Module
   ☑️ Crédits Requis
3. Mode "Modules uniquement"
4. Exporter
```

**Résultat** : Fichier Excel léger pour analyse.

---

## 🔥 Astuces Rapides

### Astuce 1 : Import d'un seul module avec plusieurs éléments
```excel
# Répéter les infos du module sur chaque ligne d'élément

MATH-1 | Maths | MJ | 2.0 | S1 | Cours     | COURS | 0.6
MATH-1 | Maths | MJ | 2.0 | S1 | TD        | TD    | 0.4
MATH-1 | Maths | MJ | 2.0 | S1 | Exercices | TP    | 0.0
```

### Astuce 2 : Export d'une seule filière
```
1. Sur la page, filtrer par Semestre (ex: S1, S2)
2. Ouvrir Export
3. Exporter
→ Seuls les modules du semestre seront exportés !
```

### Astuce 3 : Colonnes par défaut
L'export propose déjà les colonnes essentielles :
- ✅ Infos module complètes
- ✅ Code semestre
- ✅ Infos éléments principales

**Vous pouvez** : Juste cliquer "Exporter" sans rien toucher !

---

## ⚠️ Les 3 Erreurs à Éviter

### ❌ Erreur 1 : Oublier le code_module
```
Solution : Toujours remplir code_module (obligatoire)
```

### ❌ Erreur 2 : Semestre inexistant
```
Solution : Vérifier que le code_semestre existe
         OU sélectionner un semestre par défaut
```

### ❌ Erreur 3 : Module sans élément (en export)
```
Solution : En mode "Avec éléments", cocher
          "Inclure les modules sans éléments"
```

---

## 📊 Comparaison Rapide

| Caractéristique | Import 📥 | Export 📤 |
|-----------------|----------|----------|
| **Bouton** | Vert | Bleu |
| **But** | Ajouter des données | Extraire des données |
| **Format** | .xlsx, .xls, .csv | .xlsx |
| **Modèle** | Oui (téléchargeable) | Non (config personnalisée) |
| **Validation** | Oui (avant import) | Non nécessaire |
| **Modes** | Upsert / Create | 3 modes (avec/sans/éléments) |
| **Vitesse** | Moyenne (serveur) | Instantané (client) |

---

## 🎓 Les 3 Niveaux d'Utilisation

### 🥉 Niveau Basique
```
Import : Télécharger modèle → Remplir → Importer
Export : Ouvrir → Exporter (par défaut)
```

### 🥈 Niveau Intermédiaire
```
Import : Préparer son propre fichier → Mode upsert
Export : Choisir colonnes spécifiques → Mode adapté
```

### 🥇 Niveau Avancé
```
Import : Import massif avec alias de colonnes
Export : Config complexe + filtres + analyse Excel
        → Modification → Réimport
```

---

## 🚀 Commencer Maintenant

### Pour Votre Premier Import
```bash
1. Allez dans "Modules & Éléments"
2. Cliquez "Importer" (bouton vert) 📥
3. Cliquez "Télécharger le modèle"
4. Ouvrez le modèle dans Excel
5. Remplacez les exemples par vos données
6. Glissez-déposez le fichier dans la zone
7. Cliquez "Importer"
```

### Pour Votre Premier Export
```bash
1. Allez dans "Modules & Éléments"
2. Cliquez "Exporter" (bouton bleu) 📤
3. Cliquez "Exporter X ligne(s)" (sans rien modifier)
4. Ouvrez le fichier téléchargé
```

**C'est tout ! 🎉**

---

## 📚 Besoin d'En Savoir Plus ?

### Guides Utilisateurs (Simples)
- `GUIDE_UTILISATEUR_IMPORT.md` - Import détaillé
- `GUIDE_UTILISATEUR_EXPORT.md` - Export détaillé

### Guides Techniques (Avancés)
- `EXCEL_IMPORT_GUIDE.md` - Import technique
- `EXCEL_EXPORT_GUIDE.md` - Export technique

### Vue d'Ensemble Complète
- `README_IMPORT_EXPORT.md` - Tout en un

---

## 💡 Une Question ?

### Q : Quelle différence entre Import et Export ?
**R** : Import = Ajouter/Modifier dans l'app  
       Export = Télécharger depuis l'app

### Q : Puis-je modifier puis réimporter ?
**R** : Oui ! Export → Modification → Import (mode Upsert)

### Q : Combien de lignes puis-je importer/exporter ?
**R** : Import : Dépend du serveur (~1000 recommandé)  
       Export : Illimité (dépend du navigateur)

---

## ✅ Checklist de Démarrage

### Pour Commencer
- [ ] Je suis sur la page "Modules & Éléments"
- [ ] Je vois les boutons "Exporter" (bleu) et "Importer" (vert)
- [ ] J'ai compris la différence Import/Export
- [ ] J'ai choisi ce que je veux faire

### Pour Import
- [ ] J'ai téléchargé le modèle
- [ ] J'ai rempli mon fichier Excel
- [ ] J'ai vérifié les codes semestre
- [ ] Je suis prêt à importer

### Pour Export
- [ ] J'ai filtré si nécessaire
- [ ] Je sais quelles colonnes je veux
- [ ] J'ai choisi le bon mode
- [ ] Je suis prêt à exporter

---

## 🎯 Objectif : 1 Minute Pour Exporter, 5 Minutes Pour Importer

```
⏱️ EXPORT = 1 minute
   Ouvrir → (Optionnel: ajuster) → Exporter → Terminé

⏱️ IMPORT = 5 minutes
   Télécharger modèle → Remplir → Importer → Vérifier → Terminé
```

---

**🚀 Prêt ? Allez dans "Modules & Éléments" et commencez !**

**Bon courage ! 💪**

---

*Dernière mise à jour : Novembre 2026*
