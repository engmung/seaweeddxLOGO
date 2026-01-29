import { create } from 'zustand'

export const LETTER_DATA = {
    S: { width: 89.04, height: 74.12, file: 's.svg' },
    E: { width: 89.03, height: 74.23, file: 'e.svg' },
    A: { width: 94.49, height: 74.12, file: 'a.svg' },
    W: { width: 106.80, height: 74.27, file: 'w.svg' },
    D: { width: 89.59, height: 74.06, file: 'd.svg' },
    X: { width: 88.98, height: 74.16, file: 'x.svg' }
}

export const GAP_KEYS = ['S-E', 'E-A', 'A-W', 'W-E', 'E-E', 'E-D', 'D-D', 'D-X']
export const BASE_HEIGHT = Math.max(...Object.values(LETTER_DATA).map(d => d.height))

const DEFAULT_STATE = {
    baseGap: 20,
    gapRatios: { 'S-E': 1, 'E-A': 0.6, 'A-W': 0.25, 'W-E': 1, 'E-E': 1, 'E-D': 1, 'D-D': 1.3, 'D-X': 0.5 },
    aWidthRatio: 100,
    dxScale: 105,
    dxOrigin: 'bottomLeft',
    colors: { seaweed: '#1A1A1A', dx: '#737373' },
    shaders: {
        seaweed: { enabled: false, preset: 'none', customCode: null },
        dx: { enabled: false, preset: 'none', customCode: null }
    }
}

const STORAGE_KEY = 'seaweeddx_autosave'

// 로컬스토리지에서 불러오기
const loadFromStorage = () => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) {
            const parsed = JSON.parse(saved)
            return { ...DEFAULT_STATE, ...parsed }
        }
    } catch (e) {
        console.warn('Failed to load from localStorage:', e)
    }
    return DEFAULT_STATE
}

