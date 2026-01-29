import { useState, useEffect } from 'react'
import { useLogoStore } from '../../store/logoStore'

// presets 폴더의 JSON 파일 목록을 가져오기
const presetModules = import.meta.glob('/presets/*.json', { eager: true })

function PresetManager({ onClose }) {
  const applyPresetValues = useLogoStore(state => state.applyPresetValues)
  const getCurrentPreset = useLogoStore(state => state.getCurrentPreset)
  const presets = useLogoStore(state => state.presets)
  const setPresets = useLogoStore(state => state.setPresets)

  const [newPresetName, setNewPresetName] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  // 프리셋 파일 로드
  useEffect(() => {
    const loadedPresets = []
    for (const [path, module] of Object.entries(presetModules)) {
      const filename = path.split('/').pop().replace('.json', '')
      loadedPresets.push({
        id: filename,
        filename,
        ...module.default || module
      })
    }
    // 최신 순 정렬
    loadedPresets.sort((a, b) => {
      if (a.favorite !== b.favorite) return b.favorite ? 1 : -1
      return new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
    })
    setPresets(loadedPresets)
  }, [setPresets])

  const handleSave = async () => {
    if (!newPresetName.trim()) return

    const preset = getCurrentPreset(newPresetName.trim())
    const filename = newPresetName.trim().replace(/[^a-zA-Z0-9가-힣_-]/g, '_')
    const content = JSON.stringify(preset, null, 2)

    // 클립보드에 복사하고 안내 메시지 표시
    try {
      await navigator.clipboard.writeText(content)
      setSaveMessage(`프리셋 JSON이 클립보드에 복사되었습니다!\n\npresets/${filename}.json 파일로 저장하세요.`)

      // 다운로드도 제공
      const blob = new Blob([content], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${filename}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      setNewPresetName('')
      setIsAdding(false)
    } catch (err) {
      setSaveMessage('저장 실패: ' + err.message)
    }

    setTimeout(() => setSaveMessage(''), 5000)
  }

  const handleLoad = (preset) => {
    if (preset.values) {
      applyPresetValues(preset.values)
    }
  }

  const formatDate = (isoString) => {
    if (!isoString) return '-'
    const date = new Date(isoString)
    return date.toLocaleDateString('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="preset-manager">
      <div className="preset-manager__header">
        <h3>프리셋 관리</h3>
        {onClose && (
          <button className="panel-header__close" onClick={onClose}>✕</button>
        )}
      </div>

      {saveMessage && (
        <div className="preset-manager__message">
          {saveMessage}
        </div>
      )}

      {/* 새 프리셋 저장 */}
      <div className="preset-manager__add">
        {isAdding ? (
          <div className="preset-manager__add-form">
            <input
              type="text"
              className="control-group__input"
              style={{ flex: 1, width: 'auto' }}
              placeholder="프리셋 이름 입력..."
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              autoFocus
            />
            <button className="toolbar__btn toolbar__btn--primary" onClick={handleSave}>
              저장
            </button>
            <button className="toolbar__btn" onClick={() => setIsAdding(false)}>
              취소
            </button>
          </div>
        ) : (
          <button
            className="toolbar__btn"
            style={{ width: '100%' }}
            onClick={() => setIsAdding(true)}
          >
            + 현재 상태 저장 (JSON 다운로드)
          </button>
        )}
      </div>

      <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '8px 0' }}>
        💡 저장된 JSON 파일을 presets/ 폴더에 넣으면 자동으로 로드됩니다.
      </p>

      {/* 프리셋 목록 */}
      <div className="preset-manager__list">
        {presets.length === 0 ? (
          <p className="preset-manager__empty">
            프리셋 파일이 없습니다.<br />
            presets/ 폴더에 JSON 파일을 추가하세요.
          </p>
        ) : (
          presets.map(preset => (
            <div
              key={preset.id}
              className="preset-manager__item"
              onClick={() => handleLoad(preset)}
            >
              <span className="preset-manager__favorite">
                {preset.favorite ? '★' : '☆'}
              </span>
              <div className="preset-manager__info">
                <span className="preset-manager__name">{preset.name || preset.filename}</span>
                <span className="preset-manager__time">{formatDate(preset.timestamp)}</span>
              </div>
              <span className="preset-manager__file">{preset.filename}.json</span>
            </div>
          ))
        )}
      </div>

      <style>{`
        .preset-manager { max-height: 400px; display: flex; flex-direction: column; }
        .preset-manager__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
        .preset-manager__header h3 { font-size: 14px; font-weight: 600; }
        .preset-manager__message { padding: 10px; background: var(--accent-light); border-radius: 8px; font-size: 12px; margin-bottom: 12px; white-space: pre-line; }
        .preset-manager__add { margin-bottom: 8px; }
        .preset-manager__add-form { display: flex; gap: 8px; }
        .preset-manager__list { flex: 1; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 8px; }
        .preset-manager__empty { padding: 24px; text-align: center; color: var(--text-muted); font-size: 13px; line-height: 1.6; }
        .preset-manager__item { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid var(--border-color); cursor: pointer; transition: background var(--transition-fast); }
        .preset-manager__item:last-child { border-bottom: none; }
        .preset-manager__item:hover { background: var(--bg-tertiary); }
        .preset-manager__favorite { font-size: 14px; color: #f59e0b; }
        .preset-manager__info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
        .preset-manager__name { font-size: 13px; font-weight: 500; }
        .preset-manager__time { font-size: 11px; color: var(--text-muted); }
        .preset-manager__file { font-size: 10px; color: var(--text-muted); font-family: monospace; }
      `}</style>
    </div>
  )
}

export default PresetManager
