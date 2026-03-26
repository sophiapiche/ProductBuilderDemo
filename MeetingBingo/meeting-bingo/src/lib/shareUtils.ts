import type { GameState } from '../types'
import { CATEGORIES } from '../data/categories'

/**
 * Generate shareable text summary of a game result.
 */
export function generateShareText(game: GameState): string {
  const categoryName =
    CATEGORIES.find((c) => c.id === game.category)?.name ?? game.category

  const elapsedMs =
    game.startedAt && game.completedAt
      ? game.completedAt - game.startedAt
      : 0
  const minutes = Math.max(1, Math.round(elapsedMs / 60000))

  return [
    '\u{1F3AF} BINGO! \u2014 Meeting Bingo',
    `Category: ${categoryName}`,
    `Time: ${minutes} minute${minutes === 1 ? '' : 's'}`,
    `Winning word: "${game.winningWord}"`,
    `Squares filled: ${game.filledCount - 1}/24`,
    '',
    `Play at: ${window.location.origin}`,
  ].join('\n')
}

/**
 * Share result using Web Share API (mobile) or Clipboard API (desktop).
 * Returns true if shared/copied successfully.
 */
export async function shareResult(game: GameState): Promise<boolean> {
  const text = generateShareText(game)

  // Try native share (mobile)
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Meeting Bingo \u2014 BINGO!',
        text,
      })
      return true
    } catch {
      // User cancelled or share failed — fall through to clipboard
    }
  }

  // Clipboard API
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Clipboard blocked — fall through to fallback
    }
  }

  // Fallback: textarea select-all
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    return true
  } catch {
    return false
  }
}