// 로컬스토리지에 저장
const saveToStorage = (state) => {
    try {
        const toSave = {
            baseGap: state.baseGap,
            gapRatios: state.gapRatios,
            aWidthRatio: state.aWidthRatio,
            dxScale: state.dxScale,
            dxOrigin: state.dxOrigin,
            colors: state.colors,
            shaders: state.shaders
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
    } catch (e) {
        console.warn('Failed to save to localStorage:', e)
    }
}

// 히스토리에 저장할 상태 키들
const HISTORY_KEYS = ['baseGap', 'gapRatios', 'aWidthRatio', 'dxScale', 'dxOrigin', 'colors', 'shaders']

// 상태 스냅샷 생성
const createSnapshot = (state) => {
    const snapshot = {}
    HISTORY_KEYS.forEach(key => {
        snapshot[key] = JSON.parse(JSON.stringify(state[key]))
    })
    return snapshot
}

export const useLogoStore = create((set, get) => ({
    ...loadFromStorage(),
    selection: { type: null, id: null },
    theme: 'light',
    compareMode: false,
    presets: [],

    // 히스토리
    history: [],
    historyIndex: -1,

    // 히스토리에 현재 상태 저장
    saveHistory: () => {
        const state = get()
        const snapshot = createSnapshot(state)
        const newHistory = state.history.slice(0, state.historyIndex + 1)
        newHistory.push(snapshot)
        // 최대 50개 유지
        if (newHistory.length > 50) newHistory.shift()
        set({ history: newHistory, historyIndex: newHistory.length - 1 })
    },

    // 뒤로가기 (Undo)
    undo: () => {
        const state = get()
        if (state.historyIndex > 0) {
            const newIndex = state.historyIndex - 1
            const snapshot = state.history[newIndex]
            set({ ...snapshot, historyIndex: newIndex })
        }
    },

    // 앞으로가기 (Redo)
    redo: () => {
        const state = get()
        if (state.historyIndex < state.history.length - 1) {
            const newIndex = state.historyIndex + 1
            const snapshot = state.history[newIndex]
            set({ ...snapshot, historyIndex: newIndex })
        }
    },

    // 되돌리기 가능 여부
    canUndo: () => get().historyIndex > 0,
    canRedo: () => get().historyIndex < get().history.length - 1,

    setBaseGap: (value) => set(state => { const newState = { ...state, baseGap: value }; saveToStorage(newState); return { baseGap: value } }),
    setGapRatio: (key, ratio) => set(state => { const newState = { ...state, gapRatios: { ...state.gapRatios, [key]: ratio } }; saveToStorage(newState); return { gapRatios: newState.gapRatios } }),
    resetAllGapRatios: () => { get().saveHistory(); const newRatios = Object.fromEntries(GAP_KEYS.map(k => [k, 1.0])); set({ gapRatios: newRatios }); saveToStorage(get()) },
    setAWidthRatio: (value) => set(state => { const newState = { ...state, aWidthRatio: value }; saveToStorage(newState); return { aWidthRatio: value } }),
    setDXScale: (value) => set(state => { const newState = { ...state, dxScale: value }; saveToStorage(newState); return { dxScale: value } }),
    setDXOrigin: (origin) => { get().saveHistory(); set({ dxOrigin: origin }); saveToStorage(get()) },
    setColor: (group, color) => set(state => { const newState = { ...state, colors: { ...state.colors, [group]: color } }; saveToStorage(newState); return { colors: newState.colors } }),

    setShader: (group, config) => set(state => ({
        shaders: { ...state.shaders, [group]: { ...state.shaders[group], ...config } }
    })),
    toggleShader: (group) => set(state => ({
        shaders: { ...state.shaders, [group]: { ...state.shaders[group], enabled: !state.shaders[group].enabled } }
    })),
    setShaderPreset: (group, preset) => set(state => ({
        shaders: { ...state.shaders, [group]: { ...state.shaders[group], preset, customCode: null, enabled: preset !== 'none' } }
    })),
    setShaderCustomCode: (group, code) => set(state => ({
        shaders: { ...state.shaders, [group]: { ...state.shaders[group], preset: 'custom', customCode: code } }
    })),

    setSelection: (type, id) => set({ selection: { type, id } }),
    clearSelection: () => set({ selection: { type: null, id: null } }),
    toggleTheme: () => set(state => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
    toggleCompareMode: () => set(state => ({ compareMode: !state.compareMode })),
    setPresets: (presets) => set({ presets }),
    applyPresetValues: (values) => {
        get().saveHistory()
        set({
            baseGap: values.baseGap ?? DEFAULT_STATE.baseGap,
            gapRatios: values.gapRatios ?? DEFAULT_STATE.gapRatios,
            aWidthRatio: values.aWidthRatio ?? DEFAULT_STATE.aWidthRatio,
            dxScale: values.dxScale ?? DEFAULT_STATE.dxScale,
            dxOrigin: values.dxOrigin ?? DEFAULT_STATE.dxOrigin,
            colors: values.colors ?? DEFAULT_STATE.colors,
            shaders: values.shaders ?? DEFAULT_STATE.shaders
        })
    },
    reset: () => { get().saveHistory(); set({ ...DEFAULT_STATE, selection: { type: null, id: null } }) },
    exportJSON: () => {
        const state = get()
        return { baseGap: state.baseGap, gapRatios: state.gapRatios, aWidthRatio: state.aWidthRatio, dxScale: state.dxScale, dxOrigin: state.dxOrigin, colors: state.colors, shaders: state.shaders }
    },
    getCurrentPreset: (name) => {
        const state = get()
        return { name, timestamp: new Date().toISOString(), favorite: false, values: { baseGap: state.baseGap, gapRatios: { ...state.gapRatios }, aWidthRatio: state.aWidthRatio, dxScale: state.dxScale, dxOrigin: state.dxOrigin, colors: { ...state.colors }, shaders: { ...state.shaders } } }
    }
}))

export function calculatePositions(state) {
    const { baseGap, gapRatios, aWidthRatio, dxScale, dxOrigin } = state
    const scale = dxScale / 100

    const letters = [
        { id: 'S', letter: 'S', group: 'seaweed' },
        { id: 'E1', letter: 'E', group: 'seaweed' },
        { id: 'A', letter: 'A', group: 'seaweed' },
        { id: 'W', letter: 'W', group: 'seaweed' },
        { id: 'E2', letter: 'E', group: 'seaweed' },
        { id: 'E3', letter: 'E', group: 'seaweed' },
        { id: 'D1', letter: 'D', group: 'seaweed' },
        { id: 'D2', letter: 'D', group: 'dx' },
        { id: 'X', letter: 'X', group: 'dx' }
    ]

    const gapKeyMap = { 0: 'S-E', 1: 'E-A', 2: 'A-W', 3: 'W-E', 4: 'E-E', 5: 'E-D', 6: 'D-D', 7: 'D-X' }
    const dxStartIndex = 7
    const positions = []
    let x = 0

    for (let i = 0; i < dxStartIndex; i++) {
        const { id, letter, group } = letters[i]
        const baseData = LETTER_DATA[letter]
        let width = letter === 'A' ? baseData.width * (aWidthRatio / 100) : baseData.width
        positions.push({ id, letter, group, x, width, height: baseData.height, file: baseData.file, isDX: false })
        if (i < letters.length - 1) { x += width + baseGap * (gapRatios?.[gapKeyMap[i]] ?? 1.0) }
    }

    const dxStartX = x
    let dxX = 0
    for (let i = dxStartIndex; i < letters.length; i++) {
        const { id, letter, group } = letters[i]
        const baseData = LETTER_DATA[letter]
        positions.push({ id, letter, group, x: dxStartX + dxX, width: baseData.width * scale, height: baseData.height * scale, file: baseData.file, isDX: true, scale, dxOrigin })
        if (i < letters.length - 1) { dxX += baseData.width * scale + (baseGap * (gapRatios?.[gapKeyMap[i]] ?? 1.0) * scale) }
    }

    return positions
}

export function getYPosition(pos, canvasHeight) {
    const padding = 20
    if (!pos.isDX) { return padding + (canvasHeight - padding * 2 - pos.height) }
    const seaweedBaseline = padding + (canvasHeight - padding * 2 - BASE_HEIGHT) + BASE_HEIGHT
    const seaweedCenterY = seaweedBaseline - BASE_HEIGHT / 2
    if (pos.dxOrigin === 'leftCenter') { return seaweedCenterY - pos.height / 2 }
    return seaweedBaseline - pos.height
}

export function calculateGapAreas(positions, baseGap, gapRatios) {
    const areas = []
    const gapKeyMap = { 0: 'S-E', 1: 'E-A', 2: 'A-W', 3: 'W-E', 4: 'E-E', 5: 'E-D', 6: 'D-D', 7: 'D-X' }
    for (let i = 0; i < positions.length - 1; i++) {
        const curr = positions[i], next = positions[i + 1], key = gapKeyMap[i]
        areas.push({ key, x: curr.x + curr.width, width: next.x - (curr.x + curr.width), height: Math.max(curr.height, next.height), ratio: gapRatios?.[key] ?? 1.0 })
    }
    return areas
}
