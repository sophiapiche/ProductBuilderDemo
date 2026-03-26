import { useState, useCallback, useEffect, useRef } from 'react'
import type { GameState, Toast, WinningLine } from '../types'
import { BingoCard } from './BingoCard'
import { TranscriptPanel } from './TranscriptPanel'
import { GameControls } from './GameControls'
import { ToastContainer } from './ui/Toast'
import { checkForBingo, countFilled } from '../lib/bingoChecker'
import { generateCard } from '../lib/cardGenerator'
import { detectWordsWithAliases } from '../lib/wordDetector'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { cn } from '../lib/utils'

interface Props {
  game: GameState
  setGame: React.Dispatch<React.SetStateAction<GameState>>
  onWin: (winningLine: WinningLine, winningWord: string) => void
}

export function GameBoard({ game, setGame, onWin }: Props) {
  const [detectedWords, setDetectedWords] = useState<string[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [micDenied, setMicDenied] = useState(false)
  const alreadyFilledRef = useRef<Set<string>>(new Set())

  const speech = useSpeechRecognition()

  // Build the already-filled set from current card state
  useEffect(() => {
    if (!game.card) return
    const filled = new Set<string>()
    for (const row of game.card.squares) {
      for (const sq of row) {
        if (sq.isFilled && !sq.isFreeSpace) {
          filled.add(sq.word.toLowerCase())
        }
      }
    }
    alreadyFilledRef.current = filled
  }, [game.card])

  // Handle speech result — detect words and auto-fill
  const handleSpeechResult = useCallback(
    (transcript: string) => {
      if (!game.card) return

      const words = detectWordsWithAliases(
        transcript,
        game.card.words,
        alreadyFilledRef.current,
      )

      if (words.length === 0) return

      setDetectedWords((prev) => [...prev, ...words])

      // Add toasts for each detected word
      for (const word of words) {
        const id = `${Date.now()}-${word}`
        setToasts((prev) => [
          ...prev,
          { id, message: `Detected: "${word}"`, type: 'success', duration: 2500 },
        ])
      }

      // Auto-fill the squares
      setGame((prev) => {
        if (!prev.card) return prev

        let lastFilledWord = ''
        const newSquares = prev.card.squares.map((r) =>
          r.map((sq) => {
            if (
              !sq.isFilled &&
              !sq.isFreeSpace &&
              words.some((w) => w.toLowerCase() === sq.word.toLowerCase())
            ) {
              lastFilledWord = sq.word
              return {
                ...sq,
                isFilled: true,
                isAutoFilled: true,
                filledAt: Date.now(),
              }
            }
            return sq
          }),
        )

        const newCard = { ...prev.card, squares: newSquares }
        const winningLine = checkForBingo(newCard)
        const filled = countFilled(newCard)

        if (winningLine) {
          setTimeout(() => onWin(winningLine, lastFilledWord), 300)
        }

        return { ...prev, card: newCard, filledCount: filled }
      })
    },
    [game.card, setGame, onWin],
  )

  // Start/stop speech recognition when isListening changes
  useEffect(() => {
    if (game.isListening && !speech.isListening) {
      speech.startListening(handleSpeechResult)
    } else if (!game.isListening && speech.isListening) {
      speech.stopListening()
    }
  }, [game.isListening]) // eslint-disable-line react-hooks/exhaustive-deps

  // Handle speech errors (permission denied)
  useEffect(() => {
    if (speech.error === 'not-allowed' || speech.error === 'service-not-allowed') {
      setMicDenied(true)
      setGame((prev) => ({ ...prev, isListening: false }))
    }
  }, [speech.error, setGame])

  const handleSquareClick = useCallback(
    (row: number, col: number) => {
      if (!game.card) return
      const square = game.card.squares[row][col]
      if (square.isFreeSpace) return

      setGame((prev) => {
        if (!prev.card) return prev

        const newSquares = prev.card.squares.map((r) =>
          r.map((sq) => {
            if (sq.row === row && sq.col === col) {
              return {
                ...sq,
                isFilled: !sq.isFilled,
                filledAt: !sq.isFilled ? Date.now() : null,
              }
            }
            return sq
          }),
        )

        const newCard = { ...prev.card, squares: newSquares }
        const winningLine = checkForBingo(newCard)
        const filled = countFilled(newCard)

        if (winningLine) {
          setTimeout(() => onWin(winningLine, square.word), 300)
        }

        return { ...prev, card: newCard, filledCount: filled }
      })
    },
    [game.card, setGame, onWin],
  )

  const handleNewCard = useCallback(() => {
    if (!game.category) return
    speech.stopListening()
    speech.resetTranscript()
    const card = generateCard(game.category)
    setGame((prev) => ({
      ...prev,
      card,
      filledCount: 1,
      isListening: false,
      startedAt: Date.now(),
      winningLine: null,
      winningWord: null,
    }))
    setDetectedWords([])
  }, [game.category, setGame, speech])

  const handleToggleListening = useCallback(() => {
    setGame((prev) => ({ ...prev, isListening: !prev.isListening }))
  }, [setGame])

  const handleDismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  if (!game.card) return null

  return (
    <div className="min-h-screen flex flex-col px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between max-w-md mx-auto w-full mb-4">
        <h1 className="text-lg font-bold text-gray-900">
          {'\u{1F3AF}'} Meeting Bingo
        </h1>
        <div className="flex items-center gap-3">
          {game.isListening && (
            <div className="flex items-center gap-1">
              <div className={cn('w-2 h-2 rounded-full bg-red-500 animate-pulse')} />
              <span className="text-xs text-gray-500">Live</span>
            </div>
          )}
          <span className="text-sm font-medium text-gray-600">
            {game.filledCount - 1}/24 filled
          </span>
        </div>
      </div>

      {/* Card */}
      <BingoCard
        card={game.card}
        winningLine={game.winningLine}
        onSquareClick={handleSquareClick}
      />

      {/* Transcript & Controls */}
      <div className="max-w-md mx-auto w-full">
        {/* Mic denied warning */}
        {micDenied && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">
            Microphone access was denied. You can still play manually by tapping squares!
          </div>
        )}

        {/* Unsupported browser notice */}
        {!speech.isSupported && (
          <div className="mt-4 p-3 bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-600">
            Your browser doesn't support speech recognition. Playing in manual mode — tap squares when you hear buzzwords!
          </div>
        )}

        <TranscriptPanel
          transcript={speech.transcript}
          interimTranscript={speech.interimTranscript}
          detectedWords={detectedWords}
          isListening={game.isListening}
        />

        <GameControls
          isListening={game.isListening}
          isSpeechSupported={speech.isSupported && !micDenied}
          onToggleListening={handleToggleListening}
          onNewCard={handleNewCard}
        />
      </div>

      {/* Toasts */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  )
}
