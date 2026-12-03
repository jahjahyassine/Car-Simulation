export const PAINTS = [
  {
    id: 'silver',
    name: 'Argent GT',
    hex: '#b9bec6',
    swatch: '#b9bec6',
    metalness: 0.62,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  },
  {
    id: 'chalk',
    name: 'Craie',
    hex: '#d8d5ca',
    swatch: '#d8d5ca',
    metalness: 0.45,
    roughness: 0.36,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  },
  {
    id: 'guards',
    name: 'Rouge Guards',
    hex: '#b41220',
    swatch: '#a9101c',
    metalness: 0.48,
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  },
  {
    id: 'yellow',
    name: 'Jaune Racing',
    hex: '#e6b63a',
    swatch: '#e6b63a',
    metalness: 0.42,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  },
  {
    id: 'gulf',
    name: 'Bleu Gulf',
    hex: '#3f7a9c',
    swatch: '#3f7a9c',
    metalness: 0.55,
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  },
  {
    id: 'jet',
    name: 'Noir Jet',
    hex: '#15171b',
    swatch: '#15171b',
    metalness: 0.7,
    roughness: 0.23,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
  },
]

export const RIM_COLOURS = [
  { id: 'platinum', name: 'Platine', hex: '#b7bcc4', metalness: 0.88, roughness: 0.24 },
  { id: 'anthracite', name: 'Anthracite', hex: '#50565e', metalness: 0.85, roughness: 0.3 },
  { id: 'satin-black', name: 'Noir satiné', hex: '#202328', metalness: 0.72, roughness: 0.32 },
  { id: 'gold', name: 'Or champagne', hex: '#b48f56', metalness: 0.9, roughness: 0.24 },
  { id: 'race-red', name: 'Rouge course', hex: '#a2121f', metalness: 0.65, roughness: 0.28 },
]

export const ENVIRONMENTS = [
  {
    id: 'graphite',
    name: 'Studio Clair',
    subtitle: 'Lumière neutre · studio lumineux',
    hdri: '/environments/studio-graphite.hdr',
    scheme: 'light',
    background: '#f2f1ed',
    floor: '#dcd9d2',
    floorOuter: '#e8e5df',
    fog: '#f2f1ed',
    accent: '#ffffff',
    fill: '#c5ccd6',
    rim: '#d5001c',
    envIntensity: 0.95,
    keyIntensity: 1.5,
    fillIntensity: 0.62,
    gradient: 'radial-gradient(circle at 50% 28%, #fdfdfc 0%, #f2f1ed 44%, #e5e2db 100%)',
  },
  {
    id: 'warm',
    name: 'Atelier Ambre',
    subtitle: 'Lumière chaude · atelier privé',
    hdri: '/environments/studio-warm.hdr',
    scheme: 'light',
    background: '#f5efe5',
    floor: '#e4d8c6',
    floorOuter: '#eee7db',
    fog: '#f5efe5',
    accent: '#fff1d8',
    fill: '#c69a63',
    rim: '#d5001c',
    envIntensity: 0.9,
    keyIntensity: 1.35,
    fillIntensity: 0.64,
    gradient: 'radial-gradient(circle at 50% 28%, #fffaf1 0%, #f5efe5 46%, #e7dccb 100%)',
  },
  {
    id: 'night',
    name: 'Nuit Circuit',
    subtitle: 'Lumière lunaire · ambiance piste',
    hdri: '/environments/night-track.hdr',
    scheme: 'dark',
    background: '#04070d',
    floor: '#0d1522',
    floorOuter: '#070b12',
    fog: '#04070d',
    accent: '#b8d4ff',
    fill: '#4c6d9d',
    rim: '#ff1b2d',
    envIntensity: 0.72,
    keyIntensity: 0.9,
    fillIntensity: 0.5,
    gradient: 'radial-gradient(circle at 50% 30%, #0c1a2c 0%, #060b14 46%, #030509 100%)',
  },
]

export const DEFAULT_CONFIG = {
  paint: 'silver',
  rimColour: 'platinum',
  environment: 'graphite',
  headlights: false,
  taillights: false,
}

