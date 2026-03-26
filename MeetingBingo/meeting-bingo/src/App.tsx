import { useState, useCallback } from 'react'
import type { GameState, CategoryId, Toast, WinningLine } from './types'
import { LandingPage } from './components/LandingPage'
import { CategorySelect } from './components/CategorySelect'
import { GameBoard } from './components/GameBoard'
import { WinScreen } from './components/WinScreen'
import { ToastContainer } from './components/ui/Toast'
import { generateCard } from './lib/cardGenerator'
import { shareResult } from './lib/shareUtils'
import { useLocalStorage } from './hooks/useLocalStorage'

type Screen = 'landing' | 'category' | 'game' | 'win'

const initialGameState: GameState = {
  status: 'idle',
  category: null,
  card: null,
  isListening: false,
  startedAt: null,
  completedAt: null,
  winningLine: null,
  winningWord: null,
  filledCount: 0,
}

export default function App() {
  const [savedGame, setSavedGame, clearSavedGame] = useLocalStorage<{
    screen: Screen
    game: GameState
  } | null>('meeting-bingo-game', null)

  const [screen, setScreen] = useState<Screen>(
    savedGame?.screen === 'game' ? 'game' : 'landing',
  )
  const [game, setGame] = useState<GameState>(
    savedGame?.screen === 'game' && savedGame.game.card
      ? { ...savedGame.game, isListening: false }
      : initialGameState,
  )
  const [toasts, setToasts] = useState<Toast[]>([])

  // Persist game state on changes (only during active game)
  const updateGame = useCallback(
    (updater: GameState | ((prev: GameState) => GameState)) => {
      setGame((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater
        if (next.status === 'playing' && next.card) {
          setSavedGame({ screen: 'game', game: { ...next, isListening: false } })
        }
        return next
      })
    },
    [setSavedGame],
  )

  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((prev) => [...prev, { id, message, type, duration: 2500 }])
  }, [])

  const handleDismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const handleStart = () => {
    setScreen('category')
  }

  const handleCategorySelect = (categoryId: CategoryId) => {
    const card = generateCard(categoryId)
    const newGame: GameState = {
      status: 'playing',
      category: categoryId,
      card,
      isListening: false,
      startedAt: Date.now(),
      completedAt: null,
      winningLine: null,
      winningWord: null,
      filledCount: 1,
    }
    setGame(newGame)
    setSavedGame({ screen: 'game', game: newGame })
    setScreen('game')
  }

  const handleWin = (winningLine: WinningLine, winningWord: string) => {
    setGame((prev) => ({
      ...prev,
      status: 'won',
      completedAt: Date.now(),
      winningLine,
      winningWord,
      isListening: false,
    }))
    clearSavedGame()
    setScreen('win')
  }

  const handlePlayAgain = () => {
    clearSavedGame()
    setScreen('category')
  }

  const handleBackToHome = () => {
    clearSavedGame()
    setScreen('landing')
    setGame(initialGameState)
  }

  const handleShare = async () => {
    const success = await shareResult(game)
    if (success) {
      addToast('Copied to clipboard!', 'success')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {screen === 'landing' && <LandingPage onStart={handleStart} />}
      {screen === 'category' && (
        <CategorySelect onSelect={handleCategorySelect} onBack={handleBackToHome} />
      )}
      {screen === 'game' && game.card && (
        <GameBoard game={game} setGame={updateGame} onWin={handleWin} />
      )}
      {screen === 'win' && (
        <WinScreen
          game={game}
          onPlayAgain={handlePlayAgain}
          onHome={handleBackToHome}
          onShare={handleShare}
        />
      )}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  )
}
