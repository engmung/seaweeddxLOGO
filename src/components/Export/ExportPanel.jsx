import { useState, useMemo } from 'react'
import { useLogoStore, calculatePositions, LETTER_DATA, getYPosition } from '../../store/logoStore'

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

const FORMATS = [
    { id: 'svg', label: 'SVG', desc: '벡터 (인쇄용)' },
    { id: 'png', label: 'PNG', desc: '래스터 (웹용)' },
    { id: 'json', label: 'JSON', desc: '설정값만' }
]

const PNG_SCALES = [
    { value: 1, label: '1x' },
    { value: 2, label: '2x' },
    { value: 3, label: '3x' },
    { value: 4, label: '4x' }
]

const BACKGROUND_OPTIONS = [
    { id: 'transparent', label: '투명', value: null },
    { id: 'white', label: '흰색', value: '#FFFFFF' },
    { id: 'black', label: '검정', value: '#000000' },
    { id: 'custom', label: '커스텀', value: null }
]

function ExportPanel({ onClose }) {
    const baseGap = useLogoStore(state => state.baseGap)
    const gapRatios = useLogoStore(state => state.gapRatios)
    const aWidthRatio = useLogoStore(state => state.aWidthRatio)
    const dxScale = useLogoStore(state => state.dxScale)
    const dxOrigin = useLogoStore(state => state.dxOrigin)
    const colors = useLogoStore(state => state.colors)
    const exportJSON = useLogoStore(state => state.exportJSON)

    const [format, setFormat] = useState('svg')
    const [pngScale, setPngScale] = useState(2)
    const [bgOption, setBgOption] = useState('transparent')
    const [customBg, setCustomBg] = useState('#FFFFFF')
    const [padding, setPadding] = useState(40)
    const [filename, setFilename] = useState('SEAWEEDDX_logo')

    const positions = useMemo(() => calculatePositions({ baseGap, gapRatios, aWidthRatio, dxScale, dxOrigin }), [baseGap, gapRatios, aWidthRatio, dxScale, dxOrigin])
    const totalWidth = useMemo(() => positions.length ? positions[positions.length - 1].x + positions[positions.length - 1].width : 400, [positions])
    const maxHeight = useMemo(() => Math.max(...positions.map(p => p.height)), [positions])
    const canvasHeight = maxHeight + 40
    const baseMaxHeight = Math.max(...Object.values(LETTER_DATA).map(d => d.height))

    const getBackgroundColor = () => bgOption === 'custom' ? customBg : BACKGROUND_OPTIONS.find(o => o.id === bgOption)?.value || null

    const generateSVG = () => {
        const bg = getBackgroundColor()
        const viewWidth = totalWidth + padding * 2
        const viewHeight = maxHeight + padding * 2

        let svgContent = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewWidth} ${viewHeight}" width="${viewWidth}" height="${viewHeight}">`
        if (bg) svgContent += `\n  <rect width="100%" height="100%" fill="${bg}"/>`

        positions.forEach(pos => {
            const svgData = SVG_MAP[pos.file]
            if (!svgData) return
            const { viewBox, innerContent } = extractSvgContent(svgData)
            const [, , vbWidth, vbHeight] = viewBox.split(' ').map(Number)
            const fillColor = pos.group === 'dx' ? colors.dx : colors.seaweed

            const y = getYPosition(pos, canvasHeight)
            svgContent += `\n  <g transform="translate(${pos.x + padding}, ${y + padding - 20})"><g transform="scale(${pos.width / vbWidth}, ${pos.height / vbHeight})" fill="${fillColor}">${innerContent}</g></g>`
        })

        svgContent += '\n</svg>'
        return svgContent
    }

    const handleExport = async () => {
        if (format === 'json') {
            const data = exportJSON()
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
            downloadBlob(blob, `${filename}.json`)
            return
        }

        if (format === 'svg') {
            const blob = new Blob([generateSVG()], { type: 'image/svg+xml' })
            downloadBlob(blob, `${filename}.svg`)
            return
        }

        if (format === 'png') {
            const svgContent = generateSVG()
            const viewWidth = totalWidth + padding * 2
            const viewHeight = maxHeight + padding * 2

            const img = new Image()
            const svgBlob = new Blob([svgContent], { type: 'image/svg+xml' })
            const url = URL.createObjectURL(svgBlob)

            img.onload = () => {
                const canvas = document.createElement('canvas')
                canvas.width = viewWidth * pngScale
                canvas.height = viewHeight * pngScale
                const ctx = canvas.getContext('2d')
                const bg = getBackgroundColor()
                if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height) }
                ctx.scale(pngScale, pngScale)
                ctx.drawImage(img, 0, 0)
                canvas.toBlob(blob => { downloadBlob(blob, `${filename}.png`); URL.revokeObjectURL(url) }, 'image/png')
            }
            img.src = url
        }
    }

    const downloadBlob = (blob, filename) => {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    // 미리보기 SVG
    const previewSvg = useMemo(() => {
        const bg = getBackgroundColor()
        const viewWidth = totalWidth + padding * 2
        const viewHeight = maxHeight + padding * 2

        let content = ''
        if (bg) content += `<rect width="100%" height="100%" fill="${bg}"/>`

        positions.forEach(pos => {
            const svgData = SVG_MAP[pos.file]
            if (!svgData) return
            const { viewBox, innerContent } = extractSvgContent(svgData)
            const [, , vbWidth, vbHeight] = viewBox.split(' ').map(Number)
            const fillColor = pos.group === 'dx' ? colors.dx : colors.seaweed
            const y = getYPosition(pos, canvasHeight)
            content += `<g transform="translate(${pos.x + padding}, ${y + padding - 20})"><g transform="scale(${pos.width / vbWidth}, ${pos.height / vbHeight})" fill="${fillColor}">${innerContent}</g></g>`
        })

        return { viewWidth, viewHeight, content }
    }, [positions, colors, padding, totalWidth, maxHeight, bgOption, customBg])

    return (
        <div className="export-panel">
            <div className="export-panel__header">
                <h2>내보내기</h2>
                <button className="toolbar__btn" onClick={onClose}>닫기</button>
            </div>

            <div className="export-panel__main">
                {/* 왼쪽: 옵션 */}
                <div className="export-panel__content">
                    <div className="control-group">
                        <label className="control-group__label">포맷</label>
                        <div className="export-panel__formats">
                            {FORMATS.map(f => (
                                <button key={f.id} className={`export-panel__format ${format === f.id ? 'active' : ''}`} onClick={() => setFormat(f.id)}>
                                    <span className="export-panel__format-label">{f.label}</span>
                                    <span className="export-panel__format-desc">{f.desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {format === 'png' && (
                        <div className="control-group">
                            <label className="control-group__label">해상도</label>
                            <div className="quick-values">
                                {PNG_SCALES.map(s => (
                                    <button key={s.value} className={`quick-values__btn ${pngScale === s.value ? 'quick-values__btn--active' : ''}`} onClick={() => setPngScale(s.value)}>{s.label}</button>
                                ))}
                            </div>
                            <span className="control-group__unit" style={{ marginLeft: 12 }}>{Math.round((totalWidth + padding * 2) * pngScale)} × {Math.round((maxHeight + padding * 2) * pngScale)}px</span>
                        </div>
                    )}

                    {format !== 'json' && (
                        <>
                            <div className="control-group">
                                <label className="control-group__label">배경</label>
                                <div className="quick-values">
                                    {BACKGROUND_OPTIONS.map(opt => (
                                        <button key={opt.id} className={`quick-values__btn ${bgOption === opt.id ? 'quick-values__btn--active' : ''}`} onClick={() => setBgOption(opt.id)}>{opt.label}</button>
                                    ))}
                                </div>
                                {bgOption === 'custom' && <input type="color" className="color-control__swatch" value={customBg} onChange={(e) => setCustomBg(e.target.value)} style={{ marginLeft: 12 }} />}
                            </div>
                            <div className="control-group">
                                <label className="control-group__label">여백</label>
                                <input type="range" className="control-group__slider" min="0" max="100" value={padding} onChange={(e) => setPadding(Number(e.target.value))} />
                                <input type="number" className="control-group__input" value={padding} onChange={(e) => setPadding(Number(e.target.value))} />
                                <span className="control-group__unit">px</span>
                            </div>
                        </>
                    )}

                    <div className="control-group">
                        <label className="control-group__label">파일명</label>
                        <input type="text" className="control-group__input" style={{ width: 200 }} value={filename} onChange={(e) => setFilename(e.target.value)} />
                        <span className="control-group__unit">.{format}</span>
                    </div>

                    <div className="export-panel__actions">
                        <button className="toolbar__btn toolbar__btn--primary" onClick={handleExport} style={{ padding: '12px 32px', fontSize: 15 }}>내보내기</button>
                    </div>
                </div>

                {/* 오른쪽: 미리보기 */}
                <div className="export-panel__preview">
                    <h3>미리보기</h3>
                    <div className="export-panel__preview-box" style={{ background: bgOption === 'transparent' ? 'repeating-conic-gradient(#ccc 0% 25%, #fff 0% 50%) 50% / 16px 16px' : (getBackgroundColor() || '#fff') }}>
                        <svg viewBox={`0 0 ${previewSvg.viewWidth} ${previewSvg.viewHeight}`} style={{ width: '100%', height: 'auto', maxHeight: '300px' }} dangerouslySetInnerHTML={{ __html: previewSvg.content }} />
                    </div>
                    <p className="export-panel__preview-info">
                        {Math.round(previewSvg.viewWidth)} × {Math.round(previewSvg.viewHeight)}px
                        {format === 'png' && ` → ${Math.round(previewSvg.viewWidth * pngScale)} × ${Math.round(previewSvg.viewHeight * pngScale)}px (${pngScale}x)`}
                    </p>
                </div>
            </div>

            <style>{`
        .export-panel { position: fixed; inset: 0; background: var(--bg-primary); z-index: 1000; display: flex; flex-direction: column; padding: 20px; }
        .export-panel__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .export-panel__header h2 { font-size: 18px; font-weight: 600; }
        .export-panel__main { display: flex; gap: 24px; flex: 1; overflow: auto; }
        .export-panel__content { flex: 1; max-width: 500px; padding: 20px; background: var(--bg-secondary); border-radius: 12px; border: 1px solid var(--border-color); }
        .export-panel__preview { flex: 1; padding: 20px; background: var(--bg-secondary); border-radius: 12px; border: 1px solid var(--border-color); }
        .export-panel__preview h3 { font-size: 14px; font-weight: 600; margin-bottom: 12px; }
        .export-panel__preview-box { border: 1px solid var(--border-color); border-radius: 8px; padding: 16px; display: flex; align-items: center; justify-content: center; min-height: 200px; }
        .export-panel__preview-info { font-size: 12px; color: var(--text-muted); text-align: center; margin-top: 12px; }
        .export-panel__formats { display: flex; gap: 12px; }
        .export-panel__format { flex: 1; padding: 16px; border: 2px solid var(--border-color); border-radius: 10px; background: var(--bg-primary); cursor: pointer; text-align: center; transition: all var(--transition-fast); }
        .export-panel__format:hover { border-color: var(--accent-primary); }
        .export-panel__format.active { border-color: var(--accent-primary); background: var(--accent-light); }
        .export-panel__format-label { display: block; font-weight: 600; font-size: 16px; margin-bottom: 4px; }
        .export-panel__format-desc { font-size: 11px; color: var(--text-muted); }
        .export-panel__actions { margin-top: 24px; text-align: center; }
      `}</style>
        </div>
    )
}

export default ExportPanel
