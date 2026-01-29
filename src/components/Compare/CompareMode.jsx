import { useState, useMemo } from 'react'
import { useLogoStore, calculatePositions, LETTER_DATA } from '../../store/logoStore'

// SVG 파일 import
import sSvg from '../../assets/letters/s.svg?raw'
import eSvg from '../../assets/letters/e.svg?raw'
import aSvg from '../../assets/letters/a.svg?raw'
import wSvg from '../../assets/letters/w.svg?raw'
import dSvg from '../../assets/letters/d.svg?raw'
import xSvg from '../../assets/letters/x.svg?raw'

const SVG_MAP = {
    's.svg': sSvg,
    'e.svg': eSvg,
    'a.svg': aSvg,
    'w.svg': wSvg,
    'd.svg': dSvg,
    'x.svg': xSvg
}

function extractSvgContent(svgString) {
    const parser = new DOMParser()
    const doc = parser.parseFromString(svgString, 'image/svg+xml')
    const svg = doc.querySelector('svg')
    const viewBox = svg?.getAttribute('viewBox') || '0 0 100 100'
    const innerContent = svg?.innerHTML || ''
    return { viewBox, innerContent }
}

// 미니 캔버스
function MiniCanvas({ state, colors, scale = 0.3 }) {
    const positions = useMemo(() => calculatePositions(state), [state])

    const totalWidth = useMemo(() => {
        if (positions.length === 0) return 400
        const last = positions[positions.length - 1]
        return last.x + last.width + 40
    }, [positions])

    const maxHeight = useMemo(() => Math.max(...positions.map(p => p.height)) + 40, [positions])
    const baseMaxHeight = Math.max(...Object.values(LETTER_DATA).map(d => d.height))

    return (
        <svg width={totalWidth * scale} height={maxHeight * scale} viewBox={`0 0 ${totalWidth} ${maxHeight}`} style={{ display: 'block' }}>
            {positions.map((pos) => {
                const svgData = SVG_MAP[pos.file]
                if (!svgData) return null
                const { viewBox, innerContent } = extractSvgContent(svgData)
                const [, , vbWidth, vbHeight] = viewBox.split(' ').map(Number)
                const fillColor = pos.group === 'dx' ? colors.dx : colors.seaweed

                let baseY = 20 + (maxHeight - 40 - pos.height)
                if (pos.yOffset !== undefined) {
                    baseY = 20 + (maxHeight - 40 - baseMaxHeight) + (baseMaxHeight - LETTER_DATA[pos.letter].height) - pos.yOffset
                }

                return (
                    <g key={pos.id} transform={`translate(${pos.x + 20}, ${baseY})`}>
                        <g transform={`scale(${pos.width / vbWidth}, ${pos.height / vbHeight})`}>
                            <g fill={fillColor} dangerouslySetInnerHTML={{ __html: innerContent }} />
                        </g>
                    </g>
                )
            })}
        </svg>
    )
}

