import { useLogoStore, GAP_KEYS } from '../../store/logoStore'

function ColorControl({ group }) {
    const colors = useLogoStore(state => state.colors)
    const setColor = useLogoStore(state => state.setColor)
    const baseGap = useLogoStore(state => state.baseGap)
    const setBaseGap = useLogoStore(state => state.setBaseGap)
    const resetAllGapRatios = useLogoStore(state => state.resetAllGapRatios)
    const saveHistory = useLogoStore(state => state.saveHistory)

    const handleColorChange = (g, value) => {
        saveHistory()
        setColor(g, value)
    }

    const handleBaseGapChange = (e) => {
        setBaseGap(Number(e.target.value))
    }

    const handleBaseGapEnd = () => {
        saveHistory()
    }

    const handleBaseGapInput = (e) => {
        const val = Number(e.target.value)
        if (!isNaN(val) && val >= 0 && val <= 100) {
            saveHistory()
            setBaseGap(val)
        }
    }

    // DX만 표시하는 경우
    if (group === 'dx') {
        return (
            <div>
                <div className="panel-header">
                    <h3 className="panel-header__title">DX 색상</h3>
                </div>
                <div className="control-group">
                    <label className="control-group__label">색상</label>
                    <div className="color-control">
                        <input
                            type="color"
                            className="color-control__swatch"
                            value={colors.dx}
                            onChange={(e) => handleColorChange('dx', e.target.value)}
                        />
                        <input
                            type="text"
                            className="color-control__input"
                            value={colors.dx}
                            onChange={(e) => handleColorChange('dx', e.target.value)}
                        />
                    </div>
                </div>
                <div className="quick-values" style={{ marginTop: 8 }}>
                    <button className="quick-values__btn" onClick={() => handleColorChange('dx', '#FF4444')}>레드</button>
                    <button className="quick-values__btn" onClick={() => handleColorChange('dx', '#737373')}>그레이</button>
                    <button className="quick-values__btn" onClick={() => handleColorChange('dx', '#1A1A1A')}>검정</button>
                    <button className="quick-values__btn" onClick={() => handleColorChange('dx', '#3B82F6')}>블루</button>
                </div>
            </div>
        )
    }

    // 전체 설정
    return (
        <div>
            <div className="panel-header">
                <h3 className="panel-header__title">전체 설정</h3>
            </div>

            <div className="control-group">
                <label className="control-group__label">전체 간격</label>
                <input
                    type="range"
                    className="control-group__slider"
                    min="0"
                    max="60"
                    value={baseGap}
                    onChange={handleBaseGapChange}
                    onPointerUp={handleBaseGapEnd}
                    onMouseUp={handleBaseGapEnd}
                />
                <input
                    type="number"
                    className="control-group__input"
                    value={baseGap}
                    onChange={handleBaseGapInput}
                />
                <span className="control-group__unit">px</span>
            </div>

            <div className="control-group">
                <label className="control-group__label"></label>
                <div className="quick-values">
                    {[0, 8, 12, 16, 20, 24, 32].map(v => (
                        <button
                            key={v}
                            className={`quick-values__btn ${baseGap === v ? 'quick-values__btn--active' : ''}`}
                            onClick={() => { saveHistory(); setBaseGap(v) }}
                        >
                            {v}
                        </button>
                    ))}
                </div>
                <button
                    className="quick-values__btn"
                    onClick={resetAllGapRatios}
                    style={{ marginLeft: 12 }}
                    title="모든 개별 비율을 1.0으로 초기화"
                >
                    비율 초기화
                </button>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '16px 0' }} />

            <div className="control-group">
                <label className="control-group__label">SEAWEED</label>
                <div className="color-control">
                    <input type="color" className="color-control__swatch" value={colors.seaweed} onChange={(e) => handleColorChange('seaweed', e.target.value)} />
                    <input type="text" className="color-control__input" value={colors.seaweed} onChange={(e) => handleColorChange('seaweed', e.target.value)} />
                </div>
            </div>

            <div className="control-group">
                <label className="control-group__label">DX</label>
                <div className="color-control">
                    <input type="color" className="color-control__swatch" value={colors.dx} onChange={(e) => handleColorChange('dx', e.target.value)} />
                    <input type="text" className="color-control__input" value={colors.dx} onChange={(e) => handleColorChange('dx', e.target.value)} />
                </div>
            </div>

            <div style={{ marginTop: '12px' }}>
                <div className="quick-values">
                    <button className="quick-values__btn" onClick={() => { handleColorChange('seaweed', '#1A1A1A'); handleColorChange('dx', '#737373') }}>기본</button>
                    <button className="quick-values__btn" onClick={() => { handleColorChange('seaweed', '#FFFFFF'); handleColorChange('dx', '#FFFFFF') }}>흰색</button>
                    <button className="quick-values__btn" onClick={() => { handleColorChange('seaweed', '#1A1A1A'); handleColorChange('dx', '#1A1A1A') }}>검정</button>
                    <button className="quick-values__btn" onClick={() => { handleColorChange('seaweed', '#3B82F6'); handleColorChange('dx', '#EF4444') }}>블루/레드</button>
                </div>
            </div>
        </div>
    )
}

export default ColorControl
