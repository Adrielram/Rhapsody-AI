import { useState, useCallback, useRef } from 'react'
import * as Tone from 'tone'

interface UseAudioReturn {
    playNote: (midiNote: number, velocity: number) => void
    stopNote: (midiNote: number) => void
    isReady: boolean
    initAudio: () => Promise<void>
    setVolume: (volume: number) => void
}

// Convert MIDI note number to note name (e.g., 60 -> "C4")
function midiToNoteName(midi: number): string {
    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    const octave = Math.floor(midi / 12) - 1
    const noteName = noteNames[midi % 12]
    return `${noteName}${octave}`
}

export function useAudio(): UseAudioReturn {
    const [isReady, setIsReady] = useState(false)
    const samplerRef = useRef<Tone.Sampler | null>(null)
    const synthRef = useRef<Tone.PolySynth | null>(null)

    // Initialize audio context and synth
    const initAudio = useCallback(async () => {
        if (isReady) return

        try {
            // Start Tone.js audio context (requires user interaction)
            await Tone.start()

            // Create a polyphonic synth as fallback
            const synth = new Tone.PolySynth(Tone.Synth, {
                oscillator: {
                    type: 'sine'
                },
                envelope: {
                    attack: 0.005,
                    decay: 0.3,
                    sustain: 0.4,
                    release: 1.2
                }
            }).toDestination()

            // Reduce volume for pleasant sound
            synth.volume.value = -6

            synthRef.current = synth

            // Try to load piano samples (optional - will fallback to synth if unavailable)
            try {
                const sampler = new Tone.Sampler({
                    urls: {
                        C4: 'C4.mp3',
                        'D#4': 'Ds4.mp3',
                        'F#4': 'Fs4.mp3',
                        A4: 'A4.mp3',
                        C5: 'C5.mp3',
                        'D#5': 'Ds5.mp3',
                        'F#5': 'Fs5.mp3',
                        A5: 'A5.mp3'
                    },
                    baseUrl: '/samples/piano/',
                    onload: () => {
                        samplerRef.current = sampler
                        console.log('Piano samples loaded')
                    },
                    onerror: () => {
                        console.log('Using synth fallback (samples not available)')
                    }
                }).toDestination()

                sampler.volume.value = -6
            } catch {
                console.log('Using synth fallback')
            }

            setIsReady(true)
            console.log('Audio initialized')
        } catch (err) {
            console.error('Error initializing audio:', err)
        }
    }, [isReady])

    // Play a note
    const playNote = useCallback((midiNote: number, velocity: number) => {
        if (!isReady) return

        const noteName = midiToNoteName(midiNote)
        const normalizedVelocity = velocity / 127

        // Prefer sampler if available, otherwise use synth
        if (samplerRef.current) {
            samplerRef.current.triggerAttack(noteName, Tone.now(), normalizedVelocity)
        } else if (synthRef.current) {
            synthRef.current.triggerAttack(noteName, Tone.now(), normalizedVelocity)
        }
    }, [isReady])

    // Stop a note
    const stopNote = useCallback((midiNote: number) => {
        if (!isReady) return

        const noteName = midiToNoteName(midiNote)

        if (samplerRef.current) {
            samplerRef.current.triggerRelease(noteName, Tone.now())
        } else if (synthRef.current) {
            synthRef.current.triggerRelease(noteName, Tone.now())
        }
    }, [isReady])

    // Set master volume
    const setVolume = useCallback((volume: number) => {
        // volume should be 0-100
        const dbVolume = Tone.gainToDb(volume / 100)
        Tone.Destination.volume.value = dbVolume
    }, [])

    return {
        playNote,
        stopNote,
        isReady,
        initAudio,
        setVolume
    }
}