function CompareMode({ onClose }) {
    const presets = useLogoStore(state => state.presets)
    const baseGap = useLogoStore(state => state.baseGap)
    const gapRatios = useLogoStore(state => state.gapRatios)
    const aWidthRatio = useLogoStore(state => state.aWidthRatio)
    const dxScale = useLogoStore(state => state.dxScale)
    const dxOrigin = useLogoStore(state => state.dxOrigin)
    const colors = useLogoStore(state => state.colors)
    const applyPresetValues = useLogoStore(state => state.applyPresetValues)

    const currentState = useMemo(() => ({
        baseGap, gapRatios, aWidthRatio, dxScale, dxOrigin, colors
    }), [baseGap, gapRatios, aWidthRatio, dxScale, dxOrigin, colors])

    const [leftPresetId, setLeftPresetId] = useState('current')
    const [rightPresetId, setRightPresetId] = useState(presets[0]?.id || 'current')

    const getStateById = (id) => {
        if (id === 'current') return currentState
        const preset = presets.find(p => p.id === id)
        return preset?.values || currentState
    }

    const leftState = getStateById(leftPresetId)
    const rightState = getStateById(rightPresetId)

    const differences = useMemo(() => {
        const diffs = []
        if (leftState.baseGap !== rightState.baseGap) {
            diffs.push({ label: '전체 간격', left: `${leftState.baseGap}px`, right: `${rightState.baseGap}px` })
        }
        if (leftState.gapRatios && rightState.gapRatios) {
            Object.keys(leftState.gapRatios).forEach(key => {
                if (Math.abs((leftState.gapRatios[key] || 1) - (rightState.gapRatios[key] || 1)) > 0.01) {
                    diffs.push({ label: `${key} 비율`, left: `${(leftState.gapRatios[key] || 1).toFixed(2)}×`, right: `${(rightState.gapRatios[key] || 1).toFixed(2)}×` })
                }
            })
        }
        if (leftState.aWidthRatio !== rightState.aWidthRatio) {
            diffs.push({ label: 'A 가로비율', left: `${leftState.aWidthRatio}%`, right: `${rightState.aWidthRatio}%` })
        }
        if (leftState.dxScale !== rightState.dxScale) {
            diffs.push({ label: 'DX 스케일', left: `${leftState.dxScale}%`, right: `${rightState.dxScale}%` })
        }
        if (leftState.colors?.seaweed !== rightState.colors?.seaweed) {
            diffs.push({ label: 'SEAWEED', left: leftState.colors?.seaweed, right: rightState.colors?.seaweed })
        }
        if (leftState.colors?.dx !== rightState.colors?.dx) {
            diffs.push({ label: 'DX', left: leftState.colors?.dx, right: rightState.colors?.dx })
        }
        return diffs
    }, [leftState, rightState])

    const handleApply = (id) => {
        if (id !== 'current') {
            const preset = presets.find(p => p.id === id)
            if (preset?.values) applyPresetValues(preset.values)
        }
        onClose()
    }

    return (
        <div className="compare-mode">
            <div className="compare-mode__header">
                <h2>비교 모드</h2>
                <button className="toolbar__btn" onClick={onClose}>비교 종료</button>
            </div>

            <div className="compare-mode__panels">
                <div className="compare-mode__panel">
                    <select className="compare-mode__select" value={leftPresetId} onChange={(e) => setLeftPresetId(e.target.value)}>
                        <option value="current">현재 상태</option>
                        {presets.map(p => <option key={p.id} value={p.id}>{p.name || p.filename}</option>)}
                    </select>
                    <div className="compare-mode__canvas">
                        <MiniCanvas state={leftState} colors={leftState.colors || currentState.colors} scale={0.6} />
                    </div>
                    <button className="toolbar__btn toolbar__btn--primary" onClick={() => handleApply(leftPresetId)}>이걸로 적용</button>
                </div>

                <div className="compare-mode__panel">
                    <select className="compare-mode__select" value={rightPresetId} onChange={(e) => setRightPresetId(e.target.value)}>
                        <option value="current">현재 상태</option>
                        {presets.map(p => <option key={p.id} value={p.id}>{p.name || p.filename}</option>)}
                    </select>
                    <div className="compare-mode__canvas">
                        <MiniCanvas state={rightState} colors={rightState.colors || currentState.colors} scale={0.6} />
                    </div>
                    <button className="toolbar__btn toolbar__btn--primary" onClick={() => handleApply(rightPresetId)}>이걸로 적용</button>
                </div>
            </div>

            <div className="compare-mode__diff">
                <h3>차이점 요약</h3>
                {differences.length === 0 ? (
                    <p className="compare-mode__no-diff">동일한 설정입니다.</p>
                ) : (
                    <ul className="compare-mode__diff-list">
                        {differences.map((diff, i) => (
                            <li key={i}>
                                <span className="compare-mode__diff-label">{diff.label}:</span>
                                <span className="compare-mode__diff-value">{diff.left}</span>
                                <span className="compare-mode__diff-arrow">→</span>
                                <span className="compare-mode__diff-value">{diff.right}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <style>{`
        .compare-mode { position: fixed; inset: 0; background: var(--bg-primary); z-index: 1000; display: flex; flex-direction: column; padding: 20px; }
        .compare-mode__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .compare-mode__header h2 { font-size: 18px; font-weight: 600; }
        .compare-mode__panels { display: flex; gap: 20px; flex: 1; min-height: 0; }
        .compare-mode__panel { flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 16px; background: var(--bg-secondary); border-radius: 12px; border: 1px solid var(--border-color); }
        .compare-mode__select { padding: 10px 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-primary); color: var(--text-primary); font-size: 14px; }
        .compare-mode__canvas { flex: 1; display: flex; align-items: center; justify-content: center; background: var(--canvas-bg); border-radius: 8px; overflow: hidden; }
        .compare-mode__diff { margin-top: 16px; padding: 16px; background: var(--bg-secondary); border-radius: 12px; border: 1px solid var(--border-color); }
        .compare-mode__diff h3 { font-size: 14px; font-weight: 600; margin-bottom: 12px; }
        .compare-mode__no-diff { color: var(--text-muted); font-size: 13px; }
        .compare-mode__diff-list { list-style: none; display: flex; flex-wrap: wrap; gap: 8px 16px; }
        .compare-mode__diff-list li { display: flex; align-items: center; gap: 6px; font-size: 12px; padding: 4px 8px; background: var(--bg-tertiary); border-radius: 4px; }
        .compare-mode__diff-label { color: var(--text-secondary); }
        .compare-mode__diff-value { font-weight: 500; font-family: monospace; }
        .compare-mode__diff-arrow { color: var(--text-muted); }
      `}</style>
        </div>
    )
}

export default CompareMode
