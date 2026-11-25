# AUTO3D — Visualiseur 3D éducatif (Porsche 992 GT3 R)

Application web éducative autour d'un modèle 3D de Porsche 992 GT3 R.
Au-delà d'un simple viewer, AUTO3D propose le démontage réaliste, une vue par
systèmes/couches, des fiches éducatives, un module de maintenance avec
scénarios et scoring, et un dessin 2D type CATIA exportable en SVG/PDF.

## Stack

- Vite + React 19 + Three.js (React Three Fiber) + Zustand + GSAP
- Vitest pour les tests de la logique pure

## Lancer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
npm test
```

## Modes

- **Aperçu** : vue d'ensemble, statistiques du modèle.
- **Explorer** : sélection, fiches techniques.
- **Éclaté** : vue éclatée avec slider.
- **Démontage** : démontage réaliste avec dépendances, chronologie, remontage.
- **Systèmes** : vue par couches (carrosserie, châssis, freinage, …).
- **Éducation** : annotations 3D, visite guidée, quiz.
- **Maintenance** : scénarios de maintenance, diagnostic, scoring.
- **Dessin 2D** : vues orthographiques d'une pièce, export SVG/PDF.
- **Configuration** : peinture, jantes, environnement, éclairage.

## Architecture

Voir `ARCHITECTURE.md`. Structure cible :

```
src/
  core/        # EventBus
  data/        # JSON piloté par les données (parts, systems, scenarios, tours, quizzes, annotations)
  modules/
    assembly/      # graphe de dépendances, démontage, explode
    systems/       # vue par couches
    education/     # (données)
    maintenance/   # moteur de scénarios, scoring
    drawing2d/     # projection 2D
  ui/            # panneaux (PartsTree, Disassembly, Layers, Education, Maintenance, Drawing2D)
  state/         # stores Zustand (assembly, maintenance)
```

Principe clé : tout est piloté par les données. Ajouter une pièce ou un scénario
= éditer un JSON, pas du code.

## Tests

- `src/modules/assembly/dependencyGraph.test.js` (11 tests)
- `src/modules/maintenance/engine.test.js` (7 tests)

## Crédits

Modèle 3D : Porsche 992 GT3 R par MattDoesBlender (Sketchfab), CC BY-NC-SA 4.0.
```