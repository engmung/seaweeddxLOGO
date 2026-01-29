import { useLogoStore } from '../../store/logoStore'

function AWidthControl({ onClose }) {
    const aWidthRatio = useLogoStore(state => state.aWidthRatio)
    const setAWidthRatio = useLogoStore(state => state.setAWidthRatio)
    const saveHistory = useLogoStore(state => state.saveHistory)

    const handleSliderChange = (e) => {
        setAWidthRatio(Number(e.target.value))
    }

    const handleSliderEnd = () => {
        saveHistory()
    }

    const handleInputChange = (e) => {
        const val = Number(e.target.value)
        if (!isNaN(val) && val >= 70 && val <= 150) {
            saveHistory()
            setAWidthRatio(val)
        }
    }

    return (
        <div>
            <div className="panel-header">
                <h3 className="panel-header__title">A 가로 비율</h3>
                <button className="panel-header__close" onClick={onClose} title="선택 해제">
                    ✕
                </button>
            </div>

            <div className="control-group">
                <label className="control-group__label">가로 비율</label>
                <input
                    type="range"
                    className="control-group__slider"
                    min="70"
                    max="150"
                    value={aWidthRatio}
                    onChange={handleSliderChange}
                    onPointerUp={handleSliderEnd}
                    onMouseUp={handleSliderEnd}
                />
                <input
                    type="number"
                    className="control-group__input"
                    value={aWidthRatio}
                    onChange={handleInputChange}
                    min="70"
                    max="150"
                />
                <span className="control-group__unit">%</span>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                범위: 70% ~ 150%. 기본값 100%는 X 기울기와 맞춤 (더 좁게 해도 됨)
            </p>
        </div>
    )
}

export default AWidthControl
