import { useLogoStore } from '../../store/logoStore'

const GAP_LABELS = {
    'S-E': 'S ↔ E',
    'E-A': 'E ↔ A',
    'A-W': 'A ↔ W',
    'W-E': 'W ↔ E',
    'E-E': 'E ↔ E',
    'E-D': 'E ↔ D',
    'D-D': 'D ↔ D',
    'D-X': 'D ↔ X'
}

const QUICK_RATIOS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0]

function GapControl({ gapKey, onClose }) {
    const baseGap = useLogoStore(state => state.baseGap)
    const gapRatios = useLogoStore(state => state.gapRatios)
    const setGapRatio = useLogoStore(state => state.setGapRatio)
    const saveHistory = useLogoStore(state => state.saveHistory)

    const ratio = gapRatios[gapKey] ?? 1.0
    const actualGap = baseGap * ratio

    const handleSliderChange = (e) => {
        setGapRatio(gapKey, Number(e.target.value))
    }

    const handleSliderEnd = () => {
        saveHistory()
    }

    const handleInputChange = (e) => {
        const val = Number(e.target.value)
        if (!isNaN(val) && val >= 0 && val <= 3) {
            saveHistory()
            setGapRatio(gapKey, val)
        }
    }

    const handleQuickValue = (val) => {
        saveHistory()
        setGapRatio(gapKey, val)
    }

    return (
        <div>
            <div className="panel-header">
                <h3 className="panel-header__title">{GAP_LABELS[gapKey]} 간격</h3>
                <button className="panel-header__close" onClick={onClose} title="선택 해제">
                    ✕
                </button>
            </div>

            <div className="control-group">
                <label className="control-group__label">비율</label>
                <input
                    type="range"
                    className="control-group__slider"
                    min="0"
                    max="3"
                    step="0.05"
                    value={ratio}
                    onChange={handleSliderChange}
                    onPointerUp={handleSliderEnd}
                    onMouseUp={handleSliderEnd}
                />
                <input
                    type="number"
                    className="control-group__input"
                    value={ratio.toFixed(2)}
                    onChange={handleInputChange}
                    step="0.05"
                />
                <span className="control-group__unit">×</span>
            </div>

            <div className="control-group">
                <label className="control-group__label">실제 값</label>
                <span style={{ color: 'var(--text-secondary)', fontSize: 14, fontWeight: 500 }}>
                    {actualGap.toFixed(1)}px
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: 12, marginLeft: 8 }}>
                    (기준 {baseGap}px × {ratio.toFixed(2)})
                </span>
            </div>

            <div className="control-group">
                <label className="control-group__label">빠른 선택</label>
                <div className="quick-values">
                    {QUICK_RATIOS.map(v => (
                        <button
                            key={v}
                            className={`quick-values__btn ${Math.abs(ratio - v) < 0.01 ? 'quick-values__btn--active' : ''}`}
                            onClick={() => handleQuickValue(v)}
                        >
                            {v}×
                        </button>
                    ))}
                </div>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                ※ 전체 간격(기준값)을 변경하면 이 비율이 유지되면서 간격이 함께 늘어나거나 줄어듭니다.
            </p>
        </div>
    )
}

export default GapControl
