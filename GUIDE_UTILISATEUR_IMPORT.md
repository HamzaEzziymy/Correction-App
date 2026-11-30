# 📥 Guide Rapide : Import Excel des Modules

## Étapes Simples

### 1️⃣ Télécharger le Modèle
1. Allez dans **Modules & Éléments**
2. Cliquez sur **"Importer Excel"** (bouton vert)
3. Cliquez sur **"Télécharger le modèle (.xlsx)"**

### 2️⃣ Remplir le Fichier Excel

#### Informations Obligatoires pour chaque Module :
- **code_module** : Code unique (ex: MATH-1, PHYS-2)
- **nom_module** : Nom complet
- **nature** : MJ ou CM
- **quadrimestre** : 1 ou 2
- **coefficient_module** : Coefficient (ex: 2.0)
- **code_semestre** : Code du semestre (ex: S1, S2)

#### Informations Optionnelles pour les Éléments :
- **nom_element** : Nom de l'élément (Cours, TD, TP)
- **type_element** : COURS, TD, TP ou STAGE
- **coefficient_element** : Coefficient de l'élément

### 3️⃣ Importer

#### Cas 1 : Module simple (sans éléments)
```
| code_module | nom_module        | nature | quadrimestre | coefficient_module | code_semestre |
|-------------|-------------------|--------|--------------|-------------------|---------------|
| MATH-1      | Mathématiques I   | MJ     | 1            | 2.0               | S1            |
```

#### Cas 2 : Module avec éléments
```
| code_module | nom_module  | nature | coefficient_module | code_semestre | nom_element    | type_element | coefficient_element |
|-------------|-------------|--------|-------------------|---------------|----------------|--------------|-------------------|
| PHYS-1      | Physique    | MJ     | 2.5               | S1            | Cours          | COURS        | 0.6               |
| PHYS-1      | Physique    | MJ     | 2.5               | S1            | TP             | TP           | 0.4               |
```

**Important** : Répétez les infos du module sur chaque ligne d'élément !

### 4️⃣ Glisser-Déposer
1. Glissez votre fichier Excel dans la zone
2. OU cliquez pour parcourir vos fichiers

### 5️⃣ Vérifier et Importer
1. Vérifiez la prévisualisation
2. Corrigez les erreurs si nécessaire
3. Choisissez le mode :
   - **Mettre à jour** : Modifie les modules existants
   - **Ignorer existants** : Ne crée que les nouveaux
4. Cliquez sur **"Importer"**

## ✅ Codes Nature
- **MJ** : Module Majeur
- **CM** : Module Complémentaire

## ✅ Types d'Éléments
- **COURS** : Cours magistral
- **TD** : Travaux dirigés
- **TP** : Travaux pratiques
- **STAGE** : Stage

## ⚠️ Erreurs Courantes

| Erreur | Solution |
|--------|----------|
| "code_module manquant" | Remplissez la colonne code_module |
| "semestre introuvable" | Vérifiez que le code_semestre existe (créez-le dans Structure Académique) |
| "quadrimestre invalide" | Utilisez 1 ou 2 uniquement |
| "type_element invalide" | Utilisez COURS, TD, TP ou STAGE |

## 💡 Astuces

### Pour gagner du temps :
- Utilisez le modèle fourni
- Copiez-collez vos données existantes
- Vérifiez les codes semestre avant d'importer

### Format des nombres :
- Coefficient : 2.0 ou 2,0 (les deux fonctionnent)
- Seuil : entre 0 et 20

### Pour les éléments optionnels :
- est_obligatoire : oui, non, true, false, 1, 0

## 📊 Exemple Réel

### Module "Anatomie" avec 2 éléments :

```excel
code_module: ANAT-1
nom_module: Anatomie Générale
nature: MJ
quadrimestre: 1
coefficient_module: 2.0
code_semestre: S1

Ligne 1:
  nom_element: Cours Anatomie
  type_element: COURS
  coefficient_element: 0.7

Ligne 2:
  nom_element: TP Dissection
  type_element: TP
  coefficient_element: 0.3
```

Dans Excel, cela donne 2 lignes avec ANAT-1 répété.

## 🎯 Résultat

Après l'import, vous verrez :
```
✅ Import Excel terminé :
   - 1 module(s) créé(s)
   - 2 élément(s) créé(s)
```

Vos modules apparaîtront immédiatement dans la liste !

---

**Besoin d'aide ?** Consultez le guide complet : `EXCEL_IMPORT_GUIDE.md`
