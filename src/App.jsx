import { useEffect, useState } from 'react'
import { useLogoStore } from './store/logoStore'
import Toolbar from './components/Toolbar/Toolbar'
import Canvas from './components/Canvas/Canvas'
import BottomPanel from './components/Panel/BottomPanel'
import CompareMode from './components/Compare/CompareMode'
import AnimationPreview from './components/Animation/AnimationPreview'
import ExportPanel from './components/Export/ExportPanel'
import PresetManager from './components/Preset/PresetManager'
import './App.css'

function App() {
    const theme = useLogoStore(state => state.theme)
    const compareMode = useLogoStore(state => state.compareMode)
    const toggleCompareMode = useLogoStore(state => state.toggleCompareMode)

    const undo = useLogoStore(state => state.undo)
    const redo = useLogoStore(state => state.redo)

    const [showAnimation, setShowAnimation] = useState(false)
    const [showExport, setShowExport] = useState(false)
    const [showPresets, setShowPresets] = useState(false)

    // 테마 적용
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
    }, [theme])

    // 키보드 단축키
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault()
                if (e.shiftKey) {
                    redo()
                } else {
                    undo()
                }
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                e.preventDefault()
                redo()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [undo, redo])

    return (
        <div className="app">
            <Toolbar
                onShowAnimation={() => setShowAnimation(true)}
                onShowExport={() => setShowExport(true)}
                onShowPresets={() => setShowPresets(true)}
            />
            <Canvas />
            <BottomPanel />

            {/* 모달들 */}
            {compareMode && (
                <CompareMode onClose={toggleCompareMode} />
            )}

            {showAnimation && (
                <AnimationPreview onClose={() => setShowAnimation(false)} />
            )}

            {showExport && (
                <ExportPanel onClose={() => setShowExport(false)} />
            )}

            {showPresets && (
                <div className="modal-overlay" onClick={() => setShowPresets(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <PresetManager onClose={() => setShowPresets(false)} />
                    </div>
                </div>
            )}

            <style>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-content {
          background: var(--bg-primary);
          border-radius: 16px;
          padding: 20px;
          min-width: 400px;
          max-width: 500px;
          max-height: 80vh;
          box-shadow: var(--shadow-lg);
        }
      `}</style>
        </div>
    )
}

export default App
