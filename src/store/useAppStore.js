import { create } from 'zustand'
import { DEFAULT_CONFIG, ENVIRONMENTS, PAINTS, RIM_COLOURS } from '../data/config'

const initialCamera = { preset: 'threeQuarter', nonce: 0 }

const getEnvironment = (id) =>
  ENVIRONMENTS.find((environment) => environment.id === id) ?? ENVIRONMENTS[0]

const getPaint = (id) => PAINTS.find((paint) => paint.id === id) ?? PAINTS[0]

const getRim = (id) => RIM_COLOURS.find((rim) => rim.id === id) ?? RIM_COLOURS[0]

export const useAppStore = create((set, get) => ({
  mode: 'overview',
  selectedId: null,
  hoveredId: null,
  isolationId: null,
  componentFocusRequest: null,

  mobileLeft: false,
  mobileRight: false,
  leftOpen: false,
  rightOpen: false,

  assetError: null,

  // Vision mode: an uploaded picture is converted into a parametric recipe.
  uploadImage: null,
  uploadRecipe: null,
  uploadStatus: 'idle',
  uploadError: null,
  generatedStats: null,

  camera: initialCamera,
  autoRotate: false,

  explosionTarget: 0,
  transparency: false,

  wheelSpin: false,
  driving: false,
  wheelSpeed: 1,
  doorsOpen: false,

  paintId: DEFAULT_CONFIG.paint,
  rimColourId: DEFAULT_CONFIG.rimColour,
  environmentId: DEFAULT_CONFIG.environment,
  headlights: DEFAULT_CONFIG.headlights,
  taillights: DEFAULT_CONFIG.taillights,

  modelReady: false,
  modelStats: null,
  modelRegistry: null,

  setMode: (mode) => {
    const state = get()
    if (mode === state.mode) {
      set({ mobileRight: false })
      return
    }

    const base = {
      mode,
      selectedId: null,
      isolationId: null,
      mobileLeft: false,
      mobileRight: false,
    }

    if (mode === 'overview') {
      set({
        ...base,
        explosionTarget: 0,
        transparency: false,
        driving: false,
        wheelSpin: false,
        doorsOpen: false,
        camera: { preset: 'threeQuarter', nonce: state.camera.nonce + 1 },
        componentFocusRequest: null,
        leftOpen: false,
        rightOpen: false,
      })
      return
    }

    if (mode === 'explore') {
      set({
        ...base,
        explosionTarget: 0,
        leftOpen: true,
        rightOpen: false,
      })
      return
    }

    if (mode === 'upload') {
      set({
        ...base,
        explosionTarget: 0,
        leftOpen: true,
        rightOpen: true,
      })
      return
    }

    if (mode === 'factory') {
      set({
        ...base,
        explosionTarget: 0,
        leftOpen: false,
        rightOpen: false,
      })
      return
    }

    if (mode === 'exploded') {
      set({
        ...base,
        explosionTarget: state.explosionTarget < 0.15 ? 0.62 : state.explosionTarget,
        camera: { preset: 'threeQuarter', nonce: state.camera.nonce + 1 },
        leftOpen: false,
        rightOpen: true,
      })
      return
    }

    // Engineering and configuration modes live in the contextual panel.
    set({
      ...base,
      explosionTarget: 0,
      leftOpen: false,
      rightOpen: true,
    })
  },

  selectComponent: (id) => {
    if (!id) {
      set({ selectedId: null, isolationId: null, componentFocusRequest: null })
      return
    }
    const state = get()
    set({
      selectedId: id,
      hoveredId: null,
      // A selection is now a presentation action: isolate the real meshes and
      // move the camera in one step so the part is immediately readable.
      isolationId: id,
      componentFocusRequest: {
        id,
        nonce: (state.componentFocusRequest?.nonce ?? 0) + 1,
      },
      mode:
        state.mode === 'exploded'
          ? 'exploded'
          : state.mode === 'upload' || state.mode === 'factory'
            ? state.mode
            : 'explore',
      mobileLeft: false,
      mobileRight: true,
      rightOpen: true,
    })
  },

  clearSelection: () =>
    set({ selectedId: null, isolationId: null, mobileRight: false }),

  exitIsolation: () => set({ isolationId: null }),

  toggleLeft: () => set((state) => ({ leftOpen: !state.leftOpen })),
  toggleRight: () => set((state) => ({ rightOpen: !state.rightOpen })),
  setLeftOpen: (leftOpen) => set({ leftOpen }),
  setRightOpen: (rightOpen) => set({ rightOpen }),

  setHovered: (id) => {
    if (get().hoveredId !== id) set({ hoveredId: id })
  },

  requestCamera: (preset) =>
    set((state) => ({ camera: { preset, nonce: state.camera.nonce + 1 } })),

  focusComponent: (id) =>
    set((state) => {
      const componentId = id ?? state.selectedId
      return {
        isolationId: componentId,
        componentFocusRequest: componentId
          ? {
              id: componentId,
              nonce: (state.componentFocusRequest?.nonce ?? 0) + 1,
            }
          : null,
      }
    }),

  toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),

  setExplosion: (value) => {
    const explosionTarget = Math.max(0, Math.min(1, Number(value)))
    const state = get()
    // Vision and factory modes own their viewer; exploding their parametric
    // scene must not switch to the real-car exploded route and unmount it.
    const sceneOwnsExplosion = state.mode === 'upload' || state.mode === 'factory'
    const entering = explosionTarget > 0.01 && state.mode !== 'exploded' && !sceneOwnsExplosion
    const mode = entering
      ? 'exploded'
      : explosionTarget === 0 && state.mode === 'exploded'
        ? 'explore'
        : state.mode
    set({
      explosionTarget,
      mode,
      // Exploded view needs the whole vehicle visible; isolation would hide
      // the very parts the animation is meant to reveal.
      ...(entering ? { isolationId: null, rightOpen: true } : {}),
    })
  },

  toggleTransparency: () => set((state) => ({ transparency: !state.transparency })),

  toggleWheelSpin: () =>
    set((state) => ({ wheelSpin: !state.wheelSpin, driving: false })),

  toggleDriving: () => set((state) => ({ driving: !state.driving, wheelSpin: false })),

  setWheelSpeed: (speed) =>
    set({ wheelSpeed: Math.max(0.25, Math.min(3, Number(speed))) }),

  toggleDoors: () => set((state) => ({ doorsOpen: !state.doorsOpen })),

  setPaint: (paintId) => set({ paintId }),
  setRimColour: (rimColourId) => set({ rimColourId }),
  setEnvironment: (environmentId) => set({ environmentId }),
  toggleHeadlights: () => set((state) => ({ headlights: !state.headlights })),
  toggleTaillights: () => set((state) => ({ taillights: !state.taillights })),

  resetConfiguration: () =>
    set({
      paintId: DEFAULT_CONFIG.paint,
      rimColourId: DEFAULT_CONFIG.rimColour,
      environmentId: DEFAULT_CONFIG.environment,
      headlights: false,
      taillights: false,
      transparency: false,
    }),

  resetAll: () =>
    set((state) => ({
      mode: 'overview',
      selectedId: null,
      hoveredId: null,
      isolationId: null,
      mobileLeft: false,
      mobileRight: false,
      leftOpen: false,
      rightOpen: false,
      camera: { preset: 'threeQuarter', nonce: state.camera.nonce + 1 },
      autoRotate: false,
      explosionTarget: 0,
      transparency: false,
      wheelSpin: false,
      driving: false,
      wheelSpeed: 1,
      doorsOpen: false,
      paintId: DEFAULT_CONFIG.paint,
      rimColourId: DEFAULT_CONFIG.rimColour,
      environmentId: DEFAULT_CONFIG.environment,
      headlights: false,
      taillights: false,
      componentFocusRequest: null,
      uploadImage: null,
      uploadRecipe: null,
      uploadStatus: 'idle',
      uploadError: null,
      generatedStats: null,
    })),

  openMobileLeft: () => set({ mobileLeft: true, mobileRight: false }),
  openMobileRight: () => set({ mobileRight: true, mobileLeft: false }),
  closeMobilePanels: () => set({ mobileLeft: false, mobileRight: false }),

  setModelReady: (ready) => set({ modelReady: ready }),
  setModelStats: (stats) => set({ modelStats: stats }),
  setModelRegistry: (registry) => set({ modelRegistry: registry }),
  setAssetError: (message) => set({ assetError: message, modelReady: false }),

  setUploadImage: (uploadImage) =>
    set({
      uploadImage,
      uploadRecipe: null,
      uploadStatus: 'idle',
      uploadError: null,
      generatedStats: null,
      selectedId: null,
      isolationId: null,
    }),
  setUploadRecipe: (uploadRecipe) =>
    set({
      uploadRecipe,
      uploadStatus: 'ready',
      uploadError: null,
      generatedStats: { parts: uploadRecipe?.parts?.length ?? 0 },
      selectedId: null,
      isolationId: null,
    }),
  setUploadStatus: (uploadStatus) => set({ uploadStatus }),
  setUploadError: (uploadError) => set({ uploadError, uploadStatus: 'error' }),
  setGeneratedStats: (generatedStats) => set({ generatedStats }),
  clearUpload: () =>
    set({
      uploadImage: null,
      uploadRecipe: null,
      uploadStatus: 'idle',
      uploadError: null,
      generatedStats: null,
      selectedId: null,
      isolationId: null,
    }),

  getPaintData: () => getPaint(get().paintId),
  getRimData: () => getRim(get().rimColourId),
  getEnvironmentData: () => getEnvironment(get().environmentId),
}))

export const usePaint = () => {
  const id = useAppStore((state) => state.paintId)
  return getPaint(id)
}

export const useRim = () => {
  const id = useAppStore((state) => state.rimColourId)
  return getRim(id)
}

export const useEnvironmentData = () => {
  const id = useAppStore((state) => state.environmentId)
  return getEnvironment(id)
}