export const CAMERA_PRESETS = [
  {
    id: 'front',
    label: 'Avant',
    title: 'Vue avant',
    position: [0, 1.5, 9.2],
    target: [0, 0.58, 0],
  },
  {
    id: 'rear',
    label: 'Arrière',
    title: 'Vue arrière',
    position: [0, 1.6, -9.2],
    target: [0, 0.58, 0],
  },
  {
    id: 'left',
    label: 'Gauche',
    title: 'Profil gauche',
    position: [9.1, 1.3, 0.02],
    target: [0, 0.56, 0],
  },
  {
    id: 'right',
    label: 'Droite',
    title: 'Profil droit',
    position: [-9.1, 1.3, 0.02],
    target: [0, 0.56, 0],
  },
  {
    id: 'top',
    label: 'Dessus',
    title: 'Vue de dessus',
    position: [0.02, 10.6, 0.28],
    target: [0, 0.4, 0],
  },
  {
    id: 'threeQuarter',
    label: '3/4',
    title: 'Vue trois-quarts',
    position: [4.85, 2.05, 5.65],
    target: [0, 0.52, 0],
  },
  {
    id: 'interior',
    label: 'Cockpit',
    title: 'Vue cockpit',
    position: [0.33, 0.98, 0.08],
    target: [0.02, 0.74, 2.2],
  },
]

export const HERO_CAMERA = {
  position: [5.2, 1.85, 5.5],
  target: [0, 0.5, 0],
}

export const CAMERA_BY_ID = Object.fromEntries(CAMERA_PRESETS.map((p) => [p.id, p]))

/**
 * Navigation metadata. The first four modes are exposed in the primary
 * navigation; the engineering tools stay one level deeper so the default
 * experience remains calm.
 */
export const APP_MODES = [
  {
    id: 'overview',
    label: 'Véhicule',
    short: 'Véhicule',
    index: '01',
    group: 'primary',
    description: 'Présentation du modèle et de ses données',
  },
  {
    id: 'explore',
    label: 'Explorer',
    short: 'Explorer',
    index: '02',
    group: 'primary',
    description: 'Inspecter les composants pièce par pièce',
  },
  {
    id: 'config',
    label: 'Configurer',
    short: 'Configurer',
    index: '03',
    group: 'primary',
    description: 'Peinture, jantes, éclairage et ambiance',
  },
  {
    id: 'education',
    label: 'Apprendre',
    short: 'Apprendre',
    index: '04',
    group: 'primary',
    description: 'Visites guidées, quiz et annotations',
  },
  {
    id: 'exploded',
    label: 'Vue éclatée',
    short: 'Éclaté',
    index: '05',
    group: 'tools',
    description: 'Écarter les groupes réels du modèle',
  },
  {
    id: 'disassembly',
    label: 'Démontage',
    short: 'Démontage',
    index: '06',
    group: 'tools',
    description: 'Suivre l’ordre de dépose des pièces',
  },
  {
    id: 'systems',
    label: 'Systèmes',
    short: 'Systèmes',
    index: '07',
    group: 'tools',
    description: 'Lire le véhicule par couches techniques',
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    short: 'Maintenance',
    index: '08',
    group: 'tools',
    description: 'Diagnostiquer et intervenir sur une panne',
  },
  {
    id: 'drawing',
    label: 'Dessin 2D',
    short: 'Dessin',
    index: '09',
    group: 'tools',
    description: 'Extraire des vues orthographiques',
  },
  {
    id: 'factory',
    label: 'Moteur procédural',
    short: 'Moteur',
    index: '10',
    group: 'tools',
    description: 'Explorer un moteur quatre-cylindres généré',
  },
  {
    id: 'upload',
    label: 'Image → 3D',
    short: 'Image 3D',
    index: '11',
    group: 'tools',
    description: 'Reconstruire un assemblage éclaté depuis un PNG',
  },
]

export const PRIMARY_MODES = APP_MODES.filter((mode) => mode.group === 'primary')
export const TOOL_MODES = APP_MODES.filter((mode) => mode.group === 'tools')

export const QUALITY = {
  maxDpr: 1.75,
  shadowResolution: 512,
  reflectorResolution: 384,
}
