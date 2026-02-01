import { PracticeMode } from '../types'
import './ControlPanel.css'

interface ControlPanelProps {
    isConnected: boolean
    audioReady: boolean
    practiceMode: PracticeMode | null
    onRequestMIDI: () => Promise<void>
    onInitAudio: () => Promise<void>
    midiError: string | null
}

function ControlPanel({
    isConnected,
    audioReady,
    practiceMode,
    onRequestMIDI,
    onInitAudio,
    midiError
}: ControlPanelProps) {
    return (
        <div className="control-panel">
            {/* Acciones principales - siempre visibles */}
            <div className="control-group actions-group">
                <h3>🎛️ Controles</h3>

                <div className="control-buttons">
                    <button
                        className={`btn ${audioReady ? 'btn-success' : 'btn-primary'}`}
                        onClick={onInitAudio}
                        disabled={audioReady}
                    >
                        {audioReady ? '✓ Audio Listo' : '🔊 Activar Audio'}
                    </button>

                    <button
                        className={`btn ${isConnected ? 'btn-success' : 'btn-secondary'}`}
                        onClick={onRequestMIDI}
                        disabled={isConnected}
                    >
                        {isConnected ? '✓ MIDI Conectado' : '🎹 Conectar MIDI'}
                    </button>
                </div>

                {midiError && (
                    <div className="error-message">
                        ⚠️ {midiError}
                    </div>
                )}

                <div className="status-list">
                    <div className="status-item">
                        <span className={`status-indicator ${audioReady ? 'active' : ''}`} />
                        <span>Audio: {audioReady ? 'Listo' : 'Inactivo'}</span>
                    </div>
                    <div className="status-item">
                        <span className={`status-indicator ${isConnected ? 'active' : ''}`} />
                        <span>MIDI: {isConnected ? 'Conectado' : 'Desconectado'}</span>
                    </div>
                </div>
            </div>

            {practiceMode && (
                <div className="control-group practice-info">
                    <h3>🎯 Modo Práctica</h3>
                    <div className="practice-details">
                        <span className="practice-mode-name">
                            {practiceMode.mode.replace(/_/g, ' ')}
                        </span>
                        {practiceMode.config?.scale && (
                            <span className="practice-config">
                                Escala: {practiceMode.config.scale}
                            </span>
                        )}
                    </div>
                </div>
            )}

            <div className="control-group tips">
                <h3>💡 Consejos</h3>
                <ul className="tips-list">
                    <li>Usa Chrome o Edge para MIDI</li>
                    <li>Conecta tu piano antes de iniciar</li>
                    <li>Escribe en el chat para pedir ayuda</li>
                </ul>
            </div>
        </div>
    )
}

export default ControlPanel
