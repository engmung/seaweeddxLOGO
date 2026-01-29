import { useState, useMemo, useEffect } from 'react'
import { useLogoStore, calculatePositions, getYPosition, LETTER_DATA } from '../../store/logoStore'

import sSvg from '../../assets/letters/s.svg?raw'
import eSvg from '../../assets/letters/e.svg?raw'
import aSvg from '../../assets/letters/a.svg?raw'
import wSvg from '../../assets/letters/w.svg?raw'
import dSvg from '../../assets/letters/d.svg?raw'
import xSvg from '../../assets/letters/x.svg?raw'

const SVG_MAP = { 's.svg': sSvg, 'e.svg': eSvg, 'a.svg': aSvg, 'w.svg': wSvg, 'd.svg': dSvg, 'x.svg': xSvg }

function extractSvgContent(svgString) {
    const parser = new DOMParser()
    const doc = parser.parseFromString(svgString, 'image/svg+xml')
    const svg = doc.querySelector('svg')
    return { viewBox: svg?.getAttribute('viewBox') || '0 0 100 100', innerContent: svg?.innerHTML || '' }
}

const ANIMATION_TYPES = [
    { id: 'fade', label: '페이드' },
    { id: 'slideUp', label: '아래→위' },
    { id: 'slideDown', label: '위→아래' },
    { id: 'scale', label: '스케일' }
]

const DIRECTIONS = [
    { id: 'ltr', label: '왼쪽→오른쪽' },
    { id: 'rtl', label: '오른쪽→왼쪽' },
    { id: 'center', label: '중앙→바깥' }
]

