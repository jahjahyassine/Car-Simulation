# ARCHITECTURE — AUTO3D (décisions mises à jour)

## 1. Décisions d'architecture

### 1.1 Contrôleur de modes
Chaque module est un mode qui entre et sort proprement, en restaurant la scène :
`explore | layers | education | maintenance | drawing2d`. `enter(ctx)` prépare la scène,
`exit(ctx)` restaure l'état exact. Éducation et maintenance pilotent la scène (pas seulement les couleurs).

### 1.2 Canaux de transformation additifs
Chaque pièce a une position de base (ne change jamais) plus des décalages indépendants :
`disassembly`, `explode`, `layer`, `procedure`. Position finale = base + somme des canaux.
Un `TransformManager` central recompose à chaque changement. Ainsi couches et animations
coexistent sans s'écraser.

### 1.3 Deux axes de classement par pièce
- `system` (fonction) : moteur, refroidissement, transmission, freinage, suspension/direction,
  roues, échappement, carburant, électrique, carrosserie/habitacle.
- `layerType` (nature) : functional, fastener, seal, hose, wiring, mount.

L'utilisateur choisit d'afficher les couches « par système » ou « par type ».

### 1.4 Production des composants
Approche hybride : générateur paramétrique TypeScript (`PartFactory`) pour la mécanique
(bloc, pistons, vilebrequin, disques, vis, joints, durites), plus modèles GLB libres pour
quelques pièces complexes. La carrosserie existante est conservée (système « body »).

## 2. Stack
Vite + React 19 + Three.js (R3F) + Zustand + GSAP + Vitest. TypeScript strict cible.

## 3. Structure cible
```
src/
  core/        # EventBus, ModeController, TransformManager
  data/        # JSON piloté par les données (parts, systems, scenarios, tours, quizzes, annotations, fasteners, seals)
  modules/
    assembly/      # graphe, démontage, explode
    systems/       # couches (solo, stack, compare)
    education/     # Component Lab
    maintenance/   # timeline engine + procédures
    drawing2d/     # projection 2D
    factory/       # PartFactory procédural
  ui/            # panneaux
  state/         # stores
```

## 4. Principe clé
Tout est piloté par les données. Ajouter une pièce ou un scénario = éditer un JSON.
Aucune donnée métier en dur dans le code.

## 5. État actuel
Voir git history. L'app actuelle (modes, démontage, couches, éducation, maintenance, dessin 2D)
sert de base ; la migration vers canaux additifs et PartFactory est en cours.
```