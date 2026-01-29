import { useState } from 'react'
import { useLogoStore } from '../../store/logoStore'
import { SHADER_PRESETS } from '../Shader/ShaderCanvas'

function ShaderControl({ group }) {
    const shaders = useLogoStore(state => state.shaders)
    const setShaderPreset = useLogoStore(state => state.setShaderPreset)
    const setShaderCustomCode = useLogoStore(state => state.setShaderCustomCode)

    const config = shaders[group]
    const [showCode, setShowCode] = useState(false)
    const [customCode, setCustomCode] = useState(config.customCode || '')

    const handlePresetChange = (presetId) => {
        setShaderPreset(group, presetId)
    }

    const handleApplyCustom = () => {
        if (customCode.trim()) {
            setShaderCustomCode(group, customCode)
        }
    }

    return (
        <div>
            <div className="panel-header">
                <h3 className="panel-header__title">{group === 'seaweed' ? 'SEAWEED' : 'DX'} 쉐이더</h3>
            </div>

            {/* 프리셋 선택 - 항상 보임 */}
            <div className="control-group">
                <label className="control-group__label">효과</label>
                <div className="shader-presets">
                    {SHADER_PRESETS.map(preset => (
                        <button
                            key={preset.id}
                            className={`quick-values__btn ${config.preset === preset.id ? 'quick-values__btn--active' : ''}`}
                            onClick={() => handlePresetChange(preset.id)}
                        >
                            {preset.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* 커스텀 코드 - 쉐이더가 활성화된 경우만 */}
            {config.preset !== 'none' && (
                <>
                    <div className="control-group">
                        <button className="toolbar__btn" onClick={() => setShowCode(!showCode)}>
                            {showCode ? '코드 숨기기' : '커스텀 코드 ▼'}
                        </button>
                    </div>

                    {showCode && (
                        <div className="shader-code">
                            <textarea
                                className="shader-code__editor"
                                value={customCode}
                                onChange={(e) => setCustomCode(e.target.value)}
                                placeholder="GLSL Fragment Shader 코드 입력..."
                                spellCheck={false}
                            />
                            <button className="toolbar__btn toolbar__btn--primary" onClick={handleApplyCustom}>
                                적용
                            </button>
                        </div>
                    )}

                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '12px' }}>
                        💡 <a href="https://www.shadertoy.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-primary)' }}>
                            Shadertoy
                        </a>에서 맘에 드는 쉐이더를 찾아 코드를 복사하세요.
                    </p>
                </>
            )}

            <style>{`
        .shader-presets {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .shader-code {
          margin-top: 8px;
        }
        .shader-code__editor {
          width: 100%;
          height: 120px;
          padding: 10px;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          background: var(--bg-tertiary);
          color: var(--text-primary);
          font-family: 'SF Mono', Consolas, monospace;
          font-size: 11px;
          resize: vertical;
          margin-bottom: 8px;
        }
      `}</style>
        </div>
    )
}

export default ShaderControl
