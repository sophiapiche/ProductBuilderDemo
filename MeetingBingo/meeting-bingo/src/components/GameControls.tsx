import { Button } from './ui/Button'
import { cn } from '../lib/utils'

interface Props {
  isListening: boolean
  isSpeechSupported: boolean
  onToggleListening: () => void
  onNewCard: () => void
}

export function GameControls({
  isListening,
  isSpeechSupported,
  onToggleListening,
  onNewCard,
}: Props) {
  return (
    <div className="flex items-center justify-center gap-3 mt-4">
      <Button variant="secondary" size="sm" onClick={onNewCard}>
        {'\u{1F504}'} New Card
      </Button>
      {isSpeechSupported && (
        <Button
          variant={isListening ? 'primary' : 'secondary'}
          size="sm"
          onClick={onToggleListening}
          className={cn(isListening && 'bg-red-500 hover:bg-red-600')}
        >
          {isListening ? '\u23F9\uFE0F Stop Listening' : '\u{1F3A4} Start Listening'}
        </Button>
      )}
    </div>
  )
}
