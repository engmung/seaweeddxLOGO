import { useLogoStore } from '../../store/logoStore'

function DXScaleControl({ onClose }) {
    const dxScale = useLogoStore(state => state.dxScale)
    const dxOrigin = useLogoStore(state => state.dxOrigin)
    const setDXScale = useLogoStore(state => state.setDXScale)
    const setDXOrigin = useLogoStore(state => state.setDXOrigin)
    const saveHistory = useLogoStore(state => state.saveHistory)

    const handleSliderChange = (e) => {
        setDXScale(Number(e.target.value))
    }

    const handleSliderEnd = () => {
        saveHistory()
    }

    const handleInputChange = (e) => {
        const val = Number(e.target.value)
        if (!isNaN(val) && val >= 80 && val <= 200) {
            saveHistory()
            setDXScale(val)
        }
    }

    return (
        <div>
            <div className="panel-header">
                <h3 className="panel-header__title">DX 그룹 설정</h3>
                <button className="panel-header__close" onClick={onClose} title="선택 해제">
                    ✕
                </button>
            </div>

            <div className="control-group">
                <label className="control-group__label">스케일</label>
                <input
                    type="range"
                    className="control-group__slider"
                    min="80"
                    max="200"
                    value={dxScale}
                    onChange={handleSliderChange}
                    onPointerUp={handleSliderEnd}
                    onMouseUp={handleSliderEnd}
                />
                <input
                    type="number"
                    className="control-group__input"
                    value={dxScale}
                    onChange={handleInputChange}
                    min="80"
                    max="200"
                />
                <span className="control-group__unit">%</span>
            </div>

            <div className="control-group">
                <label className="control-group__label">기준점</label>
                <div className="origin-selector">
                    <div
                        className={`origin-option ${dxOrigin === 'bottomLeft' ? 'origin-option--active' : ''}`}
                        onClick={() => setDXOrigin('bottomLeft')}
                    >
                        <div className="origin-option__preview">
                            <svg width="60" height="30" viewBox="0 0 60 30">
                                <rect x="5" y="10" width="20" height="15" fill="var(--text-muted)" opacity="0.3" />
                                <rect x="5" y="5" width="30" height="20" fill="var(--accent-primary)" opacity="0.6" />
                                <circle cx="5" cy="25" r="3" fill="var(--danger)" />
                            </svg>
                        </div>
                        <span className="origin-option__label">좌측 하단</span>
                        <span className="origin-option__desc">우상단으로 확장</span>
                    </div>

                    <div
                        className={`origin-option ${dxOrigin === 'leftCenter' ? 'origin-option--active' : ''}`}
                        onClick={() => setDXOrigin('leftCenter')}
                    >
                        <div className="origin-option__preview">
                            <svg width="60" height="30" viewBox="0 0 60 30">
                                <rect x="5" y="10" width="20" height="10" fill="var(--text-muted)" opacity="0.3" />
                                <rect x="5" y="5" width="30" height="20" fill="var(--accent-primary)" opacity="0.6" />
                                <circle cx="5" cy="15" r="3" fill="var(--danger)" />
                            </svg>
                        </div>
                        <span className="origin-option__label">좌측 중심</span>
                        <span className="origin-option__desc">위아래+오른쪽 확장</span>
                    </div>
                </div>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                범위: 80% ~ 200%. DX 그룹(D, X)에만 적용됩니다.
            </p>

            <style>{`
        .origin-option__desc {
          font-size: 10px;
          color: var(--text-muted);
          margin-top: 2px;
        }
      `}</style>
        </div>
    )
}

export default DXScaleControl
