import { useLogoStore } from '../../store/logoStore'

function Toolbar({ onShowAnimation, onShowExport, onShowPresets }) {
    const theme = useLogoStore(state => state.theme)
    const toggleTheme = useLogoStore(state => state.toggleTheme)
    const compareMode = useLogoStore(state => state.compareMode)
    const toggleCompareMode = useLogoStore(state => state.toggleCompareMode)
    const reset = useLogoStore(state => state.reset)
    const undo = useLogoStore(state => state.undo)
    const redo = useLogoStore(state => state.redo)
    const historyIndex = useLogoStore(state => state.historyIndex)
    const historyLength = useLogoStore(state => state.history.length)

    const canUndo = historyIndex > 0
    const canRedo = historyIndex < historyLength - 1

    return (
        <header className="toolbar">
            <span className="toolbar__logo">SEAWEEDDX Editor</span>

            {/* Undo/Redo */}
            <div className="toolbar__group">
                <button
                    className="toolbar__btn"
                    onClick={undo}
                    disabled={!canUndo}
                    title="뒤로가기 (Ctrl+Z)"
                    style={{ opacity: canUndo ? 1 : 0.4 }}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 7v6h6" />
                        <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
                    </svg>
                </button>
                <button
                    className="toolbar__btn"
                    onClick={redo}
                    disabled={!canRedo}
                    title="앞으로가기 (Ctrl+Y)"
                    style={{ opacity: canRedo ? 1 : 0.4 }}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 7v6h-6" />
                        <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
                    </svg>
                </button>
            </div>

            {/* 프리셋 메뉴 */}
            <button className="toolbar__btn" onClick={onShowPresets}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16v2H4zM4 9h16v2H4zM4 14h16v2H4zM4 19h16v2H4z" />
                </svg>
                프리셋
            </button>

            {/* 비교 모드 */}
            <button
                className={`toolbar__btn ${compareMode ? 'toolbar__btn--primary' : ''}`}
                onClick={toggleCompareMode}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="18" rx="1" />
                    <rect x="14" y="3" width="7" height="18" rx="1" />
                </svg>
                비교
            </button>

            {/* 애니메이션 */}
            <button className="toolbar__btn" onClick={onShowAnimation}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                애니메이션
            </button>

            {/* 테마 토글 */}
            <button className="theme-toggle" onClick={toggleTheme} title="테마 변경">
                {theme === 'light' ? '🌙' : '☀️'}
            </button>

            {/* 내보내기 */}
            <button className="toolbar__btn toolbar__btn--primary" onClick={onShowExport}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                내보내기
            </button>

            {/* 초기화 */}
            <button className="toolbar__btn" onClick={reset} title="초기화">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                </svg>
            </button>
        </header>
    )
}

export default Toolbar
