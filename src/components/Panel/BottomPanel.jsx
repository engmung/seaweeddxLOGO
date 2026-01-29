import { useLogoStore } from '../../store/logoStore'
import GapControl from './GapControl'
import AWidthControl from './AWidthControl'
import DXScaleControl from './DXScaleControl'
import ColorControl from './ColorControl'
import ShaderControl from './ShaderControl'

function BottomPanel() {
    const selection = useLogoStore(state => state.selection)
    const clearSelection = useLogoStore(state => state.clearSelection)

    const renderContent = () => {
        if (!selection.type) {
            // 기본: 전체 설정 + 쉐이더 옵션
            return (
                <div className="bottom-panel__multi">
                    <div className="bottom-panel__section bottom-panel__help">
                        <h3 className="panel-header__title">💡 사용 팁</h3>
                        <ul style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '8px 0', paddingLeft: '16px' }}>
                            <li>글자 <b>사이 공백</b>을 클릭하면 간격 조절 가능</li>
                            <li><b>A</b> 클릭 → 가로 비율 조정 (X 기울기에 맞춤 기본값)</li>
                            <li><b>D, X</b>(빨강) 클릭 → 크기/기준점 조정</li>
                        </ul>
                    </div>
                    <div className="bottom-panel__section">
                        <ShaderControl group="seaweed" />
                    </div>
                    <div className="bottom-panel__section">
                        <ShaderControl group="dx" />
                    </div>
                </div>
            )
        }

        switch (selection.type) {
            case 'gap':
                return <GapControl gapKey={selection.id} onClose={clearSelection} />
            case 'letter':
                if (selection.id === 'A') {
                    return <AWidthControl onClose={clearSelection} />
                }
                return <ColorControl />
            case 'group':
                if (selection.id === 'DX') {
                    return (
                        <div className="bottom-panel__multi">
                            <div className="bottom-panel__section">
                                <DXScaleControl onClose={clearSelection} />
                            </div>
                            <div className="bottom-panel__section">
                                <ColorControl group="dx" />
                            </div>
                            <div className="bottom-panel__section">
                                <ShaderControl group="dx" />
                            </div>
                        </div>
                    )
                }
                return (
                    <div className="bottom-panel__multi">
                        <div className="bottom-panel__section">
                            <ColorControl />
                        </div>
                        <div className="bottom-panel__section">
                            <ShaderControl group="seaweed" />
                        </div>
                    </div>
                )
            default:
                return <ColorControl />
        }
    }

    return (
        <div className="bottom-panel">
            {renderContent()}
        </div>
    )
}

export default BottomPanel
