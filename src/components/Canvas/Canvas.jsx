import { useMemo, useCallback, useRef, useEffect, useState } from 'react'
import { useLogoStore, calculatePositions, calculateGapAreas, getYPosition } from '../../store/logoStore'
import { SHADER_PRESETS, useShaderRenderer } from '../Shader/ShaderCanvas'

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

function getShaderCode(config) {
    if (!config || config.preset === 'none') return null
    if (config.preset === 'custom' && config.customCode) return config.customCode
    return SHADER_PRESETS.find(p => p.id === config.preset)?.shader || null
}

// 개별 글자에 쉐이더를 적용하는 컴포넌트
function ShaderLetter({ pos, canvasHeight, shaderCode, scale }) {
    const canvasRef = useRef(null)
    const [maskUrl, setMaskUrl] = useState('')

    useShaderRenderer(canvasRef, shaderCode)

    // SVG 마스크 생성
    useEffect(() => {
        const svgData = SVG_MAP[pos.file]
        if (!svgData) return

        const { viewBox, innerContent } = extractSvgContent(svgData)
        const [, , vbWidth, vbHeight] = viewBox.split(' ').map(Number)

        // 마스크용 SVG 생성 (흰색 채우기)
        const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbWidth} ${vbHeight}" width="${pos.width * scale}" height="${pos.height * scale}">
      <g fill="white">${innerContent}</g>
    </svg>`

        const encoded = btoa(unescape(encodeURIComponent(maskSvg)))
        setMaskUrl(`url("data:image/svg+xml;base64,${encoded}")`)
    }, [pos, scale])

    if (!shaderCode) return null

    const y = getYPosition(pos, canvasHeight)

    return (
        <div style={{
            position: 'absolute',
            left: (pos.x + 20) * scale,
            top: y * scale,
            width: pos.width * scale,
            height: pos.height * scale,
            overflow: 'hidden'
        }}>
            <canvas
                ref={canvasRef}
                width={Math.round(pos.width * scale)}
                height={Math.round(pos.height * scale)}
                style={{
                    width: '100%',
                    height: '100%',
                    WebkitMaskImage: maskUrl || 'none',
                    maskImage: maskUrl || 'none',
                    WebkitMaskSize: '100% 100%',
                    maskSize: '100% 100%',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat'
                }}
            />
        </div>
    )
}

function Canvas() {
    const baseGap = useLogoStore(state => state.baseGap)
    const gapRatios = useLogoStore(state => state.gapRatios)
    const aWidthRatio = useLogoStore(state => state.aWidthRatio)
    const dxScale = useLogoStore(state => state.dxScale)
    const dxOrigin = useLogoStore(state => state.dxOrigin)
    const colors = useLogoStore(state => state.colors)
    const shaders = useLogoStore(state => state.shaders)
    const selection = useLogoStore(state => state.selection)
    const setSelection = useLogoStore(state => state.setSelection)
    const clearSelection = useLogoStore(state => state.clearSelection)

    const positions = useMemo(() => calculatePositions({ baseGap, gapRatios, aWidthRatio, dxScale, dxOrigin }), [baseGap, gapRatios, aWidthRatio, dxScale, dxOrigin])
    const gapAreas = useMemo(() => calculateGapAreas(positions, baseGap, gapRatios), [positions, baseGap, gapRatios])
    const totalWidth = useMemo(() => positions.length ? positions[positions.length - 1].x + positions[positions.length - 1].width + 40 : 400, [positions])
    const canvasHeight = useMemo(() => Math.max(...positions.map(p => p.height)) + 40, [positions])

    const handleLetterClick = useCallback((e, pos) => {
        e.stopPropagation()
        if (pos.id === 'A') setSelection('letter', 'A')
        else if (pos.group === 'dx') setSelection('group', 'DX')
        else setSelection('group', 'SEAWEED')
    }, [setSelection])

    const handleGapClick = useCallback((e, gapKey) => {
        e.stopPropagation()
        setSelection('gap', gapKey)
    }, [setSelection])

    const scale = 1.5

    // 각 그룹의 쉐이더 코드
    const seaweedShader = getShaderCode(shaders?.seaweed)
    const dxShader = getShaderCode(shaders?.dx)

    return (
        <div className="canvas-container" onClick={clearSelection}>
            <div className="canvas" style={{ position: 'relative', width: totalWidth * scale, height: canvasHeight * scale }}>

                {/* 쉐이더가 적용된 글자들 */}
                {positions.map(pos => {
                    const shader = pos.group === 'dx' ? dxShader : seaweedShader
                    const presetKey = pos.group === 'dx' ? shaders?.dx?.preset : shaders?.seaweed?.preset
                    if (!shader) return null
                    return <ShaderLetter key={`shader-${pos.id}-${presetKey}`} pos={pos} canvasHeight={canvasHeight} shaderCode={shader} scale={scale} />
                })}

                {/* SVG 글자들 및 간격 영역 */}
                <svg
                    className="canvas__svg"
                    width={totalWidth * scale}
                    height={canvasHeight * scale}
                    viewBox={`0 0 ${totalWidth} ${canvasHeight}`}
                    style={{ position: 'absolute', top: 0, left: 0 }}
                >
                    {positions.map((pos) => {
                        const svgData = SVG_MAP[pos.file]
                        if (!svgData) return null
                        const { viewBox, innerContent } = extractSvgContent(svgData)
                        const [, , vbWidth, vbHeight] = viewBox.split(' ').map(Number)

                        const hasShader = pos.group === 'dx' ? !!dxShader : !!seaweedShader
                        const fillColor = pos.group === 'dx' ? colors.dx : colors.seaweed

                        const isSelected =
                            (selection.type === 'letter' && selection.id === pos.id) ||
                            (selection.type === 'group' && selection.id === 'DX' && pos.group === 'dx') ||
                            (selection.type === 'group' && selection.id === 'SEAWEED' && pos.group === 'seaweed')

                        const y = getYPosition(pos, canvasHeight)

                        return (
                            <g key={pos.id} className={`letter ${isSelected ? 'letter--selected' : ''}`} transform={`translate(${pos.x + 20}, ${y})`} onClick={(e) => handleLetterClick(e, pos)} style={{ cursor: 'pointer' }}>
                                <g transform={`scale(${pos.width / vbWidth}, ${pos.height / vbHeight})`}>
                                    <g fill={hasShader ? 'transparent' : fillColor} dangerouslySetInnerHTML={{ __html: innerContent }} />
                                </g>
                            </g>
                        )
                    })}

                    {gapAreas.map((gap) => {
                        const isSelected = selection.type === 'gap' && selection.id === gap.key
                        return (
                            <g key={gap.key} transform={`translate(${gap.x + 20}, 20)`} onClick={(e) => handleGapClick(e, gap.key)} style={{ cursor: 'pointer' }}>
                                <rect x={0} y={0} width={Math.max(gap.width, 20)} height={canvasHeight - 40} fill={isSelected ? 'rgba(59, 130, 246, 0.2)' : 'transparent'} />
                                <line x1={gap.width / 2} y1={(canvasHeight - 40) * 0.2} x2={gap.width / 2} y2={(canvasHeight - 40) * 0.8} stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 2" opacity={isSelected ? 1 : 0} />
                                {isSelected && <text x={gap.width / 2} y={12} textAnchor="middle" fontSize="10" fill="#3b82f6">{gap.ratio.toFixed(1)}×</text>}
                            </g>
                        )
                    })}
                </svg>
            </div>
        </div>
    )
}

export default Canvas
