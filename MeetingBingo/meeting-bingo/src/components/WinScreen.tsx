import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import type { GameState } from '../types'
import { CATEGORIES } from '../data/categories'
import { BingoCard } from './BingoCard'
import { Button } from './ui/Button'

interface Props {
  game: GameState
  onPlayAgain: () => void
  onHome: () => void
  onShare: () => void
}

export function WinScreen({ game, onPlayAgain, onHome, onShare }: Props) {
  // Fire confetti on mount
  useEffect(() => {
    const duration = 2000
    const end = Date.now() + duration

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      })
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      })

      if (Date.now() < end) {
        requestAnimationFrame(frame)
      }
    }

    frame()
  }, [])

  const categoryName =
    CATEGORIES.find((c) => c.id === game.category)?.name ?? game.category

  const elapsedMs =
    game.startedAt && game.completedAt
      ? game.completedAt - game.startedAt
      : 0
  const elapsedMinutes = Math.max(1, Math.round(elapsedMs / 60000))

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 overflow-y-auto">
      {/* Title */}
      <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6 animate-bounce-in">
        {'\u{1F389} \u{1F38A}'} BINGO! {'\u{1F38A} \u{1F389}'}
      </h1>

      {/* Winning card */}
      {game.card && (
        <div className="w-full max-w-sm mb-8">
          <BingoCard
            card={game.card}
            winningLine={game.winningLine}
            onSquareClick={() => {}}
          />
        </div>
      )}

      {/* Stats */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-sm w-full mb-8">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {'\u23F1\uFE0F'} {elapsedMinutes}m
            </p>
            <p className="text-xs text-gray-500">Time to BINGO</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {'\u{1F4CA}'} {game.filledCount - 1}/24
            </p>
            <p className="text-xs text-gray-500">Squares filled</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900 truncate">
              {'\u{1F3C6}'} {game.winningWord}
            </p>
            <p className="text-xs text-gray-500">Winning word</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900 truncate">
              {categoryName}
            </p>
            <p className="text-xs text-gray-500">Category</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={onShare} variant="primary">
          {'\u{1F4E4}'} Share Result
        </Button>
        <Button onClick={onPlayAgain} variant="secondary">
          {'\u{1F504}'} Play Again
        </Button>
        <Button onClick={onHome} variant="ghost" size="sm">
          Home
        </Button>
      </div>
    </div>
  )
}
