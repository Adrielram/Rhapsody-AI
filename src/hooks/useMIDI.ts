import { useState, useEffect, useCallback, useRef } from 'react'

interface UseMIDIReturn {
    isConnected: boolean
    deviceName: string | null
    devices: MIDIInput[]
    error: string | null
    requestAccess: () => Promise<void>
    selectDevice: (deviceId: string) => void
}

export function useMIDI(
    onNoteOn: (note: number, velocity: number) => void,
    onNoteOff: (note: number) => void
): UseMIDIReturn {
    const [isConnected, setIsConnected] = useState(false)
    const [deviceName, setDeviceName] = useState<string | null>(null)
    const [devices, setDevices] = useState<MIDIInput[]>([])
    const [error, setError] = useState<string | null>(null)

    const midiAccessRef = useRef<MIDIAccess | null>(null)
    const activeInputRef = useRef<MIDIInput | null>(null)

    // Parse MIDI message
    const handleMIDIMessage = useCallback((event: MIDIMessageEvent) => {
        const data = event.data
        if (!data || data.length < 3) return

        const [status, note, velocity] = data
        const command = status >> 4

        // Note On: command 9, velocity > 0
        if (command === 9 && velocity > 0) {
            onNoteOn(note, velocity)
        }
        // Note Off: command 8, or Note On with velocity 0
        else if (command === 8 || (command === 9 && velocity === 0)) {
            onNoteOff(note)
        }
    }, [onNoteOn, onNoteOff])

    // Update available devices
    const updateDevices = useCallback((access: MIDIAccess) => {
        const inputs: MIDIInput[] = []
        access.inputs.forEach(input => {
            inputs.push(input)
        })
        setDevices(inputs)

        // Auto-connect to first device if none connected
        if (!activeInputRef.current && inputs.length > 0) {
            const input = inputs[0]
            input.onmidimessage = handleMIDIMessage
            activeInputRef.current = input
            setIsConnected(true)
            setDeviceName(input.name || 'Unknown Device')
        }
    }, [handleMIDIMessage])

    // Handle device connection/disconnection
    const handleStateChange = useCallback((event: MIDIConnectionEvent) => {
        if (midiAccessRef.current) {
            updateDevices(midiAccessRef.current)
        }

        // Check if active device was disconnected
        if (activeInputRef.current && event.port === activeInputRef.current) {
            if (event.port.state === 'disconnected') {
                setIsConnected(false)
                setDeviceName(null)
                activeInputRef.current = null
            }
        }
    }, [updateDevices])

    // Request MIDI access
    const requestAccess = useCallback(async () => {
        if (!navigator.requestMIDIAccess) {
            setError('Web MIDI no está soportado en este navegador. Usa Chrome o Edge.')
            return
        }

        try {
            setError(null)
            const access = await navigator.requestMIDIAccess({ sysex: false })
            midiAccessRef.current = access

            access.addEventListener('statechange', (e) => {
                handleStateChange(e as unknown as MIDIConnectionEvent)
            })
            updateDevices(access)

        } catch (err) {
            console.error('Error accessing MIDI:', err)
            setError('No se pudo acceder a los dispositivos MIDI. Verifica los permisos.')
        }
    }, [handleStateChange, updateDevices])

    // Select a specific device
    const selectDevice = useCallback((deviceId: string) => {
        if (!midiAccessRef.current) return

        // Disconnect current device
        if (activeInputRef.current) {
            activeInputRef.current.onmidimessage = null
        }

        // Find and connect new device
        const input = devices.find(d => d.id === deviceId)
        if (input) {
            input.onmidimessage = handleMIDIMessage
            activeInputRef.current = input
            setIsConnected(true)
            setDeviceName(input.name || 'Unknown Device')
        }
    }, [devices, handleMIDIMessage])

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (activeInputRef.current) {
                activeInputRef.current.onmidimessage = null
            }
        }
    }, [])

    return {
        isConnected,
        deviceName,
        devices,
        error,
        requestAccess,
        selectDevice
    }
}
