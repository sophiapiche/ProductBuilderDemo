import { useState, useEffect, useCallback, useRef } from 'react'
import type { SpeechRecognitionState } from '../types'

// Get the SpeechRecognition constructor (browser-specific)
const SpeechRecognitionCtor =
  (window as any).SpeechRecognition ||
  (window as any).webkitSpeechRecognition ||
  null

export function useSpeechRecognition() {
  const [state, setState] = useState<SpeechRecognitionState>({
    isSupported: !!SpeechRecognitionCtor,
    isListening: false,
    transcript: '',
    interimTranscript: '',
    error: null,
  })

  const recognitionRef = useRef<any>(null)
  const onResultCallbackRef = useRef<((transcript: string) => void) | null>(null)
  const shouldListenRef = useRef(false)

  // Initialize recognition instance once
  useEffect(() => {
    if (!SpeechRecognitionCtor) return

    const recognition = new SpeechRecognitionCtor()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: any) => {
      let interim = ''
      let finalText = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalText += result[0].transcript
        } else {
          interim += result[0].transcript
        }
      }

      setState((prev) => ({
        ...prev,
        transcript: prev.transcript + finalText,
        interimTranscript: interim,
      }))

      // Fire callback with new final transcript
      if (finalText && onResultCallbackRef.current) {
        onResultCallbackRef.current(finalText)
      }
    }

    recognition.onerror = (event: any) => {
      const error = event.error as string

      // "aborted" fires when we intentionally stop — not a real error
      if (error === 'aborted') return

      setState((prev) => ({
        ...prev,
        error,
        isListening: false,
      }))
      shouldListenRef.current = false
    }

    recognition.onend = () => {
      // Auto-restart if we're still supposed to be listening
      if (shouldListenRef.current) {
        try {
          recognition.start()
        } catch {
          // Already running or can't restart
        }
      }
    }

    recognitionRef.current = recognition

    return () => {
      shouldListenRef.current = false
      recognition.stop()
    }
  }, [])

  const startListening = useCallback(
    (onResult?: (transcript: string) => void) => {
      if (!recognitionRef.current) return

      onResultCallbackRef.current = onResult ?? null
      shouldListenRef.current = true

      setState((prev) => ({
        ...prev,
        isListening: true,
        transcript: '',
        interimTranscript: '',
        error: null,
      }))

      try {
        recognitionRef.current.start()
      } catch {
        // Already running
      }
    },
    [],
  )

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return

    shouldListenRef.current = false

    setState((prev) => ({
      ...prev,
      isListening: false,
    }))

    recognitionRef.current.stop()
    onResultCallbackRef.current = null
  }, [])

  const resetTranscript = useCallback(() => {
    setState((prev) => ({
      ...prev,
      transcript: '',
      interimTranscript: '',
    }))
  }, [])

  return {
    ...state,
    startListening,
    stopListening,
    resetTranscript,
  }
}