function AnimationPreview({ onClose }) {
    const baseGap = useLogoStore(state => state.baseGap)
    const gapRatios = useLogoStore(state => state.gapRatios)
    const aWidthRatio = useLogoStore(state => state.aWidthRatio)
    const dxScale = useLogoStore(state => state.dxScale)
    const dxOrigin = useLogoStore(state => state.dxOrigin)
    const colors = useLogoStore(state => state.colors)

    const [animationType, setAnimationType] = useState('fade')
    const [direction, setDirection] = useState('ltr')
    const [duration, setDuration] = useState(0.4)
    const [stagger, setStagger] = useState(0.08)
    const [letterStates, setLetterStates] = useState({})
    const [isPlaying, setIsPlaying] = useState(false)
    const [playKey, setPlayKey] = useState(0)

    const positions = useMemo(() => calculatePositions({ baseGap, gapRatios, aWidthRatio, dxScale, dxOrigin }), [baseGap, gapRatios, aWidthRatio, dxScale, dxOrigin])
    const totalWidth = useMemo(() => positions.length ? positions[positions.length - 1].x + positions[positions.length - 1].width + 40 : 400, [positions])
    const canvasHeight = useMemo(() => Math.max(...positions.map(p => p.height)) + 40, [positions])

    const getOrder = (index) => {
        switch (direction) {
            case 'rtl': return positions.length - 1 - index
            case 'center': return Math.abs(Math.floor(positions.length / 2) - index)
            default: return index
        }
    }

    const getStartState = () => {
        switch (animationType) {
            case 'slideUp': return { opacity: 0, ty: 30, sc: 1 }
            case 'slideDown': return { opacity: 0, ty: -30, sc: 1 }
            case 'scale': return { opacity: 0, ty: 0, sc: 0.3 }
            default: return { opacity: 0, ty: 0, sc: 1 }
        }
    }

    const getEndState = () => ({ opacity: 1, ty: 0, sc: 1 })

    const handlePlay = () => {
        setPlayKey(k => k + 1)
        setIsPlaying(true)

        // 모든 글자를 시작 상태로
        const start = getStartState()
        const end = getEndState()
        const newStates = {}
        positions.forEach((pos, i) => { newStates[pos.id] = { ...start } })
        setLetterStates(newStates)

        // 각 글자 순차적으로 최종 상태로
        positions.forEach((pos, index) => {
            const order = getOrder(index)
            const delay = order * stagger * 1000

            setTimeout(() => {
                setLetterStates(prev => ({ ...prev, [pos.id]: { ...end } }))
            }, delay + 50)
        })

        // 완료 후 isPlaying false (하지만 letterStates는 유지!)
        const totalTime = (positions.length * stagger + duration + 0.2) * 1000
        setTimeout(() => setIsPlaying(false), totalTime)
    }

    // 처음 마운트시 최종 상태로 표시
    useEffect(() => {
        const end = getEndState()
        const states = {}
        positions.forEach(pos => { states[pos.id] = { ...end } })
        setLetterStates(states)
    }, [positions.length])

    return (
        <div className="animation-preview">
            <div className="animation-preview__header">
                <h2>애니메이션 프리뷰</h2>
                <button className="toolbar__btn" onClick={onClose}>닫기</button>
            </div>

            <div className="animation-preview__content">
                <div className="animation-preview__controls">
                    <div className="control-group">
                        <label className="control-group__label">타입</label>
                        <div className="quick-values">
                            {ANIMATION_TYPES.map(type => (
                                <button key={type.id} className={`quick-values__btn ${animationType === type.id ? 'quick-values__btn--active' : ''}`} onClick={() => setAnimationType(type.id)}>{type.label}</button>
                            ))}
                        </div>
                    </div>
                    <div className="control-group">
                        <label className="control-group__label">방향</label>
                        <div className="quick-values">
                            {DIRECTIONS.map(dir => (
                                <button key={dir.id} className={`quick-values__btn ${direction === dir.id ? 'quick-values__btn--active' : ''}`} onClick={() => setDirection(dir.id)}>{dir.label}</button>
                            ))}
                        </div>
                    </div>
                    <div className="control-group">
                        <label className="control-group__label">속도</label>
                        <input type="range" className="control-group__slider" min="0.1" max="1" step="0.05" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
                        <span className="control-group__unit">{duration}초</span>
                    </div>
                    <div className="control-group">
                        <label className="control-group__label">딜레이</label>
                        <input type="range" className="control-group__slider" min="0.02" max="0.2" step="0.01" value={stagger} onChange={(e) => setStagger(Number(e.target.value))} />
                        <span className="control-group__unit">{stagger}초</span>
                    </div>
                </div>

                <div className="animation-preview__canvas">
                    <svg key={playKey} width={totalWidth * 0.8} height={canvasHeight * 0.8} viewBox={`0 0 ${totalWidth} ${canvasHeight}`}>
                        {positions.map((pos) => {
                            const svgData = SVG_MAP[pos.file]
                            if (!svgData) return null
                            const { viewBox, innerContent } = extractSvgContent(svgData)
                            const [, , vbWidth, vbHeight] = viewBox.split(' ').map(Number)
                            const fillColor = pos.group === 'dx' ? colors.dx : colors.seaweed
                            const y = getYPosition(pos, canvasHeight)
                            const state = letterStates[pos.id] || getEndState()

                            return (
                                <g key={pos.id} style={{ opacity: state.opacity, transform: `translate(${pos.x + 20}px, ${y + state.ty}px) scale(${state.sc})`, transformOrigin: `${pos.width / 2}px ${pos.height}px`, transition: `all ${duration}s ease-out` }}>
                                    <g transform={`scale(${pos.width / vbWidth}, ${pos.height / vbHeight})`}>
                                        <g fill={fillColor} dangerouslySetInnerHTML={{ __html: innerContent }} />
                                    </g>
                                </g>
                            )
                        })}
                    </svg>
                </div>

                <div className="animation-preview__actions">
                    <button className="toolbar__btn toolbar__btn--primary" onClick={handlePlay} disabled={isPlaying}>▶ 재생</button>
                </div>
            </div>

            <style>{`
        .animation-preview { position: fixed; inset: 0; background: var(--bg-primary); z-index: 1000; display: flex; flex-direction: column; padding: 20px; }
        .animation-preview__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .animation-preview__header h2 { font-size: 18px; font-weight: 600; }
        .animation-preview__content { flex: 1; display: flex; flex-direction: column; gap: 20px; }
        .animation-preview__controls { padding: 16px; background: var(--bg-secondary); border-radius: 12px; border: 1px solid var(--border-color); }
        .animation-preview__canvas { flex: 1; display: flex; align-items: center; justify-content: center; background: var(--canvas-bg); background-image: radial-gradient(circle, var(--canvas-pattern) 1px, transparent 1px); background-size: 20px 20px; border-radius: 12px; border: 1px solid var(--border-color); overflow: hidden; }
        .animation-preview__actions { display: flex; gap: 12px; justify-content: center; }
      `}</style>
        </div>
    )
}

export default AnimationPreview
